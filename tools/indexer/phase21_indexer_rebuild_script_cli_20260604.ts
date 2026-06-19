import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type { Phase21BaseSepoliaIndexerHandoffReport } from "../contracts/phase21_base_sepolia_indexer_handoff_20260531";
import { FetchJsonRpcTransport, type JsonRpcTransport } from "../../indexer/rpc/phase08_json_rpc_chain_event_source_20260523";
import { PHASE08_INDEXER_RUNTIME_ENV_KEYS } from "../../indexer/runtime/phase08_indexer_runtime_config_20260524";

export interface Phase21IndexerRebuildScriptReport {
  schemaVersion: "phase21.indexer_rebuild_script.v1";
  authority: "non_canonical_indexer_rebuild_operator_setup";
  canonicalAuthority: false;
  status: "ready_for_rebuild" | "blocked";
  handoffPath: string;
  outputPath?: string;
  chainId: number;
  fromBlock: number;
  toBlock: number;
  toBlockSource: "argument" | "rpc_finalized_head" | "missing";
  confirmationDepth: number;
  rpcHeadBlock?: number;
  governanceRegistryAddress: string;
  settlementRegistryAddress: string;
  titleRegistryAddress: string;
  rpcUrlRedacted: string;
  databaseUrlRedacted: string;
  checks: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
  reportHash: string;
}

export function computePhase21IndexerRebuildScriptReportHash(
  report: Phase21IndexerRebuildScriptReport | Omit<Phase21IndexerRebuildScriptReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase21IndexerRebuildScriptReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export interface Phase21IndexerRebuildScriptIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
  createRpcTransport(rpcUrl: string): JsonRpcTransport;
}

interface ParsedArgs {
  handoffPath: string;
  outputPath?: string;
  reportPath?: string;
  rpcUrl?: string;
  databaseUrl?: string;
  toBlock?: number;
  confirmationDepth?: number;
  batchSize?: number;
  pretty: boolean;
}

const DEFAULT_BATCH_SIZE = 500;
const DEFAULT_CONFIRMATION_DEPTH = 12;
const USAGE = [
  "Usage: npm run indexer:rebuild-script -- --handoff <base-sepolia-indexer-handoff.json> --out <indexer-rebuild.ps1> [--to-block <n>] [--confirmation-depth <n>] [--report <report.json>] [--rpc-url <url>] [--database-url <url>] [--batch-size <n>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  BASE_SEPOLIA_RPC_URL or PHASE08_INDEXER_RPC_URL or RPC_URL",
  "  PHASE08_INDEXER_DATABASE_URL or DATABASE_URL",
].join("\n");

export async function runPhase21IndexerRebuildScriptCli(
  args: readonly string[],
  io: Phase21IndexerRebuildScriptIo = nodeIo,
): Promise<Phase21IndexerRebuildScriptReport> {
  const parsed = parseArgs(args);
  const handoff = await readJsonFile<Phase21BaseSepoliaIndexerHandoffReport>(io, parsed.handoffPath, "indexer handoff");
  const report = await buildPhase21IndexerRebuildScriptReport(handoff, parsed, io.env, {
    createRpcTransport: io.createRpcTransport,
  });

  if (report.status === "ready_for_rebuild" && parsed.outputPath) {
    await io.writeText(parsed.outputPath, renderPowerShellRebuildScript(report, resolvedRuntime(parsed, handoff, io.env)));
  }

  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportPath) await io.writeText(parsed.reportPath, json);
  else io.stdout(json);
  if (report.status === "blocked") {
    io.stderr(`Phase 21 indexer rebuild script blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21IndexerRebuildScriptReport(
  handoff: Phase21BaseSepoliaIndexerHandoffReport,
  options: {
    handoffPath: string;
    outputPath?: string;
    rpcUrl?: string;
    databaseUrl?: string;
    toBlock?: number;
    confirmationDepth?: number;
    batchSize?: number;
  },
  env: Record<string, string | undefined>,
  probes: {
    createRpcTransport(rpcUrl: string): JsonRpcTransport;
  },
): Promise<Phase21IndexerRebuildScriptReport> {
  const runtime = resolvedRuntime(options, handoff, env);
  const blockers = validateHandoff(handoff);
  const confirmationDepth = resolveConfirmationDepth(options, handoff, blockers);
  let rpcHeadBlock: number | undefined;
  let toBlock = options.toBlock;
  let toBlockSource: Phase21IndexerRebuildScriptReport["toBlockSource"] =
    options.toBlock === undefined ? "missing" : "argument";
  if (toBlock === undefined && runtime.rpcUrl && !containsRedaction(runtime.rpcUrl)) {
    try {
      rpcHeadBlock = parseRpcQuantity(await probes.createRpcTransport(runtime.rpcUrl).request("eth_blockNumber", []), "eth_blockNumber");
      toBlock = Math.max(0, rpcHeadBlock - confirmationDepth);
      toBlockSource = "rpc_finalized_head";
    } catch (error) {
      blockers.push(`rpc_head_block_failed:${error instanceof Error ? error.message : String(error)}`);
    }
  }
  if (!Number.isInteger(toBlock) || toBlock === undefined || toBlock < 0) blockers.push("to_block_invalid");
  if (!Number.isInteger(options.batchSize ?? DEFAULT_BATCH_SIZE) || (options.batchSize ?? DEFAULT_BATCH_SIZE) <= 0) {
    blockers.push("batch_size_invalid");
  }
  if (!Number.isInteger(handoff.deploymentStartBlock) || handoff.deploymentStartBlock === undefined) {
    blockers.push("deployment_start_block_missing");
  } else if (Number.isInteger(toBlock) && toBlock! < handoff.deploymentStartBlock) {
    blockers.push("block_range_invalid");
  }
  if (!runtime.rpcUrl) blockers.push("rpc_url_missing");
  if (!runtime.databaseUrl) blockers.push("database_url_missing");
  if (containsRedaction(runtime.rpcUrl)) blockers.push("rpc_url_requires_unredacted_operator_input");
  if (containsRedaction(runtime.databaseUrl)) blockers.push("database_url_requires_unredacted_operator_input");
  if (!runtime.governanceRegistryAddress) blockers.push("governance_registry_missing");
  if (!runtime.settlementRegistryAddress) blockers.push("settlement_registry_missing");
  if (!runtime.titleRegistryAddress) blockers.push("title_registry_missing");

  const uniqueBlockers = [...new Set(blockers)].sort();
  return finalizePhase21IndexerRebuildScriptReport({
    schemaVersion: "phase21.indexer_rebuild_script.v1",
    authority: "non_canonical_indexer_rebuild_operator_setup",
    canonicalAuthority: false,
    status: uniqueBlockers.length === 0 ? "ready_for_rebuild" : "blocked",
    handoffPath: options.handoffPath,
    outputPath: options.outputPath,
    chainId: handoff.chainId ?? 0,
    fromBlock: handoff.deploymentStartBlock ?? 0,
    toBlock: toBlock ?? 0,
    toBlockSource,
    confirmationDepth,
    rpcHeadBlock,
    governanceRegistryAddress: runtime.governanceRegistryAddress,
    settlementRegistryAddress: runtime.settlementRegistryAddress,
    titleRegistryAddress: runtime.titleRegistryAddress,
    rpcUrlRedacted: redactUrl(runtime.rpcUrl),
    databaseUrlRedacted: redactUrl(runtime.databaseUrl),
    checks:
      uniqueBlockers.length === 0
        ? [
            "base_sepolia_handoff_ready",
            toBlockSource === "rpc_finalized_head" ? "rpc_finalized_to_block_derived" : "argument_to_block_accepted",
            "governance_rebuild_command_ready",
            "settlement_rebuild_command_ready",
            "title_rebuild_command_ready",
            "rebuild_script_redacted_report_ready",
          ]
        : [],
    blockers: uniqueBlockers,
    warnings: [
      "rebuild_script_is_operator_setup_not_deployed_service_evidence",
      "indexer_database_is_rebuildable_mirror_not_canonical_authority",
    ],
  });
}

function finalizePhase21IndexerRebuildScriptReport(
  report: Omit<Phase21IndexerRebuildScriptReport, "reportHash">,
): Phase21IndexerRebuildScriptReport {
  return {
    ...report,
    reportHash: computePhase21IndexerRebuildScriptReportHash(report),
  };
}

function resolvedRuntime(
  options: { rpcUrl?: string; databaseUrl?: string; batchSize?: number },
  handoff: Phase21BaseSepoliaIndexerHandoffReport,
  env: Record<string, string | undefined>,
): {
  rpcUrl: string;
  databaseUrl: string;
  governanceRegistryAddress: string;
  settlementRegistryAddress: string;
  titleRegistryAddress: string;
  batchSize: number;
} {
  const contractAddresses = String(handoff.runtimeEnv?.[PHASE08_INDEXER_RUNTIME_ENV_KEYS.contractAddresses] ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  return {
    rpcUrl:
      options.rpcUrl ??
      env.BASE_SEPOLIA_RPC_URL ??
      env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ??
      env.RPC_URL ??
      handoff.runtimeEnv?.[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ??
      "",
    databaseUrl:
      options.databaseUrl ??
      env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl] ??
      env.DATABASE_URL ??
      handoff.runtimeEnv?.[PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl] ??
      "",
    governanceRegistryAddress: contractAddresses[2] ?? "",
    settlementRegistryAddress: handoff.settlementRegistryAddress ?? contractAddresses[3] ?? "",
    titleRegistryAddress: contractAddresses[4] ?? "",
    batchSize: options.batchSize ?? DEFAULT_BATCH_SIZE,
  };
}

function resolveConfirmationDepth(
  options: { confirmationDepth?: number },
  handoff: Phase21BaseSepoliaIndexerHandoffReport,
  blockers: string[],
): number {
  if (options.confirmationDepth !== undefined) return options.confirmationDepth;
  const raw = handoff.runtimeEnv?.[PHASE08_INDEXER_RUNTIME_ENV_KEYS.confirmationDepth] ?? String(DEFAULT_CONFIRMATION_DEPTH);
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || String(parsed) !== raw) {
    blockers.push("confirmation_depth_invalid");
    return DEFAULT_CONFIRMATION_DEPTH;
  }
  return parsed;
}

function validateHandoff(handoff: Phase21BaseSepoliaIndexerHandoffReport): string[] {
  const blockers: string[] = [];
  if (handoff.schemaVersion !== "phase21.base_sepolia_indexer_handoff.v1") blockers.push("handoff_schema_invalid");
  if (handoff.status !== "ready_for_runtime") blockers.push("handoff_not_ready_for_runtime");
  if (handoff.canonicalAuthority !== false) blockers.push("handoff_authority_boundary_invalid");
  if (handoff.chainId !== 84532 || handoff.network !== "base-sepolia") blockers.push("base_sepolia_handoff_required");
  return blockers;
}

function renderPowerShellRebuildScript(
  report: Phase21IndexerRebuildScriptReport,
  runtime: ReturnType<typeof resolvedRuntime>,
): string {
  const rpc = escapePowerShellSingleQuoted(runtime.rpcUrl);
  const database = escapePowerShellSingleQuoted(runtime.databaseUrl);
  return [
    "# FrontierBattle Phase 21 indexer rebuild script.",
    "# Generated for operator recovery only; this is not deployment or chain-finality evidence.",
    "",
    `$phase21RpcUrl = '${rpc}'`,
    `$phase21DatabaseUrl = '${database}'`,
    "",
    "rtk npm run indexer:governance-rebuild -- " +
      `--rpc-url $phase21RpcUrl --database-url $phase21DatabaseUrl --governance-registry ${report.governanceRegistryAddress} --chain-id ${report.chainId} --from-block ${report.fromBlock} --to-block ${report.toBlock} --batch-size ${runtime.batchSize} --out governance-rebuild-report.json --pretty`,
    "",
    "rtk npm run indexer:settlement-rebuild -- " +
      `--rpc-url $phase21RpcUrl --database-url $phase21DatabaseUrl --settlement-registry ${report.settlementRegistryAddress} --chain-id ${report.chainId} --from-block ${report.fromBlock} --to-block ${report.toBlock} --batch-size ${runtime.batchSize} --out settlement-rebuild-report.json --pretty`,
    "",
    "rtk npm run indexer:title-rebuild -- " +
      `--rpc-url $phase21RpcUrl --database-url $phase21DatabaseUrl --title-registry ${report.titleRegistryAddress} --chain-id ${report.chainId} --from-block ${report.fromBlock} --to-block ${report.toBlock} --batch-size ${runtime.batchSize} --out title-rebuild-report.json --pretty`,
    "",
  ].join("\n");
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: Partial<ParsedArgs> = { pretty: false, batchSize: DEFAULT_BATCH_SIZE };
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
    else if (arg === "--to-block") parsed.toBlock = parseInteger(value, "to-block");
    else if (arg === "--confirmation-depth") parsed.confirmationDepth = parseInteger(value, "confirmation-depth");
    else if (arg === "--batch-size") parsed.batchSize = parseInteger(value, "batch-size");
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.handoffPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

function parseInteger(value: string, field: string): number {
  if (!/^\d+$/.test(value)) throw new CliUsageError(`Invalid ${field}: expected a non-negative integer\n\n${USAGE}`);
  return Number.parseInt(value, 10);
}

function parseRpcQuantity(value: unknown, label: string): number {
  if (typeof value !== "string" || !value.startsWith("0x")) throw new Error(`invalid_${label}_response`);
  const parsed = Number.parseInt(value.slice(2), 16);
  if (!Number.isSafeInteger(parsed) || parsed < 0) throw new Error(`invalid_${label}_quantity`);
  return parsed;
}

async function readJsonFile<T>(io: Phase21IndexerRebuildScriptIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function containsRedaction(value: string): boolean {
  return value.includes("<redacted>") || value.includes("<redacted-url>");
}

function redactUrl(value: string): string {
  if (!value) return "";
  if (containsRedaction(value)) return value;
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

function escapePowerShellSingleQuoted(value: string): string {
  return value.replace(/'/g, "''");
}

class CliUsageError extends Error {}

const nodeIo: Phase21IndexerRebuildScriptIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
  createRpcTransport: (rpcUrl) => new FetchJsonRpcTransport(rpcUrl),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21IndexerRebuildScriptCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_rebuild" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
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
