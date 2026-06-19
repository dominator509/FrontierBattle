import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Phase08FileVerifiedRecordStore } from "../persistence/phase08_file_verified_record_store_20260523";
import {
  PHASE08_REQUIRED_POSTGRES_TABLES,
  validatePhase08PostgresMigration,
  type Phase08PostgresMigrationValidation,
} from "../persistence/phase08_database_readiness_gate_20260524";
import type { EventCursor } from "../world-indexer/phase08_chain_event_listener_20260521";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_backup_restore_drill";

export interface Phase08IndexerBackupRestoreDrillInput {
  sourceStorePath: string;
  backupStorePath: string;
  restoredStorePath: string;
  expectedChainId: number;
  migrationSql?: string;
}

export interface Phase08IndexerBackupRestoreStoreSummary {
  path: string;
  version?: string;
  cursor?: EventCursor;
  recordCount: number;
  recordIds: string[];
}

export interface Phase08IndexerBackupRestoreReport {
  schemaVersion: "phase08.indexer.backup_restore_drill.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: "passed" | "blocked";
  checks: string[];
  blockers: string[];
  warnings: string[];
  source?: Phase08IndexerBackupRestoreStoreSummary;
  backup?: Phase08IndexerBackupRestoreStoreSummary;
  restored?: Phase08IndexerBackupRestoreStoreSummary;
  migration?: Phase08PostgresMigrationValidation;
  expectedDatabaseTables: readonly string[];
  reportHash: string;
}

export function computePhase08IndexerBackupRestoreReportHash(
  report: Phase08IndexerBackupRestoreReport | Omit<Phase08IndexerBackupRestoreReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase08IndexerBackupRestoreReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function isPhase08IndexerBackupRestoreDrillCanonicalAuthority(): boolean {
  return false;
}

export function runPhase08IndexerBackupRestoreDrill(
  input: Phase08IndexerBackupRestoreDrillInput,
): Phase08IndexerBackupRestoreReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "backup_restore_drill_is_local_scaffold_not_production_disaster_recovery",
  ];
  const expectedDatabaseTables = [...PHASE08_REQUIRED_POSTGRES_TABLES];

  if (!areDistinctPaths([input.sourceStorePath, input.backupStorePath, input.restoredStorePath])) {
    blockers.push("backup_restore_paths_must_be_distinct");
  }

  if (!existsSync(input.sourceStorePath)) {
    blockers.push("source_store_snapshot_missing");
  }

  let source: Phase08FileVerifiedRecordStore | undefined;
  let sourceSummary: Phase08IndexerBackupRestoreStoreSummary | undefined;
  if (blockers.length === 0) {
    try {
      source = new Phase08FileVerifiedRecordStore(input.sourceStorePath);
      sourceSummary = summarizeStore(input.sourceStorePath, source);
      checks.push("source_snapshot_loaded");
    } catch (error) {
      blockers.push(`source_store_snapshot_invalid:${messageFromError(error)}`);
    }
  }

  if (sourceSummary) {
    if (!sourceSummary.cursor) {
      blockers.push("source_cursor_missing");
    } else if (sourceSummary.cursor.chainId !== input.expectedChainId) {
      blockers.push("source_cursor_chain_id_mismatch");
    } else {
      checks.push("source_cursor_matches_expected_chain");
    }

    if (sourceSummary.recordCount === 0) {
      blockers.push("source_verified_records_missing");
    } else {
      checks.push("source_verified_records_present");
    }
  }

  let migration: Phase08PostgresMigrationValidation | undefined;
  if (input.migrationSql !== undefined) {
    migration = validatePhase08PostgresMigration(input.migrationSql);
    if (!migration.passed) {
      blockers.push("postgres_migration_restore_contract_failed");
    } else if (PHASE08_REQUIRED_POSTGRES_TABLES.every((table) => migration?.requiredTables.includes(table))) {
      checks.push("postgres_restore_tables_declared");
    }
  }

  let backupSummary: Phase08IndexerBackupRestoreStoreSummary | undefined;
  let restoredSummary: Phase08IndexerBackupRestoreStoreSummary | undefined;
  if (blockers.length === 0 && source && sourceSummary) {
    mkdirSync(dirname(input.backupStorePath), { recursive: true });
    mkdirSync(dirname(input.restoredStorePath), { recursive: true });
    copyFileSync(input.sourceStorePath, input.backupStorePath);
    checks.push("backup_snapshot_written");

    const backup = new Phase08FileVerifiedRecordStore(input.backupStorePath);
    backupSummary = summarizeStore(input.backupStorePath, backup);
    checks.push("backup_snapshot_loaded");

    copyFileSync(input.backupStorePath, input.restoredStorePath);
    const restored = new Phase08FileVerifiedRecordStore(input.restoredStorePath);
    restoredSummary = summarizeStore(input.restoredStorePath, restored);
    checks.push("restored_snapshot_loaded");

    if (fingerprintStore(sourceSummary) !== fingerprintStore(restoredSummary)) {
      blockers.push("restored_snapshot_differs_from_source");
    } else {
      checks.push("restored_snapshot_matches_source");
    }

    if (restoredSummary.cursor?.chainId === input.expectedChainId) {
      checks.push("restored_cursor_matches_expected_chain");
    }
  }

  return finalizePhase08IndexerBackupRestoreReport({
    schemaVersion: "phase08.indexer.backup_restore_drill.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "passed" : "blocked",
    checks,
    blockers,
    warnings,
    source: sourceSummary,
    backup: backupSummary,
    restored: restoredSummary,
    migration,
    expectedDatabaseTables,
  });
}

function finalizePhase08IndexerBackupRestoreReport(
  report: Omit<Phase08IndexerBackupRestoreReport, "reportHash">,
): Phase08IndexerBackupRestoreReport {
  return {
    ...report,
    reportHash: computePhase08IndexerBackupRestoreReportHash(report),
  };
}

function summarizeStore(path: string, store: Phase08FileVerifiedRecordStore): Phase08IndexerBackupRestoreStoreSummary {
  const records = store.listRecords();
  return {
    path,
    version: store.getVersion(),
    cursor: store.getCursor(),
    recordCount: records.length,
    recordIds: records.map((record) => record.recordId),
  };
}

function fingerprintStore(summary: Phase08IndexerBackupRestoreStoreSummary): string {
  return JSON.stringify({
    version: summary.version,
    cursor: summary.cursor,
    recordCount: summary.recordCount,
    recordIds: summary.recordIds,
  });
}

function areDistinctPaths(paths: string[]): boolean {
  return new Set(paths.map((path) => resolve(path).toLowerCase())).size === paths.length;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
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
