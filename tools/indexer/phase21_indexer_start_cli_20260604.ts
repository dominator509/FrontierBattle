import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Pool } from "pg";
import { startPhase08IndexerHttpServer, type Phase08IndexerHttpServerHandle } from "../../indexer/runtime/phase08_indexer_http_server_20260526";
import { FetchJsonRpcTransport, type JsonRpcTransport } from "../../indexer/rpc/phase08_json_rpc_chain_event_source_20260523";
import {
  buildPhase21IndexerStartupSmokeReport,
  type Phase21IndexerStartupSmokeReport,
} from "./phase21_indexer_startup_smoke_cli_20260604";

export interface Phase21IndexerStartReport {
  schemaVersion: "phase21.indexer_start.v1";
  authority: "non_canonical_indexer_start_supervisor";
  canonicalAuthority: false;
  reportHash: string;
  status: "started" | "blocked";
  smoke: Phase21IndexerStartupSmokeReport;
  port?: number;
  checks: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
}

export interface Phase21IndexerStartCliIo {
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
  createRpcTransport(rpcUrl: string): JsonRpcTransport;
  probeDatabase(databaseUrl: string): Promise<void>;
  startServer(env: Record<string, string | undefined>): Promise<Phase08IndexerHttpServerHandle>;
}

interface ParsedArgs {
  outputPath?: string;
  smokeOnly: boolean;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run start:indexer -- [--smoke-only] [--out <start-report.json>] [--pretty]",
  "",
  "Runs indexer startup smoke probes before launching the Phase 08/21 HTTP indexer runtime.",
].join("\n");

export async function runPhase21IndexerStartCli(
  args: readonly string[],
  io: Phase21IndexerStartCliIo = nodeIo,
): Promise<Phase21IndexerStartReport> {
  const parsed = parseArgs(args);
  const smoke = await buildPhase21IndexerStartupSmokeReport(io.env, {
    createRpcTransport: io.createRpcTransport,
    probeDatabase: io.probeDatabase,
  });
  const blockers = smoke.status === "passed" ? [] : [`startup_smoke_${smoke.status}`, ...smoke.blockers];
  const warnings = [
    "indexer_start_supervisor_is_not_deployed_service_evidence",
    ...smoke.warnings.map((warning) => `smoke:${warning}`),
  ];
  const checks = smoke.status === "passed" ? ["startup_smoke_passed"] : [];
  let handle: Phase08IndexerHttpServerHandle | undefined;

  if (smoke.status === "passed" && !parsed.smokeOnly) {
    handle = await io.startServer(io.env);
    checks.push("indexer_http_runtime_started");
  } else if (smoke.status === "passed") {
    checks.push("smoke_only_no_server_started");
  }

  const report = finalizePhase21IndexerStartReport({
    schemaVersion: "phase21.indexer_start.v1",
    authority: "non_canonical_indexer_start_supervisor",
    canonicalAuthority: false,
    status: blockers.length === 0 ? "started" : "blocked",
    smoke,
    port: handle?.port,
    checks,
    blockers,
    warnings,
  });
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "started") {
    io.stderr(`Phase 21 indexer start blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

function finalizePhase21IndexerStartReport(
  report: Omit<Phase21IndexerStartReport, "reportHash">,
): Phase21IndexerStartReport {
  return {
    ...report,
    reportHash: computePhase21IndexerStartReportHash(report),
  };
}

export function computePhase21IndexerStartReportHash(
  report: Phase21IndexerStartReport | Omit<Phase21IndexerStartReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return hashJsonRecord(payload);
}

function hashJsonRecord(payload: Record<string, unknown>): string {
  return `sha256:${createHash("sha256").update(canonicalizeJson(payload)).digest("hex")}`;
}

function canonicalizeJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => canonicalizeJson(item)).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalizeJson(record[key])}`)
    .join(",")}}`;
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { smokeOnly: false, pretty: false };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    if (arg === "--smoke-only") {
      parsed.smokeOnly = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

class CliUsageError extends Error {}

const nodeIo: Phase21IndexerStartCliIo = {
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
  createRpcTransport: (rpcUrl) => new FetchJsonRpcTransport(rpcUrl),
  probeDatabase: async (databaseUrl) => {
    const pool = new Pool({ connectionString: databaseUrl });
    try {
      await pool.query("SELECT 1");
    } finally {
      await pool.end();
    }
  },
  startServer: (env) => startPhase08IndexerHttpServer({ env }),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21IndexerStartCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "started" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
