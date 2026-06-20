import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Pool } from "pg";
import { Phase08RebuildFromChainCommand } from "../../indexer/commands/phase08_rebuild_from_chain_command_20260524";
import { Phase13PostgresGovernanceWriter } from "../../indexer/persistence/phase13_postgres_governance_writer_20260608";
import { Phase08NodePostgresTransactionRunner } from "../../indexer/persistence/phase08_node_postgres_transaction_runner_20260524";
import type { Phase08PgLikePool } from "../../indexer/persistence/phase08_node_postgres_transaction_runner_20260524";
import type { Phase08PostgresStatementLabel } from "../../indexer/persistence/phase08_postgres_verified_record_writer_20260524";
import { Phase08RetryingTransactionRunner } from "../../indexer/persistence/phase08_retrying_transaction_runner_20260524";
import { Phase08JsonRpcChainEventSource } from "../../indexer/rpc/phase08_json_rpc_chain_event_source_20260523";
import type { ChainEventSource } from "../../indexer/world-indexer/phase08_chain_event_listener_20260521";
import {
  decodePhase13GovernanceRegistryLog,
  GOVERNANCE_PROPOSAL_CREATED_TOPIC0,
  GOVERNANCE_PROPOSAL_STATUS_CHANGED_TOPIC0,
  GOVERNANCE_PROPOSAL_VOTE_CAST_TOPIC0,
  PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_ACTIVATED_TOPIC0,
  PHASE13_PROPOSAL_APPEAL_EVIDENCE_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_CONSENSUS_TALLY_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_REVIEW_ATTESTED_TOPIC0,
  PHASE13_PROPOSAL_STATUS_CHANGED_TOPIC0,
  PHASE13_PROPOSAL_SUBMITTED_TOPIC0,
  PHASE13_PROPOSAL_SUPERSEDED_TOPIC0,
  PHASE13_PROPOSAL_TIMELOCK_SCHEDULED_TOPIC0,
  Phase13GovernanceEventStore,
} from "../../indexer/governance-indexer/phase13_governance_event_indexer_20260521";

export interface Phase13GovernanceRebuildReport {
  schemaVersion: "phase13.governance_rebuild_from_chain_report.v1";
  authority: "non_canonical_governance_rebuild_operator";
  canonicalAuthority: false;
  activationAuthority: false;
  reportHash: string;
  status: "rebuilt" | "blocked";
  chainId: number;
  fromBlock: number;
  toBlock: number;
  batchSize: number;
  governanceRegistryAddress: string;
  rpcUrlRedacted: string;
  databaseUrlRedacted: string;
  databaseUrlSource: "argument" | "DATABASE_URL" | "PHASE08_INDEXER_DATABASE_URL" | "missing";
  batchesProcessed: number;
  eventsIngested: number;
  proposalCount: number;
  voteCount: number;
  proposalIds: readonly string[];
  voteKeys: readonly string[];
  statementLabels: readonly Phase08PostgresStatementLabel[];
  blockers: readonly string[];
  warnings: readonly string[];
}

export interface Phase13GovernanceRebuildPool extends Phase08PgLikePool {
  end?(): Promise<void>;
}

export interface Phase13GovernanceRebuildIo {
  writeText(path: string, text: string): Promise<void>;
  createPool(databaseUrl: string): Phase13GovernanceRebuildPool;
  createSource(options: {
    rpcUrl: string;
    chainId: number;
    governanceRegistryAddress: string;
  }): ChainEventSource;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  rpcUrl?: string;
  databaseUrl?: string;
  governanceRegistryAddress?: string;
  chainId?: number;
  fromBlock?: number;
  toBlock?: number;
  batchSize: number;
  outputPath?: string;
  pretty: boolean;
  allowEmpty: boolean;
}

const GOVERNANCE_TOPICS = [
  GOVERNANCE_PROPOSAL_CREATED_TOPIC0,
  GOVERNANCE_PROPOSAL_VOTE_CAST_TOPIC0,
  GOVERNANCE_PROPOSAL_STATUS_CHANGED_TOPIC0,
  PHASE13_PROPOSAL_SUBMITTED_TOPIC0,
  PHASE13_PROPOSAL_STATUS_CHANGED_TOPIC0,
  PHASE13_PROPOSAL_TIMELOCK_SCHEDULED_TOPIC0,
  PHASE13_PROPOSAL_ACTIVATED_TOPIC0,
  PHASE13_PROPOSAL_SUPERSEDED_TOPIC0,
  PHASE13_PROPOSAL_APPEAL_EVIDENCE_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_REVIEW_ATTESTED_TOPIC0,
  PHASE13_PROPOSAL_CONSENSUS_TALLY_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0,
  PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0,
];
const DEFAULT_BATCH_SIZE = 500;

const USAGE = [
  "Usage: npm run indexer:governance-rebuild -- --rpc-url <url> --governance-registry <address> --chain-id <id> --from-block <n> --to-block <n> [--database-url <url>] [--batch-size <n>] [--allow-empty] [--out <report.json>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  DATABASE_URL or PHASE08_INDEXER_DATABASE_URL",
].join("\n");

export async function runPhase13GovernanceRebuildFromChainCli(
  args: readonly string[],
  io: Phase13GovernanceRebuildIo = nodeIo,
): Promise<Phase13GovernanceRebuildReport> {
  const parsed = parseArgs(args);
  const database = resolveDatabaseUrl(parsed, io.env);
  const blockers = validateParsedArgs(parsed, database.value);
  const baseReport = buildBaseReport(parsed, database, blockers);

  if (blockers.length > 0) {
    const blockedReport = finalizePhase13GovernanceRebuildReport(baseReport);
    await emitReport(io, parsed, blockedReport);
    io.stderr(`Phase 13 governance rebuild blocked: ${blockers.join(", ")}\n`);
    return blockedReport;
  }

  const store = new Phase13GovernanceEventStore();
  const rebuild = await new Phase08RebuildFromChainCommand({
    chainId: parsed.chainId!,
    fromBlock: parsed.fromBlock!,
    toBlock: parsed.toBlock!,
    batchSize: parsed.batchSize,
    source: io.createSource({
      rpcUrl: parsed.rpcUrl!,
      chainId: parsed.chainId!,
      governanceRegistryAddress: parsed.governanceRegistryAddress!,
    }),
    sink: store,
  }).run();
  const diff = store.createDiff("phase13-governance-rebuild-empty", parsed.chainId!);

  if (diff.changedProposals.length + diff.changedVotes.length === 0 && !parsed.allowEmpty) {
    const blockedReport = finalizePhase13GovernanceRebuildReport({
      ...baseReport,
      batchesProcessed: rebuild.batchesProcessed,
      eventsIngested: rebuild.eventsIngested,
      blockers: ["governance_rebuild_diff_empty"],
      warnings: [...baseReport.warnings, ...rebuild.warnings],
    });
    await emitReport(io, parsed, blockedReport);
    io.stderr("Phase 13 governance rebuild blocked: governance_rebuild_diff_empty\n");
    return blockedReport;
  }

  let writeResult = {
    proposalCount: 0,
    voteCount: 0,
    statementLabels: [] as readonly Phase08PostgresStatementLabel[],
  };
  if (diff.changedProposals.length + diff.changedVotes.length > 0) {
    const pool = io.createPool(database.value!);
    try {
      const runner = new Phase08RetryingTransactionRunner(new Phase08NodePostgresTransactionRunner(pool));
      writeResult = await new Phase13PostgresGovernanceWriter(runner).writeGovernanceDiff(diff);
    } finally {
      await pool.end?.();
    }
  }

  const report = finalizePhase13GovernanceRebuildReport({
    ...baseReport,
    status: "rebuilt",
    batchesProcessed: rebuild.batchesProcessed,
    eventsIngested: rebuild.eventsIngested,
    proposalCount: writeResult.proposalCount,
    voteCount: writeResult.voteCount,
    proposalIds: diff.changedProposals.map((proposal) => proposal.proposalId),
    voteKeys: diff.changedVotes.map(({ proposalId, vote }) => `${proposalId}:${vote.voter}`),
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
    else if (arg === "--governance-registry") parsed.governanceRegistryAddress = value;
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
): { value?: string; source: Phase13GovernanceRebuildReport["databaseUrlSource"] } {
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
  if (!parsed.governanceRegistryAddress?.trim()) blockers.push("governance_registry_missing");
  else if (!/^0x[0-9a-fA-F]{40}$/.test(parsed.governanceRegistryAddress)) blockers.push("governance_registry_invalid");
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
): Omit<Phase13GovernanceRebuildReport, "reportHash"> {
  return {
    schemaVersion: "phase13.governance_rebuild_from_chain_report.v1",
    authority: "non_canonical_governance_rebuild_operator",
    canonicalAuthority: false,
    activationAuthority: false,
    status: "blocked",
    chainId: parsed.chainId ?? 0,
    fromBlock: parsed.fromBlock ?? 0,
    toBlock: parsed.toBlock ?? 0,
    batchSize: parsed.batchSize,
    governanceRegistryAddress: parsed.governanceRegistryAddress?.toLowerCase() ?? "",
    rpcUrlRedacted: parsed.rpcUrl ? "<redacted-rpc-url>" : "<missing-rpc-url>",
    databaseUrlRedacted: database.value ? "<redacted-database-url>" : "<missing-database-url>",
    databaseUrlSource: database.source,
    batchesProcessed: 0,
    eventsIngested: 0,
    proposalCount: 0,
    voteCount: 0,
    proposalIds: [],
    voteKeys: [],
    statementLabels: [],
    blockers,
    warnings: ["governance_rebuild_is_rebuildable_indexer_mirror_not_activation_or_canonical_authority"],
  };
}

function finalizePhase13GovernanceRebuildReport(
  report: Omit<Phase13GovernanceRebuildReport, "reportHash">,
): Phase13GovernanceRebuildReport {
  return {
    ...report,
    reportHash: computePhase13GovernanceRebuildReportHash(report),
  };
}

export function computePhase13GovernanceRebuildReportHash(
  report: Phase13GovernanceRebuildReport | Omit<Phase13GovernanceRebuildReport, "reportHash">,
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
  io: Phase13GovernanceRebuildIo,
  parsed: ParsedArgs,
  report: Phase13GovernanceRebuildReport,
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

const nodeIo: Phase13GovernanceRebuildIo = {
  writeText: (path, text) => writeFile(path, text, "utf8"),
  createPool: (databaseUrl) => new Pool({ connectionString: databaseUrl }),
  createSource: ({ rpcUrl, chainId, governanceRegistryAddress }) =>
    new Phase08JsonRpcChainEventSource({
      rpcUrl,
      chainId,
      contractAddresses: [governanceRegistryAddress],
      topic0: GOVERNANCE_TOPICS,
      decodeLog: decodePhase13GovernanceRegistryLog,
    }),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase13GovernanceRebuildFromChainCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "blocked" ? 2 : 0;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
