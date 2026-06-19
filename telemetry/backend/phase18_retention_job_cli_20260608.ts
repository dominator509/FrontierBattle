import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { type Phase18GroupedCrashSummary } from "./phase18_admin_dashboard_model_20260521";
import {
  defaultPhase18RetentionPolicy,
  type Phase18RetentionPolicy,
} from "./phase18_telemetry_retention_policy_20260521";
import { acceptTelemetryReport } from "./phase18_telemetry_ingest_api_20260521";
import type {
  Phase18TelemetryPrivacyOperations,
  Phase18TelemetryTriageReport,
} from "./phase18_telemetry_privacy_triage_gate_20260525";

export const PHASE18_RETENTION_JOB_FIXTURE_PATH =
  "content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json";

export interface Phase18RetentionJobFixture {
  schemaVersion: "phase18.retention_job_fixture.v1";
  authority: "LOCAL_TELEMETRY_RETENTION_JOB_FIXTURE_NOT_PRODUCTION_EXECUTION";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  generatedAtUnix: number;
  policy: {
    requiresRetentionJobConfigured: boolean;
    performsProductionDeletion: false;
    performsLiveStorageMutation: false;
  };
  operations: Phase18TelemetryPrivacyOperations;
  retentionPolicy?: Phase18RetentionPolicy;
  rawReports: Phase18TelemetryTriageReport[];
  groupedSummaries: Phase18GroupedCrashSummary[];
  expectedRawPurgeReportIds: string[];
  expectedExpiredGroupKeys: string[];
}

export interface Phase18RetentionJobAction {
  actionType: "retain_raw_report" | "purge_raw_keep_sanitized_summary" | "retain_grouped_summary" | "expire_grouped_summary";
  targetId: string;
  reason: string;
  cutoffUnix: number;
  observedUnix: number;
  actionHash: string;
}

export interface Phase18RetentionDeletionTombstone {
  targetKind: "raw_report";
  reportId: string;
  deletedAtUnix: number;
  reason: "retention_policy_raw_report_expired";
  tombstoneHash: string;
}

export interface Phase18RetentionJobReport {
  schemaVersion: "phase18.retention_job_report.v1";
  authority: "non_canonical_local_telemetry_retention_job";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  status: "ready_for_local_retention_review" | "blocked" | "failed";
  fixturePath?: string;
  generatedAtUnix: number;
  rawRetentionCutoffUnix: number;
  groupedSummaryCutoffUnix: number;
  rawReportCount: number;
  groupedSummaryCount: number;
  acceptedRawReportCount: number;
  rejectedRawReportCount: number;
  rawPurgeCandidateCount: number;
  retainedRawReportCount: number;
  rawTombstoneCount: number;
  groupedExpiredCount: number;
  groupedRetainedCount: number;
  rawReportActions: Phase18RetentionJobAction[];
  groupedSummaryActions: Phase18RetentionJobAction[];
  retentionTombstones: Phase18RetentionDeletionTombstone[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  reportHash: string;
  retentionJobHash?: string;
}

interface ParsedArgs {
  fixturePath?: string;
  outPath?: string;
  pretty: boolean;
}

const SECONDS_PER_DAY = 86_400;
const EXTERNAL_EVIDENCE_REQUIRED = [
  "deployed_telemetry_store",
  "live_retention_job_execution_log",
  "production_scheduler_worker_identity",
  "production_backup_before_retention_delete",
  "production_privacy_legal_approval",
  "production_security_approval",
] as const;

export function parsePhase18RetentionJobFixture(text: string): Phase18RetentionJobFixture {
  const parsed = JSON.parse(text) as Phase18RetentionJobFixture;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("retention_job_fixture_not_object");
  return parsed;
}

export function computePhase18RetentionJobReportHash(
  report: Phase18RetentionJobReport | Omit<Phase18RetentionJobReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase18RetentionJobReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function buildPhase18RetentionJobReport(
  fixture: Phase18RetentionJobFixture,
  fixturePath = PHASE18_RETENTION_JOB_FIXTURE_PATH,
): Phase18RetentionJobReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "retention_job_is_local_fixture_only",
    "production_telemetry_store_required_for_live_retention_execution",
    "legal_privacy_approval_required_for_production_retention",
    "retention_job_does_not_delete_live_records",
  ];
  const retentionPolicy = fixture.retentionPolicy ?? defaultPhase18RetentionPolicy;

  if (fixture.schemaVersion !== "phase18.retention_job_fixture.v1") blockers.push("retention_job_fixture_schema_invalid");
  else checks.push("retention_job_fixture_schema_valid");
  if (fixture.authority !== "LOCAL_TELEMETRY_RETENTION_JOB_FIXTURE_NOT_PRODUCTION_EXECUTION") {
    blockers.push("retention_job_fixture_authority_invalid");
  } else {
    checks.push("retention_job_fixture_authority_non_canonical");
  }
  if (fixture.canonicalAuthority !== false) blockers.push("retention_job_claims_canonical_authority");
  else checks.push("retention_job_fixture_non_canonical");
  if (fixture.settlementAuthority !== false) blockers.push("retention_job_claims_settlement_authority");
  else checks.push("retention_job_fixture_non_settlement");
  if (fixture.productionTelemetryAuthority !== false) blockers.push("retention_job_claims_production_telemetry_authority");
  else checks.push("retention_job_fixture_not_production_telemetry");
  if (fixture.policy?.requiresRetentionJobConfigured !== true) blockers.push("retention_job_policy_missing_retention_job");
  if (fixture.policy?.performsProductionDeletion !== false) blockers.push("retention_job_policy_allows_production_deletion");
  else checks.push("retention_job_production_deletion_disabled");
  if (fixture.policy?.performsLiveStorageMutation !== false) blockers.push("retention_job_policy_allows_live_storage_mutation");
  else checks.push("retention_job_no_live_storage_mutation");
  if (fixture.operations?.retentionJobConfigured !== true) blockers.push("retention_job_operation_not_configured");
  else checks.push("retention_job_configured");
  evaluateRetentionPolicy(retentionPolicy, checks, blockers);

  const rawReports = Array.isArray(fixture.rawReports) ? fixture.rawReports : [];
  const groupedSummaries = Array.isArray(fixture.groupedSummaries) ? fixture.groupedSummaries : [];
  if (rawReports.length === 0) blockers.push("retention_job_raw_reports_missing");
  if (groupedSummaries.length === 0) blockers.push("retention_job_grouped_summaries_missing");

  const rejectedRawReports = rawReports.filter((report) => acceptTelemetryReport(report).accepted === false);
  const acceptedRawReports = rawReports.length - rejectedRawReports.length;
  if (rejectedRawReports.length > 0) blockers.push("retention_job_raw_reports_rejected_by_privacy_gate");
  else checks.push("retention_job_raw_reports_privacy_accepted");

  const rawRetentionCutoffUnix = fixture.generatedAtUnix - retentionPolicy.rawReportDays * SECONDS_PER_DAY;
  const groupedSummaryCutoffUnix = fixture.generatedAtUnix - retentionPolicy.groupedSummaryDays * SECONDS_PER_DAY;
  const rawReportActions = rawReports
    .map((report) => buildRawReportAction(report, rawRetentionCutoffUnix))
    .sort((left, right) => left.targetId.localeCompare(right.targetId));
  const groupedSummaryActions = groupedSummaries
    .map((summary) => buildGroupedSummaryAction(summary, groupedSummaryCutoffUnix))
    .sort((left, right) => left.targetId.localeCompare(right.targetId));
  const retentionTombstones = rawReportActions
    .filter((action) => action.actionType === "purge_raw_keep_sanitized_summary")
    .map((action) => buildTombstone(action, fixture.generatedAtUnix));
  if (rawReportActions.some((action) => action.actionType === "purge_raw_keep_sanitized_summary")) {
    checks.push("retention_job_raw_purge_candidates_built");
  }
  if (groupedSummaryActions.some((action) => action.actionType === "expire_grouped_summary")) {
    checks.push("retention_job_grouped_expiration_candidates_built");
  }
  if (retentionTombstones.length > 0) checks.push("retention_job_tombstones_built");
  assertExpectedIds(
    fixture.expectedRawPurgeReportIds,
    rawReportActions
      .filter((action) => action.actionType === "purge_raw_keep_sanitized_summary")
      .map((action) => action.targetId),
    "retention_job_expected_raw_purge_ids_drift",
    blockers,
  );
  assertExpectedIds(
    fixture.expectedExpiredGroupKeys,
    groupedSummaryActions
      .filter((action) => action.actionType === "expire_grouped_summary")
      .map((action) => action.targetId),
    "retention_job_expected_group_expiration_keys_drift",
    blockers,
  );

  const uniqueBlockers = [...new Set(blockers)].sort();
  const uniqueChecks = [...new Set(checks)].sort();
  const uniqueWarnings = [...new Set(warnings)].sort();
  const withoutHash = {
    schemaVersion: "phase18.retention_job_report.v1" as const,
    authority: "non_canonical_local_telemetry_retention_job" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    productionTelemetryAuthority: false as const,
    status: uniqueBlockers.length === 0 ? "ready_for_local_retention_review" as const : "blocked" as const,
    fixturePath,
    generatedAtUnix: fixture.generatedAtUnix,
    rawRetentionCutoffUnix,
    groupedSummaryCutoffUnix,
    rawReportCount: rawReports.length,
    groupedSummaryCount: groupedSummaries.length,
    acceptedRawReportCount: acceptedRawReports,
    rejectedRawReportCount: rejectedRawReports.length,
    rawPurgeCandidateCount: rawReportActions.filter((action) => action.actionType === "purge_raw_keep_sanitized_summary")
      .length,
    retainedRawReportCount: rawReportActions.filter((action) => action.actionType === "retain_raw_report").length,
    rawTombstoneCount: retentionTombstones.length,
    groupedExpiredCount: groupedSummaryActions.filter((action) => action.actionType === "expire_grouped_summary").length,
    groupedRetainedCount: groupedSummaryActions.filter((action) => action.actionType === "retain_grouped_summary").length,
    rawReportActions,
    groupedSummaryActions,
    retentionTombstones,
    checks: uniqueChecks,
    blockers: uniqueBlockers,
    warnings: uniqueWarnings,
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };

  return finalizeReport({
    ...withoutHash,
    retentionJobHash: uniqueBlockers.length === 0 ? stableHash(withoutHash) : undefined,
  });
}

export async function runPhase18RetentionJobCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase18RetentionJobReport> {
  const options = parseArgs(argv);
  const fixturePath = options.fixturePath ?? PHASE18_RETENTION_JOB_FIXTURE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const fixture = parsePhase18RetentionJobFixture(await readText(fixturePath));
    const report = buildPhase18RetentionJobReport(fixture, fixturePath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "ready_for_local_retention_review") {
      stderr(`Phase 18 retention job ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report: Phase18RetentionJobReport = failedReport(fixturePath, messageFromError(error));
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 retention job failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function evaluateRetentionPolicy(policy: Phase18RetentionPolicy, checks: string[], blockers: string[]): void {
  if (policy.rawReportDays > 0 && policy.rawReportDays <= 30) checks.push("retention_job_raw_retention_limited");
  else blockers.push("retention_job_raw_retention_not_limited");
  if (policy.groupedSummaryDays >= policy.rawReportDays) checks.push("retention_job_grouped_summary_retention_configured");
  else blockers.push("retention_job_grouped_summary_retention_shorter_than_raw");
  if (policy.allowUserDeletionRequest) checks.push("retention_job_user_deletion_request_allowed");
  else blockers.push("retention_job_user_deletion_request_disabled");
  if (policy.publishSanitizedIncidentReportsOnly) checks.push("retention_job_sanitized_publication_only");
  else blockers.push("retention_job_allows_raw_publication");
}

function buildRawReportAction(report: Phase18TelemetryTriageReport, cutoffUnix: number): Phase18RetentionJobAction {
  const expired = report.receivedAtUnix < cutoffUnix;
  const action = {
    actionType: expired ? "purge_raw_keep_sanitized_summary" as const : "retain_raw_report" as const,
    targetId: report.reportId,
    reason: expired ? "raw_report_older_than_policy_cutoff" : "raw_report_within_policy_window",
    cutoffUnix,
    observedUnix: report.receivedAtUnix,
  };
  return {
    ...action,
    actionHash: stableHash(action),
  };
}

function buildGroupedSummaryAction(summary: Phase18GroupedCrashSummary, cutoffUnix: number): Phase18RetentionJobAction {
  const expired = summary.lastSeenUnix < cutoffUnix;
  const action = {
    actionType: expired ? "expire_grouped_summary" as const : "retain_grouped_summary" as const,
    targetId: summary.groupKey,
    reason: expired ? "grouped_summary_older_than_policy_cutoff" : "grouped_summary_within_policy_window",
    cutoffUnix,
    observedUnix: summary.lastSeenUnix,
  };
  return {
    ...action,
    actionHash: stableHash(action),
  };
}

function buildTombstone(action: Phase18RetentionJobAction, deletedAtUnix: number): Phase18RetentionDeletionTombstone {
  const tombstone = {
    targetKind: "raw_report" as const,
    reportId: action.targetId,
    deletedAtUnix,
    reason: "retention_policy_raw_report_expired" as const,
  };
  return {
    ...tombstone,
    tombstoneHash: stableHash(tombstone),
  };
}

function failedReport(fixturePath: string, message: string): Phase18RetentionJobReport {
  return finalizeReport({
    schemaVersion: "phase18.retention_job_report.v1",
    authority: "non_canonical_local_telemetry_retention_job",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionTelemetryAuthority: false,
    status: "failed",
    fixturePath,
    generatedAtUnix: 0,
    rawRetentionCutoffUnix: 0,
    groupedSummaryCutoffUnix: 0,
    rawReportCount: 0,
    groupedSummaryCount: 0,
    acceptedRawReportCount: 0,
    rejectedRawReportCount: 0,
    rawPurgeCandidateCount: 0,
    retainedRawReportCount: 0,
    rawTombstoneCount: 0,
    groupedExpiredCount: 0,
    groupedRetainedCount: 0,
    rawReportActions: [],
    groupedSummaryActions: [],
    retentionTombstones: [],
    checks: [],
    blockers: [`retention_job_failed:${message}`],
    warnings: [],
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  });
}

function finalizeReport(report: Omit<Phase18RetentionJobReport, "reportHash">): Phase18RetentionJobReport {
  return {
    ...report,
    reportHash: computePhase18RetentionJobReportHash(report),
  };
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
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
      throw new Error("usage: npm run telemetry:retention-job -- --fixture <retention.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function assertExpectedIds(
  expected: string[] | undefined,
  actual: string[],
  blocker: string,
  blockers: string[],
): void {
  if (!Array.isArray(expected)) {
    blockers.push(blocker);
    return;
  }
  const normalizedExpected = [...expected].sort();
  const normalizedActual = [...actual].sort();
  if (JSON.stringify(normalizedExpected) !== JSON.stringify(normalizedActual)) blockers.push(blocker);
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

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase18RetentionJobCli().catch((error) => {
    process.stderr.write(`${messageFromError(error)}\n`);
    process.exitCode = 1;
  });
}
