import { createHash } from "node:crypto";
import type { ChainEventEnvelope, EventCursor } from "../world-indexer/phase08_chain_event_listener_20260521";
import { isPhase08Sha256ManifestHash } from "../cache/phase08_verified_universe_cache_20260521";
import {
  evaluatePhase08DatabaseReadiness,
  type Phase08DatabaseReadinessInput,
  type Phase08DatabaseReadinessReport,
} from "./phase08_database_readiness_gate_20260524";
import {
  Phase08PostgresMigrationExecutor,
  type Phase08PostgresMigrationExecutionResult,
} from "./phase08_postgres_migration_executor_20260524";
import {
  Phase08PostgresVerifiedRecordWriter,
  type Phase08PostgresStatementLabel,
  type Phase08PostgresTransactionRunner,
  type Phase08PostgresWriteResult,
} from "./phase08_postgres_verified_record_writer_20260524";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_database_dry_run";

export type Phase08PostgresDatabaseDryRunStatus = "passed" | "blocked" | "failed";

export interface Phase08PostgresDatabaseDryRunInput extends Phase08DatabaseReadinessInput {
  runner: Phase08PostgresTransactionRunner;
  probeEvent: ChainEventEnvelope;
  finalizedBlockLag?: number;
  clock?: () => Date;
}

export interface Phase08PostgresDatabaseDryRunResult {
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: Phase08PostgresDatabaseDryRunStatus;
  readiness: Phase08DatabaseReadinessReport;
  checks: string[];
  blockers: string[];
  statementLabels: readonly Phase08PostgresStatementLabel[];
  migration?: Phase08PostgresMigrationExecutionResult;
  probeWrite?: Phase08PostgresWriteResult;
  probeCursor?: EventCursor;
  failureCode?: "phase08_database_dry_run_failed";
  reportHash: string;
}

export function computePhase08PostgresDatabaseDryRunResultHash(
  report: Phase08PostgresDatabaseDryRunResult | Omit<Phase08PostgresDatabaseDryRunResult, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase08PostgresDatabaseDryRunResult>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export class Phase08PostgresDatabaseDryRun {
  constructor(private readonly input: Phase08PostgresDatabaseDryRunInput) {}

  async run(): Promise<Phase08PostgresDatabaseDryRunResult> {
    const readiness = evaluatePhase08DatabaseReadiness(this.input);
    const checks = [...readiness.checks];
    const blockers = [...readiness.blockers];

    if (readiness.status === "blocked") {
      return finalizePhase08PostgresDatabaseDryRunResult({
        authority: NON_CANONICAL_AUTHORITY,
        status: "blocked",
        readiness,
        checks,
        blockers,
        statementLabels: [],
      });
    }

    try {
      assertProbeEvent(this.input.probeEvent);
      const migration = await new Phase08PostgresMigrationExecutor(this.input.runner).execute(this.input.migrationSql);
      checks.push("postgres_migration_dry_run_executed");

      const writer = new Phase08PostgresVerifiedRecordWriter(this.input.runner, {
        finalizedBlockLag: this.input.finalizedBlockLag,
        clock: this.input.clock,
      });
      const probeWrite = await writer.writeVerifiedEvent(this.input.probeEvent);
      checks.push("postgres_probe_write_dry_run_executed");

      return finalizePhase08PostgresDatabaseDryRunResult({
        authority: NON_CANONICAL_AUTHORITY,
        status: "passed",
        readiness,
        checks,
        blockers,
        statementLabels: [...migration.statementLabels, ...probeWrite.statementLabels],
        migration,
        probeWrite,
        probeCursor: probeWrite.cursor,
      });
    } catch {
      return finalizePhase08PostgresDatabaseDryRunResult({
        authority: NON_CANONICAL_AUTHORITY,
        status: "failed",
        readiness,
        checks,
        blockers: [...blockers, "database_dry_run_failed"],
        statementLabels: [],
        failureCode: "phase08_database_dry_run_failed",
      });
    }
  }

  isCanonicalAuthority(): false {
    return false;
  }
}

function finalizePhase08PostgresDatabaseDryRunResult(
  report: Omit<Phase08PostgresDatabaseDryRunResult, "reportHash">,
): Phase08PostgresDatabaseDryRunResult {
  return {
    ...report,
    reportHash: computePhase08PostgresDatabaseDryRunResultHash(report),
  };
}

function assertProbeEvent(event: ChainEventEnvelope): void {
  if (!Number.isInteger(event.chainId) || event.chainId <= 0) {
    throw new Error("Phase 08 database dry run probe chainId must be a positive integer");
  }
  if (!Number.isInteger(event.blockNumber) || event.blockNumber < 0) {
    throw new Error("Phase 08 database dry run probe blockNumber must be a non-negative integer");
  }
  if (!Number.isInteger(event.logIndex) || event.logIndex < 0) {
    throw new Error("Phase 08 database dry run probe logIndex must be a non-negative integer");
  }
  if (!event.recordId) {
    throw new Error("Phase 08 database dry run probe recordId is required");
  }
  if (!isPhase08Sha256ManifestHash(event.manifestHash)) {
    throw new Error("Phase 08 database dry run probe manifestHash must be sha256:<64 lowercase hex>");
  }
  if (!event.transactionHash.startsWith("0x")) {
    throw new Error("Phase 08 database dry run probe transactionHash must be 0x-prefixed");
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
