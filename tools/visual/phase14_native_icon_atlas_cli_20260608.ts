import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE14_NATIVE_ICON_ATLAS_PATH = "content/visual-fixtures/phase14_native_icon_atlas_20260608.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE14_REQUIRED_ICON_CONCEPTS = [
  "safe_zone",
  "hostile_zone",
  "hardcore_zone",
  "bounty",
  "contraband",
  "at_risk",
  "secure_storage",
  "corpse_escrow",
  "ghost_guardian",
  "canonical",
  "proposal",
] as const;

export interface Phase14NativeIconAtlas {
  schemaVersion: "phase14.native_icon_atlas.v1";
  atlasId: string;
  authority: "LOCAL_NATIVE_ICON_ATLAS_NOT_FINAL_ART";
  canonicalAuthority: false;
  settlementAuthority: false;
  finalArtAuthority: false;
  assetStatus: "local_native_review_asset";
  sourceManifestRef: string;
  assetPackId: string;
  styleFamily: string;
  displayPolicy: {
    requiresIconLabelText: boolean;
    colorOnlyIndicatorsAllowed: boolean;
    requiresTooltip: boolean;
    requiresHighContrastToken: boolean;
    finalArtApprovalRequired: boolean;
    clientCanApplyGameplayAuthority: boolean;
    clientCanSettleVisualState: boolean;
  };
  externalBoundaries: string[];
  icons: Phase14NativeIconRecord[];
}

export interface Phase14NativeIconRecord {
  concept: string;
  iconKey: string;
  motif: string;
  shapeTokens: string[];
  semanticColor: string;
  labelKey: string;
  tooltipKey: string;
  accessibilityLabel: string;
  displayRule: "icon_plus_label_plus_tooltip_not_color_only";
  reviewStatus: "local_native_review_asset";
  reviewRequirements: string[];
  iconHash: string;
}

export function computePhase14NativeIconHash(icon: Phase14NativeIconRecord): string {
  const { iconHash: _ignored, ...unsignedIcon } = icon;
  return stableHash(unsignedIcon);
}

export interface Phase14NativeIconAtlasReport {
  schemaVersion: "phase14.native_icon_atlas_check.v1";
  authority: "non_canonical_native_icon_atlas_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "ready_for_visual_review" | "blocked" | "failed";
  atlasPath?: string;
  atlasId?: string;
  iconCount: number;
  coveredConcepts: string[];
  missingConcepts: string[];
  duplicateConcepts: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  reportHash: string;
  atlasHash?: string;
}

const EXPECTED_ICON_KEYS = Object.fromEntries(
  PHASE14_REQUIRED_ICON_CONCEPTS.map((concept) => [concept, `icon_${concept}`]),
) as Record<(typeof PHASE14_REQUIRED_ICON_CONCEPTS)[number], string>;

export function parsePhase14NativeIconAtlas(text: string): Phase14NativeIconAtlas {
  const parsed = JSON.parse(text) as Phase14NativeIconAtlas;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("native_icon_atlas_json_not_object");
  }
  return parsed;
}

export function evaluatePhase14NativeIconAtlas(
  atlas: Phase14NativeIconAtlas,
  atlasPath = PHASE14_NATIVE_ICON_ATLAS_PATH,
): Phase14NativeIconAtlasReport {
  const blockers: string[] = [];
  const warnings = ["native_icon_atlas_is_local_review_evidence_not_final_art_approval"];
  const checks: string[] = [];
  const icons = Array.isArray(atlas.icons) ? atlas.icons : [];

  if (atlas.schemaVersion !== "phase14.native_icon_atlas.v1") blockers.push("atlas_schema_invalid");
  else checks.push("native_icon_atlas_schema_valid");
  if (atlas.authority !== "LOCAL_NATIVE_ICON_ATLAS_NOT_FINAL_ART") blockers.push("atlas_authority_invalid");
  else checks.push("native_icon_atlas_not_final_art_authority");
  if (atlas.canonicalAuthority !== false) blockers.push("atlas_claims_canonical_authority");
  else checks.push("native_icon_atlas_non_canonical");
  if (atlas.settlementAuthority !== false) blockers.push("atlas_claims_settlement_authority");
  else checks.push("native_icon_atlas_non_settlement");
  if (atlas.finalArtAuthority !== false) blockers.push("atlas_claims_final_art_authority");
  else checks.push("native_icon_atlas_not_final_art");
  if (atlas.assetStatus !== "local_native_review_asset") blockers.push("atlas_asset_status_not_reviewable");
  if (atlas.sourceManifestRef !== "content/visual-fixtures/dev_visual_style_manifest_phase14_20260521.json") {
    blockers.push("atlas_source_manifest_ref_invalid");
  }
  if (atlas.assetPackId !== "dev_ui_icons_phase14") blockers.push("atlas_asset_pack_id_invalid");

  if (atlas.displayPolicy?.requiresIconLabelText !== true) blockers.push("display_policy_missing_icon_label_text");
  if (atlas.displayPolicy?.colorOnlyIndicatorsAllowed !== false) blockers.push("atlas_policy_allows_color_only");
  if (atlas.displayPolicy?.requiresTooltip !== true) blockers.push("display_policy_missing_tooltips");
  if (atlas.displayPolicy?.requiresHighContrastToken !== true) blockers.push("display_policy_missing_high_contrast_tokens");
  if (atlas.displayPolicy?.finalArtApprovalRequired !== true) blockers.push("display_policy_missing_final_art_boundary");
  if (atlas.displayPolicy?.clientCanApplyGameplayAuthority !== false) blockers.push("display_policy_allows_gameplay_authority");
  if (atlas.displayPolicy?.clientCanSettleVisualState !== false) blockers.push("display_policy_allows_visual_settlement");

  for (const boundary of [
    "final_art_approval_required",
    "platform_visual_review_required",
    "real_device_accessibility_review_required",
    "signed_platform_exports_required",
  ]) {
    if (!atlas.externalBoundaries?.includes(boundary)) blockers.push(`external_boundary_missing:${boundary}`);
  }

  const coveredConcepts = icons.map((icon) => icon.concept).filter(Boolean).sort();
  const missingConcepts = PHASE14_REQUIRED_ICON_CONCEPTS.filter((concept) => !coveredConcepts.includes(concept));
  const duplicateConcepts = findDuplicates(icons.map((icon) => icon.concept));
  if (missingConcepts.length > 0) blockers.push("atlas_missing_required_icon_concepts");
  else checks.push("native_icon_atlas_all_required_concepts_present");
  if (duplicateConcepts.length > 0) blockers.push("native_icon_atlas_duplicate_concepts");

  for (const icon of icons) {
    const prefix = `icon:${icon.concept || "missing_concept"}`;
    if (!icon.concept?.trim()) blockers.push(`${prefix}:concept_missing`);
    if (!icon.iconKey?.startsWith("icon_")) blockers.push(`${prefix}:icon_key_invalid`);
    if (isRequiredConcept(icon.concept) && icon.iconKey !== EXPECTED_ICON_KEYS[icon.concept]) {
      blockers.push("icon_registry_key_mismatch");
    }
    if (!icon.motif?.trim()) blockers.push(`${prefix}:motif_missing`);
    if (!Array.isArray(icon.shapeTokens) || icon.shapeTokens.length < 2) blockers.push(`${prefix}:shape_tokens_missing`);
    if (!icon.semanticColor?.trim()) blockers.push(`${prefix}:semantic_color_missing`);
    if (!icon.labelKey?.startsWith("phase14.icon.")) blockers.push(`${prefix}:label_key_invalid`);
    if (!icon.tooltipKey?.startsWith("phase14.icon.")) blockers.push(`${prefix}:tooltip_key_invalid`);
    if (!icon.accessibilityLabel?.trim()) blockers.push(`${prefix}:accessibility_label_missing`);
    if (icon.displayRule !== "icon_plus_label_plus_tooltip_not_color_only") blockers.push("entry_display_rule_missing");
    if (icon.reviewStatus !== "local_native_review_asset") blockers.push("entry_review_status_not_local_native");
    if (!icon.reviewRequirements?.includes("final_art_approval_required")) blockers.push(`${prefix}:final_art_review_missing`);
    if (!icon.reviewRequirements?.includes("real_device_accessibility_review_required")) {
      blockers.push(`${prefix}:accessibility_review_missing`);
    }
    if (!SHA256_PATTERN.test(icon.iconHash ?? "")) blockers.push(`${prefix}:icon_hash_invalid`);
    else {
      const expectedIconHash = computePhase14NativeIconHash(icon);
      if (icon.iconHash !== expectedIconHash) blockers.push(`${prefix}:icon_hash_mismatch`);
    }
  }
  if (icons.every((icon) => icon.labelKey && icon.tooltipKey && icon.accessibilityLabel)) {
    checks.push("native_icon_atlas_icon_label_text_not_color_only");
  }
  if (icons.every((icon) => icon.displayRule === "icon_plus_label_plus_tooltip_not_color_only")) {
    checks.push("native_icon_atlas_display_rules_verified");
  }
  if (icons.every((icon) => Array.isArray(icon.shapeTokens) && icon.shapeTokens.length >= 2)) {
    checks.push("native_icon_atlas_shape_tokens_present");
  }
  if (icons.every((icon) => icon.reviewRequirements?.includes("final_art_approval_required"))) {
    checks.push("native_icon_atlas_final_art_boundary_present");
  }

  const uniqueBlockers = [...new Set(blockers)];
  return finalizePhase14NativeIconAtlasReport({
    schemaVersion: "phase14.native_icon_atlas_check.v1",
    authority: "non_canonical_native_icon_atlas_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "ready_for_visual_review" : "blocked",
    atlasPath,
    atlasId: atlas.atlasId,
    iconCount: icons.length,
    coveredConcepts,
    missingConcepts,
    duplicateConcepts,
    blockers: uniqueBlockers,
    warnings,
    checks: [...new Set(checks)],
    atlasHash: stableHash(atlas),
  });
}

export function computePhase14NativeIconAtlasReportHash(
  report: Phase14NativeIconAtlasReport | Omit<Phase14NativeIconAtlasReport, "reportHash">,
): string {
  const payload = structuredClone(report) as Record<string, unknown>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase14NativeIconAtlasReport(
  report: Omit<Phase14NativeIconAtlasReport, "reportHash">,
): Phase14NativeIconAtlasReport {
  return {
    ...report,
    reportHash: computePhase14NativeIconAtlasReportHash(report),
  };
}

export async function runPhase14NativeIconAtlasCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase14NativeIconAtlasReport> {
  const input = parseArgs(argv);
  const atlasPath = input.atlasPath ?? PHASE14_NATIVE_ICON_ATLAS_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const report = evaluatePhase14NativeIconAtlas(parsePhase14NativeIconAtlas(await readText(atlasPath)), atlasPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "ready_for_visual_review") {
      stderr(`Phase 14 native icon atlas ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase14NativeIconAtlasReport({
      schemaVersion: "phase14.native_icon_atlas_check.v1",
      authority: "non_canonical_native_icon_atlas_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      atlasPath,
      iconCount: 0,
      coveredConcepts: [],
      missingConcepts: [...PHASE14_REQUIRED_ICON_CONCEPTS],
      duplicateConcepts: [],
      blockers: [`native_icon_atlas_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 14 native icon atlas failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function parseArgs(argv: string[]): { atlasPath?: string; outPath?: string; pretty: boolean } {
  const input: { atlasPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--atlas") input.atlasPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run visual:native-icon-atlas -- [--atlas atlas.json] [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return Array.from(duplicates).sort();
}

function isRequiredConcept(concept: string): concept is (typeof PHASE14_REQUIRED_ICON_CONCEPTS)[number] {
  return PHASE14_REQUIRED_ICON_CONCEPTS.includes(concept as (typeof PHASE14_REQUIRED_ICON_CONCEPTS)[number]);
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(stableJson(value))).digest("hex")}`;
}

function stableJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => stableJson(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, stableJson(entry)]),
    );
  }
  return value;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase14NativeIconAtlasCli().then((report) => {
    process.exitCode = report.status === "ready_for_visual_review" ? 0 : 2;
  });
}
