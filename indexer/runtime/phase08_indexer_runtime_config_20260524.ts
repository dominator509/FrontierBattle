import { createHash } from "node:crypto";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_runtime";

export const PHASE08_INDEXER_RUNTIME_ENV_KEYS = {
  rpcUrl: "PHASE08_INDEXER_RPC_URL",
  databaseUrl: "PHASE08_INDEXER_DATABASE_URL",
  chainId: "PHASE08_INDEXER_CHAIN_ID",
  contractAddresses: "PHASE08_INDEXER_CONTRACT_ADDRESSES",
  deploymentStartBlock: "PHASE08_INDEXER_DEPLOYMENT_START_BLOCK",
  confirmationDepth: "PHASE08_INDEXER_CONFIRMATION_DEPTH",
  healthPort: "PHASE08_INDEXER_HEALTH_PORT",
} as const;

export type Phase08IndexerRuntimeReadinessStatus = "ready_for_dry_run" | "blocked";

export interface Phase08EndpointSummary {
  protocol: string;
  host: string;
}

export interface Phase08IndexerRuntimeConfig {
  chainId: number;
  contractAddresses: string[];
  deploymentStartBlock: number;
  confirmationDepth: number;
  healthPort: number;
  rpcEndpoint: Phase08EndpointSummary;
  databaseEndpoint: Phase08EndpointSummary;
}

export interface Phase08IndexerRuntimeConfigReport {
  schemaVersion: "phase08.indexer.runtime.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: Phase08IndexerRuntimeReadinessStatus;
  blockers: string[];
  warnings: string[];
  config?: Phase08IndexerRuntimeConfig;
  reportHash: string;
}

export function computePhase08IndexerRuntimeConfigReportHash(
  report: Phase08IndexerRuntimeConfigReport | Omit<Phase08IndexerRuntimeConfigReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase08IndexerRuntimeConfigReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export function evaluatePhase08IndexerRuntimeConfig(
  env: Record<string, string | undefined>,
): Phase08IndexerRuntimeConfigReport {
  const blockers: string[] = [];
  const warnings: string[] = [];

  const rpcUrl = requiredEnv(env, PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl, blockers);
  const databaseUrl = requiredEnv(env, PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl, blockers);
  const chainId = parsePositiveIntegerEnv(env, PHASE08_INDEXER_RUNTIME_ENV_KEYS.chainId, blockers);
  const contractAddresses = parseContractAddresses(
    requiredEnv(env, PHASE08_INDEXER_RUNTIME_ENV_KEYS.contractAddresses, blockers),
    blockers,
  );
  const deploymentStartBlock = parseNonNegativeIntegerEnv(
    env,
    PHASE08_INDEXER_RUNTIME_ENV_KEYS.deploymentStartBlock,
    blockers,
  );
  const confirmationDepth = parseNonNegativeIntegerEnv(
    env,
    PHASE08_INDEXER_RUNTIME_ENV_KEYS.confirmationDepth,
    blockers,
  );
  const healthPort = parsePortEnv(env, PHASE08_INDEXER_RUNTIME_ENV_KEYS.healthPort, blockers);
  const rpcEndpoint = parseEndpoint(rpcUrl, "rpc_url_invalid", blockers, ["http:", "https:"]);
  const databaseEndpoint = parseEndpoint(databaseUrl, "database_url_invalid", blockers, ["postgres:", "postgresql:"]);

  if (deploymentStartBlock !== undefined && confirmationDepth !== undefined && deploymentStartBlock < confirmationDepth) {
    warnings.push("deployment_start_block_less_than_confirmation_depth");
  }

  const config =
    blockers.length === 0 &&
    chainId !== undefined &&
    contractAddresses.length > 0 &&
    deploymentStartBlock !== undefined &&
    confirmationDepth !== undefined &&
    healthPort !== undefined &&
    rpcEndpoint &&
    databaseEndpoint
      ? {
          chainId,
          contractAddresses,
          deploymentStartBlock,
          confirmationDepth,
          healthPort,
          rpcEndpoint,
          databaseEndpoint,
        }
      : undefined;

  return finalizePhase08IndexerRuntimeConfigReport({
    schemaVersion: "phase08.indexer.runtime.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_dry_run" : "blocked",
    blockers,
    warnings,
    config,
  });
}

function finalizePhase08IndexerRuntimeConfigReport(
  report: Omit<Phase08IndexerRuntimeConfigReport, "reportHash">,
): Phase08IndexerRuntimeConfigReport {
  return {
    ...report,
    reportHash: computePhase08IndexerRuntimeConfigReportHash(report),
  };
}

function requiredEnv(
  env: Record<string, string | undefined>,
  key: string,
  blockers: string[],
): string | undefined {
  const value = env[key]?.trim();
  if (!value) {
    blockers.push(`missing_${key.toLowerCase()}`);
    return undefined;
  }
  return value;
}

function parsePositiveIntegerEnv(
  env: Record<string, string | undefined>,
  key: string,
  blockers: string[],
): number | undefined {
  const value = requiredEnv(env, key, blockers);
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0 || String(parsed) !== value) {
    blockers.push(`invalid_${key.toLowerCase()}`);
    return undefined;
  }
  return parsed;
}

function parseNonNegativeIntegerEnv(
  env: Record<string, string | undefined>,
  key: string,
  blockers: string[],
): number | undefined {
  const value = requiredEnv(env, key, blockers);
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || String(parsed) !== value) {
    blockers.push(`invalid_${key.toLowerCase()}`);
    return undefined;
  }
  return parsed;
}

function parsePortEnv(
  env: Record<string, string | undefined>,
  key: string,
  blockers: string[],
): number | undefined {
  const value = parsePositiveIntegerEnv(env, key, blockers);
  if (value === undefined) return undefined;
  if (value > 65535) {
    blockers.push(`invalid_${key.toLowerCase()}`);
    return undefined;
  }
  return value;
}

function parseContractAddresses(value: string | undefined, blockers: string[]): string[] {
  if (!value) return [];
  const addresses = value
    .split(",")
    .map((address) => address.trim().toLowerCase())
    .filter(Boolean);

  if (addresses.length === 0) {
    blockers.push("missing_phase08_indexer_contract_addresses");
    return [];
  }

  const invalid = addresses.filter((address) => !/^0x[0-9a-f]{40}$/.test(address));
  if (invalid.length > 0) {
    blockers.push("invalid_phase08_indexer_contract_addresses");
    return [];
  }

  return [...new Set(addresses)];
}

function parseEndpoint(
  value: string | undefined,
  blockerCode: string,
  blockers: string[],
  allowedProtocols: readonly string[],
): Phase08EndpointSummary | undefined {
  if (!value) return undefined;
  try {
    const parsed = new URL(value);
    if (!allowedProtocols.includes(parsed.protocol) || !parsed.hostname) {
      blockers.push(blockerCode);
      return undefined;
    }
    return {
      protocol: parsed.protocol.replace(":", ""),
      host: parsed.host,
    };
  } catch {
    blockers.push(blockerCode);
    return undefined;
  }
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
