import { createHash } from "node:crypto";
import {
  PHASE08_POSTGRES_MIGRATION_ID,
  validatePhase08PostgresMigration,
} from "./phase08_database_readiness_gate_20260524";
import type {
  Phase08PostgresStatement,
  Phase08PostgresStatementLabel,
  Phase08PostgresTransactionRunner,
} from "./phase08_postgres_verified_record_writer_20260524";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_mirror";

export interface Phase08PostgresMigrationExecutionResult {
  authority: typeof NON_CANONICAL_AUTHORITY;
  migrationId: typeof PHASE08_POSTGRES_MIGRATION_ID;
  checksumSha256: string;
  statementLabels: readonly Phase08PostgresStatementLabel[];
}

export class Phase08PostgresMigrationExecutor {
  constructor(private readonly runner: Phase08PostgresTransactionRunner) {}

  async execute(migrationSql: string): Promise<Phase08PostgresMigrationExecutionResult> {
    const validation = validatePhase08PostgresMigration(migrationSql);
    if (!validation.passed) {
      throw new Error(`Phase 08 Postgres migration contract failed: ${validation.findings.join(", ")}`);
    }

    const checksumSha256 = checksumMigration(migrationSql);
    const statements = [
      buildMigrationExecutionStatement(migrationSql),
      buildMigrationChecksumGuardStatement(checksumSha256),
      buildMigrationJournalStatement(checksumSha256),
    ] as const;

    await this.runner.transaction(async (client) => {
      for (const statement of statements) {
        await client.query(statement);
      }
    });

    return {
      authority: NON_CANONICAL_AUTHORITY,
      migrationId: PHASE08_POSTGRES_MIGRATION_ID,
      checksumSha256,
      statementLabels: statements.map((statement) => statement.label),
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }
}

export function buildMigrationExecutionStatement(migrationSql: string): Phase08PostgresStatement {
  return {
    label: "execute_migration",
    text: stripTransactionWrapper(migrationSql),
    values: [],
  };
}

export function buildMigrationChecksumGuardStatement(checksumSha256: string): Phase08PostgresStatement {
  return {
    label: "guard_migration_checksum",
    text: `
      SELECT CASE
        WHEN EXISTS (
          SELECT 1
          FROM phase08_schema_migrations
          WHERE migration_id = $1
            AND checksum_sha256 <> $2
        )
        THEN 1 / 0
        ELSE 1
      END
    `,
    values: [PHASE08_POSTGRES_MIGRATION_ID, checksumSha256],
  };
}

export function buildMigrationJournalStatement(checksumSha256: string): Phase08PostgresStatement {
  return {
    label: "journal_migration",
    text: `
      INSERT INTO phase08_schema_migrations (migration_id, checksum_sha256)
      VALUES ($1, $2)
      ON CONFLICT (migration_id) DO NOTHING
    `,
    values: [PHASE08_POSTGRES_MIGRATION_ID, checksumSha256],
  };
}

export function checksumMigration(migrationSql: string): string {
  return `sha256:${createHash("sha256").update(migrationSql, "utf8").digest("hex")}`;
}

function stripTransactionWrapper(migrationSql: string): string {
  return migrationSql
    .replace(/^\s*begin\s*;\s*/i, "")
    .replace(/\s*commit\s*;\s*$/i, "")
    .trim();
}
