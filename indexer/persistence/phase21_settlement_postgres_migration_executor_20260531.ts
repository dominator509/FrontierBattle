import { checksumMigration, buildMigrationExecutionStatement } from "./phase08_postgres_migration_executor_20260524";
import {
  PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID,
  validatePhase21SettlementPostgresMigration,
} from "./phase21_settlement_database_readiness_20260531";
import type {
  Phase08PostgresStatement,
  Phase08PostgresStatementLabel,
  Phase08PostgresTransactionRunner,
} from "./phase08_postgres_verified_record_writer_20260524";

const NON_CANONICAL_AUTHORITY = "non_canonical_settlement_indexer_mirror";

export interface Phase21SettlementPostgresMigrationExecutionResult {
  authority: typeof NON_CANONICAL_AUTHORITY;
  migrationId: typeof PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID;
  checksumSha256: string;
  statementLabels: readonly Phase08PostgresStatementLabel[];
}

export class Phase21SettlementPostgresMigrationExecutor {
  constructor(private readonly runner: Phase08PostgresTransactionRunner) {}

  async execute(migrationSql: string): Promise<Phase21SettlementPostgresMigrationExecutionResult> {
    const validation = validatePhase21SettlementPostgresMigration(migrationSql);
    if (!validation.passed) {
      throw new Error(`Phase 21 settlement Postgres migration contract failed: ${validation.findings.join(", ")}`);
    }

    const checksumSha256 = checksumMigration(migrationSql);
    const statements = [
      buildMigrationExecutionStatement(migrationSql),
      buildPhase21SettlementMigrationChecksumGuardStatement(checksumSha256),
      buildPhase21SettlementMigrationJournalStatement(checksumSha256),
    ] as const;

    await this.runner.transaction(async (client) => {
      for (const statement of statements) {
        await client.query(statement);
      }
    });

    return {
      authority: NON_CANONICAL_AUTHORITY,
      migrationId: PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID,
      checksumSha256,
      statementLabels: statements.map((statement) => statement.label),
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }
}

export function buildPhase21SettlementMigrationChecksumGuardStatement(
  checksumSha256: string,
): Phase08PostgresStatement {
  return {
    label: "guard_migration_checksum",
    text: `
      SELECT CASE
        WHEN EXISTS (
          SELECT 1
          FROM phase21_settlement_schema_migrations
          WHERE migration_id = $1
            AND checksum_sha256 <> $2
        )
        THEN 1 / 0
        ELSE 1
      END
    `,
    values: [PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID, checksumSha256],
  };
}

export function buildPhase21SettlementMigrationJournalStatement(checksumSha256: string): Phase08PostgresStatement {
  return {
    label: "journal_migration",
    text: `
      INSERT INTO phase21_settlement_schema_migrations (migration_id, checksum_sha256)
      VALUES ($1, $2)
      ON CONFLICT (migration_id) DO NOTHING
    `,
    values: [PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID, checksumSha256],
  };
}
