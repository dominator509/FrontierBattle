import { createHash } from "node:crypto";
import type { Phase21SettlementIndexerDiff } from "../settlement/phase21_settlement_event_indexer_20260531";
import type { Phase21TitleIndexerDiff } from "../title/phase21_title_event_indexer_20260604";
import type { Phase13GovernanceIndexerDiff } from "../governance-indexer/phase13_governance_event_indexer_20260521";
import type {
  Phase08PostgresStatementLabel,
  Phase08PostgresTransactionRunner,
} from "./phase08_postgres_verified_record_writer_20260524";
import { Phase21PostgresSettlementWriter, type Phase21PostgresSettlementWriteResult } from "./phase21_postgres_settlement_writer_20260531";
import { Phase21PostgresTitleWriter, type Phase21PostgresTitleWriteResult } from "./phase21_postgres_title_writer_20260604";
import {
  Phase13PostgresGovernanceWriter,
  type Phase13PostgresGovernanceWriteResult,
} from "./phase13_postgres_governance_writer_20260608";
import {
  validatePhase21SettlementPostgresMigration,
  type Phase21SettlementPostgresMigrationValidation,
} from "./phase21_settlement_database_readiness_20260531";
import {
  Phase21SettlementPostgresMigrationExecutor,
  type Phase21SettlementPostgresMigrationExecutionResult,
} from "./phase21_settlement_postgres_migration_executor_20260531";

const NON_CANONICAL_AUTHORITY = "non_canonical_settlement_indexer_database_dry_run";

export type Phase21SettlementPostgresDatabaseDryRunStatus = "passed" | "blocked" | "failed";

export interface Phase21SettlementPostgresDatabaseDryRunInput {
  migrationSql: string;
  databaseUrlConfigured: boolean;
  migrationRunnerConfigured: boolean;
  backupsConfigured: boolean;
  runner: Phase08PostgresTransactionRunner;
  probeDiff: Phase21SettlementIndexerDiff;
  probeTitleDiff: Phase21TitleIndexerDiff;
  probeGovernanceDiff: Phase13GovernanceIndexerDiff;
}

export interface Phase21SettlementDatabaseReadinessReport {
  status: "ready_for_dry_run" | "blocked";
  authority: "non_canonical_settlement_indexer_mirror";
  migration: Phase21SettlementPostgresMigrationValidation;
  blockers: string[];
  checks: string[];
  reportHash: string;
}

export interface Phase21SettlementPostgresDatabaseDryRunResult {
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: Phase21SettlementPostgresDatabaseDryRunStatus;
  readiness: Phase21SettlementDatabaseReadinessReport;
  checks: string[];
  blockers: string[];
  statementLabels: readonly Phase08PostgresStatementLabel[];
  migration?: Phase21SettlementPostgresMigrationExecutionResult;
  probeWrite?: Phase21PostgresSettlementWriteResult;
  probeTitleWrite?: Phase21PostgresTitleWriteResult;
  probeGovernanceWrite?: Phase13PostgresGovernanceWriteResult;
  failureCode?: "phase21_settlement_database_dry_run_failed";
  reportHash: string;
}

export function computePhase21SettlementDatabaseReadinessReportHash(
  report: Phase21SettlementDatabaseReadinessReport | Omit<Phase21SettlementDatabaseReadinessReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase21SettlementDatabaseReadinessReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function computePhase21SettlementPostgresDatabaseDryRunResultHash(
  report:
    | Phase21SettlementPostgresDatabaseDryRunResult
    | Omit<Phase21SettlementPostgresDatabaseDryRunResult, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase21SettlementPostgresDatabaseDryRunResult>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export class Phase21SettlementPostgresDatabaseDryRun {
  constructor(private readonly input: Phase21SettlementPostgresDatabaseDryRunInput) {}

  async run(): Promise<Phase21SettlementPostgresDatabaseDryRunResult> {
    const readiness = evaluatePhase21SettlementDatabaseReadiness(this.input);
    const checks = [...readiness.checks];
    const blockers = [...readiness.blockers];
    if (readiness.status === "blocked") {
      return finalizePhase21SettlementPostgresDatabaseDryRunResult({
        authority: NON_CANONICAL_AUTHORITY,
        status: "blocked",
        readiness,
        checks,
        blockers,
        statementLabels: [],
      });
    }

    try {
      assertProbeDiff(this.input.probeDiff);
      assertProbeTitleDiff(this.input.probeTitleDiff);
      assertProbeGovernanceDiff(this.input.probeGovernanceDiff);
      const migration = await new Phase21SettlementPostgresMigrationExecutor(this.input.runner).execute(
        this.input.migrationSql,
      );
      checks.push("phase21_settlement_postgres_migration_dry_run_executed");
      const probeWrite = await new Phase21PostgresSettlementWriter(this.input.runner).writeSettlementDiff(
        this.input.probeDiff,
      );
      checks.push("phase21_settlement_probe_write_dry_run_executed");
      const probeTitleWrite = await new Phase21PostgresTitleWriter(this.input.runner).writeTitleDiff(
        this.input.probeTitleDiff,
      );
      checks.push("phase21_title_probe_write_dry_run_executed");
      const probeGovernanceWrite = await new Phase13PostgresGovernanceWriter(this.input.runner).writeGovernanceDiff(
        this.input.probeGovernanceDiff,
      );
      checks.push("phase13_governance_probe_write_dry_run_executed");
      return finalizePhase21SettlementPostgresDatabaseDryRunResult({
        authority: NON_CANONICAL_AUTHORITY,
        status: "passed",
        readiness,
        checks,
        blockers,
        statementLabels: [
          ...migration.statementLabels,
          ...probeWrite.statementLabels,
          ...probeTitleWrite.statementLabels,
          ...probeGovernanceWrite.statementLabels,
        ],
        migration,
        probeWrite,
        probeTitleWrite,
        probeGovernanceWrite,
      });
    } catch {
      return finalizePhase21SettlementPostgresDatabaseDryRunResult({
        authority: NON_CANONICAL_AUTHORITY,
        status: "failed",
        readiness,
        checks,
        blockers: [...blockers, "phase21_settlement_database_dry_run_failed"],
        statementLabels: [],
        failureCode: "phase21_settlement_database_dry_run_failed",
      });
    }
  }

  isCanonicalAuthority(): false {
    return false;
  }
}

export function evaluatePhase21SettlementDatabaseReadiness(
  input: Pick<
    Phase21SettlementPostgresDatabaseDryRunInput,
    "migrationSql" | "databaseUrlConfigured" | "migrationRunnerConfigured" | "backupsConfigured"
  >,
): Phase21SettlementDatabaseReadinessReport {
  const migration = validatePhase21SettlementPostgresMigration(input.migrationSql);
  const blockers: string[] = [];
  const checks: string[] = [];
  if (!migration.passed) blockers.push("phase21_settlement_postgres_migration_contract_failed");
  else checks.push("phase21_settlement_postgres_migration_contract_passed");
  if (!input.databaseUrlConfigured) blockers.push("production_database_url_not_configured");
  else checks.push("production_database_url_configured");
  if (!input.migrationRunnerConfigured) blockers.push("migration_runner_not_configured");
  else checks.push("migration_runner_configured");
  if (!input.backupsConfigured) blockers.push("database_backups_not_configured");
  else checks.push("database_backups_configured");
  return finalizePhase21SettlementDatabaseReadinessReport({
    status: blockers.length === 0 ? "ready_for_dry_run" : "blocked",
    authority: "non_canonical_settlement_indexer_mirror",
    migration,
    blockers,
    checks,
  });
}

function finalizePhase21SettlementDatabaseReadinessReport(
  report: Omit<Phase21SettlementDatabaseReadinessReport, "reportHash">,
): Phase21SettlementDatabaseReadinessReport {
  return {
    ...report,
    reportHash: computePhase21SettlementDatabaseReadinessReportHash(report),
  };
}

function finalizePhase21SettlementPostgresDatabaseDryRunResult(
  report: Omit<Phase21SettlementPostgresDatabaseDryRunResult, "reportHash">,
): Phase21SettlementPostgresDatabaseDryRunResult {
  return {
    ...report,
    reportHash: computePhase21SettlementPostgresDatabaseDryRunResultHash(report),
  };
}

function assertProbeDiff(diff: Phase21SettlementIndexerDiff): void {
  if (diff.authority !== "non_canonical_settlement_indexer_mirror" || diff.canonicalAuthority !== false) {
    throw new Error("Phase 21 settlement database dry run probe diff must be non-canonical settlement mirror data");
  }
  if (diff.changedSettlements.length === 0 || diff.changedBalances.length === 0) {
    throw new Error("Phase 21 settlement database dry run probe diff must include settlement and balance rows");
  }
}

function assertProbeTitleDiff(diff: Phase21TitleIndexerDiff): void {
  if (diff.authority !== "non_canonical_title_indexer_mirror" || diff.canonicalAuthority !== false) {
    throw new Error("Phase 21 title database dry run probe diff must be non-canonical title mirror data");
  }
  if (diff.changedTitles.length === 0) {
    throw new Error("Phase 21 title database dry run probe diff must include title rows");
  }
}

function assertProbeGovernanceDiff(diff: Phase13GovernanceIndexerDiff): void {
  if (
    diff.authority !== "non_canonical_governance_indexer_mirror" ||
    diff.canonicalAuthority !== false ||
    diff.activationAuthority !== false
  ) {
    throw new Error("Phase 13 governance database dry run probe diff must be non-canonical governance mirror data");
  }
  if (diff.changedProposals.length === 0 || diff.changedVotes.length === 0) {
    throw new Error("Phase 13 governance database dry run probe diff must include proposal and vote rows");
  }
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
