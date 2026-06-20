import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import {
  buildPhase21GodotWebBrowserSmokeReport,
  computePhase21GodotWebBrowserSmokeReportHash,
  runPlaywrightBrowserSmoke,
  type Phase21GodotWebBrowserPageSmoke,
  type Phase21GodotWebBrowserSmokeIo,
  type Phase21GodotWebBrowserSmokeReport,
  type Phase21GodotWebBrowserSmokeRunInput,
} from "./phase21_godot_web_browser_smoke_cli_20260605";
import {
  startStaticGodotWebServer,
  type Phase21GodotWebSmokeServer,
} from "./phase21_godot_web_export_smoke_cli_20260605";

export interface Phase21GodotWebBrowserMatrixConfig {
  schemaVersion: "phase21.godot_web_browser_matrix_config.v1";
  authority: "LOCAL_BROWSER_MATRIX_NOT_DEVICE_LAB_OR_PLATFORM_APPROVAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  policy: {
    requiresAtLeastTwoBrowserFamilies: boolean;
    requiresLocalBrowserOnlyBoundary: boolean;
    realDeviceApprovalExternal: boolean;
  };
  profiles: Phase21GodotWebBrowserMatrixProfile[];
}

export interface Phase21GodotWebBrowserMatrixProfile {
  profileId: string;
  browserFamily: "chromium" | "edge" | "firefox" | "webkit" | "other";
  executablePath: string;
  enabled: boolean;
  required: boolean;
  timeoutMs?: number;
}

export interface Phase21GodotWebBrowserMatrixProfileResult {
  profileId: string;
  browserFamily: Phase21GodotWebBrowserMatrixProfile["browserFamily"];
  status: Phase21GodotWebBrowserSmokeReport["status"];
  reportHash: string;
  pageHash?: string;
  checkCount: number;
  blockers: string[];
  warnings: string[];
}

export interface Phase21GodotWebBrowserMatrixSmokeReport {
  schemaVersion: "phase21.godot_web_browser_matrix_smoke.v1";
  authority: "non_canonical_godot_web_browser_matrix_smoke";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  status: "passed" | "blocked" | "failed";
  exportReportPath: string;
  matrixConfigPath: string;
  enabledProfileCount: number;
  requiredProfileCount: number;
  passedProfileCount: number;
  failedProfileCount: number;
  coveredBrowserFamilies: Phase21GodotWebBrowserMatrixProfile["browserFamily"][];
  profileResults: Phase21GodotWebBrowserMatrixProfileResult[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  matrixSmokeHash: string;
  reportHash: string;
}

export interface Phase21GodotWebBrowserMatrixSmokeIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  startServer(root: string, host: string, port: number): Promise<Phase21GodotWebSmokeServer>;
  runBrowserSmoke(input: Phase21GodotWebBrowserSmokeRunInput): Promise<Phase21GodotWebBrowserPageSmoke>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  exportReportPath?: string;
  matrixConfigPath?: string;
  outputPath?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run release:godot-web-browser-matrix -- --export-report <godot-export.json> --matrix <browser-matrix.json> [--out <report.json>] [--pretty]",
  "",
  "Runs configured local desktop browser smoke profiles against a Godot Web export without granting device-lab, store, release, canon, or settlement authority.",
].join("\n");

const EXTERNAL_EVIDENCE_REQUIRED = [
  "real_device_browser_matrix_smoke",
  "mobile_device_lab_execution",
  "platform_policy_review",
  "signed_or_notarized_release_artifact",
  "store_or_distribution_approval",
  "production_release_approval",
] as const;

export async function runPhase21GodotWebBrowserMatrixSmokeCli(
  args: readonly string[],
  io: Phase21GodotWebBrowserMatrixSmokeIo = nodeIo,
): Promise<Phase21GodotWebBrowserMatrixSmokeReport> {
  const parsed = parseArgs(args);
  const report = await buildPhase21GodotWebBrowserMatrixSmokeReport(
    {
      exportReportPath: parsed.exportReportPath,
      matrixConfigPath: parsed.matrixConfigPath,
    },
    io,
  );
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 Godot Web browser matrix smoke ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21GodotWebBrowserMatrixSmokeReport(
  input: { exportReportPath?: string; matrixConfigPath?: string },
  io: Pick<Phase21GodotWebBrowserMatrixSmokeIo, "readText" | "startServer" | "runBrowserSmoke">,
): Promise<Phase21GodotWebBrowserMatrixSmokeReport> {
  const exportReportPath = normalizePath(input.exportReportPath ?? "");
  const matrixConfigPath = normalizePath(input.matrixConfigPath ?? "");
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "godot_web_browser_matrix_is_local_desktop_smoke_not_real_device_lab",
    "signed_platform_artifacts_and_platform_approval_remain_external",
  ];

  if (!exportReportPath) blockers.push("godot_export_report_path_missing");
  if (!matrixConfigPath) blockers.push("browser_matrix_config_path_missing");
  if (blockers.length > 0) return finalizeReport(baseReport(exportReportPath, matrixConfigPath, checks, blockers, warnings));

  let config: Phase21GodotWebBrowserMatrixConfig | undefined;
  try {
    config = parsePhase21GodotWebBrowserMatrixConfig(await io.readText(matrixConfigPath));
    checks.push("browser_matrix_config_loaded");
  } catch (error) {
    blockers.push(`browser_matrix_config_unreadable:${messageFromError(error)}`);
  }
  if (!config) return finalizeReport(baseReport(exportReportPath, matrixConfigPath, checks, blockers, warnings));

  validateConfig(config, checks, blockers);
  const enabledProfiles = config.profiles.filter((profile) => profile.enabled);
  const profileResults: Phase21GodotWebBrowserMatrixProfileResult[] = [];
  const smokeIo: Pick<Phase21GodotWebBrowserSmokeIo, "readText" | "startServer" | "runBrowserSmoke"> = {
    readText: io.readText,
    startServer: io.startServer,
    runBrowserSmoke: io.runBrowserSmoke,
  };

  for (const profile of enabledProfiles) {
    const profileBlockers = validateProfile(profile);
    if (profileBlockers.length > 0) {
      profileResults.push({
        profileId: profile.profileId,
        browserFamily: profile.browserFamily,
        status: "blocked",
        reportHash: stableHash({ profile, profileBlockers }),
        checkCount: 0,
        blockers: profileBlockers,
        warnings,
      });
      continue;
    }

    const smokeReport = await buildPhase21GodotWebBrowserSmokeReport(
      {
        exportReportPath,
        browserExecutablePath: profile.executablePath,
        timeoutMs: profile.timeoutMs,
      },
      smokeIo,
    );
    profileResults.push({
      profileId: profile.profileId,
      browserFamily: profile.browserFamily,
      status: smokeReport.status,
      reportHash: smokeReport.reportHash,
      pageHash: smokeReport.page ? stableHash(smokeReport.page) : undefined,
      checkCount: smokeReport.checks.length,
      blockers: smokeReport.blockers,
      warnings: smokeReport.warnings,
    });
    if (smokeReport.reportHash !== computePhase21GodotWebBrowserSmokeReportHash(smokeReport)) {
      blockers.push(`browser_profile_report_hash_mismatch:${profile.profileId}`);
    } else {
      checks.push(`browser_profile_report_hash_verified:${profile.profileId}`);
    }
  }

  const coveredBrowserFamilies = [...new Set(profileResults.filter((result) => result.status === "passed").map((result) => result.browserFamily))].sort();
  const requiredProfiles = enabledProfiles.filter((profile) => profile.required);
  const failedRequiredProfiles = profileResults.filter((result) => {
    const profile = enabledProfiles.find((candidate) => candidate.profileId === result.profileId);
    return profile?.required === true && result.status !== "passed";
  });
  const passedProfileCount = profileResults.filter((result) => result.status === "passed").length;
  const failedProfileCount = profileResults.filter((result) => result.status === "failed").length;

  if (enabledProfiles.length === 0) blockers.push("browser_matrix_enabled_profiles_missing");
  else checks.push("browser_matrix_enabled_profiles_present");
  if (requiredProfiles.length === 0) blockers.push("browser_matrix_required_profiles_missing");
  else checks.push("browser_matrix_required_profiles_present");
  if (failedRequiredProfiles.length > 0) {
    for (const result of failedRequiredProfiles) blockers.push(`browser_matrix_required_profile_not_passed:${result.profileId}`);
  } else if (requiredProfiles.length > 0) {
    checks.push("browser_matrix_required_profiles_passed");
  }
  if (config.policy.requiresAtLeastTwoBrowserFamilies && coveredBrowserFamilies.length < 2) {
    blockers.push("browser_matrix_two_browser_families_missing");
  } else if (config.policy.requiresAtLeastTwoBrowserFamilies) {
    checks.push("browser_matrix_two_browser_families_covered");
  }

  const uniqueBlockers = [...new Set(blockers)].sort();
  return finalizeReport({
    ...baseReport(exportReportPath, matrixConfigPath, checks, uniqueBlockers, warnings),
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    enabledProfileCount: enabledProfiles.length,
    requiredProfileCount: requiredProfiles.length,
    passedProfileCount,
    failedProfileCount,
    coveredBrowserFamilies,
    profileResults,
  });
}

export function parsePhase21GodotWebBrowserMatrixConfig(text: string): Phase21GodotWebBrowserMatrixConfig {
  const parsed = JSON.parse(text) as Phase21GodotWebBrowserMatrixConfig;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("browser_matrix_config_not_object");
  return parsed;
}

export function computePhase21GodotWebBrowserMatrixSmokeHash(
  report:
    | Phase21GodotWebBrowserMatrixSmokeReport
    | Omit<Phase21GodotWebBrowserMatrixSmokeReport, "matrixSmokeHash" | "reportHash">,
): string {
  const { matrixSmokeHash: _matrixSmokeHash, reportHash: _reportHash, ...payload } =
    report as Phase21GodotWebBrowserMatrixSmokeReport;
  return stableHash(payload);
}

export function computePhase21GodotWebBrowserMatrixSmokeReportHash(
  report:
    | Phase21GodotWebBrowserMatrixSmokeReport
    | Omit<Phase21GodotWebBrowserMatrixSmokeReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...payload } = report as Phase21GodotWebBrowserMatrixSmokeReport;
  return stableHash(payload);
}

function validateConfig(config: Phase21GodotWebBrowserMatrixConfig, checks: string[], blockers: string[]): void {
  if (config.schemaVersion !== "phase21.godot_web_browser_matrix_config.v1") blockers.push("browser_matrix_config_schema_invalid");
  else checks.push("browser_matrix_config_schema_valid");
  if (config.authority !== "LOCAL_BROWSER_MATRIX_NOT_DEVICE_LAB_OR_PLATFORM_APPROVAL") {
    blockers.push("browser_matrix_config_authority_invalid");
  } else {
    checks.push("browser_matrix_config_authority_local_only");
  }
  if (config.canonicalAuthority !== false) blockers.push("browser_matrix_config_claims_canonical_authority");
  else checks.push("browser_matrix_config_non_canonical");
  if (config.settlementAuthority !== false) blockers.push("browser_matrix_config_claims_settlement_authority");
  else checks.push("browser_matrix_config_non_settlement");
  if (config.releaseApprovalAuthority !== false) blockers.push("browser_matrix_config_claims_release_approval_authority");
  else checks.push("browser_matrix_config_not_release_approval");
  if (config.policy?.requiresLocalBrowserOnlyBoundary !== true) blockers.push("browser_matrix_policy_missing_local_only_boundary");
  if (config.policy?.realDeviceApprovalExternal !== true) blockers.push("browser_matrix_policy_missing_real_device_boundary");
  if (!Array.isArray(config.profiles)) blockers.push("browser_matrix_profiles_missing");
}

function validateProfile(profile: Phase21GodotWebBrowserMatrixProfile): string[] {
  const blockers: string[] = [];
  if (!profile.profileId || !/^[a-z0-9][a-z0-9._-]{2,63}$/.test(profile.profileId)) {
    blockers.push(`browser_profile_id_invalid:${profile.profileId ?? "<missing>"}`);
  }
  if (!["chromium", "edge", "firefox", "webkit", "other"].includes(profile.browserFamily)) {
    blockers.push(`browser_profile_family_invalid:${profile.profileId}`);
  }
  if (!profile.executablePath || profile.executablePath.includes("://")) {
    blockers.push(`browser_profile_executable_path_invalid:${profile.profileId}`);
  }
  if (profile.timeoutMs !== undefined && (!Number.isSafeInteger(profile.timeoutMs) || profile.timeoutMs <= 0)) {
    blockers.push(`browser_profile_timeout_invalid:${profile.profileId}`);
  }
  return blockers;
}

function baseReport(
  exportReportPath: string,
  matrixConfigPath: string,
  checks: string[],
  blockers: string[],
  warnings: string[],
): Omit<Phase21GodotWebBrowserMatrixSmokeReport, "matrixSmokeHash" | "reportHash"> {
  return {
    schemaVersion: "phase21.godot_web_browser_matrix_smoke.v1",
    authority: "non_canonical_godot_web_browser_matrix_smoke",
    canonicalAuthority: false,
    settlementAuthority: false,
    releaseApprovalAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    exportReportPath,
    matrixConfigPath,
    enabledProfileCount: 0,
    requiredProfileCount: 0,
    passedProfileCount: 0,
    failedProfileCount: 0,
    coveredBrowserFamilies: [],
    profileResults: [],
    checks,
    blockers,
    warnings,
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };
}

function finalizeReport(
  report: Omit<Phase21GodotWebBrowserMatrixSmokeReport, "matrixSmokeHash" | "reportHash">,
): Phase21GodotWebBrowserMatrixSmokeReport {
  const withMatrixHash = {
    ...report,
    matrixSmokeHash: computePhase21GodotWebBrowserMatrixSmokeHash(report),
  };
  return {
    ...withMatrixHash,
    reportHash: computePhase21GodotWebBrowserMatrixSmokeReportHash(withMatrixHash),
  };
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--export-report") parsed.exportReportPath = value;
    else if (arg === "--matrix") parsed.matrixConfigPath = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index += 1;
  }
  return parsed;
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/");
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
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class CliUsageError extends Error {}

const nodeIo: Phase21GodotWebBrowserMatrixSmokeIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  startServer: startStaticGodotWebServer,
  runBrowserSmoke: runPlaywrightBrowserSmoke,
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21GodotWebBrowserMatrixSmokeCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
