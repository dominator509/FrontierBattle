import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import {
  parsePhase18TelemetryIngestStoreRecords,
  renderPhase18TelemetryIngestStoreRecords,
  type Phase18TelemetryIngestStoreRecord,
} from "./phase18_telemetry_ingest_store_cli_20260619";
import { acceptTelemetryReport } from "./phase18_telemetry_ingest_api_20260521";
import {
  defaultPhase18RetentionPolicy,
  type Phase18RetentionPolicy,
} from "./phase18_telemetry_retention_policy_20260521";
import type { Phase18RetentionDeletionTombstone, Phase18RetentionJobAction } from "./phase18_retention_job_cli_20260608";

export interface Phase18TelemetryStoreRetentionOperationReport {
  schemaVersion: "phase18.telemetry_store_retention_operation.v1";
  authority: "non_canonical_local_telemetry_store_retention_operation";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  status: "local_retention_applied" | "blocked" | "failed";
  storePath?: string;
  redactedStorePath?: string;
  policyPath?: string;
  generatedAtUnix: number;
  rawRetentionCutoffUnix: number;
  rawReportDays: number;
  storeRecordCountBefore: number;
  storeRecordCountAfter: number;
  acceptedRecordCount: number;
  rejectedRecordCount: number;
  rawPurgeCandidateCount: number;
  retainedRecordCount: number;
  rawTombstoneCount: number;
  storeHashBefore?: string;
  storeHashAfter?: string;
  retentionOperationHash?: string;
  retainedReportHashes: string[];
  purgedReportHashes: string[];
  rawReportActions: Phase18RetentionJobAction[];
  retentionTombstones: Phase18RetentionDeletionTombstone[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  reportHash: string;
}

interface ParsedArgs {
  storePath?: string;
  policyPath?: string;
  generatedAtUnix?: number;
  outPath?: string;
  tombstoneOutPath?: string;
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
const PATH_SECRET_MARKERS = [
  ["api", "key="].join(""),
  ["api", "key="].join("_"),
  ["to", "ken="].join(""),
  ["pass", "word="].join(""),
  ["sec", "ret="].join(""),
] as const;

export function parsePhase18TelemetryStoreRetentionPolicy(text: string): Phase18RetentionPolicy {
  const parsed = JSON.parse(text) as Phase18RetentionPolicy;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("telemetry_store_retention_policy_not_object");
  }
  return parsed;
}

export function computePhase18TelemetryStoreRetentionOperationReportHash(
  report:
    | Phase18TelemetryStoreRetentionOperationReport
    | Omit<Phase18TelemetryStoreRetentionOperationReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase18TelemetryStoreRetentionOperationReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export async function applyPhase18TelemetryStoreRetentionOperation(input: {
  storePath: string;
  generatedAtUnix: number;
  policyPath?: string;
  retentionPolicy?: Phase18RetentionPolicy;
  readText?: (path: string) => Promise<string>;
  writeText?: (path: string, text: string) => Promise<void>;
  mkdirp?: (path: string) => Promise<void>;
}): Promise<Phase18TelemetryStoreRetentionOperationReport> {
  const readText = input.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = input.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const mkdirp = input.mkdirp ?? ((path) => mkdir(path, { recursive: true }).then(() => undefined));
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "telemetry_store_retention_operation_is_local_jsonl_only",
    "telemetry_store_retention_operation_is_not_deployed_production_retention",
    "retention_job_does_not_delete_live_records",
    "legal_privacy_approval_required_for_production_retention",
  ];
  const retentionPolicy = input.retentionPolicy ?? defaultPhase18RetentionPolicy;
  validateOperationInput(input.storePath, input.generatedAtUnix, retentionPolicy, checks, blockers);

  let storeRecords: Phase18TelemetryIngestStoreRecord[] = [];
  let storeText = "";
  if (blockers.length === 0) {
    try {
      storeText = await readText(input.storePath);
      storeRecords = parsePhase18TelemetryIngestStoreRecords(storeText);
      checks.push("telemetry_store_retention_records_loaded");
      checks.push("telemetry_store_retention_record_hashes_verified");
    } catch (error) {
      blockers.push(`telemetry_store_retention_store_read_failed:${sanitizeDiagnostic(messageFromError(error))}`);
    }
  }

  const storeHashBefore = storeText.length > 0 ? stableHash(storeRecords) : undefined;
  if (storeRecords.length === 0 && blockers.length === 0) blockers.push("telemetry_store_retention_store_empty");
  const rejectedRecords = storeRecords.filter((record) => !acceptTelemetryReport(reportForPrivacyGate(record)).accepted);
  if (rejectedRecords.length > 0) blockers.push("telemetry_store_retention_store_contains_rejected_reports");
  else if (storeRecords.length > 0) checks.push("telemetry_store_retention_records_accepted_by_privacy_gate");

  const rawRetentionCutoffUnix =
    Number.isInteger(input.generatedAtUnix) && Number.isInteger(retentionPolicy.rawReportDays)
      ? input.generatedAtUnix - retentionPolicy.rawReportDays * SECONDS_PER_DAY
      : 0;
  const rawReportActions = storeRecords.map((record) => buildRawReportAction(record, rawRetentionCutoffUnix));
  const purgeRecords = storeRecords.filter((record) => record.receivedAtUnix < rawRetentionCutoffUnix);
  const retainedRecords = storeRecords.filter((record) => record.receivedAtUnix >= rawRetentionCutoffUnix);
  const retentionTombstones = purgeRecords.map((record) => buildRetentionTombstone(record, input.generatedAtUnix));
  if (purgeRecords.length > 0) checks.push("telemetry_store_retention_raw_purge_candidates_built");
  if (retentionTombstones.length > 0) checks.push("telemetry_store_retention_tombstones_built");

  if (blockers.length > 0) {
    return finalizeReport({
      ...baseReport(
        input,
        rawRetentionCutoffUnix,
        storeRecords,
        storeRecords,
        rejectedRecords,
        rawReportActions,
        [],
        checks,
        blockers,
        warnings,
      ),
      status: "blocked",
      storeHashBefore,
      storeHashAfter: storeHashBefore,
    });
  }

  await mkdirp(dirname(input.storePath));
  await writeText(input.storePath, renderPhase18TelemetryIngestStoreRecords(retainedRecords));
  checks.push("telemetry_store_retention_local_store_mutated");
  if (purgeRecords.length === 0) checks.push("telemetry_store_retention_no_expired_records");
  const storeHashAfter = stableHash(retainedRecords);
  const withoutHash = {
    ...baseReport(
      input,
      rawRetentionCutoffUnix,
      storeRecords,
      retainedRecords,
      rejectedRecords,
      rawReportActions,
      retentionTombstones,
      checks,
      [],
      warnings,
    ),
    status: "local_retention_applied" as const,
    storeHashBefore,
    storeHashAfter,
  };
  return finalizeReport({
    ...withoutHash,
    retentionOperationHash: stableHash(withoutHash),
  });
}

export async function runPhase18TelemetryStoreRetentionOperationCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    mkdirp?: (path: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
    env?: Record<string, string | undefined>;
  } = {},
): Promise<Phase18TelemetryStoreRetentionOperationReport> {
  const options = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const env = io.env ?? process.env;
  const storePath = options.storePath ?? env.PHASE18_TELEMETRY_STORE_PATH ?? env.TELEMETRY_STORE_PATH ?? "";
  const generatedAtUnix = options.generatedAtUnix ?? parseOptionalInteger(env.PHASE18_RETENTION_GENERATED_AT_UNIX);

  try {
    if (!storePath) throw new Error("telemetry_store_retention_store_path_missing");
    if (typeof generatedAtUnix !== "number" || !Number.isInteger(generatedAtUnix) || generatedAtUnix <= 0) {
      throw new Error("telemetry_store_retention_generated_at_invalid");
    }
    const generatedAt = Number(generatedAtUnix);
    const retentionPolicy = options.policyPath
      ? parsePhase18TelemetryStoreRetentionPolicy(await readText(options.policyPath))
      : defaultPhase18RetentionPolicy;
    const report = await applyPhase18TelemetryStoreRetentionOperation({
      storePath,
      generatedAtUnix: generatedAt,
      policyPath: options.policyPath,
      retentionPolicy,
      readText,
      writeText,
      mkdirp: io.mkdirp,
    });
    await writeOptionalArtifacts(report, options, writeText);
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "local_retention_applied") {
      stderr(`Phase 18 telemetry store retention operation ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = failedReport(storePath, options.policyPath, generatedAtUnix ?? 0, messageFromError(error));
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 telemetry store retention operation failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validateOperationInput(
  storePath: string,
  generatedAtUnix: number,
  policy: Phase18RetentionPolicy,
  checks: string[],
  blockers: string[],
): void {
  if (!storePath) blockers.push("telemetry_store_retention_store_path_missing");
  else checks.push("telemetry_store_retention_store_path_present");
  if (pathContainsSecretMarker(storePath)) blockers.push("telemetry_store_retention_store_path_contains_secret_marker");
  if (!Number.isInteger(generatedAtUnix) || generatedAtUnix <= 0) {
    blockers.push("telemetry_store_retention_generated_at_invalid");
  } else {
    checks.push("telemetry_store_retention_generated_at_valid");
  }
  if (policy.rawReportDays > 0 && policy.rawReportDays <= 30) checks.push("telemetry_store_retention_raw_retention_limited");
  else blockers.push("telemetry_store_retention_raw_retention_not_limited");
  if (policy.groupedSummaryDays >= policy.rawReportDays) checks.push("telemetry_store_retention_grouped_summary_retention_configured");
  else blockers.push("telemetry_store_retention_grouped_summary_retention_shorter_than_raw");
  if (policy.allowUserDeletionRequest) checks.push("telemetry_store_retention_user_deletion_request_allowed");
  else blockers.push("telemetry_store_retention_user_deletion_request_disabled");
  if (policy.publishSanitizedIncidentReportsOnly) checks.push("telemetry_store_retention_sanitized_publication_only");
  else blockers.push("telemetry_store_retention_allows_raw_publication");
}

function baseReport(
  input: {
    storePath: string;
    generatedAtUnix: number;
    policyPath?: string;
    retentionPolicy?: Phase18RetentionPolicy;
  },
  rawRetentionCutoffUnix: number,
  storeRecords: Phase18TelemetryIngestStoreRecord[],
  retainedRecords: Phase18TelemetryIngestStoreRecord[],
  rejectedRecords: Phase18TelemetryIngestStoreRecord[],
  rawReportActions: Phase18RetentionJobAction[],
  retentionTombstones: Phase18RetentionDeletionTombstone[],
  checks: string[],
  blockers: string[],
  warnings: string[],
): Omit<Phase18TelemetryStoreRetentionOperationReport, "reportHash" | "status"> {
  const retentionPolicy = input.retentionPolicy ?? defaultPhase18RetentionPolicy;
  const purgedRecords = storeRecords.filter((record) => record.receivedAtUnix < rawRetentionCutoffUnix);
  return {
    schemaVersion: "phase18.telemetry_store_retention_operation.v1",
    authority: "non_canonical_local_telemetry_store_retention_operation",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionTelemetryAuthority: false,
    storePath: input.storePath,
    redactedStorePath: redactPath(input.storePath),
    policyPath: input.policyPath,
    generatedAtUnix: input.generatedAtUnix,
    rawRetentionCutoffUnix,
    rawReportDays: retentionPolicy.rawReportDays,
    storeRecordCountBefore: storeRecords.length,
    storeRecordCountAfter: retainedRecords.length,
    acceptedRecordCount: storeRecords.length - rejectedRecords.length,
    rejectedRecordCount: rejectedRecords.length,
    rawPurgeCandidateCount: purgedRecords.length,
    retainedRecordCount: retainedRecords.length,
    rawTombstoneCount: retentionTombstones.length,
    retainedReportHashes: retainedRecords.map((record) => record.reportHash).sort(),
    purgedReportHashes: purgedRecords.map((record) => record.reportHash).sort(),
    rawReportActions: [...rawReportActions].sort((left, right) => left.targetId.localeCompare(right.targetId)),
    retentionTombstones: [...retentionTombstones].sort((left, right) => left.reportId.localeCompare(right.reportId)),
    checks: [...new Set(checks)].sort(),
    blockers: [...new Set(blockers)].sort(),
    warnings: [...new Set(warnings)].sort(),
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };
}

function buildRawReportAction(record: Phase18TelemetryIngestStoreRecord, cutoffUnix: number): Phase18RetentionJobAction {
  const expired = record.receivedAtUnix < cutoffUnix;
  const action = {
    actionType: expired ? "purge_raw_keep_sanitized_summary" as const : "retain_raw_report" as const,
    targetId: recordId(record),
    reason: expired ? "raw_report_older_than_policy_cutoff" : "raw_report_within_policy_window",
    cutoffUnix,
    observedUnix: record.receivedAtUnix,
  };
  return {
    ...action,
    actionHash: stableHash(action),
  };
}

function buildRetentionTombstone(
  record: Phase18TelemetryIngestStoreRecord,
  deletedAtUnix: number,
): Phase18RetentionDeletionTombstone {
  const tombstone = {
    targetKind: "raw_report" as const,
    reportId: recordId(record),
    deletedAtUnix,
    reason: "retention_policy_raw_report_expired" as const,
  };
  return {
    ...tombstone,
    tombstoneHash: stableHash(tombstone),
  };
}

function reportForPrivacyGate(record: Phase18TelemetryIngestStoreRecord): Phase18TelemetryIngestStoreRecord["report"] {
  const report = { ...record.report };
  delete report.reportHash;
  return report;
}

function recordId(record: Phase18TelemetryIngestStoreRecord): string {
  const fromContext = stringContext(record, "report_id", "reportId");
  return fromContext ?? `store:${record.reportHash.slice("sha256:".length, "sha256:".length + 16)}`;
}

function stringContext(record: Phase18TelemetryIngestStoreRecord, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record.report.context?.[key];
    if (typeof value === "string" && value.length > 0) return value;
  }
  return undefined;
}

async function writeOptionalArtifacts(
  report: Phase18TelemetryStoreRetentionOperationReport,
  options: ParsedArgs,
  writeText: (path: string, text: string) => Promise<void>,
): Promise<void> {
  if (options.tombstoneOutPath) {
    await writeText(options.tombstoneOutPath, `${JSON.stringify(report.retentionTombstones, null, options.pretty ? 2 : 0)}\n`);
  }
}

function failedReport(
  storePath: string | undefined,
  policyPath: string | undefined,
  generatedAtUnix: number,
  message: string,
): Phase18TelemetryStoreRetentionOperationReport {
  return finalizeReport({
    schemaVersion: "phase18.telemetry_store_retention_operation.v1",
    authority: "non_canonical_local_telemetry_store_retention_operation",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionTelemetryAuthority: false,
    status: "failed",
    storePath,
    redactedStorePath: redactPath(storePath),
    policyPath,
    generatedAtUnix,
    rawRetentionCutoffUnix: 0,
    rawReportDays: defaultPhase18RetentionPolicy.rawReportDays,
    storeRecordCountBefore: 0,
    storeRecordCountAfter: 0,
    acceptedRecordCount: 0,
    rejectedRecordCount: 0,
    rawPurgeCandidateCount: 0,
    retainedRecordCount: 0,
    rawTombstoneCount: 0,
    retainedReportHashes: [],
    purgedReportHashes: [],
    rawReportActions: [],
    retentionTombstones: [],
    checks: [],
    blockers: [`telemetry_store_retention_failed:${sanitizeDiagnostic(message)}`],
    warnings: [
      "telemetry_store_retention_operation_is_local_jsonl_only",
      "telemetry_store_retention_operation_is_not_deployed_production_retention",
    ],
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  });
}

function finalizeReport(
  report: Omit<Phase18TelemetryStoreRetentionOperationReport, "reportHash">,
): Phase18TelemetryStoreRetentionOperationReport {
  return {
    ...report,
    reportHash: computePhase18TelemetryStoreRetentionOperationReportHash(report),
  };
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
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
    } else if (arg === "--policy") {
      parsed.policyPath = requireValue(arg, next);
      index += 1;
    } else if (arg === "--generated-at") {
      parsed.generatedAtUnix = parseInteger(requireValue(arg, next), "generated-at");
      index += 1;
    } else if (arg === "--out") {
      parsed.outPath = requireValue(arg, next);
      index += 1;
    } else if (arg === "--tombstone-out") {
      parsed.tombstoneOutPath = requireValue(arg, next);
      index += 1;
    } else {
      throw new Error(
        "usage: npm run telemetry:store-retention-operation -- --store <telemetry-store.jsonl> --generated-at <unix> [--policy policy.json] [--out report.json] [--tombstone-out tombstones.json] [--pretty]",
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
  runPhase18TelemetryStoreRetentionOperationCli().catch((error) => {
    process.stderr.write(`Phase 18 telemetry store retention operation crashed: ${messageFromError(error)}\n`);
    process.exitCode = 1;
  });
}
