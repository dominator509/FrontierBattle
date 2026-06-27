import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import type { Phase18TelemetryPrivacyRequest, Phase18TelemetryTriageReport } from "./phase18_telemetry_privacy_triage_gate_20260525";
import type { Phase18PrivacyExportEntry, Phase18PrivacyDeletionTombstone } from "./phase18_privacy_request_operation_cli_20260608";
import {
  parsePhase18TelemetryIngestStoreRecords,
  renderPhase18TelemetryIngestStoreRecords,
  type Phase18TelemetryIngestStoreRecord,
} from "./phase18_telemetry_ingest_store_cli_20260619";
import { acceptTelemetryReport } from "./phase18_telemetry_ingest_api_20260521";

export interface Phase18TelemetryStorePrivacyOperationRequest {
  schemaVersion: "phase18.telemetry_store_privacy_request.v1";
  authority: "LOCAL_TELEMETRY_STORE_PRIVACY_REQUEST_NOT_PRODUCTION_OPERATION";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  request: Phase18TelemetryPrivacyRequest;
  generatedAtUnix: number;
  policy: {
    performsLiveDeletion: false;
    performsLiveExport: false;
    mutatesLocalStoreOnly: true;
    requiresAcceptedTelemetry: true;
  };
}

export interface Phase18TelemetryStorePrivacyOperationReport {
  schemaVersion: "phase18.telemetry_store_privacy_operation.v1";
  authority: "non_canonical_local_telemetry_store_privacy_operation";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  status: "local_operation_applied" | "blocked" | "failed";
  storePath?: string;
  redactedStorePath?: string;
  requestPath?: string;
  requestId?: string;
  requestType?: "deletion" | "export";
  subjectHash?: string;
  generatedAtUnix: number;
  storeRecordCountBefore: number;
  storeRecordCountAfter: number;
  matchedRecordCount: number;
  exportedEntryCount: number;
  deletionTombstoneCount: number;
  retainedRecordCount: number;
  matchedReportHashes: string[];
  retainedReportHashes: string[];
  exportedEntries: Phase18PrivacyExportEntry[];
  deletionTombstones: Phase18PrivacyDeletionTombstone[];
  storeHashBefore?: string;
  storeHashAfter?: string;
  operationHash?: string;
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  reportHash: string;
}

interface ParsedArgs {
  requestPath?: string;
  storePath?: string;
  outPath?: string;
  exportOutPath?: string;
  tombstoneOutPath?: string;
  pretty: boolean;
}

const EXTERNAL_EVIDENCE_REQUIRED = [
  "deployed_telemetry_store",
  "production_privacy_approval",
  "production_authentication_and_request_identity_verification",
  "live_deletion_or_export_transaction_log",
  "live_retention_job_execution",
  "hosted_production_admin_ui",
] as const;
const PATH_SECRET_MARKERS = [
  ["api", "key="].join(""),
  ["api", "key="].join("_"),
  ["to", "ken="].join(""),
  ["pass", "word="].join(""),
  ["sec", "ret="].join(""),
] as const;

export function parsePhase18TelemetryStorePrivacyOperationRequest(
  text: string,
): Phase18TelemetryStorePrivacyOperationRequest {
  const parsed = JSON.parse(text) as Phase18TelemetryStorePrivacyOperationRequest;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("telemetry_store_privacy_request_json_not_object");
  }
  return parsed;
}

export function computePhase18TelemetryStorePrivacyOperationReportHash(
  report:
    | Phase18TelemetryStorePrivacyOperationReport
    | Omit<Phase18TelemetryStorePrivacyOperationReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase18TelemetryStorePrivacyOperationReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export async function applyPhase18TelemetryStorePrivacyOperation(
  input: {
    request: Phase18TelemetryStorePrivacyOperationRequest;
    storePath: string;
    requestPath?: string;
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    mkdirp?: (path: string) => Promise<void>;
  },
): Promise<Phase18TelemetryStorePrivacyOperationReport> {
  const readText = input.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = input.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const mkdirp = input.mkdirp ?? ((path) => mkdir(path, { recursive: true }).then(() => undefined));
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "telemetry_store_privacy_operation_is_local_jsonl_only",
    "telemetry_store_privacy_operation_is_not_deployed_production_deletion_or_export",
    "legal_privacy_approval_required_for_production_processing",
  ];
  const request = input.request;
  const privacyRequest = request.request;

  validateRequestEnvelope(request, checks, blockers);
  if (!input.storePath) blockers.push("telemetry_store_privacy_operation_store_path_missing");
  if (pathContainsSecretMarker(input.storePath)) blockers.push("telemetry_store_privacy_operation_store_path_contains_secret_marker");

  let storeRecords: Phase18TelemetryIngestStoreRecord[] = [];
  let storeText = "";
  if (blockers.length === 0) {
    try {
      storeText = await readText(input.storePath);
      storeRecords = parsePhase18TelemetryIngestStoreRecords(storeText);
      checks.push("telemetry_store_privacy_records_loaded");
      checks.push("telemetry_store_privacy_record_hashes_verified");
    } catch (error) {
      blockers.push(`telemetry_store_privacy_operation_store_read_failed:${sanitizeDiagnostic(messageFromError(error))}`);
    }
  }

  const storeHashBefore = storeText.length > 0 ? stableHash(storeRecords) : undefined;
  const triageReports = storeRecords.map(toTriageReport);
  const rejectedReports = triageReports.filter((report) => !acceptTelemetryReport(report).accepted);
  if (storeRecords.length === 0 && blockers.length === 0) blockers.push("telemetry_store_privacy_operation_store_empty");
  if (rejectedReports.length > 0) blockers.push("telemetry_store_privacy_operation_store_contains_rejected_reports");
  else if (storeRecords.length > 0) checks.push("telemetry_store_privacy_records_accepted_by_privacy_gate");

  const subjectHash = privacyRequest?.subjectHash ?? "";
  const matchedRecords = storeRecords.filter((record) => recordSubjectHash(record) === subjectHash);
  const retainedRecords = storeRecords.filter((record) => recordSubjectHash(record) !== subjectHash);
  if (matchedRecords.length > 0) checks.push("telemetry_store_privacy_subject_records_matched");
  else if (blockers.length === 0) blockers.push("telemetry_store_privacy_subject_records_missing");

  const exportedEntries = privacyRequest?.requestType === "export" ? matchedRecords.map(toExportEntry) : [];
  const deletionTombstones =
    privacyRequest?.requestType === "deletion"
      ? matchedRecords.map((record) => toDeletionTombstone(record, subjectHash, request.generatedAtUnix))
      : [];
  if (privacyRequest?.requestType === "export" && exportedEntries.length > 0) {
    checks.push("telemetry_store_privacy_export_entries_built");
  }
  if (privacyRequest?.requestType === "deletion" && deletionTombstones.length > 0) {
    checks.push("telemetry_store_privacy_deletion_tombstones_built");
  }

  if (blockers.length > 0) {
    return finalizeReport({
      ...baseReport(input, storeRecords, retainedRecords, matchedRecords, exportedEntries, deletionTombstones, checks, blockers, warnings),
      status: "blocked",
      storeHashBefore,
      storeHashAfter: storeHashBefore,
    });
  }

  const recordsAfter = privacyRequest.requestType === "deletion" ? retainedRecords : storeRecords;
  if (privacyRequest.requestType === "deletion") {
    await mkdirp(dirname(input.storePath));
    await writeText(input.storePath, renderPhase18TelemetryIngestStoreRecords(recordsAfter));
    checks.push("telemetry_store_privacy_local_store_mutated_for_deletion");
  } else {
    checks.push("telemetry_store_privacy_local_store_retained_for_export");
  }

  const storeHashAfter = stableHash(recordsAfter);
  const withoutHash = {
    ...baseReport(input, storeRecords, recordsAfter, matchedRecords, exportedEntries, deletionTombstones, checks, [], warnings),
    status: "local_operation_applied" as const,
    storeHashBefore,
    storeHashAfter,
  };
  return finalizeReport({
    ...withoutHash,
    operationHash: stableHash(withoutHash),
  });
}

export async function runPhase18TelemetryStorePrivacyOperationCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    mkdirp?: (path: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
    env?: Record<string, string | undefined>;
  } = {},
): Promise<Phase18TelemetryStorePrivacyOperationReport> {
  const options = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const env = io.env ?? process.env;
  const storePath = options.storePath ?? env.PHASE18_TELEMETRY_STORE_PATH ?? env.TELEMETRY_STORE_PATH ?? "";

  try {
    if (!options.requestPath) throw new Error("telemetry_store_privacy_operation_request_path_missing");
    if (!storePath) throw new Error("telemetry_store_privacy_operation_store_path_missing");
    const request = parsePhase18TelemetryStorePrivacyOperationRequest(await readText(options.requestPath));
    const report = await applyPhase18TelemetryStorePrivacyOperation({
      request,
      storePath,
      requestPath: options.requestPath,
      readText,
      writeText,
      mkdirp: io.mkdirp,
    });
    await writeOptionalArtifacts(report, options, writeText);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "local_operation_applied") {
      stderr(`Phase 18 telemetry store privacy operation ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = failedReport(storePath, options.requestPath, messageFromError(error));
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 telemetry store privacy operation failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validateRequestEnvelope(
  request: Phase18TelemetryStorePrivacyOperationRequest,
  checks: string[],
  blockers: string[],
): void {
  if (request.schemaVersion !== "phase18.telemetry_store_privacy_request.v1") {
    blockers.push("telemetry_store_privacy_request_schema_invalid");
  } else {
    checks.push("telemetry_store_privacy_request_schema_valid");
  }
  if (request.authority !== "LOCAL_TELEMETRY_STORE_PRIVACY_REQUEST_NOT_PRODUCTION_OPERATION") {
    blockers.push("telemetry_store_privacy_request_authority_invalid");
  } else {
    checks.push("telemetry_store_privacy_request_authority_non_canonical");
  }
  if (request.canonicalAuthority !== false) blockers.push("telemetry_store_privacy_request_claims_canonical_authority");
  if (request.settlementAuthority !== false) blockers.push("telemetry_store_privacy_request_claims_settlement_authority");
  if (request.productionTelemetryAuthority !== false) {
    blockers.push("telemetry_store_privacy_request_claims_production_telemetry_authority");
  }
  if (!Number.isInteger(request.generatedAtUnix) || request.generatedAtUnix <= 0) {
    blockers.push("telemetry_store_privacy_request_generated_at_invalid");
  }
  if (request.policy?.performsLiveDeletion !== false) blockers.push("telemetry_store_privacy_policy_allows_live_deletion");
  if (request.policy?.performsLiveExport !== false) blockers.push("telemetry_store_privacy_policy_allows_live_export");
  if (request.policy?.mutatesLocalStoreOnly !== true) blockers.push("telemetry_store_privacy_policy_missing_local_only");
  if (request.policy?.requiresAcceptedTelemetry !== true) {
    blockers.push("telemetry_store_privacy_policy_missing_accepted_telemetry");
  }
  if (!request.request?.requestId) blockers.push("telemetry_store_privacy_request_id_missing");
  if (!request.request?.subjectHash) blockers.push("telemetry_store_privacy_subject_hash_missing");
  if (!["deletion", "export"].includes(request.request?.requestType ?? "")) {
    blockers.push("telemetry_store_privacy_request_type_invalid");
  }
}

function baseReport(
  input: {
    request: Phase18TelemetryStorePrivacyOperationRequest;
    storePath: string;
    requestPath?: string;
  },
  storeRecords: Phase18TelemetryIngestStoreRecord[],
  retainedRecords: Phase18TelemetryIngestStoreRecord[],
  matchedRecords: Phase18TelemetryIngestStoreRecord[],
  exportedEntries: Phase18PrivacyExportEntry[],
  deletionTombstones: Phase18PrivacyDeletionTombstone[],
  checks: string[],
  blockers: string[],
  warnings: string[],
): Omit<Phase18TelemetryStorePrivacyOperationReport, "reportHash" | "status"> {
  return {
    schemaVersion: "phase18.telemetry_store_privacy_operation.v1",
    authority: "non_canonical_local_telemetry_store_privacy_operation",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionTelemetryAuthority: false,
    storePath: input.storePath,
    redactedStorePath: redactPath(input.storePath),
    requestPath: input.requestPath,
    requestId: input.request.request?.requestId,
    requestType: input.request.request?.requestType,
    subjectHash: input.request.request?.subjectHash,
    generatedAtUnix: input.request.generatedAtUnix,
    storeRecordCountBefore: storeRecords.length,
    storeRecordCountAfter: retainedRecords.length,
    matchedRecordCount: matchedRecords.length,
    exportedEntryCount: exportedEntries.length,
    deletionTombstoneCount: deletionTombstones.length,
    retainedRecordCount: retainedRecords.length,
    matchedReportHashes: matchedRecords.map((record) => record.reportHash).sort(),
    retainedReportHashes: retainedRecords.map((record) => record.reportHash).sort(),
    exportedEntries,
    deletionTombstones,
    checks: [...new Set(checks)].sort(),
    blockers: [...new Set(blockers)].sort(),
    warnings: [...new Set(warnings)].sort(),
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };
}

function toTriageReport(record: Phase18TelemetryIngestStoreRecord): Phase18TelemetryTriageReport {
  const reportWithoutStoredHash = { ...record.report };
  delete reportWithoutStoredHash.reportHash;
  return {
    ...reportWithoutStoredHash,
    reportId: recordId(record),
    receivedAtUnix: record.receivedAtUnix,
    submitterHash: recordSubjectHash(record),
  };
}

function toExportEntry(record: Phase18TelemetryIngestStoreRecord): Phase18PrivacyExportEntry {
  const triage = toTriageReport(record);
  const entry = {
    reportId: triage.reportId,
    receivedAtUnix: triage.receivedAtUnix,
    classification: triage.classification,
    severity: triage.severity,
    messageRedacted: "[REDACTED_MESSAGE_BODY]",
    messageHash: stableHash(triage.message),
    context: {
      appVersion: stringContext(record, "app_version", "appVersion"),
      platform: stringContext(record, "platform"),
      chainNetwork: stringContext(record, "chain_network", "chainNetwork"),
      lastZoneId: stringContext(record, "last_zone_id", "lastZoneId"),
      topFailingModule: stringContext(record, "top_failing_module", "topFailingModule"),
      attachmentCount: Array.isArray(record.report.attachments) ? record.report.attachments.length : 0,
    },
  };
  return {
    ...entry,
    entryHash: stableHash(entry),
  };
}

function toDeletionTombstone(
  record: Phase18TelemetryIngestStoreRecord,
  subjectHash: string,
  deletedAtUnix: number,
): Phase18PrivacyDeletionTombstone {
  const tombstone = {
    reportId: recordId(record),
    subjectHash,
    deletedAtUnix,
    reason: "user_privacy_request" as const,
  };
  return {
    ...tombstone,
    tombstoneHash: stableHash(tombstone),
  };
}

async function writeOptionalArtifacts(
  report: Phase18TelemetryStorePrivacyOperationReport,
  options: ParsedArgs,
  writeText: (path: string, text: string) => Promise<void>,
): Promise<void> {
  if (options.exportOutPath) await writeText(options.exportOutPath, `${JSON.stringify(report.exportedEntries, null, options.pretty ? 2 : 0)}\n`);
  if (options.tombstoneOutPath) {
    await writeText(options.tombstoneOutPath, `${JSON.stringify(report.deletionTombstones, null, options.pretty ? 2 : 0)}\n`);
  }
}

function recordId(record: Phase18TelemetryIngestStoreRecord): string {
  return (
    stringContext(record, "report_id", "reportId") ??
    `store:${record.reportHash.slice("sha256:".length, "sha256:".length + 16)}`
  );
}

function recordSubjectHash(record: Phase18TelemetryIngestStoreRecord): string | undefined {
  return stringContext(record, "submitter_hash", "submitterHash", "subject_hash", "subjectHash");
}

function stringContext(record: Phase18TelemetryIngestStoreRecord, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record.report.context?.[key];
    if (typeof value === "string" && value.length > 0) return value;
  }
  return undefined;
}

function failedReport(
  storePath: string | undefined,
  requestPath: string | undefined,
  message: string,
): Phase18TelemetryStorePrivacyOperationReport {
  return finalizeReport({
    schemaVersion: "phase18.telemetry_store_privacy_operation.v1",
    authority: "non_canonical_local_telemetry_store_privacy_operation",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionTelemetryAuthority: false,
    status: "failed",
    storePath,
    redactedStorePath: redactPath(storePath),
    requestPath,
    generatedAtUnix: 0,
    storeRecordCountBefore: 0,
    storeRecordCountAfter: 0,
    matchedRecordCount: 0,
    exportedEntryCount: 0,
    deletionTombstoneCount: 0,
    retainedRecordCount: 0,
    matchedReportHashes: [],
    retainedReportHashes: [],
    exportedEntries: [],
    deletionTombstones: [],
    checks: [],
    blockers: [`telemetry_store_privacy_operation_failed:${sanitizeDiagnostic(message)}`],
    warnings: [],
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  });
}

function finalizeReport(
  report: Omit<Phase18TelemetryStorePrivacyOperationReport, "reportHash">,
): Phase18TelemetryStorePrivacyOperationReport {
  return {
    ...report,
    reportHash: computePhase18TelemetryStorePrivacyOperationReportHash(report),
  };
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--request") {
      parsed.requestPath = value;
      i += 1;
    } else if (arg === "--store") {
      parsed.storePath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--export-out") {
      parsed.exportOutPath = value;
      i += 1;
    } else if (arg === "--tombstone-out") {
      parsed.tombstoneOutPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run telemetry:store-privacy-operation -- --request privacy-request.json --store telemetry.jsonl [--out report.json] [--export-out export.json] [--tombstone-out tombstones.json] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function pathContainsSecretMarker(value: string | undefined): boolean {
  const lowered = (value ?? "").toLowerCase();
  return PATH_SECRET_MARKERS.some((marker) => lowered.includes(marker));
}

function redactPath(value: string | undefined): string | undefined {
  if (!value) return value;
  let redacted = value;
  for (const marker of PATH_SECRET_MARKERS) {
    const index = redacted.toLowerCase().indexOf(marker);
    if (index >= 0) redacted = `${redacted.slice(0, index + marker.length)}<redacted>`;
  }
  return redacted;
}

function sanitizeDiagnostic(value: string): string {
  return value
    .replace(/private[_ ]key/gi, "[REDACTED_SECRET_MARKER]")
    .replace(/seed phrase/gi, "[REDACTED_SECRET_MARKER]")
    .replace(/mnemonic/gi, "[REDACTED_SECRET_MARKER]")
    .replace(/bearer\s+/gi, "[REDACTED_SECRET_MARKER] ")
    .replace(/auth token/gi, "[REDACTED_SECRET_MARKER]");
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
  runPhase18TelemetryStorePrivacyOperationCli().then((report) => {
    process.exitCode = report.status === "local_operation_applied" ? 0 : 2;
  });
}
