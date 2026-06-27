import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  computePhase18TelemetrySymbolArtifactHash,
  computePhase18TelemetrySymbolSourceMapHash,
} from "./phase18_admin_dashboard_model_20260521";
import { makeCrashGroupKey } from "./phase18_crash_grouping_service_20260521";
import {
  acceptTelemetryReport,
  validatePhase18TelemetryContextManifestHashes,
  type Phase18TelemetryReport,
} from "./phase18_telemetry_ingest_api_20260521";

export const PHASE18_CRASH_FAMILY_MATRIX_PATH =
  "content/telemetry-fixtures/phase18_crash_family_matrix_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const REQUIRED_FAMILIES = ["runtime", "rendering", "networking", "content", "privacy_redaction"] as const;
const REQUIRED_PLATFORMS = ["windows-dev", "android-dev", "web-dev"] as const;

export interface Phase18CrashFamilyMatrix {
  schemaVersion: "phase18.crash_family_matrix.v1";
  matrixId: string;
  authority: "LOCAL_CRASH_FAMILY_MATRIX_NOT_DEPLOYED_TELEMETRY";
  canonicalAuthority: false;
  settlementAuthority: false;
  validationPolicy: {
    requiresAcceptedTelemetry: boolean;
    requiresRuntimeHookSnapshot: boolean;
    requiresCrashFamilyCoverage: boolean;
    requiresSymbolSourceMapTargets: boolean;
    requiresUnsafeTelemetryRejection: boolean;
    clientCanUploadProductionTelemetry: boolean;
    clientCanSymbolicateRawStack: boolean;
    clientCanApprovePrivacy: boolean;
  };
  requiredFamilies: string[];
  requiredPlatforms: string[];
  crashCases: Phase18CrashFamilyCase[];
  symbolTargets: Phase18CrashFamilySymbolTarget[];
}

export interface Phase18CrashFamilyCase {
  caseId: string;
  family: string;
  expectedAccepted: boolean;
  requiresRuntimeHook: boolean;
  telemetryReport: Phase18TelemetryReport;
  fixtureHash: string;
}

export interface Phase18CrashFamilySymbolTarget {
  appVersion: string;
  platform: string;
  symbolArtifactHash: string;
  sourceMapHash: string;
  bundleHash: string;
  uploaded: boolean;
}

export interface Phase18CrashFamilyCaseResult {
  caseId: string;
  family: string;
  platform: string;
  accepted: boolean;
  expectedAccepted: boolean;
  groupKey?: string;
  passed: boolean;
  blockers: string[];
  checks: string[];
}

export interface Phase18CrashFamilyMatrixReport {
  schemaVersion: "phase18.crash_family_matrix_check.v1";
  authority: "non_canonical_crash_family_matrix_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  crashCaseCount: number;
  acceptedCaseCount: number;
  rejectedCaseCount: number;
  coveredFamilies: string[];
  coveredPlatforms: string[];
  missingFamilies: string[];
  missingPlatforms: string[];
  requiredSymbolTargets: string[];
  missingSymbolTargets: string[];
  caseResults: Phase18CrashFamilyCaseResult[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  matrixHash?: string;
  reportHash: string;
}

export function parsePhase18CrashFamilyMatrix(text: string): Phase18CrashFamilyMatrix {
  const parsed = JSON.parse(text) as Phase18CrashFamilyMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("crash_family_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase18CrashFamilyMatrix(
  matrix: Phase18CrashFamilyMatrix,
  matrixPath = PHASE18_CRASH_FAMILY_MATRIX_PATH,
): Phase18CrashFamilyMatrixReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = ["crash_family_matrix_is_local_fixture_only", "production_telemetry_ingest_required_for_live_crashes"];
  const crashCases = Array.isArray(matrix.crashCases) ? matrix.crashCases : [];
  const symbolTargets = Array.isArray(matrix.symbolTargets) ? matrix.symbolTargets : [];

  if (matrix.schemaVersion !== "phase18.crash_family_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_CRASH_FAMILY_MATRIX_NOT_DEPLOYED_TELEMETRY") blockers.push("matrix_authority_invalid");
  else checks.push("matrix_authority_non_canonical");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");

  if (matrix.validationPolicy?.requiresAcceptedTelemetry !== true) blockers.push("policy_missing_accepted_telemetry");
  if (matrix.validationPolicy?.requiresRuntimeHookSnapshot !== true) blockers.push("policy_missing_runtime_hook_snapshot");
  if (matrix.validationPolicy?.requiresCrashFamilyCoverage !== true) blockers.push("policy_missing_crash_family_coverage");
  if (matrix.validationPolicy?.requiresSymbolSourceMapTargets !== true) blockers.push("policy_missing_symbol_source_map_targets");
  if (matrix.validationPolicy?.requiresUnsafeTelemetryRejection !== true) blockers.push("policy_missing_unsafe_telemetry_rejection");
  if (matrix.validationPolicy?.clientCanUploadProductionTelemetry !== false) blockers.push("policy_allows_client_production_upload");
  if (matrix.validationPolicy?.clientCanSymbolicateRawStack !== false) blockers.push("policy_allows_client_raw_stack_symbolication");
  if (matrix.validationPolicy?.clientCanApprovePrivacy !== false) blockers.push("policy_allows_client_privacy_approval");

  const caseResults = crashCases.map(evaluateCrashCase);
  const acceptedResults = caseResults.filter((result) => result.accepted);
  const rejectedResults = caseResults.filter((result) => !result.accepted);
  const coveredFamilies = [...new Set(acceptedResults.map((result) => result.family))].sort();
  const coveredPlatforms = [...new Set(acceptedResults.map((result) => result.platform))].sort();
  const requiredFamilies = matrix.requiredFamilies?.length ? matrix.requiredFamilies : [...REQUIRED_FAMILIES];
  const requiredPlatforms = matrix.requiredPlatforms?.length ? matrix.requiredPlatforms : [...REQUIRED_PLATFORMS];
  const missingFamilies = requiredFamilies.filter((family) => !coveredFamilies.includes(family));
  const missingPlatforms = requiredPlatforms.filter((platform) => !coveredPlatforms.includes(platform));
  if (missingFamilies.length > 0) blockers.push("matrix_missing_required_crash_families");
  else checks.push("matrix_required_crash_families_present");
  if (missingPlatforms.length > 0) blockers.push("matrix_missing_required_platforms");
  else checks.push("matrix_required_platforms_present");
  if (!caseResults.some((result) => !result.accepted && !result.expectedAccepted && result.passed)) {
    blockers.push("matrix_missing_unsafe_telemetry_rejection_case");
  } else {
    checks.push("unsafe_telemetry_rejection_case_present");
  }
  if (caseResults.some((result) => result.checks.includes("runtime_hook_snapshot_present"))) {
    checks.push("runtime_hook_snapshot_coverage_present");
  } else {
    blockers.push("matrix_missing_runtime_hook_snapshot_case");
  }

  const requiredSymbolTargets = [
    ...new Set(acceptedResults.map((result) => `${appVersionForResult(crashCases, result.caseId)}|${result.platform}`)),
  ].sort();
  const missingSymbolTargets: string[] = [];
  for (const target of requiredSymbolTargets) {
    const symbolTarget = symbolTargets.find((item) => `${item.appVersion}|${item.platform}` === target);
    if (!symbolTarget) {
      missingSymbolTargets.push(target);
      continue;
    }
    if (!symbolTarget.uploaded) blockers.push(`symbol_target_not_uploaded:${target}`);
    if (!SHA256_PATTERN.test(symbolTarget.symbolArtifactHash)) blockers.push(`symbol_artifact_hash_invalid:${target}`);
    else if (symbolTarget.symbolArtifactHash !== computePhase18CrashFamilySymbolArtifactHash(symbolTarget)) {
      blockers.push(`symbol_artifact_hash_mismatch:${target}`);
    }
    if (!SHA256_PATTERN.test(symbolTarget.sourceMapHash)) blockers.push(`source_map_hash_invalid:${target}`);
    else if (symbolTarget.sourceMapHash !== computePhase18CrashFamilySourceMapHash(symbolTarget)) {
      blockers.push(`source_map_hash_mismatch:${target}`);
    }
    if (!SHA256_PATTERN.test(symbolTarget.bundleHash)) blockers.push(`bundle_hash_invalid:${target}`);
    else if (symbolTarget.bundleHash !== computePhase18CrashFamilyBundleHash(symbolTarget)) {
      blockers.push(`bundle_hash_mismatch:${target}`);
    }
  }
  if (missingSymbolTargets.length > 0) blockers.push("matrix_missing_symbol_targets");
  else if (requiredSymbolTargets.length > 0) checks.push("symbol_source_map_targets_present");

  for (const result of caseResults) {
    if (!result.passed) blockers.push(...result.blockers.map((blocker) => `${result.caseId}:${blocker}`));
  }
  if (crashCases.length === 0) blockers.push("matrix_crash_cases_missing");
  for (const item of crashCases) {
    if (!SHA256_PATTERN.test(item.fixtureHash)) blockers.push(`case_fixture_hash_invalid:${item.caseId || "missing_id"}`);
    else if (item.fixtureHash !== computePhase18CrashFamilyCaseHash(item)) {
      blockers.push(`case_fixture_hash_mismatch:${item.caseId || "missing_id"}`);
    }
  }

  const uniqueBlockers = [...new Set(blockers)];
  return finalizePhase18CrashFamilyMatrixReport({
    schemaVersion: "phase18.crash_family_matrix_check.v1",
    authority: "non_canonical_crash_family_matrix_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    crashCaseCount: crashCases.length,
    acceptedCaseCount: acceptedResults.length,
    rejectedCaseCount: rejectedResults.length,
    coveredFamilies,
    coveredPlatforms,
    missingFamilies,
    missingPlatforms,
    requiredSymbolTargets,
    missingSymbolTargets,
    caseResults,
    blockers: uniqueBlockers,
    warnings,
    checks: [...new Set(checks)],
    matrixHash: stableHash(matrix),
  });
}

export async function runPhase18CrashFamilyMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase18CrashFamilyMatrixReport> {
  const options = parseArgs(argv);
  const matrixPath = options.matrixPath ?? PHASE18_CRASH_FAMILY_MATRIX_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const matrix = parsePhase18CrashFamilyMatrix(await readText(matrixPath));
    const report = evaluatePhase18CrashFamilyMatrix(matrix, matrixPath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 18 crash family matrix ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase18CrashFamilyMatrixReport({
      schemaVersion: "phase18.crash_family_matrix_check.v1",
      authority: "non_canonical_crash_family_matrix_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      matrixPath,
      crashCaseCount: 0,
      acceptedCaseCount: 0,
      rejectedCaseCount: 0,
      coveredFamilies: [],
      coveredPlatforms: [],
      missingFamilies: [...REQUIRED_FAMILIES],
      missingPlatforms: [...REQUIRED_PLATFORMS],
      requiredSymbolTargets: [],
      missingSymbolTargets: [],
      caseResults: [],
      blockers: [`crash_family_matrix_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 crash family matrix failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function evaluateCrashCase(item: Phase18CrashFamilyCase): Phase18CrashFamilyCaseResult {
  const blockers: string[] = [];
  const checks: string[] = [];
  const accepted = acceptTelemetryReport(item.telemetryReport);
  const contextHashErrors = validatePhase18TelemetryContextManifestHashes(item.telemetryReport);
  if (contextHashErrors.length === 0) checks.push("telemetry_context_manifest_hashes_verified");
  else blockers.push(...contextHashErrors);
  const platform = stringContext(item.telemetryReport.context, "platform") ?? "unknown";
  if (accepted.accepted !== item.expectedAccepted) {
    blockers.push(`telemetry_acceptance_mismatch:${accepted.errors.join("|")}`);
  } else {
    checks.push("telemetry_acceptance_expectation_met");
  }
  if (item.expectedAccepted && accepted.accepted) {
    checks.push("accepted_telemetry_privacy_safe");
  }
  if (!item.expectedAccepted && !accepted.accepted) {
    checks.push("unsafe_telemetry_rejected");
  }
  if (item.requiresRuntimeHook) {
    if (stringContext(item.telemetryReport.context, "runtime_hook_schema") === "phase18.godot_crash_hook_smoke.v1") {
      checks.push("runtime_hook_snapshot_present");
    } else {
      blockers.push("runtime_hook_snapshot_missing");
    }
  }
  const groupKey = accepted.accepted
    ? makeCrashGroupKey({
        classification: item.telemetryReport.classification,
        appVersion: stringContext(item.telemetryReport.context, "app_version") ?? "unknown",
        canonManifestHash: stringContext(item.telemetryReport.context, "canon_manifest_hash"),
        guiManifestHash: stringContext(item.telemetryReport.context, "gui_manifest_hash"),
        normalizedStack: stringContext(item.telemetryReport.context, "normalized_stack"),
      })
    : undefined;
  return {
    caseId: item.caseId || "missing_case_id",
    family: item.family || "missing_family",
    platform,
    accepted: accepted.accepted,
    expectedAccepted: item.expectedAccepted,
    groupKey,
    passed: blockers.length === 0,
    blockers,
    checks,
  };
}

function appVersionForResult(crashCases: readonly Phase18CrashFamilyCase[], caseId: string): string {
  const match = crashCases.find((item) => item.caseId === caseId);
  return stringContext(match?.telemetryReport.context ?? {}, "app_version") ?? "unknown";
}

function stringContext(context: Record<string, unknown>, key: string): string | undefined {
  const value = context[key];
  return typeof value === "string" && value.trim() ? value : undefined;
}

function parseArgs(argv: string[]): { matrixPath?: string; outPath?: string; pretty: boolean } {
  const parsed: { matrixPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--matrix") parsed.matrixPath = requireValue(argv, ++index, "--matrix");
    else if (arg === "--out") parsed.outPath = requireValue(argv, ++index, "--out");
    else if (arg === "--pretty") parsed.pretty = true;
    else throw new Error(`unknown_argument:${arg}`);
  }
  return parsed;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value) throw new Error(`missing_value:${flag}`);
  return value;
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableStringify(value)).digest("hex")}`;
}

export function computePhase18CrashFamilyCaseHash(item: Phase18CrashFamilyCase): string {
  const { fixtureHash: _fixtureHash, ...unsignedCase } = item;
  return stableHash(unsignedCase);
}

export function computePhase18CrashFamilyMatrixReportHash(
  report: Phase18CrashFamilyMatrixReport | Omit<Phase18CrashFamilyMatrixReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase18CrashFamilyMatrixReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase18CrashFamilyMatrixReport(
  report: Omit<Phase18CrashFamilyMatrixReport, "reportHash">,
): Phase18CrashFamilyMatrixReport {
  return {
    ...report,
    reportHash: computePhase18CrashFamilyMatrixReportHash(report),
  };
}

export function computePhase18CrashFamilySourceMapHash(target: Phase18CrashFamilySymbolTarget): string {
  return computePhase18TelemetrySymbolSourceMapHash({
    appVersion: target.appVersion,
    platform: target.platform,
    artifactHash: target.symbolArtifactHash,
    sourceMapHash: target.sourceMapHash,
    uploaded: target.uploaded,
  });
}

export function computePhase18CrashFamilySymbolArtifactHash(target: Phase18CrashFamilySymbolTarget): string {
  return computePhase18TelemetrySymbolArtifactHash({
    appVersion: target.appVersion,
    platform: target.platform,
    artifactHash: target.symbolArtifactHash,
    sourceMapHash: target.sourceMapHash,
    uploaded: target.uploaded,
  });
}

export function computePhase18CrashFamilyBundleHash(target: Phase18CrashFamilySymbolTarget): string {
  return stableHash({
    schemaVersion: "phase18.crash_family_bundle_ref.v1",
    appVersion: target.appVersion,
    platform: target.platform,
    sourceMapHash: target.sourceMapHash,
    uploaded: target.uploaded,
  });
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, nested]) => `${JSON.stringify(key)}:${stableStringify(nested)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase18CrashFamilyMatrixCli().then((report) => {
    if (report.status !== "passed") process.exitCode = 1;
  });
}
