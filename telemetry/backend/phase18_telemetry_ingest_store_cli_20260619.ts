import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import {
  acceptTelemetryReport,
  computePhase18TelemetryReportHash,
  type Phase18TelemetryReport,
} from "./phase18_telemetry_ingest_api_20260521";

export interface Phase18TelemetryIngestStoreRecord {
  schemaVersion: "phase18.telemetry_ingest_store_record.v1";
  authority: "LOCAL_TELEMETRY_INGEST_STORE_RECORD_NOT_PRODUCTION_STORAGE";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  reportHash: string;
  classification: string;
  severity: string;
  receivedAtUnix: number;
  report: Phase18TelemetryReport;
  ingestRecordHash: string;
}

export interface Phase18TelemetryIngestStoreReport {
  schemaVersion: "phase18.telemetry_ingest_store_report.v1";
  authority: "non_canonical_local_telemetry_ingest_store";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionTelemetryAuthority: false;
  status: "persisted" | "blocked" | "failed";
  storePath?: string;
  redactedStorePath?: string;
  receivedAtUnix: number;
  inputReportCount: number;
  acceptedReportCount: number;
  rejectedReportCount: number;
  appendedRecordCount: number;
  prunedRecordCount: number;
  retainedRecordCount: number;
  maxRecords: number;
  maxBytes: number;
  storeBytesBefore: number;
  storeBytesAfter: number;
  acceptedReportHashes: string[];
  rejectedReportHashes: string[];
  ingestRecordHashes: string[];
  storeSnapshotHash?: string;
  ingestStoreHash?: string;
  checks: string[];
  blockers: string[];
  warnings: string[];
  externalEvidenceRequired: string[];
  reportHash: string;
}

interface ParsedArgs {
  reportPath?: string;
  storePath?: string;
  outPath?: string;
  pretty: boolean;
  maxRecords: number;
  maxBytes: number;
}

export interface Phase18TelemetryIngestStoreOptions {
  reports: Phase18TelemetryReport[];
  storePath: string;
  receivedAtUnix?: number;
  maxRecords?: number;
  maxBytes?: number;
  readText?: (path: string) => Promise<string>;
  writeText?: (path: string, text: string) => Promise<void>;
  mkdirp?: (path: string) => Promise<void>;
}

const DEFAULT_MAX_RECORDS = 1_000;
const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;
const EXTERNAL_EVIDENCE_REQUIRED = [
  "deployed_telemetry_ingest_service",
  "deployed_telemetry_store",
  "production_privacy_approval",
  "production_identity_and_rate_limits",
  "live_retention_job_execution",
  "hosted_production_admin_ui",
  "real_symbol_upload_and_symbolication",
] as const;
const UNSAFE_PATH_MARKERS = [
  ["private", "key="].join("_"),
  ["to", "ken="].join(""),
  ["api", "key="].join(""),
  ["api", "key="].join("_"),
  ["pass", "word="].join(""),
  ["sec", "ret="].join(""),
] as const;

export function parsePhase18TelemetryIngestReports(text: string): Phase18TelemetryReport[] {
  const parsed = JSON.parse(text) as Phase18TelemetryReport | Phase18TelemetryReport[];
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object") return [parsed];
  throw new Error("telemetry_ingest_report_json_not_object_or_array");
}

export function computePhase18TelemetryIngestStoreRecordHash(
  record: Phase18TelemetryIngestStoreRecord | Omit<Phase18TelemetryIngestStoreRecord, "ingestRecordHash">,
): string {
  const payload = { ...record } as Partial<Phase18TelemetryIngestStoreRecord>;
  delete payload.ingestRecordHash;
  return stableHash(payload);
}

export function computePhase18TelemetryIngestStoreReportHash(
  report: Phase18TelemetryIngestStoreReport | Omit<Phase18TelemetryIngestStoreReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase18TelemetryIngestStoreReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export function parsePhase18TelemetryIngestStoreRecords(text: string): Phase18TelemetryIngestStoreRecord[] {
  return parseStoreRecords(text);
}

export function renderPhase18TelemetryIngestStoreRecords(records: Phase18TelemetryIngestStoreRecord[]): string {
  return renderStoreRecords(records);
}

export async function persistPhase18TelemetryIngestReports(
  options: Phase18TelemetryIngestStoreOptions,
): Promise<Phase18TelemetryIngestStoreReport> {
  const storePath = options.storePath;
  const readText = options.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = options.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const mkdirp = options.mkdirp ?? ((path) => mkdir(path, { recursive: true }).then(() => undefined));
  const receivedAtUnix = options.receivedAtUnix ?? Math.floor(Date.now() / 1000);
  const maxRecords = options.maxRecords ?? DEFAULT_MAX_RECORDS;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "telemetry_ingest_store_is_local_file_backed_only",
    "telemetry_ingest_store_is_not_deployed_production_storage",
    "production_telemetry_upload_requires_deployed_privacy_approval",
  ];

  if (!storePath) blockers.push("telemetry_ingest_store_path_missing");
  if (!Number.isInteger(maxRecords) || maxRecords <= 0) blockers.push("telemetry_ingest_store_max_records_invalid");
  if (!Number.isInteger(maxBytes) || maxBytes <= 0) blockers.push("telemetry_ingest_store_max_bytes_invalid");
  if (pathContainsSecretMarker(storePath)) blockers.push("telemetry_ingest_store_path_contains_secret_marker");

  const reports = Array.isArray(options.reports) ? options.reports : [];
  if (reports.length === 0) blockers.push("telemetry_ingest_reports_missing");

  const acceptedReportHashes: string[] = [];
  const rejectedReportHashes: string[] = [];
  for (const report of reports) {
    const computedReportHash = computePhase18TelemetryReportHash(report);
    const acceptance = acceptTelemetryReport(report);
    if (acceptance.accepted) {
      acceptedReportHashes.push(computedReportHash);
    } else {
      rejectedReportHashes.push(computedReportHash);
      blockers.push(...acceptance.errors.map((error) => `telemetry_ingest_report_rejected:${sanitizeDiagnostic(error)}`));
    }
  }
  if (acceptedReportHashes.length === reports.length && reports.length > 0) checks.push("telemetry_ingest_reports_accepted_by_privacy_gate");
  if (acceptedReportHashes.every((hash) => /^sha256:[a-f0-9]{64}$/.test(hash))) checks.push("telemetry_ingest_report_hashes_bound");

  if (blockers.length > 0) {
    return finalizePhase18TelemetryIngestStoreReport({
      schemaVersion: "phase18.telemetry_ingest_store_report.v1",
      authority: "non_canonical_local_telemetry_ingest_store",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionTelemetryAuthority: false,
      status: "blocked",
      storePath,
      redactedStorePath: redactPath(storePath),
      receivedAtUnix,
      inputReportCount: reports.length,
      acceptedReportCount: acceptedReportHashes.length,
      rejectedReportCount: rejectedReportHashes.length,
      appendedRecordCount: 0,
      prunedRecordCount: 0,
      retainedRecordCount: 0,
      maxRecords,
      maxBytes,
      storeBytesBefore: 0,
      storeBytesAfter: 0,
      acceptedReportHashes: acceptedReportHashes.sort(),
      rejectedReportHashes: rejectedReportHashes.sort(),
      ingestRecordHashes: [],
      checks: [...new Set(checks)].sort(),
      blockers: [...new Set(blockers)].sort(),
      warnings: [...new Set(warnings)].sort(),
      externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
    });
  }

  try {
    const existingText = await readOptionalText(storePath, readText);
    const existingRecords = parseStoreRecords(existingText);
    const storeBytesBefore = Buffer.byteLength(renderStoreRecords(existingRecords), "utf8");
    const appendedRecords = reports.map((report) => buildStoreRecord(report, receivedAtUnix));
    const largestRecordBytes = Math.max(...appendedRecords.map((record) => Buffer.byteLength(`${JSON.stringify(record)}\n`, "utf8")));
    if (largestRecordBytes > maxBytes) {
      return finalizePhase18TelemetryIngestStoreReport({
        schemaVersion: "phase18.telemetry_ingest_store_report.v1",
        authority: "non_canonical_local_telemetry_ingest_store",
        canonicalAuthority: false,
        settlementAuthority: false,
        productionTelemetryAuthority: false,
        status: "blocked",
        storePath,
        redactedStorePath: redactPath(storePath),
        receivedAtUnix,
        inputReportCount: reports.length,
        acceptedReportCount: acceptedReportHashes.length,
        rejectedReportCount: 0,
        appendedRecordCount: 0,
        prunedRecordCount: 0,
        retainedRecordCount: existingRecords.length,
        maxRecords,
        maxBytes,
        storeBytesBefore,
        storeBytesAfter: storeBytesBefore,
        acceptedReportHashes: acceptedReportHashes.sort(),
        rejectedReportHashes: [],
        ingestRecordHashes: [],
        checks: [...new Set(checks)].sort(),
        blockers: ["telemetry_ingest_store_record_exceeds_max_bytes"],
        warnings: [...new Set(warnings)].sort(),
        externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
      });
    }

    const boundedRecords = boundStoreRecords([...existingRecords, ...appendedRecords], maxRecords, maxBytes);
    await mkdirp(dirname(storePath));
    const rendered = renderStoreRecords(boundedRecords.records);
    await writeText(storePath, rendered);
    const storeBytesAfter = Buffer.byteLength(rendered, "utf8");
    checks.push("telemetry_ingest_store_written");
    checks.push("telemetry_ingest_store_bounded_storage_enforced");
    checks.push("telemetry_ingest_store_record_hashes_bound");

    const withoutHash = {
      schemaVersion: "phase18.telemetry_ingest_store_report.v1" as const,
      authority: "non_canonical_local_telemetry_ingest_store" as const,
      canonicalAuthority: false as const,
      settlementAuthority: false as const,
      productionTelemetryAuthority: false as const,
      status: "persisted" as const,
      storePath,
      redactedStorePath: redactPath(storePath),
      receivedAtUnix,
      inputReportCount: reports.length,
      acceptedReportCount: acceptedReportHashes.length,
      rejectedReportCount: 0,
      appendedRecordCount: appendedRecords.length,
      prunedRecordCount: boundedRecords.prunedCount,
      retainedRecordCount: boundedRecords.records.length,
      maxRecords,
      maxBytes,
      storeBytesBefore,
      storeBytesAfter,
      acceptedReportHashes: acceptedReportHashes.sort(),
      rejectedReportHashes: [],
      ingestRecordHashes: appendedRecords.map((record) => record.ingestRecordHash).sort(),
      storeSnapshotHash: stableHash(boundedRecords.records),
      checks: [...new Set(checks)].sort(),
      blockers: [],
      warnings: [...new Set(warnings)].sort(),
      externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
    };

    return finalizePhase18TelemetryIngestStoreReport({
      ...withoutHash,
      ingestStoreHash: stableHash(withoutHash),
    });
  } catch (error) {
    return failedReport(storePath, receivedAtUnix, reports.length, maxRecords, maxBytes, messageFromError(error));
  }
}

export async function runPhase18TelemetryIngestStoreCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    mkdirp?: (path: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
    env?: Record<string, string | undefined>;
  } = {},
): Promise<Phase18TelemetryIngestStoreReport> {
  const options = parseArgs(argv);
  const env = io.env ?? process.env;
  const storePath = options.storePath ?? env.PHASE18_TELEMETRY_STORE_PATH ?? env.TELEMETRY_STORE_PATH ?? "";
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));

  try {
    if (!options.reportPath) throw new Error("telemetry_ingest_report_path_missing");
    if (!storePath) throw new Error("telemetry_ingest_store_path_missing");
    const reports = parsePhase18TelemetryIngestReports(await readText(options.reportPath));
    const report = await persistPhase18TelemetryIngestReports({
      reports,
      storePath,
      maxRecords: options.maxRecords,
      maxBytes: options.maxBytes,
      readText,
      writeText,
      mkdirp: io.mkdirp,
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "persisted") {
      stderr(`Phase 18 telemetry ingest store ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = failedReport(storePath, 0, 0, options.maxRecords, options.maxBytes, messageFromError(error));
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 18 telemetry ingest store failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function buildStoreRecord(report: Phase18TelemetryReport, receivedAtUnix: number): Phase18TelemetryIngestStoreRecord {
  const withoutHash = {
    schemaVersion: "phase18.telemetry_ingest_store_record.v1" as const,
    authority: "LOCAL_TELEMETRY_INGEST_STORE_RECORD_NOT_PRODUCTION_STORAGE" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    productionTelemetryAuthority: false as const,
    reportHash: computePhase18TelemetryReportHash(report),
    classification: report.classification,
    severity: report.severity,
    receivedAtUnix,
    report,
  };
  return {
    ...withoutHash,
    ingestRecordHash: computePhase18TelemetryIngestStoreRecordHash(withoutHash),
  };
}

function boundStoreRecords(
  records: Phase18TelemetryIngestStoreRecord[],
  maxRecords: number,
  maxBytes: number,
): { records: Phase18TelemetryIngestStoreRecord[]; prunedCount: number } {
  const retained = [...records];
  let prunedCount = 0;
  while (retained.length > maxRecords) {
    retained.shift();
    prunedCount += 1;
  }
  while (Buffer.byteLength(renderStoreRecords(retained), "utf8") > maxBytes && retained.length > 0) {
    retained.shift();
    prunedCount += 1;
  }
  return { records: retained, prunedCount };
}

function parseStoreRecords(text: string): Phase18TelemetryIngestStoreRecord[] {
  if (!text.trim()) return [];
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0)
    .map((line) => {
      const parsed = JSON.parse(line) as Phase18TelemetryIngestStoreRecord;
      if (parsed.ingestRecordHash !== computePhase18TelemetryIngestStoreRecordHash(parsed)) {
        throw new Error("telemetry_ingest_store_record_hash_mismatch");
      }
      return parsed;
    });
}

function renderStoreRecords(records: Phase18TelemetryIngestStoreRecord[]): string {
  return records.map((record) => JSON.stringify(record)).join("\n") + (records.length > 0 ? "\n" : "");
}

async function readOptionalText(path: string, readText: (path: string) => Promise<string>): Promise<string> {
  try {
    return await readText(path);
  } catch (error) {
    const maybe = error as { code?: string };
    if (maybe.code === "ENOENT") return "";
    throw error;
  }
}

function failedReport(
  storePath: string | undefined,
  receivedAtUnix: number,
  inputReportCount: number,
  maxRecords: number,
  maxBytes: number,
  message: string,
): Phase18TelemetryIngestStoreReport {
  return finalizePhase18TelemetryIngestStoreReport({
    schemaVersion: "phase18.telemetry_ingest_store_report.v1",
    authority: "non_canonical_local_telemetry_ingest_store",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionTelemetryAuthority: false,
    status: "failed",
    storePath,
    redactedStorePath: redactPath(storePath),
    receivedAtUnix,
    inputReportCount,
    acceptedReportCount: 0,
    rejectedReportCount: 0,
    appendedRecordCount: 0,
    prunedRecordCount: 0,
    retainedRecordCount: 0,
    maxRecords,
    maxBytes,
    storeBytesBefore: 0,
    storeBytesAfter: 0,
    acceptedReportHashes: [],
    rejectedReportHashes: [],
    ingestRecordHashes: [],
    checks: [],
    blockers: [`telemetry_ingest_store_failed:${sanitizeDiagnostic(message)}`],
    warnings: [],
    externalEvidenceRequired: [...EXTERNAL_EVIDENCE_REQUIRED],
  });
}

function finalizePhase18TelemetryIngestStoreReport(
  report: Omit<Phase18TelemetryIngestStoreReport, "reportHash">,
): Phase18TelemetryIngestStoreReport {
  return {
    ...report,
    reportHash: computePhase18TelemetryIngestStoreReportHash(report),
  };
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false, maxRecords: DEFAULT_MAX_RECORDS, maxBytes: DEFAULT_MAX_BYTES };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--report") {
      parsed.reportPath = value;
      i += 1;
    } else if (arg === "--store") {
      parsed.storePath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--max-records") {
      parsed.maxRecords = Number(value);
      i += 1;
    } else if (arg === "--max-bytes") {
      parsed.maxBytes = Number(value);
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run telemetry:ingest-store -- --report telemetry.json --store telemetry.jsonl [--out report.json] [--max-records n] [--max-bytes n] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function pathContainsSecretMarker(value: string): boolean {
  const lowered = value.toLowerCase();
  return UNSAFE_PATH_MARKERS.some((marker) => lowered.includes(marker));
}

function redactPath(value: string | undefined): string | undefined {
  if (!value) return value;
  let redacted = value;
  for (const marker of UNSAFE_PATH_MARKERS) {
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
    .replace(/bearer\s+/gi, "[REDACTED_SECRET_MARKER] ");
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
  runPhase18TelemetryIngestStoreCli().then((report) => {
    process.exitCode = report.status === "persisted" ? 0 : 2;
  });
}
