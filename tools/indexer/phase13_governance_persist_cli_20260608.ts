import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Pool } from "pg";
import {
  Phase08NodePostgresTransactionRunner,
  type Phase08PgLikePool,
} from "../../indexer/persistence/phase08_node_postgres_transaction_runner_20260524";
import { Phase08RetryingTransactionRunner } from "../../indexer/persistence/phase08_retrying_transaction_runner_20260524";
import { Phase13PostgresGovernanceWriter } from "../../indexer/persistence/phase13_postgres_governance_writer_20260608";
import type { Phase08PostgresStatementLabel } from "../../indexer/persistence/phase08_postgres_verified_record_writer_20260524";
import type { Phase13GovernanceIndexerDiff } from "../../indexer/governance-indexer/phase13_governance_event_indexer_20260521";

export interface Phase13GovernancePersistReport {
  schemaVersion: "phase13.governance_persist_report.v1";
  authority: "non_canonical_governance_persistence_operator";
  canonicalAuthority: false;
  activationAuthority: false;
  reportHash: string;
  status: "persisted" | "blocked";
  chainId: number;
  fromVersion: string;
  toVersion: string;
  databaseUrlRedacted: string;
  databaseUrlSource: "argument" | "DATABASE_URL" | "PHASE08_INDEXER_DATABASE_URL" | "missing";
  proposalCount: number;
  voteCount: number;
  statementLabels: readonly Phase08PostgresStatementLabel[];
  proposalIds: readonly string[];
  voterKeys: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
}

export interface Phase13GovernancePersistPool extends Phase08PgLikePool {
  end?(): Promise<void>;
}

export interface Phase13GovernancePersistIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  createPool(databaseUrl: string): Phase13GovernancePersistPool;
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
  "Usage: npm run governance:persist -- --diff <governance-diff.json> [--database-url <url>] [--out <persist-report.json>] [--allow-empty-diff] [--pretty]",
  "",
  "Environment fallbacks:",
  "  DATABASE_URL or PHASE08_INDEXER_DATABASE_URL",
].join("\n");

export async function runPhase13GovernancePersistCli(
  args: readonly string[],
  io: Phase13GovernancePersistIo = nodeIo,
): Promise<Phase13GovernancePersistReport> {
  const parsed = parseArgs(args);
  const diff = await readJsonFile<Phase13GovernanceIndexerDiff>(io, parsed.diffPath, "governance indexer diff");
  const database = resolveDatabaseUrl(parsed, io.env);
  const blockers = validateGovernanceDiffForPersist(diff, database.value, parsed.allowEmptyDiff);
  const baseReport = buildBaseReport(diff, database, blockers);

  if (blockers.length > 0) {
    const blockedReport = finalizePhase13GovernancePersistReport(baseReport);
    await emitReport(io, parsed, blockedReport);
    io.stderr(`Phase 13 governance persistence blocked: ${blockers.join(", ")}\n`);
    return blockedReport;
  }

  const pool = io.createPool(database.value!);
  try {
    const runner = new Phase08RetryingTransactionRunner(new Phase08NodePostgresTransactionRunner(pool));
    const writeResult = await new Phase13PostgresGovernanceWriter(runner).writeGovernanceDiff(diff);
    const report = finalizePhase13GovernancePersistReport({
      ...baseReport,
      status: "persisted",
      proposalCount: writeResult.proposalCount,
      voteCount: writeResult.voteCount,
      statementLabels: writeResult.statementLabels,
      proposalIds: diff.changedProposals.map((proposal) => proposal.proposalId),
      voterKeys: diff.changedVotes.map(({ proposalId, vote }) => `${proposalId}:${vote.voter}`),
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
): { value?: string; source: Phase13GovernancePersistReport["databaseUrlSource"] } {
  if (parsed.databaseUrl?.trim()) return { value: parsed.databaseUrl.trim(), source: "argument" };
  if (env.DATABASE_URL?.trim()) return { value: env.DATABASE_URL.trim(), source: "DATABASE_URL" };
  if (env.PHASE08_INDEXER_DATABASE_URL?.trim()) {
    return { value: env.PHASE08_INDEXER_DATABASE_URL.trim(), source: "PHASE08_INDEXER_DATABASE_URL" };
  }
  return { source: "missing" };
}

function validateGovernanceDiffForPersist(
  diff: Phase13GovernanceIndexerDiff,
  databaseUrl: string | undefined,
  allowEmptyDiff: boolean,
): string[] {
  const blockers: string[] = [];
  if (!databaseUrl) blockers.push("database_url_missing");
  if (diff.schemaVersion !== "phase13.governance_indexer_diff.v1") blockers.push("governance_diff_schema_invalid");
  if (diff.authority !== "non_canonical_governance_indexer_mirror") blockers.push("governance_diff_authority_invalid");
  if (diff.canonicalAuthority !== false) blockers.push("governance_diff_canonical_authority_invalid");
  if (diff.activationAuthority !== false) blockers.push("governance_diff_activation_authority_invalid");
  if (!Number.isInteger(diff.chainId) || diff.chainId <= 0) blockers.push("governance_diff_chain_id_invalid");
  if (!Array.isArray(diff.changedProposals)) blockers.push("governance_diff_changed_proposals_invalid");
  if (!Array.isArray(diff.changedVotes)) blockers.push("governance_diff_changed_votes_invalid");
  const proposalCount = diff.changedProposals?.length ?? 0;
  const voteCount = diff.changedVotes?.length ?? 0;
  if (!allowEmptyDiff && proposalCount + voteCount === 0) blockers.push("governance_diff_empty");
  for (const [index, proposal] of (diff.changedProposals ?? []).entries()) {
    if (proposal.canonicalAuthority !== false) blockers.push(`proposal_${index}_canonical_authority_invalid`);
    if (!proposal.proposalId) blockers.push(`proposal_${index}_id_missing`);
    if (!proposal.status) blockers.push(`proposal_${index}_status_missing`);
    if (!proposal.lastEventName) blockers.push(`proposal_${index}_last_event_missing`);
    if (!proposal.sourceTransactionHash) blockers.push(`proposal_${index}_source_transaction_hash_missing`);
  }
  for (const [index, changedVote] of (diff.changedVotes ?? []).entries()) {
    if (!changedVote.proposalId) blockers.push(`vote_${index}_proposal_id_missing`);
    if (changedVote.vote?.canonicalAuthority !== false) blockers.push(`vote_${index}_canonical_authority_invalid`);
    if (!changedVote.vote?.voter) blockers.push(`vote_${index}_voter_missing`);
    if (!changedVote.vote?.sourceTransactionHash) blockers.push(`vote_${index}_source_transaction_hash_missing`);
  }
  return uniqueSorted(blockers);
}

function buildBaseReport(
  diff: Phase13GovernanceIndexerDiff,
  database: ReturnType<typeof resolveDatabaseUrl>,
  blockers: readonly string[],
): Omit<Phase13GovernancePersistReport, "reportHash"> {
  return {
    schemaVersion: "phase13.governance_persist_report.v1",
    authority: "non_canonical_governance_persistence_operator",
    canonicalAuthority: false,
    activationAuthority: false,
    status: "blocked",
    chainId: diff.chainId ?? 0,
    fromVersion: diff.fromVersion ?? "",
    toVersion: diff.toVersion ?? "",
    databaseUrlRedacted: database.value ? "<redacted-database-url>" : "<missing-database-url>",
    databaseUrlSource: database.source,
    proposalCount: 0,
    voteCount: 0,
    statementLabels: [],
    proposalIds: [],
    voterKeys: [],
    blockers,
    warnings: [
      "governance_persistence_is_rebuildable_indexer_mirror_not_activation_or_chain_finality",
      ...(Array.isArray(diff.warnings) ? diff.warnings : []),
    ],
  };
}

function finalizePhase13GovernancePersistReport(
  report: Omit<Phase13GovernancePersistReport, "reportHash">,
): Phase13GovernancePersistReport {
  return {
    ...report,
    reportHash: computePhase13GovernancePersistReportHash(report),
  };
}

export function computePhase13GovernancePersistReportHash(
  report: Phase13GovernancePersistReport | Omit<Phase13GovernancePersistReport, "reportHash">,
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
  io: Phase13GovernancePersistIo,
  parsed: ParsedArgs,
  report: Phase13GovernancePersistReport,
): Promise<void> {
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
}

async function readJsonFile<T>(io: Phase13GovernancePersistIo, path: string, label: string): Promise<T> {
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

const nodeIo: Phase13GovernancePersistIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  createPool: (databaseUrl) => new Pool({ connectionString: databaseUrl }),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase13GovernancePersistCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "blocked" ? 2 : 0;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
