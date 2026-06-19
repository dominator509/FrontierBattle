import { createHash } from "crypto";
import {
  sortByImpact,
  type Phase18GroupedCrashSummary,
  type Phase18TelemetryDashboardFilter,
} from "./phase18_admin_dashboard_model_20260521";
import { makeCrashGroupKey } from "./phase18_crash_grouping_service_20260521";
import {
  defaultPhase18RetentionPolicy,
  type Phase18RetentionPolicy,
} from "./phase18_telemetry_retention_policy_20260521";
import {
  acceptTelemetryReport,
  type Phase18TelemetryReport,
  type Phase18TelemetrySeverity,
} from "./phase18_telemetry_ingest_api_20260521";

const NON_CANONICAL_AUTHORITY = "non_canonical_telemetry_privacy_triage";

export const PHASE18_TELEMETRY_PRIVACY_TRIAGE_REQUIRED_CONTROLS = [
  "report_ingestion",
  "privacy_notice",
  "telemetry_category_list",
  "redaction_pipeline",
  "offline_queue_behavior",
  "retention_periods",
  "deletion_export_process",
  "attachment_consent",
  "separate_environment_endpoints",
  "no_client_telemetry_secrets",
  "abuse_spam_throttling",
  "admin_access_logging",
  "crash_symbol_handling",
] as const;

const SEVERITY_RANK: Record<Phase18TelemetrySeverity, number> = {
  info: 0,
  warning: 1,
  error: 2,
  critical: 3,
  fatal: 4,
};

export type Phase18TelemetryPrivacyTriageStatus = "ready_for_local_triage" | "blocked";
export type Phase18PrivacyRequestType = "deletion" | "export";

export interface Phase18TelemetryTriageReport extends Phase18TelemetryReport {
  reportId: string;
  receivedAtUnix: number;
  submitterHash?: string;
}

export interface Phase18TelemetryPrivacyOperations {
  privacyNoticePublished: boolean;
  telemetryCategoryListPublished: boolean;
  redactionPipelineEnabled: boolean;
  offlineQueueBehaviorDocumented: boolean;
  deletionExportProcessDocumented: boolean;
  attachmentConsentRequired: boolean;
  environmentEndpointsSeparated: boolean;
  clientTelemetrySecretsAbsent: boolean;
  abuseSpamThrottlingConfigured: boolean;
  adminAccessLoggingConfigured: boolean;
  crashSymbolHandlingConfigured: boolean;
  retentionJobConfigured: boolean;
}

export interface Phase18TelemetryPrivacyRequest {
  requestId: string;
  requestType: Phase18PrivacyRequestType;
  subjectHash: string;
  requestedAtUnix: number;
}

export interface Phase18TelemetryPrivacyTriageInput {
  reports: readonly Phase18TelemetryTriageReport[];
  operations: Phase18TelemetryPrivacyOperations;
  dashboardFilter?: Phase18TelemetryDashboardFilter;
  retentionPolicy?: Phase18RetentionPolicy;
  privacyRequest?: Phase18TelemetryPrivacyRequest;
  generatedAtUnix?: number;
}

export interface Phase18TelemetryContextSummary {
  appVersion?: string;
  engineVersion?: string;
  protocolVersion?: string;
  buildChannel?: string;
  chainNetwork?: string;
  canonManifestHash?: string;
  guiManifestHash?: string;
  worldCheckpoint?: string;
  lastZoneId?: string;
  contentPackId?: string;
  contentPackStatus?: string;
  modStatus?: string;
  onChain?: boolean;
  topFailingModule?: string;
  attachmentCount: number;
  hasReproSteps: boolean;
}

export interface Phase18DeveloperTriageExportEntry {
  reportId: string;
  groupKey: string;
  classification: string;
  severity: Phase18TelemetrySeverity;
  receivedAtUnix: number;
  messageFingerprint: string;
  contextSummary: Phase18TelemetryContextSummary;
}

export interface Phase18DeveloperTriageExport {
  schemaVersion: "phase18.telemetry.developer_triage_export.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  generatedAtUnix: number;
  redactedOnly: true;
  reportCount: number;
  groups: Phase18GroupedCrashSummary[];
  entries: Phase18DeveloperTriageExportEntry[];
  settlementAuthority: false;
}

export interface Phase18PrivacyRequestTicket {
  schemaVersion: "phase18.telemetry.privacy_request.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  requestId: string;
  requestType: Phase18PrivacyRequestType;
  subjectHash: string;
  requestedAtUnix: number;
  status: "ready_for_processing" | "blocked";
  blockers: string[];
  settlementAuthority: false;
}

export interface Phase18TelemetryPrivacyTriageReport {
  schemaVersion: "phase18.telemetry.privacy_triage.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: Phase18TelemetryPrivacyTriageStatus;
  requiredControls: typeof PHASE18_TELEMETRY_PRIVACY_TRIAGE_REQUIRED_CONTROLS;
  checks: string[];
  blockers: string[];
  warnings: string[];
  acceptedReportCount: number;
  rejectedReportCount: number;
  droppedByFilterCount: number;
  dashboardFilter: Phase18TelemetryDashboardFilter;
  groupedCrashes: Phase18GroupedCrashSummary[];
  developerTriageExport: Phase18DeveloperTriageExport;
  privacyRequestTicket?: Phase18PrivacyRequestTicket;
  settlementAuthority: false;
  reportHash: string;
}

export function computePhase18TelemetryPrivacyTriageReportHash(
  report: Phase18TelemetryPrivacyTriageReport | Omit<Phase18TelemetryPrivacyTriageReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase18TelemetryPrivacyTriageReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function evaluatePhase18TelemetryPrivacyTriage(
  input: Phase18TelemetryPrivacyTriageInput,
): Phase18TelemetryPrivacyTriageReport {
  const retentionPolicy = input.retentionPolicy ?? defaultPhase18RetentionPolicy;
  const dashboardFilter = input.dashboardFilter ?? {};
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];

  evaluateOperationalControls(input.operations, checks, blockers);
  evaluateRetentionPolicy(retentionPolicy, checks, blockers);
  if (input.reports.length > 0) checks.push("report_ingestion_fixture_present");
  else blockers.push("report_ingestion_fixture_missing");

  const acceptedReports: Phase18TelemetryTriageReport[] = [];
  let rejectedReportCount = 0;
  for (const report of input.reports) {
    const validation = acceptTelemetryReport(report);
    const attachmentErrors = validateAttachmentConsent(report);
    if (!validation.accepted || attachmentErrors.length > 0) {
      rejectedReportCount += 1;
      warnings.push(`telemetry_report_rejected:${report.reportId}`);
      for (const error of validation.errors) warnings.push(`privacy_validator:${error}`);
      warnings.push(...attachmentErrors);
      continue;
    }
    acceptedReports.push(report);
  }

  if (rejectedReportCount > 0) {
    blockers.push("telemetry_reports_rejected_by_privacy_gate");
  } else {
    checks.push("telemetry_reports_pass_privacy_gate");
  }

  const filteredReports = acceptedReports.filter((report) => matchesDashboardFilter(report, dashboardFilter));
  const droppedByFilterCount = acceptedReports.length - filteredReports.length;
  if (filteredReports.length > 0) checks.push("telemetry_dashboard_filter_ready");
  if (droppedByFilterCount > 0) warnings.push("telemetry_reports_dropped_by_dashboard_filter");

  const groupedCrashes = buildGroupedCrashSummaries(filteredReports);
  if (groupedCrashes.length > 0) checks.push("duplicate_grouping_ready");

  const privacyRequestTicket = input.privacyRequest
    ? buildPrivacyRequestTicket(input.privacyRequest, input.operations, retentionPolicy)
    : undefined;
  if (privacyRequestTicket?.status === "blocked") {
    blockers.push(...privacyRequestTicket.blockers.map((blocker) => `privacy_request:${blocker}`));
  } else if (privacyRequestTicket) {
    checks.push("privacy_request_process_ready");
  }

  const developerTriageExport = buildDeveloperTriageExport(
    filteredReports,
    groupedCrashes,
    input.generatedAtUnix ?? latestReceivedAtUnix(filteredReports),
  );

  if (developerTriageExport.entries.length === filteredReports.length) {
    checks.push("developer_triage_export_sanitized");
  }

  return finalizePhase18TelemetryPrivacyTriageReport({
    schemaVersion: "phase18.telemetry.privacy_triage.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_local_triage" : "blocked",
    requiredControls: PHASE18_TELEMETRY_PRIVACY_TRIAGE_REQUIRED_CONTROLS,
    checks,
    blockers,
    warnings,
    acceptedReportCount: acceptedReports.length,
    rejectedReportCount,
    droppedByFilterCount,
    dashboardFilter,
    groupedCrashes,
    developerTriageExport,
    privacyRequestTicket,
    settlementAuthority: false,
  });
}

export function isPhase18TelemetryPrivacyTriageCanonicalAuthority(): false {
  return false;
}

function evaluateOperationalControls(
  operations: Phase18TelemetryPrivacyOperations,
  checks: string[],
  blockers: string[],
): void {
  checkFlag(operations.privacyNoticePublished, "privacy_notice_published", "privacy_notice_missing", checks, blockers);
  checkFlag(
    operations.telemetryCategoryListPublished,
    "telemetry_category_list_published",
    "telemetry_category_list_missing",
    checks,
    blockers,
  );
  checkFlag(
    operations.redactionPipelineEnabled,
    "redaction_pipeline_enabled",
    "redaction_pipeline_missing",
    checks,
    blockers,
  );
  checkFlag(
    operations.offlineQueueBehaviorDocumented,
    "offline_queue_behavior_documented",
    "offline_queue_behavior_missing",
    checks,
    blockers,
  );
  checkFlag(
    operations.deletionExportProcessDocumented,
    "deletion_export_process_documented",
    "deletion_export_process_missing",
    checks,
    blockers,
  );
  checkFlag(
    operations.attachmentConsentRequired,
    "attachment_consent_required",
    "attachment_consent_control_missing",
    checks,
    blockers,
  );
  checkFlag(
    operations.environmentEndpointsSeparated,
    "environment_endpoints_separated",
    "environment_endpoints_not_separated",
    checks,
    blockers,
  );
  checkFlag(
    operations.clientTelemetrySecretsAbsent,
    "client_telemetry_secrets_absent",
    "client_telemetry_secrets_not_proven_absent",
    checks,
    blockers,
  );
  checkFlag(
    operations.abuseSpamThrottlingConfigured,
    "abuse_spam_throttling_configured",
    "abuse_spam_throttling_missing",
    checks,
    blockers,
  );
  checkFlag(
    operations.adminAccessLoggingConfigured,
    "admin_access_logging_configured",
    "admin_access_logging_missing",
    checks,
    blockers,
  );
  checkFlag(
    operations.crashSymbolHandlingConfigured,
    "crash_symbol_handling_configured",
    "crash_symbol_handling_missing",
    checks,
    blockers,
  );
  checkFlag(
    operations.retentionJobConfigured,
    "retention_job_configured",
    "retention_job_missing",
    checks,
    blockers,
  );
}

function evaluateRetentionPolicy(
  policy: Phase18RetentionPolicy,
  checks: string[],
  blockers: string[],
): void {
  if (policy.rawReportDays > 0 && policy.rawReportDays <= 30) checks.push("raw_report_retention_limited");
  else blockers.push("raw_report_retention_not_limited");

  if (policy.groupedSummaryDays >= policy.rawReportDays) checks.push("grouped_summary_retention_configured");
  else blockers.push("grouped_summary_retention_shorter_than_raw_retention");

  if (policy.allowUserDeletionRequest) checks.push("user_deletion_request_allowed");
  else blockers.push("user_deletion_request_not_allowed");

  if (policy.publishSanitizedIncidentReportsOnly) checks.push("sanitized_incident_reports_only");
  else blockers.push("unsanitized_incident_report_publication_allowed");
}

function checkFlag(
  ok: boolean,
  check: string,
  blocker: string,
  checks: string[],
  blockers: string[],
): void {
  if (ok) checks.push(check);
  else blockers.push(blocker);
}

function validateAttachmentConsent(report: Phase18TelemetryTriageReport): string[] {
  if (!report.attachments || report.attachments.length === 0) return [];
  return booleanContext(report, "attachment_consent") === true
    ? []
    : [`attachment_without_explicit_consent:${report.reportId}`];
}

function matchesDashboardFilter(
  report: Phase18TelemetryTriageReport,
  filter: Phase18TelemetryDashboardFilter,
): boolean {
  if (filter.severity && report.severity !== filter.severity) return false;
  if (filter.classification && report.classification !== filter.classification) return false;
  if (filter.appVersion && stringContext(report, "app_version", "appVersion") !== filter.appVersion) return false;
  if (filter.contentPackId && stringContext(report, "content_pack_id", "contentPackId") !== filter.contentPackId) {
    return false;
  }
  if (filter.chainNetwork && chainNetwork(report) !== filter.chainNetwork) return false;
  if (filter.sinceUnix !== undefined && report.receivedAtUnix < filter.sinceUnix) return false;
  return true;
}

function buildGroupedCrashSummaries(
  reports: readonly Phase18TelemetryTriageReport[],
): Phase18GroupedCrashSummary[] {
  const groups = new Map<string, Phase18GroupedCrashSummary & { versions: Set<string> }>();
  for (const report of reports) {
    const appVersion = stringContext(report, "app_version", "appVersion") ?? "unknown";
    const groupKey = crashGroupKey(report);
    const existing = groups.get(groupKey);
    if (!existing) {
      groups.set(groupKey, {
        groupKey,
        count: 1,
        severity: report.severity,
        classification: report.classification,
        firstSeenUnix: report.receivedAtUnix,
        lastSeenUnix: report.receivedAtUnix,
        affectedVersions: [appVersion],
        versions: new Set([appVersion]),
      });
      continue;
    }

    existing.count += 1;
    existing.firstSeenUnix = Math.min(existing.firstSeenUnix, report.receivedAtUnix);
    existing.lastSeenUnix = Math.max(existing.lastSeenUnix, report.receivedAtUnix);
    if (SEVERITY_RANK[report.severity] > SEVERITY_RANK[existing.severity as Phase18TelemetrySeverity]) {
      existing.severity = report.severity;
    }
    existing.versions.add(appVersion);
    existing.affectedVersions = [...existing.versions].sort();
  }

  return sortByImpact(
    [...groups.values()].map(({ versions: _versions, ...summary }) => summary),
  );
}

function buildDeveloperTriageExport(
  reports: readonly Phase18TelemetryTriageReport[],
  groups: readonly Phase18GroupedCrashSummary[],
  generatedAtUnix: number,
): Phase18DeveloperTriageExport {
  const entries = reports.map((report) => ({
    reportId: report.reportId,
    groupKey: crashGroupKey(report),
    classification: report.classification,
    severity: report.severity,
    receivedAtUnix: report.receivedAtUnix,
    messageFingerprint: sha256(report.message),
    contextSummary: summarizeContext(report),
  }));

  return {
    schemaVersion: "phase18.telemetry.developer_triage_export.v1",
    authority: NON_CANONICAL_AUTHORITY,
    generatedAtUnix,
    redactedOnly: true,
    reportCount: entries.length,
    groups: [...groups],
    entries,
    settlementAuthority: false,
  };
}

function buildPrivacyRequestTicket(
  request: Phase18TelemetryPrivacyRequest,
  operations: Phase18TelemetryPrivacyOperations,
  retentionPolicy: Phase18RetentionPolicy,
): Phase18PrivacyRequestTicket {
  const blockers: string[] = [];
  if (!request.requestId) blockers.push("missing_request_id");
  if (!request.subjectHash) blockers.push("missing_subject_hash");
  if (!Number.isInteger(request.requestedAtUnix) || request.requestedAtUnix <= 0) {
    blockers.push("invalid_requested_at_unix");
  }
  if (!operations.deletionExportProcessDocumented) blockers.push("deletion_export_process_missing");
  if (request.requestType === "deletion" && !retentionPolicy.allowUserDeletionRequest) {
    blockers.push("user_deletion_request_not_allowed");
  }

  return {
    schemaVersion: "phase18.telemetry.privacy_request.v1",
    authority: NON_CANONICAL_AUTHORITY,
    requestId: request.requestId,
    requestType: request.requestType,
    subjectHash: request.subjectHash,
    requestedAtUnix: request.requestedAtUnix,
    status: blockers.length === 0 ? "ready_for_processing" : "blocked",
    blockers,
    settlementAuthority: false,
  };
}

function summarizeContext(report: Phase18TelemetryTriageReport): Phase18TelemetryContextSummary {
  return {
    appVersion: stringContext(report, "app_version", "appVersion"),
    engineVersion: stringContext(report, "engine_version", "engineVersion"),
    protocolVersion: stringContext(report, "protocol_version", "protocolVersion"),
    buildChannel: stringContext(report, "build_channel", "buildChannel"),
    chainNetwork: chainNetwork(report),
    canonManifestHash: stringContext(report, "canon_manifest_hash", "canonManifestHash"),
    guiManifestHash: stringContext(report, "gui_manifest_hash", "guiManifestHash"),
    worldCheckpoint: stringContext(report, "world_checkpoint", "worldCheckpoint"),
    lastZoneId: stringContext(report, "last_zone_id", "lastZoneId"),
    contentPackId: stringContext(report, "content_pack_id", "contentPackId"),
    contentPackStatus: stringContext(report, "content_pack_status", "contentPackStatus"),
    modStatus: stringContext(report, "mod_status", "modStatus"),
    onChain: booleanContext(report, "on_chain", "onChain"),
    topFailingModule: stringContext(report, "top_failing_module", "topFailingModule"),
    attachmentCount: report.attachments?.length ?? 0,
    hasReproSteps: typeof report.repro_steps === "string" && report.repro_steps.length > 0,
  };
}

function crashGroupKey(report: Phase18TelemetryTriageReport): string {
  return makeCrashGroupKey({
    classification: report.classification,
    appVersion: stringContext(report, "app_version", "appVersion"),
    canonManifestHash: stringContext(report, "canon_manifest_hash", "canonManifestHash"),
    guiManifestHash: stringContext(report, "gui_manifest_hash", "guiManifestHash"),
    normalizedStack: stringContext(report, "normalized_stack", "normalizedStack"),
  });
}

function latestReceivedAtUnix(reports: readonly Phase18TelemetryTriageReport[]): number {
  if (reports.length === 0) return 0;
  return Math.max(...reports.map((report) => report.receivedAtUnix));
}

function chainNetwork(report: Phase18TelemetryTriageReport): string | undefined {
  const explicit = stringContext(report, "chain_network", "chainNetwork");
  if (explicit) return explicit;
  const chainId = numberContext(report, "chain_id", "chainId");
  return chainId === undefined ? undefined : `chain:${chainId}`;
}

function stringContext(report: Phase18TelemetryTriageReport, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = report.context[key];
    if (typeof value === "string" && value.length > 0) return value;
  }
  return undefined;
}

function numberContext(report: Phase18TelemetryTriageReport, ...keys: string[]): number | undefined {
  for (const key of keys) {
    const value = report.context[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
  }
  return undefined;
}

function booleanContext(report: Phase18TelemetryTriageReport, ...keys: string[]): boolean | undefined {
  for (const key of keys) {
    const value = report.context[key];
    if (typeof value === "boolean") return value;
  }
  return undefined;
}

function sha256(material: string): string {
  return "sha256:" + createHash("sha256").update(material).digest("hex");
}

function finalizePhase18TelemetryPrivacyTriageReport(
  report: Omit<Phase18TelemetryPrivacyTriageReport, "reportHash">,
): Phase18TelemetryPrivacyTriageReport {
  return {
    ...report,
    reportHash: computePhase18TelemetryPrivacyTriageReportHash(report),
  };
}

function stableHash(value: unknown): string {
  return "sha256:" + createHash("sha256").update(stableJson(value)).digest("hex");
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
