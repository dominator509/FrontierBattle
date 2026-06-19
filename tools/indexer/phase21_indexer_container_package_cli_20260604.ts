import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Phase21BaseSepoliaIndexerHandoffReport } from "../contracts/phase21_base_sepolia_indexer_handoff_20260531";
import {
  PHASE08_INDEXER_RUNTIME_ENV_KEYS,
  evaluatePhase08IndexerRuntimeConfig,
} from "../../indexer/runtime/phase08_indexer_runtime_config_20260524";

export interface Phase21IndexerContainerPackageReport {
  schemaVersion: "phase21.indexer_container_package.v1";
  authority: "non_canonical_indexer_container_packager";
  canonicalAuthority: false;
  reportHash: string;
  status: "ready_for_container_build" | "blocked";
  handoffPath: string;
  dockerfilePath: string;
  envOutputPath?: string;
  composeOutputPath?: string;
  imageName: string;
  runtimeEnvRedacted: Record<string, string>;
  dockerBuildCommand: string;
  dockerRunCommand: string;
  dockerComposeCommand?: string;
  composeMockRpcLogsPath?: string;
  runtimeConfigStatus: "ready_for_dry_run" | "blocked";
  runtimeConfigBlockers: readonly string[];
  checks: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
}

export interface Phase21IndexerContainerPackageIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  handoffPath: string;
  dockerfilePath: string;
  envOutputPath?: string;
  composeOutputPath?: string;
  reportPath?: string;
  rpcUrl?: string;
  databaseUrl?: string;
  healthPort?: string;
  confirmationDepth?: string;
  imageName: string;
  composePostgres: boolean;
  composeMockRpc: boolean;
  composeMockRpcLogsPath?: string;
  pretty: boolean;
}

const DEFAULT_DOCKERFILE_PATH = "deploy/indexer/Dockerfile";
const DEFAULT_IMAGE_NAME = "frontierbattle-indexer:phase21";
const COMPOSE_DATABASE_URL = "postgres://frontierbattle:frontierbattle@frontierbattle-indexer-postgres:5432/frontierbattle";
const COMPOSE_RPC_URL = "http://frontierbattle-base-sepolia-rpc:8545";
const USAGE = [
  "Usage: npm run indexer:container-package -- --handoff <base-sepolia-indexer-handoff.json> --env-out <indexer.env> [--compose-out <compose.yml>] [--compose-postgres] [--compose-mock-rpc] [--compose-mock-rpc-logs <logs.json>] [--dockerfile <path>] [--report <report.json>] [--rpc-url <url>] [--database-url <url>] [--health-port <port>] [--confirmation-depth <blocks>] [--image-name <name>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  BASE_SEPOLIA_RPC_URL or PHASE08_INDEXER_RPC_URL or RPC_URL",
  "  PHASE08_INDEXER_DATABASE_URL or DATABASE_URL",
].join("\n");

export async function runPhase21IndexerContainerPackageCli(
  args: readonly string[],
  io: Phase21IndexerContainerPackageIo = nodeIo,
): Promise<Phase21IndexerContainerPackageReport> {
  const parsed = parseArgs(args);
  const handoff = await readJsonFile<Phase21BaseSepoliaIndexerHandoffReport>(io, parsed.handoffPath, "indexer handoff");
  const dockerfileText = await io.readText(parsed.dockerfilePath);
  const report = buildPhase21IndexerContainerPackageReport(handoff, dockerfileText, parsed, io.env);

  if (report.status === "ready_for_container_build" && parsed.envOutputPath) {
    await io.writeText(parsed.envOutputPath, renderEnvFile(buildRuntimeEnv(handoff, parsed, io.env)));
  }
  if (report.status === "ready_for_container_build" && parsed.composeOutputPath) {
    await io.writeText(parsed.composeOutputPath, renderComposeFile(report));
  }

  const reportJson = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.reportPath) await io.writeText(parsed.reportPath, reportJson);
  else io.stdout(reportJson);
  if (report.status === "blocked") {
    io.stderr(`Phase 21 indexer container package blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export function buildPhase21IndexerContainerPackageReport(
  handoff: Phase21BaseSepoliaIndexerHandoffReport,
  dockerfileText: string,
  options: {
    handoffPath: string;
    dockerfilePath: string;
    envOutputPath?: string;
    composeOutputPath?: string;
    rpcUrl?: string;
    databaseUrl?: string;
    healthPort?: string;
    confirmationDepth?: string;
    imageName: string;
    composePostgres: boolean;
    composeMockRpc: boolean;
    composeMockRpcLogsPath?: string;
  },
  env: Record<string, string | undefined>,
): Phase21IndexerContainerPackageReport {
  const handoffBlockers = validateHandoff(handoff);
  const dockerfileBlockers = validateDockerfile(dockerfileText);
  const runtimeEnv = buildRuntimeEnv(handoff, options, env);
  const runtimeConfig = evaluatePhase08IndexerRuntimeConfig(runtimeEnv);
  const runtimeBlockers = runtimeConfig.blockers.map((blocker) => `runtime:${blocker}`);
  const secretBlockers = validateSecretInputs(runtimeEnv);
  const outputBlockers = options.envOutputPath ? [] : ["env_output_missing"];
  const mockRpcBlockers =
    options.composeMockRpcLogsPath && !options.composeMockRpc ? ["compose_mock_rpc_logs_requires_compose_mock_rpc"] : [];
  const blockers = [
    ...new Set([
      ...handoffBlockers,
      ...dockerfileBlockers,
      ...runtimeBlockers,
      ...secretBlockers,
      ...outputBlockers,
      ...mockRpcBlockers,
    ]),
  ].sort();
  const healthPort = runtimeEnv[PHASE08_INDEXER_RUNTIME_ENV_KEYS.healthPort] || "8080";

  return finalizePhase21IndexerContainerPackageReport({
    schemaVersion: "phase21.indexer_container_package.v1",
    authority: "non_canonical_indexer_container_packager",
    canonicalAuthority: false,
    status: blockers.length === 0 ? "ready_for_container_build" : "blocked",
    handoffPath: options.handoffPath,
    dockerfilePath: options.dockerfilePath,
    envOutputPath: options.envOutputPath,
    composeOutputPath: options.composeOutputPath,
    imageName: options.imageName,
    runtimeEnvRedacted: redactRuntimeEnv(runtimeEnv),
    dockerBuildCommand: `docker build -f ${options.dockerfilePath} -t ${options.imageName} .`,
    dockerRunCommand: `docker run --rm --env-file ${options.envOutputPath ?? "<env-file>"} -p ${healthPort}:${healthPort} ${options.imageName}`,
    dockerComposeCommand: options.composeOutputPath
      ? `docker compose -f ${options.composeOutputPath} up --build frontierbattle-indexer`
      : undefined,
    composeMockRpcLogsPath: options.composeMockRpcLogsPath,
    runtimeConfigStatus: runtimeConfig.status,
    runtimeConfigBlockers: runtimeConfig.blockers,
    checks:
      blockers.length === 0
        ? [
            "base_sepolia_handoff_ready",
            "indexer_dockerfile_validated",
            "runtime_env_validated",
            "container_env_file_ready",
            ...(options.composeOutputPath ? ["container_compose_file_ready"] : []),
            "container_package_report_redacted",
          ]
        : [],
    blockers,
    warnings: [
      "container_package_is_operator_setup_not_hosted_deployment_evidence",
      "indexer_api_is_rebuildable_not_canonical",
      ...(options.composePostgres ? ["compose_postgres_is_local_rehearsal_not_production_database_evidence"] : []),
      ...(options.composeMockRpc
        ? [
            options.composeMockRpcLogsPath
              ? "compose_mock_rpc_uses_local_fixture_logs_not_live_chain_evidence"
              : "compose_mock_rpc_has_empty_logs_and_is_not_live_chain_evidence",
          ]
        : []),
      "hosted_service_url_monitoring_and_production_database_evidence_remain_external",
    ],
  });
}

function finalizePhase21IndexerContainerPackageReport(
  report: Omit<Phase21IndexerContainerPackageReport, "reportHash">,
): Phase21IndexerContainerPackageReport {
  return {
    ...report,
    reportHash: computePhase21IndexerContainerPackageReportHash(report),
  };
}

export function computePhase21IndexerContainerPackageReportHash(
  report: Phase21IndexerContainerPackageReport | Omit<Phase21IndexerContainerPackageReport, "reportHash">,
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
    composePostgres?: boolean;
    composeMockRpc?: boolean;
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
      (isComposeMockRpcOption(options) ? COMPOSE_RPC_URL : undefined) ??
      handoff.runtimeEnv[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl] ??
      "",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl]:
      options.databaseUrl ??
      env[PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl] ??
      env.DATABASE_URL ??
      (isComposePostgresOption(options) ? COMPOSE_DATABASE_URL : undefined) ??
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

function isComposePostgresOption(options: { composePostgres?: boolean }): boolean {
  return options.composePostgres === true;
}

function isComposeMockRpcOption(options: { composeMockRpc?: boolean }): boolean {
  return options.composeMockRpc === true;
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

function validateDockerfile(text: string): string[] {
  const blockers: string[] = [];
  if (!text.includes("npm run start:indexer") && !text.includes('"start:indexer"')) {
    blockers.push("dockerfile_start_indexer_missing");
  }
  if (!text.includes("PHASE08_INDEXER_HEALTH_PORT")) blockers.push("dockerfile_health_port_env_missing");
  if (!text.includes("/phase08/indexer/health")) blockers.push("dockerfile_healthcheck_missing");
  if (!text.includes("npm ci")) blockers.push("dockerfile_reproducible_install_missing");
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

function renderEnvFile(runtimeEnv: Record<string, string>): string {
  return `${Object.keys(runtimeEnv)
    .sort()
    .map((key) => `${key}=${escapeEnvValue(runtimeEnv[key] ?? "")}`)
    .join("\n")}\n`;
}

function renderComposeFile(report: Phase21IndexerContainerPackageReport): string {
  const healthPort = report.runtimeEnvRedacted[PHASE08_INDEXER_RUNTIME_ENV_KEYS.healthPort] || "8080";
  const usesComposePostgres =
    report.runtimeEnvRedacted[PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl]?.includes("frontierbattle-indexer-postgres") ??
    false;
  const usesComposeMockRpc =
    report.runtimeEnvRedacted[PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl]?.includes("frontierbattle-base-sepolia-rpc") ??
    false;
  return [
    "services:",
    "  frontierbattle-indexer:",
    `    image: ${report.imageName}`,
    "    build:",
    `      context: ${resolve(".")}`,
    `      dockerfile: ${resolve(report.dockerfilePath)}`,
    "    env_file:",
    `      - ${resolve(report.envOutputPath ?? "indexer.env")}`,
    "    ports:",
    `      - \"${healthPort}:${healthPort}\"`,
    ...(usesComposePostgres
      ? [
          "    depends_on:",
          "      frontierbattle-indexer-postgres:",
          "        condition: service_healthy",
          ...(usesComposeMockRpc
            ? ["      frontierbattle-base-sepolia-rpc:", "        condition: service_started"]
            : []),
        ]
      : usesComposeMockRpc
        ? [
            "    depends_on:",
            "      frontierbattle-base-sepolia-rpc:",
            "        condition: service_started",
          ]
        : []),
    ...(usesComposeMockRpc
      ? [
          "",
          "  frontierbattle-base-sepolia-rpc:",
          `    image: ${report.imageName}`,
          "    build:",
          `      context: ${resolve(".")}`,
          `      dockerfile: ${resolve(report.dockerfilePath)}`,
          "    command: [\"npm\", \"run\", \"start:mock-base-sepolia-rpc\"]",
          "    environment:",
          "      MOCK_BASE_SEPOLIA_RPC_PORT: \"8545\"",
          "      MOCK_BASE_SEPOLIA_HEAD_BLOCK: \"42410100\"",
          ...(report.composeMockRpcLogsPath ? ["      MOCK_BASE_SEPOLIA_LOGS_PATH: \"/mock-rpc/logs.json\""] : []),
          ...(report.composeMockRpcLogsPath
            ? ["    volumes:", `      - ${yamlDoubleQuoted(`${resolve(report.composeMockRpcLogsPath)}:/mock-rpc/logs.json:ro`)}`]
            : []),
          "    healthcheck:",
          "      disable: true",
        ]
      : []),
    ...(usesComposePostgres
      ? [
          "",
          "  frontierbattle-indexer-postgres:",
          "    image: postgres:16-alpine",
          "    environment:",
          "      POSTGRES_USER: frontierbattle",
          "      POSTGRES_PASSWORD: frontierbattle",
          "      POSTGRES_DB: frontierbattle",
          "    healthcheck:",
          "      test: [\"CMD-SHELL\", \"pg_isready -U frontierbattle -d frontierbattle\"]",
          "      interval: 5s",
          "      timeout: 5s",
          "      retries: 12",
          "    volumes:",
          "      - frontierbattle-indexer-postgres-data:/var/lib/postgresql/data",
          "",
          "volumes:",
          "  frontierbattle-indexer-postgres-data:",
        ]
      : []),
    "",
  ].join("\n");
}

function escapeEnvValue(value: string): string {
  if (/^[A-Za-z0-9_./:@,?&=%+-]+$/.test(value)) return value;
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function yamlDoubleQuoted(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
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
  const parsed: Partial<ParsedArgs> = {
    dockerfilePath: DEFAULT_DOCKERFILE_PATH,
    imageName: DEFAULT_IMAGE_NAME,
    composePostgres: false,
    composeMockRpc: false,
    pretty: false,
  };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    if (arg === "--compose-postgres") {
      parsed.composePostgres = true;
      continue;
    }
    if (arg === "--compose-mock-rpc") {
      parsed.composeMockRpc = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--handoff") parsed.handoffPath = value;
    else if (arg === "--dockerfile") parsed.dockerfilePath = value;
    else if (arg === "--env-out") parsed.envOutputPath = value;
    else if (arg === "--compose-out") parsed.composeOutputPath = value;
    else if (arg === "--report") parsed.reportPath = value;
    else if (arg === "--rpc-url") parsed.rpcUrl = value;
    else if (arg === "--database-url") parsed.databaseUrl = value;
    else if (arg === "--health-port") parsed.healthPort = value;
    else if (arg === "--confirmation-depth") parsed.confirmationDepth = value;
    else if (arg === "--image-name") parsed.imageName = value;
    else if (arg === "--compose-mock-rpc-logs") parsed.composeMockRpcLogsPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.handoffPath || !parsed.envOutputPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

async function readJsonFile<T>(io: Phase21IndexerContainerPackageIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

class CliUsageError extends Error {}

const nodeIo: Phase21IndexerContainerPackageIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21IndexerContainerPackageCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "ready_for_container_build" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
