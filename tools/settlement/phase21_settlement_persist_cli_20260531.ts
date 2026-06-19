import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Pool } from "pg";
import {
  Phase08NodePostgresTransactionRunner,
  type Phase08PgLikePool,
} from "../../indexer/persistence/phase08_node_postgres_transaction_runner_20260524";
import { Phase08RetryingTransactionRunner } from "../../indexer/persistence/phase08_retrying_transaction_runner_20260524";
import { Phase21PostgresSettlementWriter } from "../../indexer/persistence/phase21_postgres_settlement_writer_20260531";
import type { Phase08PostgresStatementLabel } from "../../indexer/persistence/phase08_postgres_verified_record_writer_20260524";
import type { Phase21SettlementConfirmationArtifact } from "./phase21_settlement_confirm_cli_20260531";

export interface Phase21SettlementPersistReport {
  schemaVersion: "phase21.settlement_persist_report.v1";
  authority: "non_canonical_settlement_persistence_operator";
  canonicalAuthority: false;
  reportHash: string;
  status: "persisted" | "blocked";
  chainId: number;
  transactionHash: string;
  receiptStatus: Phase21SettlementConfirmationArtifact["receiptStatus"] | "missing";
  databaseUrlRedacted: string;
  databaseUrlSource: "argument" | "DATABASE_URL" | "PHASE08_INDEXER_DATABASE_URL" | "missing";
  settlementCount: number;
  balanceCount: number;
  statementLabels: readonly Phase08PostgresStatementLabel[];
  settlementIds: readonly string[];
  economyBalanceKeys: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
}

export interface Phase21SettlementPersistPool extends Phase08PgLikePool {
  end?(): Promise<void>;
}

export interface Phase21SettlementPersistIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  createPool(databaseUrl: string): Phase21SettlementPersistPool;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  confirmationPath: string;
  databaseUrl?: string;
  outputPath?: string;
  pretty: boolean;
  allowEmptyDiff: boolean;
}

const USAGE = [
  "Usage: npm run settlement:persist -- --confirmation <confirmation.json> [--database-url <url>] [--out <persist-report.json>] [--allow-empty-diff] [--pretty]",
  "",
  "Environment fallbacks:",
  "  DATABASE_URL or PHASE08_INDEXER_DATABASE_URL",
].join("\n");

export async function runPhase21SettlementPersistCli(
  args: readonly string[],
  io: Phase21SettlementPersistIo = nodeIo,
): Promise<Phase21SettlementPersistReport> {
  const parsed = parseArgs(args);
  const confirmation = await readJsonFile<Phase21SettlementConfirmationArtifact>(
    io,
    parsed.confirmationPath,
    "settlement confirmation",
  );
  const database = resolveDatabaseUrl(parsed, io.env);
  const blockers = validateConfirmationForPersist(confirmation, database.value, parsed.allowEmptyDiff);
  const baseReport = buildBaseReport(confirmation, database, blockers);

  if (blockers.length > 0) {
    const blockedReport = finalizePhase21SettlementPersistReport(baseReport);
    await emitReport(io, parsed, blockedReport);
    io.stderr(`Phase 21 settlement persistence blocked: ${blockers.join(", ")}\n`);
    return blockedReport;
  }

  const pool = io.createPool(database.value!);
  try {
    const runner = new Phase08RetryingTransactionRunner(new Phase08NodePostgresTransactionRunner(pool));
    const writeResult = await new Phase21PostgresSettlementWriter(runner).writeSettlementDiff(confirmation.indexerDiff);
    const report = finalizePhase21SettlementPersistReport({
      ...baseReport,
      status: "persisted",
      settlementCount: writeResult.settlementCount,
      balanceCount: writeResult.balanceCount,
      statementLabels: writeResult.statementLabels,
      settlementIds: confirmation.indexerDiff.changedSettlements.map((settlement) => settlement.settlementId),
      economyBalanceKeys: confirmation.indexerDiff.changedBalances.map(
        (balance) => `${balance.account}:${balance.assetId}`,
      ),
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
    if (arg === "--confirmation") parsed.confirmationPath = value;
    else if (arg === "--database-url") parsed.databaseUrl = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.confirmationPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

function resolveDatabaseUrl(
  parsed: ParsedArgs,
  env: Record<string, string | undefined>,
): { value?: string; source: Phase21SettlementPersistReport["databaseUrlSource"] } {
  if (parsed.databaseUrl?.trim()) return { value: parsed.databaseUrl.trim(), source: "argument" };
  if (env.DATABASE_URL?.trim()) return { value: env.DATABASE_URL.trim(), source: "DATABASE_URL" };
  if (env.PHASE08_INDEXER_DATABASE_URL?.trim()) {
    return { value: env.PHASE08_INDEXER_DATABASE_URL.trim(), source: "PHASE08_INDEXER_DATABASE_URL" };
  }
  return { source: "missing" };
}

function validateConfirmationForPersist(
  confirmation: Phase21SettlementConfirmationArtifact,
  databaseUrl: string | undefined,
  allowEmptyDiff: boolean,
): string[] {
  const blockers: string[] = [];
  if (!databaseUrl) blockers.push("database_url_missing");
  if (confirmation.schemaVersion !== "phase21.settlement_confirmation.v1") blockers.push("confirmation_schema_invalid");
  if (confirmation.authority !== "non_canonical_settlement_confirmation_indexer_handoff") {
    blockers.push("confirmation_authority_invalid");
  }
  if (confirmation.canonicalAuthority !== false) blockers.push("confirmation_canonical_authority_invalid");
  if (!confirmation.transactionHash) blockers.push("confirmation_transaction_hash_missing");
  if (confirmation.receiptStatus !== "success") blockers.push(`confirmation_receipt_not_success:${confirmation.receiptStatus}`);
  for (const blocker of confirmation.blockers ?? []) blockers.push(`confirmation_blocked:${blocker}`);
  if (confirmation.indexerDiff?.authority !== "non_canonical_settlement_indexer_mirror") {
    blockers.push("settlement_diff_authority_invalid");
  }
  if (confirmation.indexerDiff?.canonicalAuthority !== false) blockers.push("settlement_diff_canonical_authority_invalid");
  const settlementCount = confirmation.indexerDiff?.changedSettlements?.length ?? 0;
  const balanceCount = confirmation.indexerDiff?.changedBalances?.length ?? 0;
  if (!allowEmptyDiff && (confirmation.decodedLogCount <= 0 || settlementCount + balanceCount === 0)) {
    blockers.push("settlement_diff_empty");
  }
  return [...new Set(blockers)].sort();
}

function buildBaseReport(
  confirmation: Phase21SettlementConfirmationArtifact,
  database: ReturnType<typeof resolveDatabaseUrl>,
  blockers: readonly string[],
): Omit<Phase21SettlementPersistReport, "reportHash"> {
  return {
    schemaVersion: "phase21.settlement_persist_report.v1",
    authority: "non_canonical_settlement_persistence_operator",
    canonicalAuthority: false,
    status: "blocked",
    chainId: confirmation.chainId ?? 0,
    transactionHash: confirmation.transactionHash ?? "",
    receiptStatus: confirmation.receiptStatus ?? "missing",
    databaseUrlRedacted: database.value ? "<redacted-database-url>" : "<missing-database-url>",
    databaseUrlSource: database.source,
    settlementCount: 0,
    balanceCount: 0,
    statementLabels: [],
    settlementIds: [],
    economyBalanceKeys: [],
    blockers,
    warnings: [
      "settlement_persistence_is_rebuildable_indexer_mirror_not_chain_finality",
      ...(confirmation.warnings ?? []),
      ...(confirmation.indexerDiff?.warnings ?? []),
    ],
  };
}

function finalizePhase21SettlementPersistReport(
  report: Omit<Phase21SettlementPersistReport, "reportHash">,
): Phase21SettlementPersistReport {
  return {
    ...report,
    reportHash: computePhase21SettlementPersistReportHash(report),
  };
}

export function computePhase21SettlementPersistReportHash(
  report: Phase21SettlementPersistReport | Omit<Phase21SettlementPersistReport, "reportHash">,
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
  io: Phase21SettlementPersistIo,
  parsed: ParsedArgs,
  report: Phase21SettlementPersistReport,
): Promise<void> {
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
}

async function readJsonFile<T>(io: Phase21SettlementPersistIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

class CliUsageError extends Error {}

const nodeIo: Phase21SettlementPersistIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  createPool: (databaseUrl) => new Pool({ connectionString: databaseUrl }),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21SettlementPersistCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "blocked" ? 2 : 0;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
