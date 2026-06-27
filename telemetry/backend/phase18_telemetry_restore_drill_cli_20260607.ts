import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase18TelemetryPrivacyTriage,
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

export const PHASE18_TELEMETRY_RESTORE_FIXTURE_PATH =
  "content/telemetry-fixtures/phase18_telemetry_restore_fixture_20260607.json";

export interface Phase18TelemetryRestoreFixture {
  schemaVersion: "phase18.telemetry_restore_fixture.v1";
  authority: "LOCAL_TELEMETRY_RESTORE_FIXTURE_NOT_PRODUCTION_RESTORE";
  canonicalAuthority: false;
  settlementAuthority: false;
  policy: {
    requiresAcceptedTelemetry: boolean;
    requiresPrivacyRequestQueue: boolean;
    performsProductionRestore: false;
    performsLiveDeletion: false;
    performsLiveExport: false;
  };
  operations: Phase18TelemetryPrivacyOperations;
  retentionPolicy?: Phase18RetentionPolicy;
  privacyRequests: Phase18TelemetryPrivacyRequest[];
  dashboardFilter?: Phase18TelemetryDashboardFilter;
  generatedAtUnix?: number;
  expectedReportIds?: string[];
  records: Phase18TelemetryTriageReport[];
}

export interface Phase18TelemetryRestoreDrillReport {
  schemaVersion: "phase18.telemetry_restore_drill_report.v1";
  authority: "non_canonical_telemetry_restore_drill";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  fixturePath?: string;
  restoredRecordCount: number;
  acceptedReportCount: number;
  rejectedReportCount: number;
  privacyRequestCount: number;
  developerExportEntryCount: number;
  restoredReportIds: string[];
  privacyRequestTicketIds: string[];
  reportHash: string;
  restoreDrillHash?: string;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export function parsePhase18TelemetryRestoreFixture(text: string): Phase18TelemetryRestoreFixture {
  const parsed = JSON.parse(text) as Phase18TelemetryRestoreFixture;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("telemetry_restore_json_not_object");
  return parsed;
}

export function computePhase18TelemetryRestoreDrillReportHash(
  report: Phase18TelemetryRestoreDrillReport | Omit<Phase18TelemetryRestoreDrillReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase18TelemetryRestoreDrillReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function evaluatePhase18TelemetryRestoreDrill(
  fixture: Phase18TelemetryRestoreFixture,
  fixturePath = PHASE18_TELEMETRY_RESTORE_FIXTURE_PATH,
): Phase18TelemetryRestoreDrillReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "telemetry_restore_drill_is_local_only",
    "production_telemetry_store_required_for_live_restore",
    "legal_privacy_approval_required_for_production_deletion_or_export",
  ];

  if (fixture.schemaVersion !== "phase18.telemetry_restore_fixture.v1") blockers.push("telemetry_restore_schema_invalid");
  else checks.push("telemetry_restore_schema_valid");
  if (fixture.authority !== "LOCAL_TELEMETRY_RESTORE_FIXTURE_NOT_PRODUCTION_RESTORE") {
    blockers.push("telemetry_restore_authority_invalid");
  } else {
    checks.push("telemetry_restore_fixture_non_canonical");
  }
  if (fixture.canonicalAuthority !== false) blockers.push("telemetry_restore_claims_canonical_authority");
  if (fixture.settlementAuthority !== false) blockers.push("telemetry_restore_claims_settlement_authority");
  if (fixture.policy?.requiresAcceptedTelemetry !== true) blockers.push("telemetry_restore_policy_missing_accepted_telemetry");
  if (fixture.policy?.requiresPrivacyRequestQueue !== true) blockers.push("telemetry_restore_policy_missing_privacy_queue");
  if (fixture.policy?.performsProductionRestore !== false) blockers.push("telemetry_restore_policy_allows_production_restore");
  if (fixture.policy?.performsLiveDeletion !== false) blockers.push("telemetry_restore_policy_allows_live_deletion");
  if (fixture.policy?.performsLiveExport !== false) blockers.push("telemetry_restore_policy_allows_live_export");
  if (!Array.isArray(fixture.records) || fixture.records.length === 0) blockers.push("telemetry_restore_records_missing");
  if (!Array.isArray(fixture.privacyRequests) || fixture.privacyRequests.length === 0) blockers.push("telemetry_restore_privacy_request_queue_missing");
  let telemetryContextHashChecked = false;
  for (const record of Array.isArray(fixture.records) ? fixture.records : []) {
    const contextHashErrors = validatePhase18TelemetryContextManifestHashes(record);
    if (contextHashErrors.length > 0) {
      blockers.push(...contextHashErrors.map((error) => `telemetry_restore_record_context_hash:${record.reportId}:${error}`));
    } else {
      telemetryContextHashChecked = true;
    }
  }
  if (telemetryContextHashChecked) checks.push("telemetry_restore_context_manifest_hashes_verified");

  const restoredReportIds = (fixture.records ?? []).map((record) => record.reportId).sort();
  const duplicateIds = restoredReportIds.filter((id, index) => restoredReportIds.indexOf(id) !== index);
  if (duplicateIds.length > 0) blockers.push("telemetry_restore_duplicate_report_ids");
  for (const expectedId of fixture.expectedReportIds ?? []) {
    if (!restoredReportIds.includes(expectedId)) blockers.push(`telemetry_restore_expected_report_missing:${expectedId}`);
  }

  let acceptedReportCount = 0;
  let rejectedReportCount = 0;
  let developerExportEntryCount = 0;
  const privacyRequestTicketIds: string[] = [];
  const triageBlockers: string[] = [];
  const triageChecks: string[] = [];
  const triageWarnings: string[] = [];
  for (const request of fixture.privacyRequests ?? []) {
    const triage = evaluatePhase18TelemetryPrivacyTriage({
      reports: fixture.records ?? [],
      operations: fixture.operations,
      dashboardFilter: fixture.dashboardFilter,
      retentionPolicy: fixture.retentionPolicy ?? defaultPhase18RetentionPolicy,
      privacyRequest: request,
      generatedAtUnix: fixture.generatedAtUnix,
    });
    acceptedReportCount = Math.max(acceptedReportCount, triage.acceptedReportCount);
    rejectedReportCount = Math.max(rejectedReportCount, triage.rejectedReportCount);
    developerExportEntryCount = Math.max(developerExportEntryCount, triage.developerTriageExport.entries.length);
    if (triage.privacyRequestTicket) privacyRequestTicketIds.push(triage.privacyRequestTicket.requestId);
    triageBlockers.push(...triage.blockers.map((blocker) => `triage:${sanitizeDiagnostic(blocker)}`));
    triageChecks.push(...triage.checks.map(sanitizeDiagnostic));
    triageWarnings.push(...triage.warnings.map(sanitizeDiagnostic));
  }

  checks.push(...triageChecks);
  warnings.push(...triageWarnings);
  blockers.push(...triageBlockers);
  if (acceptedReportCount === (fixture.records ?? []).length && acceptedReportCount > 0) checks.push("telemetry_restore_records_accepted");
  else blockers.push("telemetry_restore_accepted_count_mismatch");
  if (developerExportEntryCount > 0) checks.push("telemetry_restore_developer_export_rebuilt");
  else blockers.push("telemetry_restore_developer_export_empty");
  if (privacyRequestTicketIds.length === (fixture.privacyRequests ?? []).length && privacyRequestTicketIds.length > 0) {
    checks.push("telemetry_restore_privacy_queue_rebuilt");
  } else {
    blockers.push("telemetry_restore_privacy_queue_not_rebuilt");
  }

  const serializedReportSet = JSON.stringify({ records: fixture.records, privacyRequests: fixture.privacyRequests }).toLowerCase();
  for (const marker of ["private_key", "seed phrase", "mnemonic", "bearer ", "auth token", "access token"]) {
    if (serializedReportSet.includes(marker)) blockers.push("telemetry_restore_sensitive_marker_detected:[REDACTED_SECRET_MARKER]");
  }

  const uniqueBlockers = [...new Set(blockers)].sort();
  const uniqueChecks = [...new Set(checks)].sort();
  const uniqueWarnings = [...new Set(warnings)].sort();
  const sortedPrivacyRequestTicketIds = privacyRequestTicketIds.sort();
  return finalizeReport({
    schemaVersion: "phase18.telemetry_restore_drill_report.v1",
    authority: "non_canonical_telemetry_restore_drill",
    canonicalAuthority: false,
    settlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "blocked",
    fixturePath,
    restoredRecordCount: (fixture.records ?? []).length,
    acceptedReportCount,
    rejectedReportCount,
    privacyRequestCount: (fixture.privacyRequests ?? []).length,
    developerExportEntryCount,
    restoredReportIds,
    privacyRequestTicketIds: sortedPrivacyRequestTicketIds,
    restoreDrillHash:
      uniqueBlockers.length === 0
        ? stableHash({ restoredReportIds, privacyRequestTicketIds: sortedPrivacyRequestTicketIds, developerExportEntryCount })
        : undefined,
    checks: uniqueChecks,
    blockers: uniqueBlockers,
    warnings: uniqueWarnings,
  });
}

export async function runPhase18TelemetryRestoreDrillCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase18TelemetryRestoreDrillReport> {
  const options = parseArgs(argv);
  const fixturePath = options.fixturePath ?? PHASE18_TELEMETRY_RESTORE_FIXTURE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const fixture = parsePhase18TelemetryRestoreFixture(await readText(fixturePath));
    const report = evaluatePhase18TelemetryRestoreDrill(fixture, fixturePath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") stderr(`Phase 18 telemetry restore drill ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizeReport({
      schemaVersion: "phase18.telemetry_restore_drill_report.v1",
      authority: "non_canonical_telemetry_restore_drill",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "failed",
      fixturePath,
      restoredRecordCount: 0,
      acceptedReportCount: 0,
      rejectedReportCount: 0,
      privacyRequestCount: 0,
      developerExportEntryCount: 0,
      restoredReportIds: [],
      privacyRequestTicketIds: [],
      checks: [],
      blockers: [`telemetry_restore_drill_failed:${messageFromError(error)}`],
      warnings: [],
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 telemetry restore drill failed: ${messageFromError(error)}\n`);
    return report;
  }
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
      throw new Error("usage: npm run telemetry:restore-drill -- --fixture <restore.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function finalizeReport(
  report: Omit<Phase18TelemetryRestoreDrillReport, "reportHash">,
): Phase18TelemetryRestoreDrillReport {
  return {
    ...report,
    reportHash: computePhase18TelemetryRestoreDrillReportHash(report),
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
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}

function sanitizeDiagnostic(value: string): string {
  return value
    .replaceAll("private_key", "[REDACTED_SECRET_MARKER]")
    .replaceAll("seed phrase", "[REDACTED_SECRET_MARKER]")
    .replaceAll("mnemonic", "[REDACTED_SECRET_MARKER]")
    .replaceAll("bearer", "[REDACTED_SECRET_MARKER]")
    .replaceAll("auth token", "[REDACTED_SECRET_MARKER]");
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase18TelemetryRestoreDrillCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
