import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase18TelemetryPrivacyTriage,
  type Phase18PrivacyRequestTicket,
  type Phase18TelemetryPrivacyOperations,
  type Phase18TelemetryPrivacyRequest,
  type Phase18TelemetryTriageReport,
} from "./phase18_telemetry_privacy_triage_gate_20260525";
import {
  defaultPhase18RetentionPolicy,
  type Phase18RetentionPolicy,
} from "./phase18_telemetry_retention_policy_20260521";
import { type Phase18TelemetryDashboardFilter } from "./phase18_admin_dashboard_model_20260521";
import { validatePhase18TelemetryContextManifestHashes } from "./phase18_telemetry_ingest_api_20260521";

export const PHASE18_PRIVACY_REQUEST_FIXTURE_PATH =
  "content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json";

export interface Phase18PrivacyRequestInput {
  schemaVersion: "phase18.privacy_request_input.v1";
  authority: "LOCAL_PRIVACY_REQUEST_FIXTURE_NOT_PRODUCTION_OPERATION";
  canonicalAuthority: false;
  settlementAuthority: false;
  policy: {
    requiresAcceptedTelemetry: boolean;
    requiresDocumentedDeletionExportProcess: boolean;
    performsLiveDeletion: false;
    performsLiveExport: false;
  };
  reports: Phase18TelemetryTriageReport[];
  operations: Phase18TelemetryPrivacyOperations;
  privacyRequest: Phase18TelemetryPrivacyRequest;
  retentionPolicy?: Phase18RetentionPolicy;
  dashboardFilter?: Phase18TelemetryDashboardFilter;
  generatedAtUnix?: number;
}

export interface Phase18PrivacyRequestReport {
  schemaVersion: "phase18.privacy_request_report.v1";
  authority: "non_canonical_privacy_request_operator_fixture";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "ready_for_local_privacy_request" | "blocked" | "failed";
  fixturePath?: string;
  requestTicket?: Phase18PrivacyRequestTicket;
  acceptedReportCount: number;
  rejectedReportCount: number;
  matchedReportCount: number;
  matchedReportIds: string[];
  developerExportEntryCount: number;
  blockers: string[];
  warnings: string[];
  checks: string[];
  requestHash?: string;
  reportHash: string;
}

export function parsePhase18PrivacyRequestInput(text: string): Phase18PrivacyRequestInput {
  const parsed = JSON.parse(text) as Phase18PrivacyRequestInput;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("privacy_request_json_not_object");
  }
  return parsed;
}

export function evaluatePhase18PrivacyRequest(
  input: Phase18PrivacyRequestInput,
  fixturePath = PHASE18_PRIVACY_REQUEST_FIXTURE_PATH,
): Phase18PrivacyRequestReport {
  const blockers: string[] = [];
  const warnings = [
    "privacy_request_fixture_is_local_only",
    "production_telemetry_store_required_for_live_deletion_or_export",
    "legal_privacy_approval_required_for_production_processing",
  ];
  const checks: string[] = [];

  if (input.schemaVersion !== "phase18.privacy_request_input.v1") blockers.push("privacy_request_schema_invalid");
  else checks.push("privacy_request_schema_valid");
  if (input.authority !== "LOCAL_PRIVACY_REQUEST_FIXTURE_NOT_PRODUCTION_OPERATION") {
    blockers.push("privacy_request_authority_invalid");
  } else {
    checks.push("privacy_request_authority_non_canonical");
  }
  if (input.canonicalAuthority !== false) blockers.push("privacy_request_claims_canonical_authority");
  else checks.push("privacy_request_non_canonical");
  if (input.settlementAuthority !== false) blockers.push("privacy_request_claims_settlement_authority");
  else checks.push("privacy_request_non_settlement");
  if (input.policy?.requiresAcceptedTelemetry !== true) blockers.push("policy_missing_accepted_telemetry_requirement");
  if (input.policy?.requiresDocumentedDeletionExportProcess !== true) {
    blockers.push("policy_missing_deletion_export_process_requirement");
  }
  if (input.policy?.performsLiveDeletion !== false) blockers.push("policy_allows_live_deletion_from_fixture");
  if (input.policy?.performsLiveExport !== false) blockers.push("policy_allows_live_export_from_fixture");
  if (!input.privacyRequest) blockers.push("privacy_request_missing");
  let telemetryContextHashChecked = false;
  for (const report of Array.isArray(input.reports) ? input.reports : []) {
    const contextHashErrors = validatePhase18TelemetryContextManifestHashes(report);
    if (contextHashErrors.length > 0) {
      blockers.push(
        ...contextHashErrors.map((error) => `privacy_request_report_context_hash:${report.reportId}:${error}`),
      );
    } else {
      telemetryContextHashChecked = true;
    }
  }
  if (telemetryContextHashChecked) checks.push("privacy_request_telemetry_context_manifest_hashes_verified");

  const triage = evaluatePhase18TelemetryPrivacyTriage({
    reports: Array.isArray(input.reports) ? input.reports : [],
    operations: input.operations,
    dashboardFilter: input.dashboardFilter,
    retentionPolicy: input.retentionPolicy ?? defaultPhase18RetentionPolicy,
    privacyRequest: input.privacyRequest,
    generatedAtUnix: input.generatedAtUnix,
  });

  checks.push(...triage.checks.map(sanitizeDiagnostic));
  warnings.push(...triage.warnings.map(sanitizeDiagnostic));
  blockers.push(...triage.blockers.map((blocker) => `triage:${sanitizeDiagnostic(blocker)}`));

  const subjectHash = input.privacyRequest?.subjectHash ?? "";
  const matchedReportIds = (Array.isArray(input.reports) ? input.reports : [])
    .filter((report) => report.submitterHash === subjectHash)
    .map((report) => report.reportId)
    .sort();
  if (matchedReportIds.length > 0) checks.push("privacy_request_subject_reports_matched");
  else blockers.push("privacy_request_subject_reports_missing");

  const uniqueBlockers = [...new Set(blockers)];
  const uniqueChecks = [...new Set(checks)];
  const uniqueWarnings = [...new Set(warnings)];
  const requestHash =
    input.privacyRequest && uniqueBlockers.length === 0
      ? stableHash({
          request: input.privacyRequest,
          matchedReportIds,
          developerExportEntryCount: triage.developerTriageExport.entries.length,
          ticket: triage.privacyRequestTicket,
        })
      : undefined;

  return finalizePhase18PrivacyRequestReport({
    schemaVersion: "phase18.privacy_request_report.v1",
    authority: "non_canonical_privacy_request_operator_fixture",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "ready_for_local_privacy_request" : "blocked",
    fixturePath,
    requestTicket: triage.privacyRequestTicket,
    acceptedReportCount: triage.acceptedReportCount,
    rejectedReportCount: triage.rejectedReportCount,
    matchedReportCount: matchedReportIds.length,
    matchedReportIds,
    developerExportEntryCount: triage.developerTriageExport.entries.length,
    blockers: uniqueBlockers,
    warnings: uniqueWarnings,
    checks: uniqueChecks,
    requestHash,
  });
}

export async function runPhase18PrivacyRequestCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase18PrivacyRequestReport> {
  const options = parseArgs(argv);
  const fixturePath = options.fixturePath ?? PHASE18_PRIVACY_REQUEST_FIXTURE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const input = parsePhase18PrivacyRequestInput(await readText(fixturePath));
    const report = evaluatePhase18PrivacyRequest(input, fixturePath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "ready_for_local_privacy_request") {
      stderr(`Phase 18 privacy request ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase18PrivacyRequestReport({
      schemaVersion: "phase18.privacy_request_report.v1",
      authority: "non_canonical_privacy_request_operator_fixture",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      fixturePath,
      acceptedReportCount: 0,
      rejectedReportCount: 0,
      matchedReportCount: 0,
      matchedReportIds: [],
      developerExportEntryCount: 0,
      blockers: [`privacy_request_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 privacy request failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function computePhase18PrivacyRequestReportHash(
  report: Phase18PrivacyRequestReport | Omit<Phase18PrivacyRequestReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase18PrivacyRequestReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase18PrivacyRequestReport(
  report: Omit<Phase18PrivacyRequestReport, "reportHash">,
): Phase18PrivacyRequestReport {
  return {
    ...report,
    reportHash: computePhase18PrivacyRequestReportHash(report),
  };
}

function parseArgs(argv: string[]): { fixturePath?: string; outPath?: string; pretty: boolean } {
  const parsed: { fixturePath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--fixture") {
      parsed.fixturePath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run telemetry:privacy-request -- --fixture <request.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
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

function sanitizeDiagnostic(value: string): string {
  return value
    .replaceAll("private_key", "[REDACTED_SECRET_MARKER]")
    .replaceAll("seed phrase", "[REDACTED_SECRET_MARKER]")
    .replaceAll("mnemonic", "[REDACTED_SECRET_MARKER]")
    .replaceAll("bearer", "[REDACTED_SECRET_MARKER]")
    .replaceAll("auth token", "[REDACTED_SECRET_MARKER]");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase18PrivacyRequestCli().then((report) => {
    process.exitCode = report.status === "ready_for_local_privacy_request" ? 0 : 2;
  });
}
