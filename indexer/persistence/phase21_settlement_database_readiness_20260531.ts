const NON_CANONICAL_AUTHORITY = "non_canonical_settlement_indexer_mirror";

export const PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID = "20260531_phase21_settlement_indexer_postgres";

export const PHASE21_SETTLEMENT_REQUIRED_POSTGRES_TABLES = [
  "phase21_settlement_schema_migrations",
  "phase21_settlement_indexer_metadata",
  "phase21_settlement_records",
  "phase21_economy_balances",
  "phase21_title_records",
  "phase13_governance_proposals",
  "phase13_governance_votes",
] as const;

export type Phase21SettlementRequiredPostgresTable = (typeof PHASE21_SETTLEMENT_REQUIRED_POSTGRES_TABLES)[number];

export interface Phase21SettlementPostgresMigrationValidation {
  migrationId: typeof PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID;
  passed: boolean;
  authority: typeof NON_CANONICAL_AUTHORITY;
  requiredTables: readonly Phase21SettlementRequiredPostgresTable[];
  findings: string[];
}

export function validatePhase21SettlementPostgresMigration(
  sql: string,
): Phase21SettlementPostgresMigrationValidation {
  const normalized = normalizeSql(sql);
  const findings: string[] = [];

  if (!/\bbegin\s*;/.test(normalized) || !/\bcommit\s*;/.test(normalized)) {
    findings.push("migration_must_run_in_single_transaction");
  }
  for (const tableName of PHASE21_SETTLEMENT_REQUIRED_POSTGRES_TABLES) {
    if (!normalized.includes(`create table if not exists ${tableName}`)) {
      findings.push(`missing_table:${tableName}`);
    }
  }

  requireTokens(normalized, findings, "metadata", [
    NON_CANONICAL_AUTHORITY,
    "phase21_settlement_metadata_authority_check",
    "schema_version",
  ]);
  requireTokens(normalized, findings, "settlement_records", [
    "settlement_id",
    "session_id",
    "final_balance_root",
    "source_transaction_hash",
    "phase21_settlement_records_session_idx",
    "phase21_settlement_records_source_order_idx",
  ]);
  requireTokens(normalized, findings, "economy_balances", [
    "account",
    "asset_id",
    "last_settlement_id",
    "last_reason_hash",
    "phase21_economy_balances_settlement_idx",
  ]);
  requireTokens(normalized, findings, "title_records", [
    "non_canonical_title_indexer_mirror",
    "title_id",
    "title_kind",
    "definition_id",
    "location_id",
    "manifest_hash",
    "last_event_kind",
    "last_settlement_id",
    "phase21_title_records_owner_idx",
    "phase21_title_records_settlement_idx",
    "phase21_title_records_source_order_idx",
  ]);
  requireTokens(normalized, findings, "governance_records", [
    "non_canonical_governance_indexer_mirror",
    "governance_authority",
    "proposal_id",
    "target_record_id",
    "content_package_hash",
    "yes_votes",
    "no_votes",
    "phase13_governance_proposals_status_idx",
    "phase13_governance_proposals_source_order_idx",
    "phase13_governance_votes_proposal_idx",
  ]);
  requireTokens(normalized, findings, "migration_journal", ["migration_id", "checksum_sha256"]);

  if (/\bdrop\s+table\b|\bdrop\s+database\b|\btruncate\s+table\b|\balter\s+system\b/.test(normalized)) {
    findings.push("destructive_database_statement_not_allowed");
  }
  if (/\bcanonical_authority\b/.test(normalized)) {
    findings.push("migration_must_not_claim_canonical_authority");
  }

  return {
    migrationId: PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID,
    passed: findings.length === 0,
    authority: NON_CANONICAL_AUTHORITY,
    requiredTables: PHASE21_SETTLEMENT_REQUIRED_POSTGRES_TABLES,
    findings,
  };
}

function requireTokens(
  normalizedSql: string,
  findings: string[],
  group: string,
  requiredTokens: readonly string[],
): void {
  for (const token of requiredTokens) {
    if (!normalizedSql.includes(token)) findings.push(`missing_${group}_token:${token}`);
  }
}

function normalizeSql(sql: string): string {
  return sql
    .toLowerCase()
    .replace(/--.*$/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
}
