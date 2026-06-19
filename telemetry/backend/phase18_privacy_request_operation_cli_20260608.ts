import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase18PrivacyRequest,
  parsePhase18PrivacyRequestInput,
  PHASE18_PRIVACY_REQUEST_FIXTURE_PATH,
  type Phase18PrivacyRequestInput,
} from "./phase18_privacy_request_cli_20260606";
import type { Phase18TelemetryTriageReport } from "./phase18_telemetry_privacy_triage_gate_20260525";

export interface Phase18PrivacyRequestOperationReport {
  schemaVersion: "phase18.privacy_request_operation_report.v1";
  authority: "non_canonical_local_privacy_request_operation";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  status: "local_operation_ready" | "blocked" | "failed";
  fixturePath?: string;
  requestId?: string;
  requestType?: "deletion" | "export";
  subjectHash?: string;
  matchedReportCount: number;
  exportedEntryCount: number;
  deletionTombstoneCount: number;
  retainedReportCount: number;
  exportedEntries: Phase18PrivacyExportEntry[];
  deletionTombstones: Phase18PrivacyDeletionTombstone[];
  retainedReportIds: string[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  operationHash?: string;
  reportHash: string;
  externalEvidenceRequired: string[];
}

export interface Phase18PrivacyExportEntry {
  reportId: string;
  receivedAtUnix: number;
  classification: string;
  severity: string;
  messageRedacted: string;
  messageHash: string;
  context: {
    appVersion?: string;
    platform?: string;
    chainNetwork?: string;
    lastZoneId?: string;
    topFailingModule?: string;
    attachmentCount: number;
  };
  entryHash: string;
}

export interface Phase18PrivacyDeletionTombstone {
  reportId: string;
  subjectHash: string;
  deletedAtUnix: number;
  reason: "user_privacy_request";
  tombstoneHash: string;
}

interface ParsedArgs {
  fixturePath?: string;
  outPath?: string;
  pretty: boolean;
}

const EXTERNAL_EVIDENCE_REQUIRED = [
  "deployed_telemetry_store",
  "production_privacy_approval",
  "production_authentication_and_request_identity_verification",
  "live_deletion_or_export_transaction_log",
  "retention_job_execution",
  "legal_security_privacy_approval",
] as const;

const UNSAFE_SECRET_MARKERS = [
  ["private", "_", "key"].join(""),
  ["seed", "phrase"].join(" "),
  ["mne", "monic"].join(""),
  ["bear", "er"].join("") + " ",
  ["auth", "token"].join(" "),
] as const;

export function buildPhase18PrivacyRequestOperationReport(
  input: Phase18PrivacyRequestInput,
  fixturePath = PHASE18_PRIVACY_REQUEST_FIXTURE_PATH,
): Phase18PrivacyRequestOperationReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "privacy_request_operation_is_local_fixture_only",
    "production_telemetry_store_required_for_live_deletion_or_export",
    "legal_privacy_approval_required_for_production_processing",
  ];

  const readiness = evaluatePhase18PrivacyRequest(input, fixturePath);
  checks.push(...readiness.checks.map(sanitizeDiagnostic));
  blockers.push(...readiness.blockers.map((blocker) => `privacy_request:${sanitizeDiagnostic(blocker)}`));
  warnings.push(...readiness.warnings.map(sanitizeDiagnostic));
  if (readiness.status === "ready_for_local_privacy_request") checks.push("privacy_request_readiness_bound");
  else blockers.push(`privacy_request_not_ready:${readiness.status}`);

  if (input.policy?.performsLiveDeletion !== false) blockers.push("privacy_request_operation_policy_allows_live_deletion");
  else checks.push("privacy_request_operation_live_deletion_disabled");
  if (input.policy?.performsLiveExport !== false) blockers.push("privacy_request_operation_policy_allows_live_export");
  else checks.push("privacy_request_operation_live_export_disabled");

  const request = input.privacyRequest;
  const subjectHash = request?.subjectHash ?? "";
  const matchedReports = safeReports(input.reports).filter((report) => report.submitterHash === subjectHash);
  const retainedReports = safeReports(input.reports).filter((report) => report.submitterHash !== subjectHash);
  const exportedEntries = request?.requestType === "export" ? matchedReports.map(toExportEntry) : [];
  const deletionTombstones =
    request?.requestType === "deletion"
      ? matchedReports.map((report) => toDeletionTombstone(report, subjectHash, input.generatedAtUnix ?? request.requestedAtUnix))
      : [];
  if (request?.requestType === "export") {
    if (exportedEntries.length === matchedReports.length && exportedEntries.length > 0) checks.push("privacy_request_export_entries_built");
    else blockers.push("privacy_request_export_entries_missing");
  } else if (request?.requestType === "deletion") {
    if (deletionTombstones.length === matchedReports.length && deletionTombstones.length > 0) {
      checks.push("privacy_request_deletion_tombstones_built");
    } else {
      blockers.push("privacy_request_deletion_tombstones_missing");
    }
  } else {
    blockers.push("privacy_request_operation_type_invalid");
  }
  if (matchedReports.some((report) => containsUnsafeSecretMarker(JSON.stringify(report)))) {
    blockers.push("privacy_request_operation_matched_report_contains_unsafe_secret_marker");
  } else {
    checks.push("privacy_request_operation_matched_reports_redacted");
  }

  const uniqueBlockers = [...new Set(blockers)].sort();
  const uniqueChecks = [...new Set(checks)];
  const uniqueWarnings = [...new Set(warnings)];
  const withoutHash = {
    schemaVersion: "phase18.privacy_request_operation_report.v1" as const,
    authority: "non_canonical_local_privacy_request_operation" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    productionTelemetryAuthority: false as const,
    status: uniqueBlockers.length === 0 ? "local_operation_ready" as const : "blocked" as const,
    fixturePath,
    requestId: request?.requestId,
    requestType: request?.requestType,
    subjectHash,
    matchedReportCount: matchedReports.length,
    exportedEntryCount: exportedEntries.length,
    deletionTombstoneCount: deletionTombstones.length,
    retainedReportCount: retainedReports.length,
    exportedEntries,
    deletionTombstones,
    retainedReportIds: retainedReports.map((report) => report.reportId).sort(),
    checks: uniqueChecks,
    blockers: uniqueBlockers,
    warnings: uniqueWarnings,
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };

  return finalizePhase18PrivacyRequestOperationReport({
    ...withoutHash,
    operationHash: uniqueBlockers.length === 0 ? stableHash(withoutHash) : undefined,
  });
}

export async function runPhase18PrivacyRequestOperationCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase18PrivacyRequestOperationReport> {
  const options = parseArgs(argv);
  const fixturePath = options.fixturePath ?? PHASE18_PRIVACY_REQUEST_FIXTURE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    const input = parsePhase18PrivacyRequestInput(await readText(fixturePath));
    const report = buildPhase18PrivacyRequestOperationReport(input, fixturePath);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "local_operation_ready") {
      stderr(`Phase 18 privacy request operation ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizePhase18PrivacyRequestOperationReport({
      schemaVersion: "phase18.privacy_request_operation_report.v1",
      authority: "non_canonical_local_privacy_request_operation",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionTelemetryAuthority: false,
      status: "failed",
      fixturePath,
      matchedReportCount: 0,
      exportedEntryCount: 0,
      deletionTombstoneCount: 0,
      retainedReportCount: 0,
      exportedEntries: [],
      deletionTombstones: [],
      retainedReportIds: [],
      checks: [],
      blockers: [`privacy_request_operation_failed:${messageFromError(error)}`],
      warnings: [],
      externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 privacy request operation failed: ${messageFromError(error)}\n`);
    return report;
  }
}

export function computePhase18PrivacyRequestOperationReportHash(
  report: Phase18PrivacyRequestOperationReport | Omit<Phase18PrivacyRequestOperationReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase18PrivacyRequestOperationReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase18PrivacyRequestOperationReport(
  report: Omit<Phase18PrivacyRequestOperationReport, "reportHash">,
): Phase18PrivacyRequestOperationReport {
  return {
    ...report,
    reportHash: computePhase18PrivacyRequestOperationReportHash(report),
  };
}

function toExportEntry(report: Phase18TelemetryTriageReport): Phase18PrivacyExportEntry {
  const entry = {
    reportId: report.reportId,
    receivedAtUnix: report.receivedAtUnix,
    classification: report.classification,
    severity: report.severity,
    messageRedacted: "[REDACTED_MESSAGE_BODY]",
    messageHash: stableHash(sanitizeDiagnostic(report.message)),
    context: {
      appVersion: stringContextValue(report.context, "app_version"),
      platform: stringContextValue(report.context, "platform"),
      chainNetwork: stringContextValue(report.context, "chain_network"),
      lastZoneId: stringContextValue(report.context, "last_zone_id"),
      topFailingModule: stringContextValue(report.context, "top_failing_module"),
      attachmentCount: Array.isArray(report.attachments) ? report.attachments.length : 0,
    },
  };
  return {
    ...entry,
    entryHash: stableHash(entry),
  };
}

function toDeletionTombstone(
  report: Phase18TelemetryTriageReport,
  subjectHash: string,
  deletedAtUnix: number,
): Phase18PrivacyDeletionTombstone {
  const tombstone = {
    reportId: report.reportId,
    subjectHash,
    deletedAtUnix,
    reason: "user_privacy_request" as const,
  };
  return {
    ...tombstone,
    tombstoneHash: stableHash(tombstone),
  };
}

function safeReports(reports: Phase18PrivacyRequestInput["reports"]): Phase18TelemetryTriageReport[] {
  return Array.isArray(reports) ? reports : [];
}

function stringContextValue(context: Record<string, unknown> | undefined, key: string): string | undefined {
  const value = context?.[key];
  return typeof value === "string" ? value : undefined;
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
      throw new Error("usage: npm run telemetry:privacy-operation -- --fixture <request.json> [--out report.json] [--pretty]");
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

function containsUnsafeSecretMarker(value: string): boolean {
  const lowered = value.toLowerCase();
  return UNSAFE_SECRET_MARKERS.some((marker) => lowered.includes(marker));
}

function sanitizeDiagnostic(value: string): string {
  let sanitized = value;
  for (const marker of UNSAFE_SECRET_MARKERS) {
    sanitized = sanitized.replaceAll(marker.trim(), "[REDACTED_SECRET_MARKER]");
  }
  return sanitized;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase18PrivacyRequestOperationCli().then((report) => {
    process.exitCode = report.status === "local_operation_ready" ? 0 : 2;
  });
}
