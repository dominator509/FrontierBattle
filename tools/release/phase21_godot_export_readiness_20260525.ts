import { createHash } from "node:crypto";
import { readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const NON_CANONICAL_AUTHORITY = "non_canonical_godot_export_readiness_gate";

const EXPECTED_PLATFORMS = [
  "Android",
  "iOS",
  "Windows Desktop",
  "macOS",
  "Linux",
  "Web",
] as const;

const SENSITIVE_OPTION_KEY_PATTERN =
  /\b(?:keystore|password|codesign|identity|team_id|apple_team_id|provisioning|notarization|certificate)\b/i;
const SECRET_VALUE_PATTERN =
  /\b(?:DEPLOYER_PRIVATE_KEY|BASE_SEPOLIA_RPC_URL|BEGIN PRIVATE KEY|seed phrase|auth token|wallet secret|secret-password|not-a-committed-secret)\b/i;

export type Phase21GodotExportPlatform = typeof EXPECTED_PLATFORMS[number];

export interface Phase21GodotProjectFile {
  path: string;
  extension: string;
}

export interface Phase21GodotExportProfile {
  index: number;
  name: string;
  platform: string;
  runnable: boolean;
  exportPath: string;
  optionCount: number;
  productionReady: false;
  productionBlocker: string;
}

export interface Phase21GodotExportReadinessReport {
  schemaVersion: "phase21.godot_export_readiness.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  reportHash: string;
  status: "passed" | "failed";
  checks: string[];
  warnings: string[];
  blockers: string[];
  profiles: Phase21GodotExportProfile[];
}

interface ParsedPreset {
  index: number;
  fields: Record<string, string>;
  options: Record<string, string>;
}

export function isPhase21GodotExportReadinessCanonicalAuthority(): boolean {
  return false;
}

export function computePhase21GodotExportReadinessReportHash(
  report: Phase21GodotExportReadinessReport | Omit<Phase21GodotExportReadinessReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21GodotExportReadinessReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export function collectPhase21GodotProjectFiles(rootPath: string): Phase21GodotProjectFile[] {
  const files: Phase21GodotProjectFile[] = [];

  function visit(currentPath: string): void {
    const stats = statSync(currentPath);
    if (stats.isDirectory()) {
      const directoryName = currentPath.split(/[\\/]/).pop() ?? "";
      if (directoryName === ".godot" || directoryName === ".import") return;

      for (const entry of readdirSync(currentPath)) {
        visit(join(currentPath, entry));
      }
      return;
    }

    if (!stats.isFile()) return;

    const normalizedPath = normalizePath(relative(rootPath, currentPath));
    files.push({
      path: normalizedPath,
      extension: extname(normalizedPath).toLowerCase(),
    });
  }

  visit(rootPath);
  return files;
}

export function evaluatePhase21GodotExportReadiness(input: {
  exportPresetsText: string;
  projectFileText: string;
  projectFiles: Phase21GodotProjectFile[];
}): Phase21GodotExportReadinessReport {
  const presets = parseGodotExportPresets(input.exportPresetsText);
  const profiles = presets.map(toProfile);
  const blockers: string[] = [];
  const warnings = profiles.map(
    (profile) => `export_profile_not_production_ready:${profile.name}:${profile.productionBlocker}`,
  );
  const checks = ["godot_export_presets_parsed"];

  const platformSet = new Set(profiles.map((profile) => profile.platform));
  for (const platform of EXPECTED_PLATFORMS) {
    if (!platformSet.has(platform)) blockers.push(`missing_export_platform:${platform}`);
  }
  if (blockers.length === 0) checks.push("godot_export_expected_platforms_present");

  for (const profile of profiles) {
    if (profile.runnable) blockers.push(`export_profile_must_not_be_runnable:${profile.name}`);
    if (!profile.name.toLowerCase().includes("dev") || !profile.name.toLowerCase().includes("unsigned")) {
      blockers.push(`export_profile_not_marked_dev_unsigned:${profile.name}`);
    }
    if (!normalizePath(profile.exportPath).includes("build/exports/")) {
      blockers.push(`export_profile_path_outside_scaffold_exports:${profile.name}`);
    }
    if (/prod(?:uction)?/i.test(profile.name) || /prod(?:uction)?/i.test(profile.exportPath)) {
      blockers.push(`export_profile_appears_production:${profile.name}`);
    }
  }
  if (!blockers.some((blocker) => blocker.startsWith("export_profile_"))) {
    checks.push("godot_export_profiles_are_dev_unsigned_scaffolds");
  }

  const unsafeSigningFields = collectUnsafeSigningFields(presets);
  blockers.push(...unsafeSigningFields.map((field) => `committed_signing_material:${field}`));
  if (unsafeSigningFields.length === 0 && !SECRET_VALUE_PATTERN.test(input.exportPresetsText)) {
    checks.push("godot_export_signing_material_absent");
  } else if (SECRET_VALUE_PATTERN.test(input.exportPresetsText)) {
    blockers.push("committed_secret_marker_in_export_presets");
  }

  const csharpFiles = input.projectFiles.filter((file) => file.extension === ".cs");
  if (csharpFiles.length > 0 || /dotnet|csharp|mono/i.test(input.projectFileText)) {
    blockers.push(`web_export_requires_gdscript_first_project:${csharpFiles.map((file) => file.path).join(",")}`);
  } else {
    checks.push("godot_web_export_gdscript_first");
  }

  if (profiles.length === EXPECTED_PLATFORMS.length) checks.push("godot_export_profile_count_matches_checklists");

  return finalizeReport({
    schemaVersion: "phase21.godot_export_readiness.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "passed" : "failed",
    checks,
    warnings,
    blockers,
    profiles,
  });
}

function toProfile(preset: ParsedPreset): Phase21GodotExportProfile {
  return {
    index: preset.index,
    name: preset.fields.name ?? "",
    platform: preset.fields.platform ?? "",
    runnable: parseGodotBoolean(preset.fields.runnable),
    exportPath: preset.fields.export_path ?? "",
    optionCount: Object.keys(preset.options).length,
    productionReady: false,
    productionBlocker: "platform_export_execution_signing_and_store_review_required",
  };
}

function parseGodotExportPresets(text: string): ParsedPreset[] {
  const presets = new Map<number, ParsedPreset>();
  let current: { index: number; section: "fields" | "options" } | undefined;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.length === 0 || line.startsWith(";") || line.startsWith("#")) continue;

    const sectionMatch = line.match(/^\[preset\.(\d+)(?:\.(options))?\]$/);
    if (sectionMatch) {
      const index = Number(sectionMatch[1]);
      if (!presets.has(index)) {
        presets.set(index, { index, fields: {}, options: {} });
      }
      current = {
        index,
        section: sectionMatch[2] === "options" ? "options" : "fields",
      };
      continue;
    }

    const keyValueMatch = line.match(/^([^=]+)=(.*)$/);
    if (!current || !keyValueMatch) continue;

    const preset = presets.get(current.index);
    if (!preset) continue;

    const key = keyValueMatch[1].trim();
    const value = parseGodotValue(keyValueMatch[2].trim());
    if (current.section === "options") {
      preset.options[key] = value;
    } else {
      preset.fields[key] = value;
    }
  }

  return Array.from(presets.values()).sort((a, b) => a.index - b.index);
}

function collectUnsafeSigningFields(presets: ParsedPreset[]): string[] {
  const unsafeFields: string[] = [];

  for (const preset of presets) {
    for (const [key, value] of Object.entries(preset.options)) {
      if (!SENSITIVE_OPTION_KEY_PATTERN.test(key)) continue;
      if (isEmptyOrDisabledValue(value)) continue;

      unsafeFields.push(`${preset.fields.name ?? `preset.${preset.index}`}:${key}`);
    }
  }

  return unsafeFields;
}

function parseGodotValue(value: string): string {
  if (value.startsWith('"') && value.endsWith('"')) return value.slice(1, -1);
  return value;
}

function parseGodotBoolean(value: string | undefined): boolean {
  return value === "true";
}

function isEmptyOrDisabledValue(value: string): boolean {
  return value === "" || value === "false" || value === "0";
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/");
}

function finalizeReport(report: Omit<Phase21GodotExportReadinessReport, "reportHash">): Phase21GodotExportReadinessReport {
  return {
    ...report,
    reportHash: computePhase21GodotExportReadinessReportHash(report),
  };
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex")}`;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalize(entry)]),
    );
  }
  return value;
}
