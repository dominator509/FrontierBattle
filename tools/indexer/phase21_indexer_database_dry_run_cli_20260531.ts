import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Pool } from "pg";
import {
  Phase08PostgresDatabaseDryRun,
  type Phase08PostgresDatabaseDryRunResult,
} from "../../indexer/persistence/phase08_postgres_database_dry_run_20260524";
import { Phase08NodePostgresTransactionRunner } from "../../indexer/persistence/phase08_node_postgres_transaction_runner_20260524";
import { Phase08RetryingTransactionRunner } from "../../indexer/persistence/phase08_retrying_transaction_runner_20260524";
import type { Phase08PostgresTransactionRunner } from "../../indexer/persistence/phase08_postgres_verified_record_writer_20260524";
import {
  Phase21SettlementPostgresDatabaseDryRun,
  type Phase21SettlementPostgresDatabaseDryRunResult,
} from "../../indexer/persistence/phase21_settlement_postgres_database_dry_run_20260531";
import { buildPhase08DevCanonRegisteredEvent } from "../../indexer/rpc/phase08_fixture_chain_event_source_20260523";
import type { Phase21SettlementIndexerDiff } from "../../indexer/settlement/phase21_settlement_event_indexer_20260531";
import type { Phase21TitleIndexerDiff } from "../../indexer/title/phase21_title_event_indexer_20260604";
import type { Phase13GovernanceIndexerDiff } from "../../indexer/governance-indexer/phase13_governance_event_indexer_20260521";

export interface Phase21IndexerDatabaseDryRunReport {
  schemaVersion: "phase21.indexer_database_dry_run.v1";
  authority: "non_canonical_indexer_database_dry_run";
  canonicalAuthority: false;
  status: "passed" | "blocked" | "failed";
  databaseUrlRedacted: string;
  phase08: Phase08PostgresDatabaseDryRunResult;
  phase21: Phase21SettlementPostgresDatabaseDryRunResult;
  checks: string[];
  blockers: string[];
  statementLabels: string[];
  warnings: string[];
  reportHash: string;
}

export function computePhase21IndexerDatabaseDryRunReportHash(
  report: Phase21IndexerDatabaseDryRunReport | Omit<Phase21IndexerDatabaseDryRunReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase21IndexerDatabaseDryRunReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export interface Phase21IndexerDatabaseDryRunIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
  createRunner(databaseUrl: string): Promise<{ runner: Phase08PostgresTransactionRunner; close(): Promise<void> }>;
}

interface ParsedArgs {
  databaseUrl?: string;
  outputPath?: string;
  backupsConfigured: boolean;
  pretty: boolean;
}

const PHASE08_MIGRATION_SQL_PATH = new URL(
  "../../indexer/persistence/migrations/20260524_phase08_verified_indexer_postgres.sql",
  import.meta.url,
);
const PHASE21_SETTLEMENT_MIGRATION_SQL_PATH = new URL(
  "../../indexer/persistence/migrations/20260531_phase21_settlement_indexer_postgres.sql",
  import.meta.url,
);
const USAGE = [
  "Usage: npm run indexer:database-dry-run -- [--database-url <url>] [--backups-configured] [--out <report.json>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  DATABASE_URL or PHASE08_INDEXER_DATABASE_URL",
  "  DATABASE_BACKUPS_CONFIGURED=true",
].join("\n");

const noOpRunner: Phase08PostgresTransactionRunner = {
  transaction: async () => {
    throw new Error("database dry run runner is unavailable");
  },
};

export async function runPhase21IndexerDatabaseDryRunCli(
  args: readonly string[],
  io: Phase21IndexerDatabaseDryRunIo = nodeIo,
): Promise<Phase21IndexerDatabaseDryRunReport> {
  const parsed = parseArgs(args, io.env);
  const databaseUrl = parsed.databaseUrl ?? io.env.DATABASE_URL ?? io.env.PHASE08_INDEXER_DATABASE_URL;
  const [phase08MigrationSql, phase21MigrationSql] = await Promise.all([
    io.readText(fileURLToPath(PHASE08_MIGRATION_SQL_PATH)),
    io.readText(fileURLToPath(PHASE21_SETTLEMENT_MIGRATION_SQL_PATH)),
  ]);

  let handle: { runner: Phase08PostgresTransactionRunner; close(): Promise<void> } | undefined;
  try {
    if (databaseUrl) handle = await io.createRunner(databaseUrl);
    const report = await buildPhase21IndexerDatabaseDryRunReport({
      databaseUrl,
      backupsConfigured: parsed.backupsConfigured,
      runner: handle?.runner ?? noOpRunner,
      migrationRunnerConfigured: Boolean(handle),
      phase08MigrationSql,
      phase21MigrationSql,
    });
    const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
    if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
    else io.stdout(json);
    if (report.status !== "passed") {
      io.stderr(`Phase 21 indexer database dry run ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } finally {
    await handle?.close();
  }
}

export async function buildPhase21IndexerDatabaseDryRunReport(input: {
  databaseUrl?: string;
  backupsConfigured: boolean;
  migrationRunnerConfigured: boolean;
  runner: Phase08PostgresTransactionRunner;
  phase08MigrationSql: string;
  phase21MigrationSql: string;
}): Promise<Phase21IndexerDatabaseDryRunReport> {
  const databaseUrlConfigured = Boolean(input.databaseUrl);
  const phase08 = await new Phase08PostgresDatabaseDryRun({
    migrationSql: input.phase08MigrationSql,
    databaseUrlConfigured,
    migrationRunnerConfigured: input.migrationRunnerConfigured,
    backupsConfigured: input.backupsConfigured,
    runner: input.runner,
    finalizedBlockLag: 12,
    clock: () => new Date("2026-05-31T00:00:00.000Z"),
    probeEvent: buildPhase08DevCanonRegisteredEvent({
      blockNumber: 12_345_678,
      logIndex: 0,
      recordId: "phase21-indexer-database-dry-run-canon",
      manifestHash: "sha256:" + "8".repeat(64),
      transactionHash: "0x" + "8".repeat(64),
    }),
  }).run();
  const phase21 = await new Phase21SettlementPostgresDatabaseDryRun({
    migrationSql: input.phase21MigrationSql,
    databaseUrlConfigured,
    migrationRunnerConfigured: input.migrationRunnerConfigured,
    backupsConfigured: input.backupsConfigured,
    runner: input.runner,
    probeDiff: buildProbeSettlementDiff(),
    probeTitleDiff: buildProbeTitleDiff(),
    probeGovernanceDiff: buildProbeGovernanceDiff(),
  }).run();
  const status = deriveStatus([phase08.status, phase21.status]);
  const blockers = [
    ...phase08.blockers.map((blocker) => `phase08:${blocker}`),
    ...phase21.blockers.map((blocker) => `phase21:${blocker}`),
  ].sort();

  return finalizePhase21IndexerDatabaseDryRunReport({
    schemaVersion: "phase21.indexer_database_dry_run.v1",
    authority: "non_canonical_indexer_database_dry_run",
    canonicalAuthority: false,
    status,
    databaseUrlRedacted: redactUrl(input.databaseUrl ?? ""),
    phase08,
    phase21,
    checks:
      status === "passed"
        ? [
            "phase08_postgres_database_dry_run_passed",
            "phase21_settlement_postgres_database_dry_run_passed",
            "phase21_title_postgres_probe_write_passed",
            "phase13_governance_postgres_probe_write_passed",
          ]
        : [],
    blockers,
    statementLabels: [...phase08.statementLabels, ...phase21.statementLabels],
    warnings: ["database_dry_run_is_not_production_deployment_or_backup_restore_evidence"],
  });
}

function finalizePhase21IndexerDatabaseDryRunReport(
  report: Omit<Phase21IndexerDatabaseDryRunReport, "reportHash">,
): Phase21IndexerDatabaseDryRunReport {
  return {
    ...report,
    reportHash: computePhase21IndexerDatabaseDryRunReportHash(report),
  };
}

function buildProbeSettlementDiff(): Phase21SettlementIndexerDiff {
  const settlementId = "0x" + "9".repeat(64);
  return {
    schemaVersion: "phase21.settlement_indexer_diff.v1",
    authority: "non_canonical_settlement_indexer_mirror",
    chainId: 84532,
    fromVersion: "phase21-database-dry-run-empty",
    toVersion: "phase21-database-dry-run-12345678-1",
    changedSettlements: [
      {
        settlementId,
        sessionId: "0x" + "a".repeat(64),
        settlementKind: "LootablePvp",
        validator: "0x" + "b".repeat(40),
        finalBalanceRoot: "0x" + "c".repeat(64),
        participantCount: 2,
        balanceDeltaCount: 1,
        sourceBlockNumber: 12_345_678,
        sourceLogIndex: 1,
        sourceTransactionHash: "0x" + "d".repeat(64),
        status: "RECORDED",
        canonicalAuthority: false,
      },
    ],
    changedBalances: [
      {
        account: "0x" + "e".repeat(40),
        assetId: "0x" + "f".repeat(64),
        balance: "100",
        lastSettlementId: settlementId,
        lastReasonHash: "0x" + "1".repeat(64),
        sourceBlockNumber: 12_345_678,
        sourceLogIndex: 2,
        canonicalAuthority: false,
      },
    ],
    warnings: ["settlement_indexer_is_rebuildable_not_canonical"],
    canonicalAuthority: false,
  };
}

function buildProbeTitleDiff(): Phase21TitleIndexerDiff {
  return {
    schemaVersion: "phase21.title_indexer_diff.v1",
    authority: "non_canonical_title_indexer_mirror",
    chainId: 84532,
    fromVersion: "phase21-title-database-dry-run-empty",
    toVersion: "phase21-title-database-dry-run-12345678-3",
    changedTitles: [
      {
        titleId: "0x" + "2".repeat(64),
        kind: "LandDeed",
        definitionId: "0x" + "3".repeat(64),
        locationId: "0x" + "4".repeat(64),
        owner: "0x" + "5".repeat(40),
        manifestHash: "0x" + "6".repeat(64),
        transferable: true,
        atRisk: false,
        active: true,
        createdAt: "1700000000",
        updatedAt: "1700000100",
        lastEventKind: "TITLE_SETTLEMENT_TRANSFERRED",
        lastSettlementId: "0x" + "9".repeat(64),
        sourceBlockNumber: 12_345_678,
        sourceLogIndex: 3,
        sourceTransactionHash: "0x" + "7".repeat(64),
        canonicalAuthority: false,
      },
    ],
    warnings: ["title_indexer_is_rebuildable_not_canonical"],
    canonicalAuthority: false,
  };
}

function buildProbeGovernanceDiff(): Phase13GovernanceIndexerDiff {
  const proposalId = "0x" + "8".repeat(64);
  const voter = "0x" + "9".repeat(40);
  return {
    schemaVersion: "phase13.governance_indexer_diff.v1",
    authority: "non_canonical_governance_indexer_mirror",
    chainId: 84532,
    fromVersion: "phase13-governance-database-dry-run-empty",
    toVersion: "phase13-governance-database-dry-run-12345678-4",
    changedProposals: [
      {
        proposalId,
        targetRecordId: "0x" + "a".repeat(64),
        manifestHash: "sha256:" + "b".repeat(64),
        proposer: "0x" + "c".repeat(40),
        contentPackageHash: "0x" + "d".repeat(64),
        proposalKind: "RegionExpansion",
        status: "APPROVED",
        previousStatus: "VOTING",
        yesVotes: "7",
        noVotes: "1",
        voteCount: 1,
        votingStartsAt: 100,
        votingEndsAt: 200,
        reasonHash: "0x" + "e".repeat(64),
        sourceBlockNumber: 12_345_678,
        sourceLogIndex: 4,
        sourceTransactionHash: "0x" + "f".repeat(64),
        lastEventName: "ProposalStatusChanged",
        canonicalAuthority: false,
      },
    ],
    changedVotes: [
      {
        proposalId,
        vote: {
          voter,
          supportVote: true,
          weight: "7",
          sourceBlockNumber: 12_345_678,
          sourceLogIndex: 5,
          sourceTransactionHash: "0x" + "1".repeat(64),
          canonicalAuthority: false,
        },
      },
    ],
    warnings: [
      "governance_indexer_is_rebuildable_not_canonical",
      "governance_indexer_cannot_activate_or_approve_canon",
    ],
    canonicalAuthority: false,
    activationAuthority: false,
  };
}

function deriveStatus(statuses: readonly ("passed" | "blocked" | "failed")[]): "passed" | "blocked" | "failed" {
  if (statuses.includes("failed")) return "failed";
  if (statuses.includes("blocked")) return "blocked";
  return "passed";
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    pretty: false,
    backupsConfigured: env.DATABASE_BACKUPS_CONFIGURED === "true",
  };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    if (arg === "--backups-configured") {
      parsed.backupsConfigured = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--database-url") parsed.databaseUrl = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function redactUrl(value: string): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    const auth = url.username || url.password ? "<redacted>@" : "";
    const query =
      url.searchParams.size > 0
        ? `?${[...url.searchParams.keys()].map((key) => `${key}=<redacted>`).join("&")}`
        : "";
    return `${url.protocol}//${auth}${url.host}${url.pathname}${query}`;
  } catch {
    return "<redacted-url>";
  }
}

class CliUsageError extends Error {}

const nodeIo: Phase21IndexerDatabaseDryRunIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
  createRunner: async (databaseUrl) => {
    const pool = new Pool({ connectionString: databaseUrl });
    const runner = new Phase08RetryingTransactionRunner(new Phase08NodePostgresTransactionRunner(pool));
    return {
      runner,
      close: () => pool.end(),
    };
  },
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21IndexerDatabaseDryRunCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableJson(value)).digest("hex")}`;
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
