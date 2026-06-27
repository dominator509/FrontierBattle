import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Pool } from "pg";
import { Phase08RebuildFromChainCommand } from "../../indexer/commands/phase08_rebuild_from_chain_command_20260524";
import { Phase08NodePostgresTransactionRunner } from "../../indexer/persistence/phase08_node_postgres_transaction_runner_20260524";
import type { Phase08PostgresStatementLabel } from "../../indexer/persistence/phase08_postgres_verified_record_writer_20260524";
import { Phase08RetryingTransactionRunner } from "../../indexer/persistence/phase08_retrying_transaction_runner_20260524";
import { Phase21PostgresTitleWriter } from "../../indexer/persistence/phase21_postgres_title_writer_20260604";
import {
  Phase08JsonRpcChainEventSource,
} from "../../indexer/rpc/phase08_json_rpc_chain_event_source_20260523";
import type { ChainEventSource } from "../../indexer/world-indexer/phase08_chain_event_listener_20260521";
import {
  decodePhase21TitleRegistryLog,
  Phase21TitleEventStore,
  Phase21TitleRegistryStateReader,
  TITLE_CREATED_TOPIC0,
  TITLE_LOCATION_UPDATED_TOPIC0,
  TITLE_RISK_STATUS_CHANGED_TOPIC0,
  TITLE_SETTLEMENT_TRANSFERRED_TOPIC0,
  TITLE_TRANSFERRED_TOPIC0,
  type Phase21TitleStateReader,
} from "../../indexer/title/phase21_title_event_indexer_20260604";
import type { Phase08PgLikePool } from "../../indexer/persistence/phase08_node_postgres_transaction_runner_20260524";

export interface Phase21TitleRebuildReport {
  schemaVersion: "phase21.title_rebuild_from_chain_report.v1";
  authority: "non_canonical_title_rebuild_operator";
  canonicalAuthority: false;
  reportHash: string;
  status: "rebuilt" | "blocked";
  chainId: number;
  fromBlock: number;
  toBlock: number;
  batchSize: number;
  titleRegistryAddress: string;
  rpcUrlRedacted: string;
  databaseUrlRedacted: string;
  databaseUrlSource: "argument" | "DATABASE_URL" | "PHASE08_INDEXER_DATABASE_URL" | "missing";
  batchesProcessed: number;
  eventsIngested: number;
  titleCount: number;
  titleIds: readonly string[];
  statementLabels: readonly Phase08PostgresStatementLabel[];
  blockers: readonly string[];
  warnings: readonly string[];
}

export interface Phase21TitleRebuildPool extends Phase08PgLikePool {
  end?(): Promise<void>;
}

export interface Phase21TitleRebuildIo {
  writeText(path: string, text: string): Promise<void>;
  createPool(databaseUrl: string): Phase21TitleRebuildPool;
  createSource(options: {
    rpcUrl: string;
    chainId: number;
    titleRegistryAddress: string;
  }): ChainEventSource;
  createTitleReader(rpcUrl: string): Phase21TitleStateReader;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  rpcUrl?: string;
  databaseUrl?: string;
  titleRegistryAddress?: string;
  chainId?: number;
  fromBlock?: number;
  toBlock?: number;
  batchSize: number;
  outputPath?: string;
  pretty: boolean;
  allowEmpty: boolean;
}

const TITLE_TOPICS = [
  TITLE_CREATED_TOPIC0,
  TITLE_TRANSFERRED_TOPIC0,
  TITLE_SETTLEMENT_TRANSFERRED_TOPIC0,
  TITLE_RISK_STATUS_CHANGED_TOPIC0,
  TITLE_LOCATION_UPDATED_TOPIC0,
];

const DEFAULT_BATCH_SIZE = 500;

const USAGE = [
  "Usage: npm run indexer:title-rebuild -- --rpc-url <url> --title-registry <address> --chain-id <id> --from-block <n> --to-block <n> [--database-url <url>] [--batch-size <n>] [--allow-empty] [--out <report.json>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  DATABASE_URL or PHASE08_INDEXER_DATABASE_URL",
].join("\n");

export async function runPhase21TitleRebuildFromChainCli(
  args: readonly string[],
  io: Phase21TitleRebuildIo = nodeIo,
): Promise<Phase21TitleRebuildReport> {
  const parsed = parseArgs(args);
  const database = resolveDatabaseUrl(parsed, io.env);
  const blockers = validateParsedArgs(parsed, database.value);
  const baseReport = buildBaseReport(parsed, database, blockers);

  if (blockers.length > 0) {
    const blockedReport = finalizePhase21TitleRebuildReport(baseReport);
    await emitReport(io, parsed, blockedReport);
    io.stderr(`Phase 21 title rebuild blocked: ${blockers.join(", ")}\n`);
    return blockedReport;
  }

  const store = new Phase21TitleEventStore(io.createTitleReader(parsed.rpcUrl!));
  const rebuild = await new Phase08RebuildFromChainCommand({
    chainId: parsed.chainId!,
    fromBlock: parsed.fromBlock!,
    toBlock: parsed.toBlock!,
    batchSize: parsed.batchSize,
    source: io.createSource({
      rpcUrl: parsed.rpcUrl!,
      chainId: parsed.chainId!,
      titleRegistryAddress: parsed.titleRegistryAddress!,
    }),
    sink: store,
  }).run();
  const diff = store.createDiff("phase21-title-rebuild-empty", parsed.chainId!);

  if (diff.changedTitles.length === 0 && !parsed.allowEmpty) {
    const blockedReport = finalizePhase21TitleRebuildReport({
      ...baseReport,
      batchesProcessed: rebuild.batchesProcessed,
      eventsIngested: rebuild.eventsIngested,
      blockers: ["title_rebuild_diff_empty"],
      warnings: [...baseReport.warnings, ...rebuild.warnings],
    });
    await emitReport(io, parsed, blockedReport);
    io.stderr("Phase 21 title rebuild blocked: title_rebuild_diff_empty\n");
    return blockedReport;
  }

  let writeResult = {
    titleCount: 0,
    statementLabels: [] as readonly Phase08PostgresStatementLabel[],
  };
  if (diff.changedTitles.length > 0) {
    const pool = io.createPool(database.value!);
    try {
      const runner = new Phase08RetryingTransactionRunner(new Phase08NodePostgresTransactionRunner(pool));
      writeResult = await new Phase21PostgresTitleWriter(runner).writeTitleDiff(diff);
    } finally {
      await pool.end?.();
    }
  }

  const report = finalizePhase21TitleRebuildReport({
    ...baseReport,
    status: "rebuilt",
    batchesProcessed: rebuild.batchesProcessed,
    eventsIngested: rebuild.eventsIngested,
    titleCount: writeResult.titleCount,
    titleIds: diff.changedTitles.map((title) => title.titleId),
    statementLabels: writeResult.statementLabels,
    warnings: [...baseReport.warnings, ...rebuild.warnings, ...diff.warnings],
  });
  await emitReport(io, parsed, report);
  return report;
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: Partial<ParsedArgs> = { pretty: false, allowEmpty: false, batchSize: DEFAULT_BATCH_SIZE };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    if (arg === "--allow-empty") {
      parsed.allowEmpty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--rpc-url") parsed.rpcUrl = value;
    else if (arg === "--database-url") parsed.databaseUrl = value;
    else if (arg === "--title-registry") parsed.titleRegistryAddress = value;
    else if (arg === "--chain-id") parsed.chainId = parseInteger(value, "chain-id");
    else if (arg === "--from-block") parsed.fromBlock = parseInteger(value, "from-block");
    else if (arg === "--to-block") parsed.toBlock = parseInteger(value, "to-block");
    else if (arg === "--batch-size") parsed.batchSize = parseInteger(value, "batch-size");
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed as ParsedArgs;
}

function resolveDatabaseUrl(
  parsed: ParsedArgs,
  env: Record<string, string | undefined>,
): { value?: string; source: Phase21TitleRebuildReport["databaseUrlSource"] } {
  if (parsed.databaseUrl?.trim()) return { value: parsed.databaseUrl.trim(), source: "argument" };
  if (env.DATABASE_URL?.trim()) return { value: env.DATABASE_URL.trim(), source: "DATABASE_URL" };
  if (env.PHASE08_INDEXER_DATABASE_URL?.trim()) {
    return { value: env.PHASE08_INDEXER_DATABASE_URL.trim(), source: "PHASE08_INDEXER_DATABASE_URL" };
  }
  return { source: "missing" };
}

function validateParsedArgs(parsed: ParsedArgs, databaseUrl: string | undefined): string[] {
  const blockers: string[] = [];
  if (!parsed.rpcUrl?.trim()) blockers.push("rpc_url_missing");
  if (!databaseUrl) blockers.push("database_url_missing");
  if (!parsed.titleRegistryAddress?.trim()) blockers.push("title_registry_missing");
  else if (!/^0x[0-9a-fA-F]{40}$/.test(parsed.titleRegistryAddress)) blockers.push("title_registry_invalid");
  if (!Number.isInteger(parsed.chainId) || parsed.chainId! <= 0) blockers.push("chain_id_invalid");
  if (!Number.isInteger(parsed.fromBlock) || parsed.fromBlock! < 0) blockers.push("from_block_invalid");
  if (!Number.isInteger(parsed.toBlock) || parsed.toBlock! < 0) blockers.push("to_block_invalid");
  if (Number.isInteger(parsed.fromBlock) && Number.isInteger(parsed.toBlock) && parsed.toBlock! < parsed.fromBlock!) {
    blockers.push("block_range_invalid");
  }
  if (!Number.isInteger(parsed.batchSize) || parsed.batchSize <= 0) blockers.push("batch_size_invalid");
  return [...new Set(blockers)].sort();
}

function buildBaseReport(
  parsed: ParsedArgs,
  database: ReturnType<typeof resolveDatabaseUrl>,
  blockers: readonly string[],
): Omit<Phase21TitleRebuildReport, "reportHash"> {
  return {
    schemaVersion: "phase21.title_rebuild_from_chain_report.v1",
    authority: "non_canonical_title_rebuild_operator",
    canonicalAuthority: false,
    status: "blocked",
    chainId: parsed.chainId ?? 0,
    fromBlock: parsed.fromBlock ?? 0,
    toBlock: parsed.toBlock ?? 0,
    batchSize: parsed.batchSize,
    titleRegistryAddress: parsed.titleRegistryAddress?.toLowerCase() ?? "",
    rpcUrlRedacted: parsed.rpcUrl ? "<redacted-rpc-url>" : "<missing-rpc-url>",
    databaseUrlRedacted: database.value ? "<redacted-database-url>" : "<missing-database-url>",
    databaseUrlSource: database.source,
    batchesProcessed: 0,
    eventsIngested: 0,
    titleCount: 0,
    titleIds: [],
    statementLabels: [],
    blockers,
    warnings: ["title_rebuild_is_rebuildable_indexer_mirror_not_canonical_authority"],
  };
}

function finalizePhase21TitleRebuildReport(
  report: Omit<Phase21TitleRebuildReport, "reportHash">,
): Phase21TitleRebuildReport {
  return {
    ...report,
    reportHash: computePhase21TitleRebuildReportHash(report),
  };
}

export function computePhase21TitleRebuildReportHash(
  report: Phase21TitleRebuildReport | Omit<Phase21TitleRebuildReport, "reportHash">,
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
  io: Phase21TitleRebuildIo,
  parsed: ParsedArgs,
  report: Phase21TitleRebuildReport,
): Promise<void> {
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
}

function parseInteger(value: string, field: string): number {
  if (!/^\d+$/.test(value)) throw new CliUsageError(`Invalid ${field}: expected a non-negative integer\n\n${USAGE}`);
  return Number.parseInt(value, 10);
}

class CliUsageError extends Error {}

const nodeIo: Phase21TitleRebuildIo = {
  writeText: (path, text) => writeFile(path, text, "utf8"),
  createPool: (databaseUrl) => new Pool({ connectionString: databaseUrl }),
  createSource: ({ rpcUrl, chainId, titleRegistryAddress }) =>
    new Phase08JsonRpcChainEventSource({
      rpcUrl,
      chainId,
      contractAddresses: [titleRegistryAddress],
      topic0: TITLE_TOPICS,
      decodeLog: decodePhase21TitleRegistryLog,
    }),
  createTitleReader: (rpcUrl) => new Phase21TitleRegistryStateReader(rpcUrl),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21TitleRebuildFromChainCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "blocked" ? 2 : 0;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
