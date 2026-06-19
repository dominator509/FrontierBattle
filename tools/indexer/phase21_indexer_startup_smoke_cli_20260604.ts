import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Pool } from "pg";
import {
  PHASE08_INDEXER_RUNTIME_ENV_KEYS,
  evaluatePhase08IndexerRuntimeConfig,
} from "../../indexer/runtime/phase08_indexer_runtime_config_20260524";
import { FetchJsonRpcTransport, type JsonRpcTransport } from "../../indexer/rpc/phase08_json_rpc_chain_event_source_20260523";

export interface Phase21IndexerStartupSmokeReport {
  schemaVersion: "phase21.indexer_startup_smoke.v1";
  authority: "non_canonical_indexer_startup_smoke";
  canonicalAuthority: false;
  reportHash: string;
  status: "passed" | "blocked" | "failed";
  runtimeConfigStatus: "ready_for_dry_run" | "blocked";
  runtimeConfigBlockers: readonly string[];
  rpcUrlRedacted: string;
  databaseUrlRedacted: string;
  expectedChainId?: number;
  rpcChainId?: number;
  rpcHeadBlock?: number;
  databaseProbePassed: boolean;
  checks: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
}

export interface Phase21IndexerStartupSmokeIo {
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
  createRpcTransport(rpcUrl: string): JsonRpcTransport;
  probeDatabase(databaseUrl: string): Promise<void>;
}

interface ParsedArgs {
  outputPath?: string;
  rpcUrl?: string;
  databaseUrl?: string;
  expectedChainId?: number;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run indexer:startup-smoke -- [--rpc-url <url>] [--database-url <url>] [--expected-chain-id <id>] [--out <report.json>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  PHASE08_INDEXER_RPC_URL or BASE_SEPOLIA_RPC_URL or RPC_URL",
  "  PHASE08_INDEXER_DATABASE_URL or DATABASE_URL",
  "  PHASE08_INDEXER_CHAIN_ID",
].join("\n");

export async function runPhase21IndexerStartupSmokeCli(
  args: readonly string[],
  io: Phase21IndexerStartupSmokeIo = nodeIo,
): Promise<Phase21IndexerStartupSmokeReport> {
  const parsed = parseArgs(args);
  const env = buildRuntimeEnv(parsed, io.env);
  const report = await buildPhase21IndexerStartupSmokeReport(env, {
    createRpcTransport: io.createRpcTransport,
    probeDatabase: io.probeDatabase,
  });
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 indexer startup smoke ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21IndexerStartupSmokeReport(
  env: Record<string, string | undefined>,
  probes: {
    createRpcTransport(rpcUrl: string): JsonRpcTransport;
    probeDatabase(databaseUrl: string): Promise<void>;
  },
): Promise<Phase21IndexerStartupSmokeReport> {
  const runtimeConfig = evaluatePhase08IndexerRuntimeConfig(env);
  const rpcUrl = env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ?? "";
  const databaseUrl = env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl] ?? "";
  const expectedChainId = parseOptionalInteger(env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.chainId]);
  const checks: string[] = [];
  const blockers = runtimeConfig.blockers.map((blocker) => `runtime:${blocker}`);
  const warnings = [
    "startup_smoke_is_not_deployed_service_or_chain_finality_evidence",
    "indexer_api_is_rebuildable_not_canonical",
  ];
  let rpcChainId: number | undefined;
  let rpcHeadBlock: number | undefined;
  let databaseProbePassed = false;

  if (runtimeConfig.status === "ready_for_dry_run") {
    try {
      const transport = probes.createRpcTransport(rpcUrl);
      rpcChainId = parseRpcQuantity(await transport.request("eth_chainId", []), "eth_chainId");
      rpcHeadBlock = parseRpcQuantity(await transport.request("eth_blockNumber", []), "eth_blockNumber");
      if (expectedChainId !== undefined && rpcChainId !== expectedChainId) {
        blockers.push(`rpc_chain_id_mismatch:${rpcChainId}:expected:${expectedChainId}`);
      } else {
        checks.push("rpc_chain_id_matched");
      }
      checks.push("rpc_head_block_read");
    } catch (error) {
      blockers.push(`rpc_probe_failed:${error instanceof Error ? error.message : String(error)}`);
    }

    try {
      await probes.probeDatabase(databaseUrl);
      databaseProbePassed = true;
      checks.push("database_select_one_passed");
    } catch (error) {
      blockers.push(`database_probe_failed:${error instanceof Error ? error.message : String(error)}`);
    }
  }

  if (runtimeConfig.status === "ready_for_dry_run") checks.push("runtime_config_ready_for_dry_run");
  const status = runtimeConfig.status === "blocked" ? "blocked" : blockers.length === 0 ? "passed" : "failed";
  return finalizePhase21IndexerStartupSmokeReport({
    schemaVersion: "phase21.indexer_startup_smoke.v1",
    authority: "non_canonical_indexer_startup_smoke",
    canonicalAuthority: false,
    status,
    runtimeConfigStatus: runtimeConfig.status,
    runtimeConfigBlockers: runtimeConfig.blockers,
    rpcUrlRedacted: redactUrl(rpcUrl),
    databaseUrlRedacted: redactUrl(databaseUrl),
    expectedChainId,
    rpcChainId,
    rpcHeadBlock,
    databaseProbePassed,
    checks: status === "passed" ? checks.sort() : checks.sort(),
    blockers: [...new Set(blockers)].sort(),
    warnings,
  });
}

function finalizePhase21IndexerStartupSmokeReport(
  report: Omit<Phase21IndexerStartupSmokeReport, "reportHash">,
): Phase21IndexerStartupSmokeReport {
  return {
    ...report,
    reportHash: computePhase21IndexerStartupSmokeReportHash(report),
  };
}

export function computePhase21IndexerStartupSmokeReportHash(
  report: Phase21IndexerStartupSmokeReport | Omit<Phase21IndexerStartupSmokeReport, "reportHash">,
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

function buildRuntimeEnv(parsed: ParsedArgs, env: Record<string, string | undefined>): Record<string, string | undefined> {
  return {
    ...env,
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl]:
      parsed.rpcUrl ??
      env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ??
      env.BASE_SEPOLIA_RPC_URL ??
      env.RPC_URL,
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl]:
      parsed.databaseUrl ?? env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl] ?? env.DATABASE_URL,
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.chainId]:
      parsed.expectedChainId !== undefined
        ? String(parsed.expectedChainId)
        : env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.chainId],
  };
}

function parseRpcQuantity(value: unknown, label: string): number {
  if (typeof value !== "string" || !value.startsWith("0x")) throw new Error(`invalid_${label}_response`);
  const parsed = Number.parseInt(value.slice(2), 16);
  if (!Number.isSafeInteger(parsed) || parsed < 0) throw new Error(`invalid_${label}_quantity`);
  return parsed;
}

function parseOptionalInteger(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isSafeInteger(parsed) ? parsed : undefined;
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { pretty: false };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--rpc-url") parsed.rpcUrl = value;
    else if (arg === "--database-url") parsed.databaseUrl = value;
    else if (arg === "--expected-chain-id") parsed.expectedChainId = parsePositiveInteger(value, "expected-chain-id");
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function parsePositiveInteger(value: string, label: string): number {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0 || String(parsed) !== value) {
    throw new CliUsageError(`${label} must be a positive integer`);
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

class CliUsageError extends Error {}

const nodeIo: Phase21IndexerStartupSmokeIo = {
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
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21IndexerStartupSmokeCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
