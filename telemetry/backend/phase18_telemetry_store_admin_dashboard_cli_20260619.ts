import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  buildPhase18TelemetryAdminDashboardView,
  type Phase18GroupedCrashSummary,
  type Phase18TelemetryAdminAccessLogEntry,
  type Phase18TelemetryAdminAccessPolicy,
  type Phase18TelemetryAdminDashboardView,
  type Phase18TelemetryDashboardFilter,
  type Phase18TelemetryPrivacyRequestQueueItem,
  type Phase18TelemetrySymbolArtifact,
} from "./phase18_admin_dashboard_model_20260521";
import { makeCrashGroupKey } from "./phase18_crash_grouping_service_20260521";
import {
  parsePhase18TelemetryIngestStoreRecords,
  type Phase18TelemetryIngestStoreRecord,
} from "./phase18_telemetry_ingest_store_cli_20260619";
import { acceptTelemetryReport } from "./phase18_telemetry_ingest_api_20260521";

export interface Phase18TelemetryStoreAdminDashboardReport {
  schemaVersion: "phase18.telemetry_store_admin_dashboard_report.v1";
  authority: "non_canonical_local_telemetry_store_admin_dashboard_report";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  status: "ready_for_local_admin_review" | "blocked" | "failed";
  storePath?: string;
  redactedStorePath?: string;
  symbolArtifactsPath?: string;
  privacyRequestsPath?: string;
  accessPolicyPath?: string;
  generatedAtUnix: number;
  storeRecordCount: number;
  acceptedRecordCount: number;
  rejectedRecordCount: number;
  groupedCrashCount: number;
  visibleGroupCount: number;
  hiddenGroupCount: number;
  uploadedSymbolArtifactCount: number;
  privacyReadyCount: number;
  privacyCompletedCount: number;
  privacyBlockedCount: number;
  rawMessagesVisible: false;
  attachmentMetadataVisible: boolean;
  storeHash?: string;
  dashboardHash?: string;
  dashboardView: Phase18TelemetryAdminDashboardView;
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  reportHash: string;
}

interface ParsedArgs {
  storePath?: string;
  symbolArtifactsPath?: string;
  privacyRequestsPath?: string;
  accessPolicyPath?: string;
  generatedAtUnix?: number;
  outPath?: string;
  pretty: boolean;
  filter: Phase18TelemetryDashboardFilter;
}

const EXTERNAL_EVIDENCE_REQUIRED = [
  "deployed_telemetry_ingest_and_storage",
  "hosted_production_admin_ui",
  "production_identity_and_role_provider",
  "real_symbol_upload_and_symbolication",
  "live_privacy_request_transaction_log",
  "retention_job_execution",
  "legal_privacy_security_approval",
] as const;
const PATH_SECRET_MARKERS = [
  ["api", "key="].join(""),
  ["api", "key="].join("_"),
  ["to", "ken="].join(""),
  ["pass", "word="].join(""),
  ["sec", "ret="].join(""),
] as const;
const SEVERITY_RANK: Record<string, number> = { info: 0, warning: 1, error: 2, critical: 3, fatal: 4 };

export function parsePhase18TelemetryStoreAdminDashboardSymbolArtifacts(text: string): Phase18TelemetrySymbolArtifact[] {
  const parsed = JSON.parse(text) as Phase18TelemetrySymbolArtifact[];
  if (!Array.isArray(parsed)) throw new Error("telemetry_store_admin_symbol_artifacts_not_array");
  return parsed;
}

export function parsePhase18TelemetryStoreAdminDashboardPrivacyRequests(
  text: string,
): Phase18TelemetryPrivacyRequestQueueItem[] {
  const parsed = JSON.parse(text) as Phase18TelemetryPrivacyRequestQueueItem[];
  if (!Array.isArray(parsed)) throw new Error("telemetry_store_admin_privacy_requests_not_array");
  return parsed;
}

export function parsePhase18TelemetryStoreAdminDashboardAccessPolicy(text: string): Phase18TelemetryAdminAccessPolicy {
  const parsed = JSON.parse(text) as Phase18TelemetryAdminAccessPolicy;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("telemetry_store_admin_access_policy_not_object");
  }
  return parsed;
}

export function computePhase18TelemetryStoreAdminDashboardReportHash(
  report:
    | Phase18TelemetryStoreAdminDashboardReport
    | Omit<Phase18TelemetryStoreAdminDashboardReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase18TelemetryStoreAdminDashboardReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export async function buildPhase18TelemetryStoreAdminDashboardReport(input: {
  storePath: string;
  generatedAtUnix: number;
  filter?: Phase18TelemetryDashboardFilter;
  symbolArtifacts?: Phase18TelemetrySymbolArtifact[];
  privacyRequests?: Phase18TelemetryPrivacyRequestQueueItem[];
  accessPolicy?: Phase18TelemetryAdminAccessPolicy;
  symbolArtifactsPath?: string;
  privacyRequestsPath?: string;
  accessPolicyPath?: string;
  readText?: (path: string) => Promise<string>;
}): Promise<Phase18TelemetryStoreAdminDashboardReport> {
  const readText = input.readText ?? ((path) => readFile(path, "utf8"));
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "telemetry_store_admin_dashboard_is_local_jsonl_only",
    "hosted_production_admin_ui_required_for_release_evidence",
    "legal_privacy_security_approval_required_for_production_admin_access",
    "telemetry_store_admin_dashboard_raw_messages_suppressed",
  ];
  validateOperationInput(input.storePath, input.generatedAtUnix, checks, blockers);

  let storeRecords: Phase18TelemetryIngestStoreRecord[] = [];
  let storeText = "";
  if (blockers.length === 0) {
    try {
      storeText = await readText(input.storePath);
      storeRecords = parsePhase18TelemetryIngestStoreRecords(storeText);
      checks.push("telemetry_store_admin_records_loaded");
      checks.push("telemetry_store_admin_record_hashes_verified");
    } catch (error) {
      blockers.push(`telemetry_store_admin_store_read_failed:${sanitizeDiagnostic(messageFromError(error))}`);
    }
  }

  if (storeRecords.length === 0 && blockers.length === 0) blockers.push("telemetry_store_admin_store_empty");
  const rejectedRecords = storeRecords.filter((record) => !acceptTelemetryReport(reportForPrivacyGate(record)).accepted);
  if (rejectedRecords.length > 0) blockers.push("telemetry_store_admin_store_contains_rejected_reports");
  else if (storeRecords.length > 0) checks.push("telemetry_store_admin_records_accepted_by_privacy_gate");

  const groupedCrashes = buildGroupedCrashes(storeRecords);
  if (groupedCrashes.length > 0) checks.push("telemetry_store_admin_grouped_crashes_built");
  const filter = input.filter ?? {};
  const accessPolicy = input.accessPolicy ?? defaultAccessPolicy(groupedCrashes);
  const accessLog = buildAccessLog(accessPolicy, input.generatedAtUnix);
  const dashboardView = buildPhase18TelemetryAdminDashboardView({
    groupedCrashes,
    filter,
    accessPolicy,
    symbolArtifacts: input.symbolArtifacts ?? [],
    privacyRequests: input.privacyRequests ?? [],
    accessLog,
    generatedAtUnix: input.generatedAtUnix,
  });
  checks.push(...dashboardView.checks);
  blockers.push(...dashboardView.blockers);
  if (dashboardView.rawMessagesVisible !== false) blockers.push("telemetry_store_admin_raw_messages_visible");
  else checks.push("telemetry_store_admin_raw_messages_suppressed");
  if (dashboardView.visibleGroups.length > 0) checks.push("telemetry_store_admin_visible_groups_ready");
  else if (blockers.length === 0) blockers.push("telemetry_store_admin_visible_groups_missing");

  const uniqueBlockers = [...new Set(blockers)].sort();
  const uniqueChecks = [...new Set(checks)].sort();
  const withoutHash = {
    schemaVersion: "phase18.telemetry_store_admin_dashboard_report.v1" as const,
    authority: "non_canonical_local_telemetry_store_admin_dashboard_report" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    productionTelemetryAuthority: false as const,
    status: uniqueBlockers.length === 0 ? "ready_for_local_admin_review" as const : "blocked" as const,
    storePath: input.storePath,
    redactedStorePath: redactPath(input.storePath),
    symbolArtifactsPath: input.symbolArtifactsPath,
    privacyRequestsPath: input.privacyRequestsPath,
    accessPolicyPath: input.accessPolicyPath,
    generatedAtUnix: input.generatedAtUnix,
    storeRecordCount: storeRecords.length,
    acceptedRecordCount: storeRecords.length - rejectedRecords.length,
    rejectedRecordCount: rejectedRecords.length,
    groupedCrashCount: groupedCrashes.length,
    visibleGroupCount: dashboardView.visibleGroups.length,
    hiddenGroupCount: dashboardView.hiddenGroupCount,
    uploadedSymbolArtifactCount: dashboardView.symbolCoverage.uploadedArtifactCount,
    privacyReadyCount: dashboardView.privacyRequestQueue.readyCount,
    privacyCompletedCount: dashboardView.privacyRequestQueue.completedCount,
    privacyBlockedCount: dashboardView.privacyRequestQueue.blockedCount,
    rawMessagesVisible: false as const,
    attachmentMetadataVisible: dashboardView.attachmentMetadataVisible,
    storeHash: storeText.length > 0 ? stableHash(storeRecords) : undefined,
    dashboardHash: uniqueBlockers.length === 0 ? stableHash(dashboardView) : undefined,
    dashboardView,
    checks: uniqueChecks,
    blockers: uniqueBlockers,
    warnings: [...new Set(warnings)].sort(),
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };
  return finalizeReport(withoutHash);
}

export async function runPhase18TelemetryStoreAdminDashboardCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
    env?: Record<string, string | undefined>;
  } = {},
): Promise<Phase18TelemetryStoreAdminDashboardReport> {
  const options = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const env = io.env ?? process.env;
  const storePath = options.storePath ?? env.PHASE18_TELEMETRY_STORE_PATH ?? env.TELEMETRY_STORE_PATH ?? "";
  const generatedAtUnix = options.generatedAtUnix ?? parseOptionalInteger(env.PHASE18_ADMIN_DASHBOARD_GENERATED_AT_UNIX);

  try {
    if (!storePath) throw new Error("telemetry_store_admin_store_path_missing");
    if (typeof generatedAtUnix !== "number" || !Number.isInteger(generatedAtUnix) || generatedAtUnix <= 0) {
      throw new Error("telemetry_store_admin_generated_at_invalid");
    }
    const symbolArtifacts = options.symbolArtifactsPath
      ? parsePhase18TelemetryStoreAdminDashboardSymbolArtifacts(await readText(options.symbolArtifactsPath))
      : [];
    const privacyRequests = options.privacyRequestsPath
      ? parsePhase18TelemetryStoreAdminDashboardPrivacyRequests(await readText(options.privacyRequestsPath))
      : [];
    const accessPolicy = options.accessPolicyPath
      ? parsePhase18TelemetryStoreAdminDashboardAccessPolicy(await readText(options.accessPolicyPath))
      : undefined;
    const report = await buildPhase18TelemetryStoreAdminDashboardReport({
      storePath,
      generatedAtUnix: Number(generatedAtUnix),
      filter: options.filter,
      symbolArtifacts,
      privacyRequests,
      accessPolicy,
      symbolArtifactsPath: options.symbolArtifactsPath,
      privacyRequestsPath: options.privacyRequestsPath,
      accessPolicyPath: options.accessPolicyPath,
      readText,
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "ready_for_local_admin_review") {
      stderr(`Phase 18 telemetry store admin dashboard ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = failedReport(storePath, generatedAtUnix ?? 0, messageFromError(error));
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 telemetry store admin dashboard failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validateOperationInput(
  storePath: string,
  generatedAtUnix: number,
  checks: string[],
  blockers: string[],
): void {
  if (!storePath) blockers.push("telemetry_store_admin_store_path_missing");
  else checks.push("telemetry_store_admin_store_path_present");
  if (pathContainsSecretMarker(storePath)) blockers.push("telemetry_store_admin_store_path_contains_secret_marker");
  if (!Number.isInteger(generatedAtUnix) || generatedAtUnix <= 0) blockers.push("telemetry_store_admin_generated_at_invalid");
  else checks.push("telemetry_store_admin_generated_at_valid");
}

function buildGroupedCrashes(records: Phase18TelemetryIngestStoreRecord[]): Phase18GroupedCrashSummary[] {
  const groups = new Map<string, Phase18GroupedCrashSummary>();
  for (const record of records) {
    const report = record.report;
    const groupKey = makeCrashGroupKey({
      classification: report.classification,
      appVersion: stringContext(record, "app_version", "appVersion"),
      canonManifestHash: stringContext(record, "canon_manifest_hash", "canonManifestHash"),
      guiManifestHash: stringContext(record, "gui_manifest_hash", "guiManifestHash"),
      normalizedStack: stringContext(record, "normalized_stack", "normalizedStack", "top_failing_module", "topFailingModule"),
    });
    const existing = groups.get(groupKey);
    const appVersion = stringContext(record, "app_version", "appVersion") ?? "unknown";
    if (!existing) {
      groups.set(groupKey, {
        groupKey,
        count: 1,
        severity: report.severity,
        classification: report.classification,
        firstSeenUnix: record.receivedAtUnix,
        lastSeenUnix: record.receivedAtUnix,
        affectedVersions: [appVersion],
      });
      continue;
    }
    existing.count += 1;
    existing.firstSeenUnix = Math.min(existing.firstSeenUnix, record.receivedAtUnix);
    existing.lastSeenUnix = Math.max(existing.lastSeenUnix, record.receivedAtUnix);
    existing.severity = higherSeverity(existing.severity, report.severity);
    existing.affectedVersions = [...new Set([...existing.affectedVersions, appVersion])].sort();
  }
  return [...groups.values()].sort((left, right) => left.groupKey.localeCompare(right.groupKey));
}

function defaultAccessPolicy(groups: readonly Phase18GroupedCrashSummary[]): Phase18TelemetryAdminAccessPolicy {
  return {
    viewerRole: "developer",
    allowedClassifications: [...new Set(groups.map((group) => group.classification))].sort(),
    allowRawMessages: false,
    allowAttachmentMetadata: true,
    allowPrivacyRequestActions: false,
  };
}

function buildAccessLog(
  accessPolicy: Phase18TelemetryAdminAccessPolicy,
  generatedAtUnix: number,
): Phase18TelemetryAdminAccessLogEntry[] {
  return [
    {
      viewerIdHash: stableHash({ role: accessPolicy.viewerRole, local: true }),
      viewerRole: accessPolicy.viewerRole,
      action: "local_store_admin_dashboard_review",
      generatedAtUnix,
    },
  ];
}

function reportForPrivacyGate(record: Phase18TelemetryIngestStoreRecord): Phase18TelemetryIngestStoreRecord["report"] {
  const report = { ...record.report };
  delete report.reportHash;
  return report;
}

function stringContext(record: Phase18TelemetryIngestStoreRecord, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record.report.context?.[key];
    if (typeof value === "string" && value.length > 0) return value;
  }
  return undefined;
}

function higherSeverity(left: string, right: string): string {
  return (SEVERITY_RANK[right] ?? -1) > (SEVERITY_RANK[left] ?? -1) ? right : left;
}

function emptyDashboardView(generatedAtUnix: number): Phase18TelemetryAdminDashboardView {
  return {
    schemaVersion: "phase18.telemetry.admin_dashboard_view.v1",
    authority: "non_canonical_telemetry_admin_dashboard",
    status: "blocked",
    generatedAtUnix,
    filter: {},
    checks: [],
    blockers: [],
    visibleGroups: [],
    hiddenGroupCount: 0,
    symbolCoverage: {
      ready: false,
      uploadedArtifactCount: 0,
      missingVersions: [],
      invalidArtifacts: [],
    },
    privacyRequestQueue: {
      readyCount: 0,
      blockedCount: 0,
      completedCount: 0,
    },
    rawMessagesVisible: false,
    attachmentMetadataVisible: false,
    settlementAuthority: false,
  };
}

function failedReport(
  storePath: string | undefined,
  generatedAtUnix: number,
  message: string,
): Phase18TelemetryStoreAdminDashboardReport {
  const dashboardView = emptyDashboardView(generatedAtUnix);
  return finalizeReport({
    schemaVersion: "phase18.telemetry_store_admin_dashboard_report.v1",
    authority: "non_canonical_local_telemetry_store_admin_dashboard_report",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionTelemetryAuthority: false,
    status: "failed",
    storePath,
    redactedStorePath: redactPath(storePath),
    generatedAtUnix,
    storeRecordCount: 0,
    acceptedRecordCount: 0,
    rejectedRecordCount: 0,
    groupedCrashCount: 0,
    visibleGroupCount: 0,
    hiddenGroupCount: 0,
    uploadedSymbolArtifactCount: 0,
    privacyReadyCount: 0,
    privacyCompletedCount: 0,
    privacyBlockedCount: 0,
    rawMessagesVisible: false,
    attachmentMetadataVisible: false,
    dashboardView,
    checks: [],
    blockers: [`telemetry_store_admin_dashboard_failed:${sanitizeDiagnostic(message)}`],
    warnings: ["telemetry_store_admin_dashboard_is_local_jsonl_only"],
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  });
}

function finalizeReport(
  report: Omit<Phase18TelemetryStoreAdminDashboardReport, "reportHash">,
): Phase18TelemetryStoreAdminDashboardReport {
  return {
    ...report,
    reportHash: computePhase18TelemetryStoreAdminDashboardReportHash(report),
  };
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false, filter: {} };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const next = argv[index + 1];
    if (arg === "--store") {
      parsed.storePath = requireValue(arg, next);
      index += 1;
    } else if (arg === "--symbols") {
      parsed.symbolArtifactsPath = requireValue(arg, next);
      index += 1;
    } else if (arg === "--privacy-requests") {
      parsed.privacyRequestsPath = requireValue(arg, next);
      index += 1;
    } else if (arg === "--access-policy") {
      parsed.accessPolicyPath = requireValue(arg, next);
      index += 1;
    } else if (arg === "--generated-at") {
      parsed.generatedAtUnix = parseInteger(requireValue(arg, next), "generated-at");
      index += 1;
    } else if (arg === "--classification") {
      parsed.filter.classification = requireValue(arg, next);
      index += 1;
    } else if (arg === "--severity") {
      parsed.filter.severity = requireValue(arg, next);
      index += 1;
    } else if (arg === "--app-version") {
      parsed.filter.appVersion = requireValue(arg, next);
      index += 1;
    } else if (arg === "--since") {
      parsed.filter.sinceUnix = parseInteger(requireValue(arg, next), "since");
      index += 1;
    } else if (arg === "--out") {
      parsed.outPath = requireValue(arg, next);
      index += 1;
    } else {
      throw new Error(
        "usage: npm run telemetry:store-admin-dashboard -- --store <telemetry-store.jsonl> --generated-at <unix> [--symbols symbols.json] [--privacy-requests privacy.json] [--access-policy policy.json] [--classification type] [--severity level] [--app-version version] [--since unix] [--out report.json] [--pretty]",
      );
    }
  }
  return parsed;
}

function parseInteger(value: string, label: string): number {
  if (!/^\d+$/.test(value)) throw new Error(`invalid_${label}`);
  return Number(value);
}

function parseOptionalInteger(value: string | undefined): number | undefined {
  if (value === undefined || value.length === 0) return undefined;
  return parseInteger(value, "generated_at");
}

function requireValue(flag: string, value: string | undefined): string {
  if (!value || value.startsWith("--")) throw new Error(`missing value for ${flag}`);
  return value;
}

function pathContainsSecretMarker(path: string | undefined): boolean {
  if (!path) return false;
  const normalized = path.toLowerCase();
  return PATH_SECRET_MARKERS.some((marker) => normalized.includes(marker));
}

function redactPath(path: string | undefined): string | undefined {
  if (!path) return undefined;
  if (pathContainsSecretMarker(path)) return "[REDACTED_UNSAFE_PATH]";
  return path.replace(/\\/g, "/");
}

function sanitizeDiagnostic(value: string): string {
  return value.replace(/[^\w:.-]+/g, "_").slice(0, 160);
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(stable(value))).digest("hex")}`;
}

function stable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, entry]) => entry !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, stable(entry)]),
    );
  }
  return value;
}

const invokedPath = process.argv[1] ? pathToFileURL(process.argv[1]).href : "";
if (import.meta.url === invokedPath) {
  runPhase18TelemetryStoreAdminDashboardCli().catch((error) => {
    process.stderr.write(`Phase 18 telemetry store admin dashboard crashed: ${messageFromError(error)}\n`);
    process.exitCode = 1;
  });
}
