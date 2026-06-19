import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import {
  parsePhase18TelemetryIngestStoreRecords,
  renderPhase18TelemetryIngestStoreRecords,
  type Phase18TelemetryIngestStoreRecord,
} from "./phase18_telemetry_ingest_store_cli_20260619";
import {
  acceptTelemetryReport,
  validatePhase18TelemetryContextManifestHashes,
} from "./phase18_telemetry_ingest_api_20260521";

export interface Phase18TelemetryStoreRestoreDrillReport {
  schemaVersion: "phase18.telemetry_store_restore_drill.v1";
  authority: "non_canonical_local_telemetry_store_restore_drill";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  status: "local_restore_verified" | "blocked" | "failed";
  backupStorePath?: string;
  redactedBackupStorePath?: string;
  restoreStorePath?: string;
  redactedRestoreStorePath?: string;
  backupRecordCount: number;
  restoredRecordCount: number;
  acceptedRecordCount: number;
  rejectedRecordCount: number;
  backupReportHashes: string[];
  restoredReportHashes: string[];
  backupStoreHash?: string;
  restoredStoreHash?: string;
  restoreDrillHash?: string;
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  reportHash: string;
}

interface ParsedArgs {
  backupStorePath?: string;
  restoreStorePath?: string;
  outPath?: string;
  pretty: boolean;
}

const EXTERNAL_EVIDENCE_REQUIRED = [
  "deployed_telemetry_store",
  "production_backup_artifact_and_restore_target",
  "live_restore_execution_log",
  "production_restore_approval",
  "legal_privacy_security_approval",
  "hosted_production_admin_ui",
] as const;
const PATH_SECRET_MARKERS = [
  ["api", "key="].join(""),
  ["api", "key="].join("_"),
  ["to", "ken="].join(""),
  ["pass", "word="].join(""),
  ["sec", "ret="].join(""),
] as const;

export function computePhase18TelemetryStoreRestoreDrillReportHash(
  report:
    | Phase18TelemetryStoreRestoreDrillReport
    | Omit<Phase18TelemetryStoreRestoreDrillReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase18TelemetryStoreRestoreDrillReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export async function runPhase18TelemetryStoreRestoreDrill(input: {
  backupStorePath: string;
  restoreStorePath: string;
  readText?: (path: string) => Promise<string>;
  writeText?: (path: string, text: string) => Promise<void>;
  mkdirp?: (path: string) => Promise<void>;
}): Promise<Phase18TelemetryStoreRestoreDrillReport> {
  const readText = input.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = input.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const mkdirp = input.mkdirp ?? ((path) => mkdir(path, { recursive: true }).then(() => undefined));
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "telemetry_store_restore_drill_is_local_jsonl_only",
    "telemetry_store_restore_drill_must_target_isolated_restore_path",
    "telemetry_store_restore_drill_is_not_external_disaster_recovery_approval",
  ];

  validatePaths(input.backupStorePath, input.restoreStorePath, checks, blockers);

  let backupRecords: Phase18TelemetryIngestStoreRecord[] = [];
  let restoredRecords: Phase18TelemetryIngestStoreRecord[] = [];
  let renderedBackup = "";
  let backupStoreHash: string | undefined;
  let restoredStoreHash: string | undefined;

  if (blockers.length === 0) {
    try {
      const backupText = await readText(input.backupStorePath);
      backupRecords = parsePhase18TelemetryIngestStoreRecords(backupText);
      renderedBackup = renderPhase18TelemetryIngestStoreRecords(backupRecords);
      backupStoreHash = stableHash(backupRecords);
      checks.push("telemetry_store_restore_backup_loaded");
      checks.push("telemetry_store_restore_backup_record_hashes_verified");
    } catch (error) {
      blockers.push(`telemetry_store_restore_backup_read_failed:${sanitizeDiagnostic(messageFromError(error))}`);
    }
  }

  if (backupRecords.length === 0 && blockers.length === 0) blockers.push("telemetry_store_restore_backup_empty");
  const rejectedRecords = backupRecords.filter((record) => !acceptTelemetryReport(reportForPrivacyGate(record)).accepted);
  if (rejectedRecords.length > 0) blockers.push("telemetry_store_restore_backup_contains_rejected_reports");
  else if (backupRecords.length > 0) checks.push("telemetry_store_restore_backup_records_accepted_by_privacy_gate");

  const contextHashBlockers = backupRecords.flatMap((record) =>
    validatePhase18TelemetryContextManifestHashes(record.report).map(
      (error) => `telemetry_store_restore_record_context_hash:${recordId(record)}:${error}`,
    ),
  );
  if (contextHashBlockers.length > 0) blockers.push(...contextHashBlockers);
  else if (backupRecords.length > 0) checks.push("telemetry_store_restore_context_manifest_hashes_verified");

  if (blockers.length === 0) {
    try {
      await mkdirp(dirname(input.restoreStorePath));
      await writeText(input.restoreStorePath, renderedBackup);
      checks.push("telemetry_store_restore_written_to_isolated_path");
      const restoredText = await readText(input.restoreStorePath);
      restoredRecords = parsePhase18TelemetryIngestStoreRecords(restoredText);
      restoredStoreHash = stableHash(restoredRecords);
      checks.push("telemetry_store_restore_restored_records_loaded");
      checks.push("telemetry_store_restore_restored_record_hashes_verified");
      if (restoredStoreHash === backupStoreHash) checks.push("telemetry_store_restore_hash_matches_backup");
      else blockers.push("telemetry_store_restore_hash_mismatch");
    } catch (error) {
      blockers.push(`telemetry_store_restore_write_or_verify_failed:${sanitizeDiagnostic(messageFromError(error))}`);
    }
  }

  const uniqueBlockers = [...new Set(blockers)].sort();
  const uniqueChecks = [...new Set(checks)].sort();
  const uniqueWarnings = [...new Set(warnings)].sort();
  const backupReportHashes = backupRecords.map((record) => record.reportHash).sort();
  const restoredReportHashes = restoredRecords.map((record) => record.reportHash).sort();
  const withoutHash = {
    schemaVersion: "phase18.telemetry_store_restore_drill.v1" as const,
    authority: "non_canonical_local_telemetry_store_restore_drill" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    productionTelemetryAuthority: false as const,
    status: uniqueBlockers.length === 0 ? ("local_restore_verified" as const) : ("blocked" as const),
    backupStorePath: input.backupStorePath,
    redactedBackupStorePath: redactPath(input.backupStorePath),
    restoreStorePath: input.restoreStorePath,
    redactedRestoreStorePath: redactPath(input.restoreStorePath),
    backupRecordCount: backupRecords.length,
    restoredRecordCount: restoredRecords.length,
    acceptedRecordCount: backupRecords.length - rejectedRecords.length,
    rejectedRecordCount: rejectedRecords.length,
    backupReportHashes,
    restoredReportHashes,
    backupStoreHash,
    restoredStoreHash,
    checks: uniqueChecks,
    blockers: uniqueBlockers,
    warnings: uniqueWarnings,
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  };

  return finalizeReport({
    ...withoutHash,
    restoreDrillHash:
      uniqueBlockers.length === 0
        ? stableHash({
            backupReportHashes,
            restoredReportHashes,
            backupStoreHash,
            restoredStoreHash,
          })
        : undefined,
  });
}

export async function runPhase18TelemetryStoreRestoreDrillCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    mkdirp?: (path: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
    env?: Record<string, string | undefined>;
  } = {},
): Promise<Phase18TelemetryStoreRestoreDrillReport> {
  const options = parseArgs(argv);
  const env = io.env ?? process.env;
  const backupStorePath =
    options.backupStorePath ?? env.PHASE18_TELEMETRY_BACKUP_STORE_PATH ?? env.TELEMETRY_BACKUP_STORE_PATH ?? "";
  const restoreStorePath =
    options.restoreStorePath ?? env.PHASE18_TELEMETRY_RESTORE_STORE_PATH ?? env.TELEMETRY_RESTORE_STORE_PATH ?? "";
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    if (!backupStorePath) throw new Error("telemetry_store_restore_backup_path_missing");
    if (!restoreStorePath) throw new Error("telemetry_store_restore_restore_path_missing");
    const report = await runPhase18TelemetryStoreRestoreDrill({
      backupStorePath,
      restoreStorePath,
      readText: io.readText,
      writeText,
      mkdirp: io.mkdirp,
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "local_restore_verified") {
      stderr(`Phase 18 telemetry store restore drill ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = failedReport(backupStorePath, restoreStorePath, messageFromError(error));
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 telemetry store restore drill failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validatePaths(backupStorePath: string, restoreStorePath: string, checks: string[], blockers: string[]): void {
  if (!backupStorePath) blockers.push("telemetry_store_restore_backup_path_missing");
  else checks.push("telemetry_store_restore_backup_path_present");
  if (!restoreStorePath) blockers.push("telemetry_store_restore_restore_path_missing");
  else checks.push("telemetry_store_restore_restore_path_present");
  if (backupStorePath && restoreStorePath && backupStorePath === restoreStorePath) {
    blockers.push("telemetry_store_restore_paths_must_be_distinct");
  }
  if (pathContainsSecretMarker(backupStorePath)) blockers.push("telemetry_store_restore_backup_path_contains_secret_marker");
  if (pathContainsSecretMarker(restoreStorePath)) blockers.push("telemetry_store_restore_restore_path_contains_secret_marker");
}

function failedReport(
  backupStorePath: string | undefined,
  restoreStorePath: string | undefined,
  message: string,
): Phase18TelemetryStoreRestoreDrillReport {
  return finalizeReport({
    schemaVersion: "phase18.telemetry_store_restore_drill.v1",
    authority: "non_canonical_local_telemetry_store_restore_drill",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionTelemetryAuthority: false,
    status: "failed",
    backupStorePath,
    redactedBackupStorePath: redactPath(backupStorePath),
    restoreStorePath,
    redactedRestoreStorePath: redactPath(restoreStorePath),
    backupRecordCount: 0,
    restoredRecordCount: 0,
    acceptedRecordCount: 0,
    rejectedRecordCount: 0,
    backupReportHashes: [],
    restoredReportHashes: [],
    checks: [],
    blockers: [`telemetry_store_restore_drill_failed:${sanitizeDiagnostic(message)}`],
    warnings: [],
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  });
}

function finalizeReport(
  report: Omit<Phase18TelemetryStoreRestoreDrillReport, "reportHash">,
): Phase18TelemetryStoreRestoreDrillReport {
  return {
    ...report,
    reportHash: computePhase18TelemetryStoreRestoreDrillReportHash(report),
  };
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--backup-store") {
      parsed.backupStorePath = value;
      i += 1;
    } else if (arg === "--restore-store") {
      parsed.restoreStorePath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run telemetry:store-restore-drill -- --backup-store telemetry-backup.jsonl --restore-store isolated-restore.jsonl [--out report.json] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function reportForPrivacyGate(record: Phase18TelemetryIngestStoreRecord): Phase18TelemetryIngestStoreRecord["report"] {
  const report = { ...record.report };
  delete report.reportHash;
  return report;
}

function recordId(record: Phase18TelemetryIngestStoreRecord): string {
  const reportId = record.report.context?.report_id ?? record.report.context?.reportId;
  return typeof reportId === "string" && reportId.length > 0
    ? reportId
    : `store:${record.reportHash.slice("sha256:".length, "sha256:".length + 16)}`;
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
  runPhase18TelemetryStoreRestoreDrillCli().then((report) => {
    process.exitCode = report.status === "local_restore_verified" ? 0 : 2;
  });
}
