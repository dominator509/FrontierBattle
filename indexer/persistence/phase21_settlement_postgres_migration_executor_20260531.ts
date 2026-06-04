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
      buildPhase21SettlementMigrationChecksumGuardStatement(checksumSha256),
      buildMigrationExecutionStatement(migrationSql),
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
      DO $$
      DECLARE
        existing_checksum text;
      BEGIN
        IF to_regclass('phase21_settlement_schema_migrations') IS NULL THEN
          RETURN;
        END IF;

        EXECUTE 'SELECT checksum_sha256 FROM phase21_settlement_schema_migrations WHERE migration_id = $1'
          INTO existing_checksum
          USING ${sqlLiteral(PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID)};

        IF existing_checksum IS NOT NULL AND existing_checksum <> ${sqlLiteral(checksumSha256)} THEN
          RAISE EXCEPTION 'Phase 21 settlement Postgres migration checksum drift for %', ${sqlLiteral(
            PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID,
          )};
        END IF;
      END
      $$;
    `,
    values: [],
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

function sqlLiteral(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}
