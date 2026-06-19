import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Pool } from "pg";
import {
  Phase08NodePostgresTransactionRunner,
  type Phase08PgLikePool,
} from "../../indexer/persistence/phase08_node_postgres_transaction_runner_20260524";
import { Phase08RetryingTransactionRunner } from "../../indexer/persistence/phase08_retrying_transaction_runner_20260524";
import { Phase21PostgresTitleWriter } from "../../indexer/persistence/phase21_postgres_title_writer_20260604";
import type { Phase08PostgresStatementLabel } from "../../indexer/persistence/phase08_postgres_verified_record_writer_20260524";
import type { Phase21TitleIndexerDiff } from "../../indexer/title/phase21_title_event_indexer_20260604";

export interface Phase21TitlePersistReport {
  schemaVersion: "phase21.title_persist_report.v1";
  authority: "non_canonical_title_persistence_operator";
  canonicalAuthority: false;
  reportHash: string;
  status: "persisted" | "blocked";
  chainId: number;
  fromVersion: string;
  toVersion: string;
  databaseUrlRedacted: string;
  databaseUrlSource: "argument" | "DATABASE_URL" | "PHASE08_INDEXER_DATABASE_URL" | "missing";
  titleCount: number;
  statementLabels: readonly Phase08PostgresStatementLabel[];
  titleIds: readonly string[];
  owners: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
}

export interface Phase21TitlePersistPool extends Phase08PgLikePool {
  end?(): Promise<void>;
}

export interface Phase21TitlePersistIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  createPool(databaseUrl: string): Phase21TitlePersistPool;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  diffPath: string;
  databaseUrl?: string;
  outputPath?: string;
  pretty: boolean;
  allowEmptyDiff: boolean;
}

const USAGE = [
  "Usage: npm run title:persist -- --diff <title-diff.json> [--database-url <url>] [--out <persist-report.json>] [--allow-empty-diff] [--pretty]",
  "",
  "Environment fallbacks:",
  "  DATABASE_URL or PHASE08_INDEXER_DATABASE_URL",
].join("\n");
const TITLE_PERSIST_EXPECTED_STATEMENT_LABELS: readonly Phase08PostgresStatementLabel[] = [
  "upsert_phase21_title_metadata",
  "upsert_phase21_title_record",
];

export async function runPhase21TitlePersistCli(
  args: readonly string[],
  io: Phase21TitlePersistIo = nodeIo,
): Promise<Phase21TitlePersistReport> {
  const parsed = parseArgs(args);
  const diff = await readJsonFile<Phase21TitleIndexerDiff>(io, parsed.diffPath, "title indexer diff");
  const database = resolveDatabaseUrl(parsed, io.env);
  const blockers = validateTitleDiffForPersist(diff, database.value, parsed.allowEmptyDiff);
  const baseReport = buildBaseReport(diff, database, blockers);

  if (blockers.length > 0) {
    const blockedReport = finalizePhase21TitlePersistReport(baseReport);
    await emitReport(io, parsed, blockedReport);
    io.stderr(`Phase 21 title persistence blocked: ${blockers.join(", ")}\n`);
    return blockedReport;
  }

  const pool = io.createPool(database.value!);
  try {
    const runner = new Phase08RetryingTransactionRunner(new Phase08NodePostgresTransactionRunner(pool));
    const writeResult = await new Phase21PostgresTitleWriter(runner).writeTitleDiff(diff);
    const report = finalizePhase21TitlePersistReport({
      ...baseReport,
      status: "persisted",
      titleCount: writeResult.titleCount,
      statementLabels: writeResult.statementLabels.length > 0 ? writeResult.statementLabels : TITLE_PERSIST_EXPECTED_STATEMENT_LABELS,
      titleIds: diff.changedTitles.map((title) => title.titleId),
      owners: uniqueSorted(diff.changedTitles.map((title) => title.owner)),
    });
    await emitReport(io, parsed, report);
    return report;
  } finally {
    await pool.end?.();
  }
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: Partial<ParsedArgs> = { pretty: false, allowEmptyDiff: false };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    if (arg === "--allow-empty-diff") {
      parsed.allowEmptyDiff = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--diff") parsed.diffPath = value;
    else if (arg === "--database-url") parsed.databaseUrl = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.diffPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

function resolveDatabaseUrl(
  parsed: ParsedArgs,
  env: Record<string, string | undefined>,
): { value?: string; source: Phase21TitlePersistReport["databaseUrlSource"] } {
  if (parsed.databaseUrl?.trim()) return { value: parsed.databaseUrl.trim(), source: "argument" };
  if (env.DATABASE_URL?.trim()) return { value: env.DATABASE_URL.trim(), source: "DATABASE_URL" };
  if (env.PHASE08_INDEXER_DATABASE_URL?.trim()) {
    return { value: env.PHASE08_INDEXER_DATABASE_URL.trim(), source: "PHASE08_INDEXER_DATABASE_URL" };
  }
  return { source: "missing" };
}

function validateTitleDiffForPersist(
  diff: Phase21TitleIndexerDiff,
  databaseUrl: string | undefined,
  allowEmptyDiff: boolean,
): string[] {
  const blockers: string[] = [];
  if (!databaseUrl) blockers.push("database_url_missing");
  if (diff.schemaVersion !== "phase21.title_indexer_diff.v1") blockers.push("title_diff_schema_invalid");
  if (diff.authority !== "non_canonical_title_indexer_mirror") blockers.push("title_diff_authority_invalid");
  if (diff.canonicalAuthority !== false) blockers.push("title_diff_canonical_authority_invalid");
  if (!Number.isInteger(diff.chainId) || diff.chainId <= 0) blockers.push("title_diff_chain_id_invalid");
  if (!Array.isArray(diff.changedTitles)) blockers.push("title_diff_changed_titles_invalid");
  else {
    if (!allowEmptyDiff && diff.changedTitles.length === 0) blockers.push("title_diff_empty");
    for (const [index, title] of diff.changedTitles.entries()) {
      if (title.canonicalAuthority !== false) blockers.push(`title_${index}_canonical_authority_invalid`);
      if (!title.titleId) blockers.push(`title_${index}_id_missing`);
      if (!title.owner) blockers.push(`title_${index}_owner_missing`);
      if (!title.manifestHash) blockers.push(`title_${index}_manifest_hash_missing`);
      if (!title.sourceTransactionHash) blockers.push(`title_${index}_source_transaction_hash_missing`);
      if (!Number.isInteger(title.sourceBlockNumber) || title.sourceBlockNumber < 0) {
        blockers.push(`title_${index}_source_block_invalid`);
      }
      if (!Number.isInteger(title.sourceLogIndex) || title.sourceLogIndex < 0) {
        blockers.push(`title_${index}_source_log_invalid`);
      }
    }
  }
  return uniqueSorted(blockers);
}

function buildBaseReport(
  diff: Phase21TitleIndexerDiff,
  database: ReturnType<typeof resolveDatabaseUrl>,
  blockers: readonly string[],
): Omit<Phase21TitlePersistReport, "reportHash"> {
  return {
    schemaVersion: "phase21.title_persist_report.v1",
    authority: "non_canonical_title_persistence_operator",
    canonicalAuthority: false,
    status: "blocked",
    chainId: diff.chainId ?? 0,
    fromVersion: diff.fromVersion ?? "",
    toVersion: diff.toVersion ?? "",
    databaseUrlRedacted: database.value ? "<redacted-database-url>" : "<missing-database-url>",
    databaseUrlSource: database.source,
    titleCount: 0,
    statementLabels: [],
    titleIds: [],
    owners: [],
    blockers,
    warnings: [
      "title_persistence_is_rebuildable_indexer_mirror_not_chain_finality",
      ...(Array.isArray(diff.warnings) ? diff.warnings : []),
    ],
  };
}

function finalizePhase21TitlePersistReport(
  report: Omit<Phase21TitlePersistReport, "reportHash">,
): Phase21TitlePersistReport {
  return {
    ...report,
    reportHash: computePhase21TitlePersistReportHash(report),
  };
}

export function computePhase21TitlePersistReportHash(
  report: Phase21TitlePersistReport | Omit<Phase21TitlePersistReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return hashJsonRecord(payload);
}

function hashJsonRecord(payload: Record<string, unknown>): string {
  return `sha256:${createHash("sha256").update(canonicalizeJson(payload)).digest("hex")}`;
}

function canonicalizeJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => canonicalizeJson(item)).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalizeJson(record[key])}`)
    .join(",")}}`;
}

async function emitReport(
  io: Phase21TitlePersistIo,
  parsed: ParsedArgs,
  report: Phase21TitlePersistReport,
): Promise<void> {
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
}

async function readJsonFile<T>(io: Phase21TitlePersistIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function uniqueSorted(values: readonly string[]): string[] {
  return [...new Set(values)].sort();
}

class CliUsageError extends Error {}

const nodeIo: Phase21TitlePersistIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  createPool: (databaseUrl) => new Pool({ connectionString: databaseUrl }),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21TitlePersistCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "blocked" ? 2 : 0;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
