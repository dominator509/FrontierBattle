import { createHash } from "node:crypto";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_mirror";

export const PHASE08_POSTGRES_MIGRATION_ID = "20260524_phase08_verified_indexer_postgres";

export const PHASE08_REQUIRED_POSTGRES_TABLES = [
  "phase08_schema_migrations",
  "phase08_indexer_metadata",
  "phase08_indexer_cursor",
  "phase08_block_anchors",
  "phase08_verified_records",
  "phase08_reorg_repairs",
] as const;

export type Phase08RequiredPostgresTable = (typeof PHASE08_REQUIRED_POSTGRES_TABLES)[number];

export type Phase08DatabaseReadinessStatus = "ready_for_dry_run" | "blocked";

export interface Phase08PostgresMigrationValidation {
  migrationId: typeof PHASE08_POSTGRES_MIGRATION_ID;
  passed: boolean;
  authority: typeof NON_CANONICAL_AUTHORITY;
  requiredTables: readonly Phase08RequiredPostgresTable[];
  findings: string[];
}

export interface Phase08DatabaseReadinessInput {
  migrationSql: string;
  databaseUrlConfigured: boolean;
  migrationRunnerConfigured: boolean;
  backupsConfigured: boolean;
}

export interface Phase08DatabaseReadinessReport {
  status: Phase08DatabaseReadinessStatus;
  authority: typeof NON_CANONICAL_AUTHORITY;
  migration: Phase08PostgresMigrationValidation;
  blockers: string[];
  checks: string[];
  reportHash: string;
}

export function computePhase08DatabaseReadinessReportHash(
  report: Phase08DatabaseReadinessReport | Omit<Phase08DatabaseReadinessReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase08DatabaseReadinessReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function validatePhase08PostgresMigration(sql: string): Phase08PostgresMigrationValidation {
  const normalized = normalizeSql(sql);
  const findings: string[] = [];

  if (!/\bbegin\s*;/.test(normalized) || !/\bcommit\s*;/.test(normalized)) {
    findings.push("migration_must_run_in_single_transaction");
  }

  for (const tableName of PHASE08_REQUIRED_POSTGRES_TABLES) {
    if (!normalized.includes(`create table if not exists ${tableName}`)) {
      findings.push(`missing_table:${tableName}`);
    }
  }

  requireTokens(normalized, findings, "metadata", [
    NON_CANONICAL_AUTHORITY,
    "phase08_metadata_authority_check",
    "schema_version",
  ]);
  requireTokens(normalized, findings, "cursor", [
    "last_finalized_block",
    "last_processed_block",
    "last_processed_log_index",
    "phase08_cursor_finalized_not_after_processed",
  ]);
  requireTokens(normalized, findings, "records", [
    "manifest_hash",
    "source_block_number",
    "source_log_index",
    "source_transaction_hash",
    "phase08_verified_records_source_order_idx",
    "phase08_verified_records_active_idx",
  ]);
  requireTokens(normalized, findings, "anchors", ["block_hash", "parent_hash", "phase08_block_anchors"]);
  requireTokens(normalized, findings, "repairs", ["dropped_record_ids jsonb", "jsonb_typeof", "phase08_reorg_repairs"]);

  if (/\bdrop\s+table\b|\bdrop\s+database\b|\btruncate\s+table\b|\balter\s+system\b/.test(normalized)) {
    findings.push("destructive_database_statement_not_allowed");
  }
  if (/\bcanonical_authority\b/.test(normalized)) {
    findings.push("migration_must_not_claim_canonical_authority");
  }

  return {
    migrationId: PHASE08_POSTGRES_MIGRATION_ID,
    passed: findings.length === 0,
    authority: NON_CANONICAL_AUTHORITY,
    requiredTables: PHASE08_REQUIRED_POSTGRES_TABLES,
    findings,
  };
}

export function evaluatePhase08DatabaseReadiness(
  input: Phase08DatabaseReadinessInput,
): Phase08DatabaseReadinessReport {
  const migration = validatePhase08PostgresMigration(input.migrationSql);
  const blockers: string[] = [];
  const checks: string[] = [];

  if (!migration.passed) blockers.push("postgres_migration_contract_failed");
  else checks.push("postgres_migration_contract_passed");

  if (!input.databaseUrlConfigured) blockers.push("production_database_url_not_configured");
  else checks.push("production_database_url_configured");

  if (!input.migrationRunnerConfigured) blockers.push("migration_runner_not_configured");
  else checks.push("migration_runner_configured");

  if (!input.backupsConfigured) blockers.push("database_backups_not_configured");
  else checks.push("database_backups_configured");

  return finalizePhase08DatabaseReadinessReport({
    status: blockers.length === 0 ? "ready_for_dry_run" : "blocked",
    authority: NON_CANONICAL_AUTHORITY,
    migration,
    blockers,
    checks,
  });
}

function finalizePhase08DatabaseReadinessReport(
  report: Omit<Phase08DatabaseReadinessReport, "reportHash">,
): Phase08DatabaseReadinessReport {
  return {
    ...report,
    reportHash: computePhase08DatabaseReadinessReportHash(report),
  };
}

function requireTokens(
  normalizedSql: string,
  findings: string[],
  group: string,
  requiredTokens: readonly string[],
): void {
  for (const token of requiredTokens) {
    if (!normalizedSql.includes(token)) {
      findings.push(`missing_${group}_token:${token}`);
    }
  }
}

function normalizeSql(sql: string): string {
  return sql
    .toLowerCase()
    .replace(/--.*$/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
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
