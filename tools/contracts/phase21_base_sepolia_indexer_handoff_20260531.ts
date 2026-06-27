import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type { Phase21BaseSepoliaDeploymentArtifact } from "./phase21_base_sepolia_deployment_artifact_20260531";
import {
  PHASE08_INDEXER_RUNTIME_ENV_KEYS,
  evaluatePhase08IndexerRuntimeConfig,
} from "../../indexer/runtime/phase08_indexer_runtime_config_20260524";

export interface Phase21BaseSepoliaIndexerHandoffReport {
  schemaVersion: "phase21.base_sepolia_indexer_handoff.v1";
  authority: "non_canonical_indexer_deployment_handoff";
  canonicalAuthority: false;
  status: "ready_for_runtime" | "blocked";
  chainId: number;
  network: "base-sepolia";
  deploymentArtifactHash: string;
  deploymentBlock?: number;
  deploymentStartBlock?: number;
  logLookbackBlocks: number;
  settlementRegistryAddress?: string;
  runtimeEnv: Record<string, string>;
  redactedRuntimeEnv: Record<string, string>;
  runtimeConfigStatus: "ready_for_dry_run" | "blocked";
  runtimeConfigBlockers: string[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
}

export interface Phase21BaseSepoliaIndexerHandoffIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  deploymentArtifactPath: string;
  outputPath?: string;
  rpcUrl?: string;
  databaseUrl?: string;
  healthPort?: string;
  confirmationDepth?: string;
  logLookbackBlocks?: string;
  pretty: boolean;
}

const BASE_SEPOLIA_CHAIN_ID = 84532;
const DEFAULT_HEALTH_PORT = "8080";
const DEFAULT_CONFIRMATION_DEPTH = "12";
const DEFAULT_LOG_LOOKBACK_BLOCKS = "12";
const USAGE = [
  "Usage: npm run contracts:indexer-handoff -- --deployment-artifact <artifact.json> [--rpc-url <url>] [--database-url <url>] [--health-port <port>] [--confirmation-depth <blocks>] [--log-lookback-blocks <blocks>] [--out <report.json>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  BASE_SEPOLIA_RPC_URL or PHASE08_INDEXER_RPC_URL or RPC_URL",
  "  PHASE08_INDEXER_DATABASE_URL or DATABASE_URL",
].join("\n");

export function computePhase21BaseSepoliaIndexerHandoffReportHash(
  report: Phase21BaseSepoliaIndexerHandoffReport | Omit<Phase21BaseSepoliaIndexerHandoffReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return hashJsonRecord(payload);
}

export async function runPhase21BaseSepoliaIndexerHandoffCli(
  args: readonly string[],
  io: Phase21BaseSepoliaIndexerHandoffIo = nodeIo,
): Promise<Phase21BaseSepoliaIndexerHandoffReport> {
  const parsed = parseArgs(args);
  const artifact = await readJsonFile<Phase21BaseSepoliaDeploymentArtifact>(
    io,
    parsed.deploymentArtifactPath,
    "deployment artifact",
  );
  const report = buildPhase21BaseSepoliaIndexerHandoffReport(artifact, {
    rpcUrl:
      parsed.rpcUrl ??
      io.env.BASE_SEPOLIA_RPC_URL ??
      io.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ??
      io.env.RPC_URL,
    databaseUrl:
      parsed.databaseUrl ?? io.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl] ?? io.env.DATABASE_URL,
    healthPort: parsed.healthPort ?? io.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.healthPort] ?? DEFAULT_HEALTH_PORT,
    confirmationDepth:
      parsed.confirmationDepth ??
      io.env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.confirmationDepth] ??
      DEFAULT_CONFIRMATION_DEPTH,
    logLookbackBlocks: parsed.logLookbackBlocks ?? io.env.PHASE21_INDEXER_LOG_LOOKBACK_BLOCKS ?? DEFAULT_LOG_LOOKBACK_BLOCKS,
  });
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status === "blocked") {
    io.stderr(`Phase 21 Base Sepolia indexer handoff blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export function buildPhase21BaseSepoliaIndexerHandoffReport(
  artifact: Phase21BaseSepoliaDeploymentArtifact,
  options: {
    rpcUrl?: string;
    databaseUrl?: string;
    healthPort?: string;
    confirmationDepth?: string;
    logLookbackBlocks?: string;
  },
): Phase21BaseSepoliaIndexerHandoffReport {
  const blockers = validateArtifact(artifact);
  const logLookbackBlocks = parseLookbackBlocks(options.logLookbackBlocks, blockers);
  const runtimeEnv = buildRuntimeEnv(artifact, options, logLookbackBlocks);
  const redactedRuntimeEnv = redactRuntimeEnv(runtimeEnv);
  const runtimeConfig = evaluatePhase08IndexerRuntimeConfig(runtimeEnv);
  const runtimeBlockers = runtimeConfig.blockers.map((blocker) => `runtime:${blocker}`);
  const allBlockers = [...new Set([...blockers, ...runtimeBlockers])].sort();
  const checks =
    allBlockers.length === 0
      ? [
          "base_sepolia_deployment_artifact_ready",
          "indexer_deployment_start_block_derived_with_log_lookback",
          "phase08_registry_addresses_derived",
          "phase21_settlement_registry_address_derived",
          "runtime_config_ready_for_dry_run",
        ]
      : [];

  const report: Omit<Phase21BaseSepoliaIndexerHandoffReport, "reportHash"> = {
    schemaVersion: "phase21.base_sepolia_indexer_handoff.v1",
    authority: "non_canonical_indexer_deployment_handoff",
    canonicalAuthority: false,
    status: allBlockers.length === 0 ? "ready_for_runtime" : "blocked",
    chainId: BASE_SEPOLIA_CHAIN_ID,
    network: "base-sepolia",
    deploymentArtifactHash: artifact.artifactHash,
    deploymentBlock: artifact.deploymentBlock,
    deploymentStartBlock: deriveIndexerStartBlock(artifact.deploymentBlock, logLookbackBlocks),
    logLookbackBlocks,
    settlementRegistryAddress: artifact.contractAddresses?.settlementRegistry,
    runtimeEnv: redactedRuntimeEnv,
    redactedRuntimeEnv,
    runtimeConfigStatus: runtimeConfig.status,
    runtimeConfigBlockers: runtimeConfig.blockers,
    checks,
    blockers: allBlockers,
    warnings: ["indexer_handoff_is_not_deployed_service_or_chain_finality_evidence"],
  };
  return {
    ...report,
    reportHash: computePhase21BaseSepoliaIndexerHandoffReportHash(report),
  };
}

function buildRuntimeEnv(
  artifact: Phase21BaseSepoliaDeploymentArtifact,
  options: {
    rpcUrl?: string;
    databaseUrl?: string;
    healthPort?: string;
    confirmationDepth?: string;
  },
  logLookbackBlocks: number,
): Record<string, string> {
  const contractAddresses = artifact.contractAddresses
    ? [
        artifact.contractAddresses.universeRegistry,
        artifact.contractAddresses.definitionRegistry,
        artifact.contractAddresses.governanceProposalRegistry,
        artifact.contractAddresses.settlementRegistry,
        artifact.contractAddresses.titleRegistry,
      ].join(",")
    : "";
  return {
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl]: options.rpcUrl ?? "",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl]: options.databaseUrl ?? "",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.chainId]: String(BASE_SEPOLIA_CHAIN_ID),
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.contractAddresses]: contractAddresses,
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.deploymentStartBlock]: String(deriveIndexerStartBlock(artifact.deploymentBlock, logLookbackBlocks) ?? ""),
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.confirmationDepth]: options.confirmationDepth ?? DEFAULT_CONFIRMATION_DEPTH,
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.healthPort]: options.healthPort ?? DEFAULT_HEALTH_PORT,
    PHASE21_SETTLEMENT_REGISTRY_ADDRESSES: artifact.contractAddresses?.settlementRegistry ?? "",
  };
}

function deriveIndexerStartBlock(deploymentBlock: number | undefined, logLookbackBlocks: number): number | undefined {
  if (deploymentBlock === undefined) return undefined;
  return Math.max(0, deploymentBlock - logLookbackBlocks);
}

function parseLookbackBlocks(value: string | undefined, blockers: string[]): number {
  const raw = value ?? DEFAULT_LOG_LOOKBACK_BLOCKS;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || String(parsed) !== raw) {
    blockers.push("log_lookback_blocks_invalid");
    return Number.parseInt(DEFAULT_LOG_LOOKBACK_BLOCKS, 10);
  }
  return parsed;
}

function validateArtifact(artifact: Phase21BaseSepoliaDeploymentArtifact): string[] {
  const blockers: string[] = [];
  if (artifact.schemaVersion !== "phase21.base_sepolia_deployment_artifact.v1") {
    blockers.push("deployment_artifact_schema_invalid");
  }
  if (artifact.status !== "ready_for_source_verification") blockers.push("deployment_artifact_not_ready");
  if (artifact.chainId !== BASE_SEPOLIA_CHAIN_ID) blockers.push("base_sepolia_chain_id_required");
  if (!artifact.deploymentBlock || artifact.deploymentBlock <= 0) blockers.push("deployment_block_missing");
  if (!artifact.contractAddresses?.settlementRegistry) blockers.push("settlement_registry_address_missing");
  return blockers;
}

function redactRuntimeEnv(env: Record<string, string>): Record<string, string> {
  const redacted: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    if (key === PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl || key === PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl) {
      redacted[key] = redactUrl(value);
    } else {
      redacted[key] = value;
    }
  }
  return redacted;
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
    if (arg === "--deployment-artifact") parsed.deploymentArtifactPath = value;
    else if (arg === "--rpc-url") parsed.rpcUrl = value;
    else if (arg === "--database-url") parsed.databaseUrl = value;
    else if (arg === "--health-port") parsed.healthPort = value;
    else if (arg === "--confirmation-depth") parsed.confirmationDepth = value;
    else if (arg === "--log-lookback-blocks") parsed.logLookbackBlocks = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.deploymentArtifactPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

async function readJsonFile<T>(io: Phase21BaseSepoliaIndexerHandoffIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function hashJsonRecord(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalizeJson(value))).digest("hex")}`;
}

function canonicalizeJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((entry) => canonicalizeJson(entry));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalizeJson(entry)]),
    );
  }
  return value;
}

class CliUsageError extends Error {}

const nodeIo: Phase21BaseSepoliaIndexerHandoffIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21BaseSepoliaIndexerHandoffCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_runtime" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
