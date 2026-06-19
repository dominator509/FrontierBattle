import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type { Phase21BaseSepoliaIndexerHandoffReport } from "../contracts/phase21_base_sepolia_indexer_handoff_20260531";
import {
  PHASE08_INDEXER_RUNTIME_ENV_KEYS,
  evaluatePhase08IndexerRuntimeConfig,
} from "../../indexer/runtime/phase08_indexer_runtime_config_20260524";

export interface Phase21IndexerRuntimeEnvCliReport {
  schemaVersion: "phase21.indexer_runtime_env.v1";
  authority: "non_canonical_indexer_runtime_env_setup";
  canonicalAuthority: false;
  reportHash: string;
  status: "ready_for_start_indexer" | "blocked";
  handoffPath: string;
  outputPath?: string;
  runtimeEnvRedacted: Record<string, string>;
  runtimeConfigStatus: "ready_for_dry_run" | "blocked";
  runtimeConfigBlockers: readonly string[];
  checks: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
}

export interface Phase21IndexerRuntimeEnvCliIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  handoffPath: string;
  outputPath?: string;
  reportPath?: string;
  rpcUrl?: string;
  databaseUrl?: string;
  healthPort?: string;
  confirmationDepth?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run indexer:runtime-env -- --handoff <base-sepolia-indexer-handoff.json> --out <indexer-runtime-env.ps1> [--report <report.json>] [--rpc-url <url>] [--database-url <url>] [--health-port <port>] [--confirmation-depth <blocks>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  BASE_SEPOLIA_RPC_URL or PHASE08_INDEXER_RPC_URL or RPC_URL",
  "  PHASE08_INDEXER_DATABASE_URL or DATABASE_URL",
].join("\n");

export async function runPhase21IndexerRuntimeEnvCli(
  args: readonly string[],
  io: Phase21IndexerRuntimeEnvCliIo = nodeIo,
): Promise<Phase21IndexerRuntimeEnvCliReport> {
  const parsed = parseArgs(args);
  const handoff = await readJsonFile<Phase21BaseSepoliaIndexerHandoffReport>(io, parsed.handoffPath, "indexer handoff");
  const report = buildPhase21IndexerRuntimeEnvReport(handoff, parsed, io.env);

  if (report.status === "ready_for_start_indexer" && parsed.outputPath) {
    await io.writeText(parsed.outputPath, renderPowerShellEnvScript(report.runtimeEnvRedacted, buildRuntimeEnv(handoff, parsed, io.env)));
  }

  const reportJson = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportPath) await io.writeText(parsed.reportPath, reportJson);
  else io.stdout(reportJson);
  if (report.status === "blocked") {
    io.stderr(`Phase 21 indexer runtime env blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export function buildPhase21IndexerRuntimeEnvReport(
  handoff: Phase21BaseSepoliaIndexerHandoffReport,
  options: {
    handoffPath: string;
    outputPath?: string;
    rpcUrl?: string;
    databaseUrl?: string;
    healthPort?: string;
    confirmationDepth?: string;
  },
  env: Record<string, string | undefined>,
): Phase21IndexerRuntimeEnvCliReport {
  const blockers = validateHandoff(handoff);
  const runtimeEnv = buildRuntimeEnv(handoff, options, env);
  const redacted = redactRuntimeEnv(runtimeEnv);
  const runtimeConfig = evaluatePhase08IndexerRuntimeConfig(runtimeEnv);
  const runtimeBlockers = runtimeConfig.blockers.map((blocker) => `runtime:${blocker}`);
  const secretBlockers = validateSecretInputs(runtimeEnv);
  const allBlockers = [...new Set([...blockers, ...runtimeBlockers, ...secretBlockers])].sort();
  return finalizePhase21IndexerRuntimeEnvReport({
    schemaVersion: "phase21.indexer_runtime_env.v1",
    authority: "non_canonical_indexer_runtime_env_setup",
    canonicalAuthority: false,
    status: allBlockers.length === 0 ? "ready_for_start_indexer" : "blocked",
    handoffPath: options.handoffPath,
    outputPath: options.outputPath,
    runtimeEnvRedacted: redacted,
    runtimeConfigStatus: runtimeConfig.status,
    runtimeConfigBlockers: runtimeConfig.blockers,
    checks:
      allBlockers.length === 0
        ? [
            "base_sepolia_handoff_ready",
            "runtime_env_validated",
            "start_indexer_env_script_ready",
            "runtime_env_report_redacted",
          ]
        : [],
    blockers: allBlockers,
    warnings: [
      "runtime_env_script_is_operator_setup_not_deployed_service_evidence",
      "indexer_api_is_rebuildable_not_canonical",
    ],
  });
}

function finalizePhase21IndexerRuntimeEnvReport(
  report: Omit<Phase21IndexerRuntimeEnvCliReport, "reportHash">,
): Phase21IndexerRuntimeEnvCliReport {
  return {
    ...report,
    reportHash: computePhase21IndexerRuntimeEnvReportHash(report),
  };
}

export function computePhase21IndexerRuntimeEnvReportHash(
  report: Phase21IndexerRuntimeEnvCliReport | Omit<Phase21IndexerRuntimeEnvCliReport, "reportHash">,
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

function buildRuntimeEnv(
  handoff: Phase21BaseSepoliaIndexerHandoffReport,
  options: {
    rpcUrl?: string;
    databaseUrl?: string;
    healthPort?: string;
    confirmationDepth?: string;
  },
  env: Record<string, string | undefined>,
): Record<string, string> {
  return {
    ...handoff.runtimeEnv,
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl]:
      options.rpcUrl ??
      env.BASE_SEPOLIA_RPC_URL ??
      env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ??
      env.RPC_URL ??
      handoff.runtimeEnv[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ??
      "",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl]:
      options.databaseUrl ??
      env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl] ??
      env.DATABASE_URL ??
      handoff.runtimeEnv[PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl] ??
      "",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.healthPort]:
      options.healthPort ??
      env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.healthPort] ??
      handoff.runtimeEnv[PHASE08_INDEXER_RUNTIME_ENV_KEYS.healthPort] ??
      "",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.confirmationDepth]:
      options.confirmationDepth ??
      env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.confirmationDepth] ??
      handoff.runtimeEnv[PHASE08_INDEXER_RUNTIME_ENV_KEYS.confirmationDepth] ??
      "",
  };
}

function validateHandoff(handoff: Phase21BaseSepoliaIndexerHandoffReport): string[] {
  const blockers: string[] = [];
  if (handoff.schemaVersion !== "phase21.base_sepolia_indexer_handoff.v1") blockers.push("handoff_schema_invalid");
  if (handoff.status !== "ready_for_runtime") blockers.push("handoff_not_ready_for_runtime");
  if (handoff.canonicalAuthority !== false) blockers.push("handoff_authority_boundary_invalid");
  if (handoff.chainId !== 84532 || handoff.network !== "base-sepolia") blockers.push("base_sepolia_handoff_required");
  if (!handoff.runtimeEnv || Object.keys(handoff.runtimeEnv).length === 0) blockers.push("handoff_runtime_env_missing");
  return blockers;
}

function validateSecretInputs(runtimeEnv: Record<string, string>): string[] {
  const blockers: string[] = [];
  for (const key of [PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl, PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl]) {
    const value = runtimeEnv[key] ?? "";
    if (value.includes("<redacted>") || value.includes("<redacted-url>")) {
      blockers.push(`${key.toLowerCase()}_requires_unredacted_operator_input`);
    }
  }
  return blockers;
}

function renderPowerShellEnvScript(redactedEnv: Record<string, string>, runtimeEnv: Record<string, string>): string {
  const lines = [
    "# FrontierBattle Phase 21 indexer runtime environment.",
    "# Generated for operator setup only; this is not deployment or chain-finality evidence.",
    "",
    ...Object.keys(redactedEnv)
      .sort()
      .map((key) => `$env:${key} = '${escapePowerShellSingleQuoted(runtimeEnv[key] ?? "")}'`),
    "",
    "rtk npm run start:indexer",
    "",
  ];
  return lines.join("\n");
}

function escapePowerShellSingleQuoted(value: string): string {
  return value.replace(/'/g, "''");
}

function redactRuntimeEnv(env: Record<string, string>): Record<string, string> {
  const redacted: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    redacted[key] =
      key === PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl || key === PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl
        ? redactUrl(value)
        : value;
  }
  return redacted;
}

function redactUrl(value: string): string {
  if (!value) return "";
  if (value.includes("<redacted>")) return value;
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

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: Partial<ParsedArgs> = { pretty: false };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--handoff") parsed.handoffPath = value;
    else if (arg === "--out") parsed.outputPath = value;
    else if (arg === "--report") parsed.reportPath = value;
    else if (arg === "--rpc-url") parsed.rpcUrl = value;
    else if (arg === "--database-url") parsed.databaseUrl = value;
    else if (arg === "--health-port") parsed.healthPort = value;
    else if (arg === "--confirmation-depth") parsed.confirmationDepth = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.handoffPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

async function readJsonFile<T>(io: Phase21IndexerRuntimeEnvCliIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

class CliUsageError extends Error {}

const nodeIo: Phase21IndexerRuntimeEnvCliIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21IndexerRuntimeEnvCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_start_indexer" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
