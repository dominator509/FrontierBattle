import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Pool } from "pg";
import { PHASE08_REQUIRED_POSTGRES_TABLES } from "../../indexer/persistence/phase08_database_readiness_gate_20260524";
import { PHASE21_SETTLEMENT_REQUIRED_POSTGRES_TABLES } from "../../indexer/persistence/phase21_settlement_database_readiness_20260531";

export interface Phase21IndexerPostgresRestoreDrillReport {
  schemaVersion: "phase21.indexer_postgres_restore_drill.v1";
  authority: "non_canonical_indexer_postgres_restore_drill";
  canonicalAuthority: false;
  status: "passed" | "blocked" | "failed";
  restoreDatabaseUrlRedacted: string;
  backupSqlPath?: string;
  backupSqlBytes: number;
  requiredTables: readonly string[];
  restoredTables: string[];
  rowCounts: Record<string, number>;
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
}

export function computePhase21IndexerPostgresRestoreDrillReportHash(
  report: Phase21IndexerPostgresRestoreDrillReport | Omit<Phase21IndexerPostgresRestoreDrillReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase21IndexerPostgresRestoreDrillReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export interface Phase21IndexerPostgresRestoreDrillIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
  executeRestore(input: {
    restoreDatabaseUrl: string;
    backupSql: string;
    requiredTables: readonly string[];
  }): Promise<Phase21IndexerPostgresRestoreExecutionResult>;
}

export interface Phase21IndexerPostgresRestoreExecutionResult {
  restoredTables: string[];
  rowCounts: Record<string, number>;
}

interface ParsedArgs {
  restoreDatabaseUrl?: string;
  backupSqlPath?: string;
  outputPath?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run indexer:restore-drill -- --backup-sql <backup.sql> [--restore-database-url <url>] [--out <report.json>] [--pretty]",
  "",
  "Environment fallback:",
  "  INDEXER_RESTORE_DATABASE_URL",
].join("\n");

export async function runPhase21IndexerPostgresRestoreDrillCli(
  args: readonly string[],
  io: Phase21IndexerPostgresRestoreDrillIo = nodeIo,
): Promise<Phase21IndexerPostgresRestoreDrillReport> {
  const parsed = parseArgs(args, io.env);
  const restoreDatabaseUrl = parsed.restoreDatabaseUrl ?? io.env.INDEXER_RESTORE_DATABASE_URL;
  const report = await buildPhase21IndexerPostgresRestoreDrillReport(
    {
      restoreDatabaseUrl,
      backupSqlPath: parsed.backupSqlPath,
    },
    io,
  );
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 indexer Postgres restore drill ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21IndexerPostgresRestoreDrillReport(
  input: {
    restoreDatabaseUrl?: string;
    backupSqlPath?: string;
  },
  io: Pick<Phase21IndexerPostgresRestoreDrillIo, "readText" | "executeRestore">,
): Promise<Phase21IndexerPostgresRestoreDrillReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "restore_drill_must_target_isolated_database_not_primary_production",
    "restore_drill_is_not_external_disaster_recovery_approval",
  ];
  const requiredTables = [...PHASE08_REQUIRED_POSTGRES_TABLES, ...PHASE21_SETTLEMENT_REQUIRED_POSTGRES_TABLES];

  if (!input.restoreDatabaseUrl?.trim()) blockers.push("restore_database_url_not_configured");
  else checks.push("restore_database_url_configured");
  if (!input.backupSqlPath?.trim()) blockers.push("backup_sql_path_not_configured");

  let backupSql = "";
  if (input.backupSqlPath) {
    try {
      backupSql = await io.readText(input.backupSqlPath);
      checks.push("backup_sql_loaded");
    } catch (error) {
      blockers.push(`backup_sql_read_failed:${messageFromError(error)}`);
    }
  }

  if (backupSql.trim().length === 0) {
    if (input.backupSqlPath) blockers.push("backup_sql_empty");
  } else {
    checks.push("backup_sql_non_empty");
  }

  if (blockers.length > 0) {
    return buildReport({
      status: "blocked",
      restoreDatabaseUrl: input.restoreDatabaseUrl,
      backupSqlPath: input.backupSqlPath,
      backupSqlBytes: Buffer.byteLength(backupSql, "utf8"),
      requiredTables,
      restoredTables: [],
      rowCounts: {},
      checks,
      blockers,
      warnings,
    });
  }

  try {
    const execution = await io.executeRestore({
      restoreDatabaseUrl: input.restoreDatabaseUrl as string,
      backupSql,
      requiredTables,
    });
    const missingTables = requiredTables.filter((table) => !execution.restoredTables.includes(table));
    if (missingTables.length > 0) blockers.push(...missingTables.map((table) => `restored_table_missing:${table}`));
    else checks.push("required_restore_tables_present");
    checks.push("backup_sql_executed");
    for (const table of execution.restoredTables) {
      if (execution.rowCounts[table] !== undefined) checks.push(`restored_table_counted:${table}`);
    }

    return buildReport({
      status: blockers.length === 0 ? "passed" : "failed",
      restoreDatabaseUrl: input.restoreDatabaseUrl,
      backupSqlPath: input.backupSqlPath,
      backupSqlBytes: Buffer.byteLength(backupSql, "utf8"),
      requiredTables,
      restoredTables: execution.restoredTables,
      rowCounts: execution.rowCounts,
      checks,
      blockers,
      warnings,
    });
  } catch (error) {
    blockers.push(`restore_execution_failed:${messageFromError(error)}`);
    return buildReport({
      status: "failed",
      restoreDatabaseUrl: input.restoreDatabaseUrl,
      backupSqlPath: input.backupSqlPath,
      backupSqlBytes: Buffer.byteLength(backupSql, "utf8"),
      requiredTables,
      restoredTables: [],
      rowCounts: {},
      checks,
      blockers,
      warnings,
    });
  }
}

function buildReport(input: {
  status: "passed" | "blocked" | "failed";
  restoreDatabaseUrl?: string;
  backupSqlPath?: string;
  backupSqlBytes: number;
  requiredTables: readonly string[];
  restoredTables: string[];
  rowCounts: Record<string, number>;
  checks: string[];
  blockers: string[];
  warnings: string[];
}): Phase21IndexerPostgresRestoreDrillReport {
  return finalizePhase21IndexerPostgresRestoreDrillReport({
    schemaVersion: "phase21.indexer_postgres_restore_drill.v1",
    authority: "non_canonical_indexer_postgres_restore_drill",
    canonicalAuthority: false,
    status: input.status,
    restoreDatabaseUrlRedacted: redactUrl(input.restoreDatabaseUrl ?? ""),
    backupSqlPath: input.backupSqlPath,
    backupSqlBytes: input.backupSqlBytes,
    requiredTables: input.requiredTables,
    restoredTables: input.restoredTables,
    rowCounts: input.rowCounts,
    checks: input.checks,
    blockers: input.blockers,
    warnings: input.warnings,
  });
}

function finalizePhase21IndexerPostgresRestoreDrillReport(
  report: Omit<Phase21IndexerPostgresRestoreDrillReport, "reportHash">,
): Phase21IndexerPostgresRestoreDrillReport {
  return {
    ...report,
    reportHash: computePhase21IndexerPostgresRestoreDrillReportHash(report),
  };
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    restoreDatabaseUrl: env.INDEXER_RESTORE_DATABASE_URL,
    pretty: false,
  };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--restore-database-url") parsed.restoreDatabaseUrl = value;
    else if (arg === "--backup-sql") parsed.backupSqlPath = value;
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

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class CliUsageError extends Error {}

export function sanitizePostgresDumpForPgClient(backupSql: string): string {
  return backupSql
    .split(/\r?\n/)
    .filter((line) => !line.trimStart().startsWith("\\"))
    .join("\n");
}

const nodeIo: Phase21IndexerPostgresRestoreDrillIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
  executeRestore: async ({ restoreDatabaseUrl, backupSql, requiredTables }) => {
    const pool = new Pool({ connectionString: restoreDatabaseUrl });
    try {
      const client = await pool.connect();
      try {
        await client.query(sanitizePostgresDumpForPgClient(backupSql));
        const tableResult = await client.query<{ table_name: string }>(
          `
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
              AND table_name = ANY($1::text[])
            ORDER BY table_name
          `,
          [requiredTables],
        );
        const restoredTables = tableResult.rows.map((row) => row.table_name);
        const rowCounts: Record<string, number> = {};
        for (const table of restoredTables) {
          const countResult = await client.query<{ count: string }>(
            `SELECT count(*)::text AS count FROM public.${quoteIdentifier(table)}`,
          );
          rowCounts[table] = Number(countResult.rows[0]?.count ?? 0);
        }
        return { restoredTables, rowCounts };
      } finally {
        client.release();
      }
    } finally {
      await pool.end();
    }
  },
};

function quoteIdentifier(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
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

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21IndexerPostgresRestoreDrillCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
