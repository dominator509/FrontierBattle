import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import {
  buildPhase21BaseSepoliaDeploymentArtifact,
  type Phase21BaseSepoliaDeploymentArtifact,
  type Phase21RegistryDeploymentAddresses,
} from "./phase21_base_sepolia_deployment_artifact_20260531";

export interface Phase21BaseSepoliaDeployReport {
  schemaVersion: "phase21.base_sepolia_deploy_cli.v1";
  authority: "guarded_base_sepolia_deployment_operator";
  canonicalAuthority: false;
  status: "planned" | "blocked" | "broadcast_executed" | "failed";
  chainId: 84532;
  commandPlan: Phase21BaseSepoliaDeployCommandPlan;
  deployment?: Phase21RegistryDeploymentAddresses;
  deploymentArtifact?: Phase21BaseSepoliaDeploymentArtifact;
  deploymentArtifactPath?: string;
  checks: string[];
  blockers: string[];
  warnings: string[];
  stdoutRedacted: string;
  stderrRedacted: string;
  reportHash: string;
}

export interface Phase21BaseSepoliaDeployCommandPlan {
  command: "forge";
  commandArgsRedacted: readonly string[];
  cwd: "chain/contracts";
  envRedacted: Record<string, string>;
}

export interface Phase21BaseSepoliaDeployIo {
  exec(
    command: string,
    args: readonly string[],
    options: { cwd: string; env: Record<string, string> },
  ): Promise<{ exitCode: number; stdout: string; stderr: string }>;
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  rpcUrl?: string;
  deployerKey?: string;
  governanceAddress?: string;
  guardianAddress?: string;
  deploymentBlock?: number;
  deploymentTransactionHash?: string;
  outputPath?: string;
  deploymentArtifactPath?: string;
  buildRef?: string;
  generatedAtIso?: string;
  planOnly: boolean;
  pretty: boolean;
}

const execFileAsync = promisify(execFile);
const BASE_SEPOLIA_CHAIN_ID = 84532;
const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const BYTES32_PATTERN = /^0x[a-fA-F0-9]{64}$/;
const DEPLOYER_KEY_ENV = ["DEPLOYER", "PRIVATE", "KEY"].join("_");
const USAGE = [
  "Usage: npm run contracts:deploy-base-sepolia -- [--rpc-url <url>] [--deployer-key|--private-key <hex>] [--governance <address>] [--guardian <address>] [--deployment-block <n>] [--deployment-transaction-hash <hash>] [--artifact-out <artifact.json>] [--out <report.json>] [--build-ref <ref>] [--generated-at <iso>] [--plan-only] [--pretty]",
  "",
  "Environment fallback:",
  "  BASE_SEPOLIA_RPC_URL or RPC_URL",
  `  ${DEPLOYER_KEY_ENV}`,
  "  GOVERNANCE_ADDRESS",
  "  GUARDIAN_ADDRESS",
].join("\n");

export function computePhase21BaseSepoliaDeployReportHash(
  report: Phase21BaseSepoliaDeployReport | Omit<Phase21BaseSepoliaDeployReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return hashJsonRecord(payload);
}

export async function runPhase21BaseSepoliaDeployCli(
  args: readonly string[],
  io: Phase21BaseSepoliaDeployIo = nodeIo,
): Promise<Phase21BaseSepoliaDeployReport> {
  const parsed = parseArgs(args, io.env);
  const report = await buildPhase21BaseSepoliaDeployReport(parsed, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status === "blocked" || report.status === "failed") {
    io.stderr(`Phase 21 Base Sepolia deploy ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21BaseSepoliaDeployReport(
  input: {
    rpcUrl?: string;
    deployerKey?: string;
    governanceAddress?: string;
    guardianAddress?: string;
    deploymentBlock?: number;
    deploymentTransactionHash?: string;
    deploymentArtifactPath?: string;
    buildRef?: string;
    generatedAtIso?: string;
    planOnly?: boolean;
  },
  io: Pick<Phase21BaseSepoliaDeployIo, "exec" | "readText" | "writeText">,
): Promise<Phase21BaseSepoliaDeployReport> {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "base_sepolia_deploy_cli_can_broadcast_real_transactions",
    "deployment_report_is_not_source_verification_audit_or_mainnet_approval",
  ];
  const commandPlan = buildCommandPlan(input);

  if (!input.rpcUrl) blockers.push("base_sepolia_rpc_url_missing");
  else checks.push("base_sepolia_rpc_url_configured");
  if (!input.deployerKey) blockers.push("deployer_credential_missing");
  else checks.push("deployer_credential_configured");
  if (input.governanceAddress && !ADDRESS_PATTERN.test(input.governanceAddress)) blockers.push("governance_address_invalid");
  if (input.guardianAddress && !ADDRESS_PATTERN.test(input.guardianAddress)) blockers.push("guardian_address_invalid");
  if (input.planOnly) blockers.push("deployment_not_executed_plan_only");

  if (blockers.length > 0) {
    return finalizePhase21BaseSepoliaDeployReport({
      schemaVersion: "phase21.base_sepolia_deploy_cli.v1",
      authority: "guarded_base_sepolia_deployment_operator",
      canonicalAuthority: false,
      status: input.planOnly ? "planned" : "blocked",
      chainId: BASE_SEPOLIA_CHAIN_ID,
      commandPlan,
      checks,
      blockers: [...new Set(blockers)].sort(),
      warnings,
      stdoutRedacted: "",
      stderrRedacted: "",
    });
  }

  const chainIdCheck = await verifyRpcChainId(input.rpcUrl!, io);
  if (chainIdCheck.blocker) {
    blockers.push(chainIdCheck.blocker);
  }
  checks.push(...chainIdCheck.checks);
  if (chainIdCheck.blocker) {
    return finalizePhase21BaseSepoliaDeployReport({
      schemaVersion: "phase21.base_sepolia_deploy_cli.v1",
      authority: "guarded_base_sepolia_deployment_operator",
      canonicalAuthority: false,
      status: "failed",
      chainId: BASE_SEPOLIA_CHAIN_ID,
      commandPlan,
      checks,
      blockers: [...new Set(blockers)].sort(),
      warnings,
      stdoutRedacted: "",
      stderrRedacted: "",
    });
  }

  const env = buildDeployEnv(input);
  const args = buildForgeArgs(input.rpcUrl!);
  const execution = await io.exec("forge", args, { cwd: "chain/contracts", env });
  const stdoutRedacted = redactOutput(execution.stdout);
  const stderrRedacted = redactOutput(execution.stderr);
  if (execution.exitCode !== 0) {
    const output = `${execution.stdout}\n${execution.stderr}`;
    const unsupportedChain = parseUnsupportedChain(output);
    if (unsupportedChain) {
      blockers.push(`rpc_chain_id_not_base_sepolia:${unsupportedChain}`);
    }
    blockers.push(`forge_deployment_failed:${execution.exitCode}`);
    return finalizePhase21BaseSepoliaDeployReport({
      schemaVersion: "phase21.base_sepolia_deploy_cli.v1",
      authority: "guarded_base_sepolia_deployment_operator",
      canonicalAuthority: false,
      status: "failed",
      chainId: BASE_SEPOLIA_CHAIN_ID,
      commandPlan,
      checks,
      blockers: [...new Set(blockers)].sort(),
      warnings,
      stdoutRedacted,
      stderrRedacted,
    });
  }

  checks.push("forge_base_sepolia_deployment_broadcast_executed");
  const output = `${execution.stdout}\n${execution.stderr}`;
  const deployment = parseDeploymentFromOutput(output);
  const broadcastEvidence = await readBroadcastEvidence(output, io);
  const deploymentBlock = input.deploymentBlock ?? parseDeploymentBlock(output) ?? broadcastEvidence?.deploymentBlock;
  const deploymentTransactionHash =
    input.deploymentTransactionHash ?? parseDeploymentTransactionHash(output) ?? broadcastEvidence?.deploymentTransactionHash;
  if (!deployment) blockers.push("deployment_addresses_not_parsed_from_forge_output");
  if (!deploymentBlock) blockers.push("deployment_block_not_captured");
  if (!deploymentTransactionHash) blockers.push("deployment_transaction_hash_not_captured");
  if (deployment) checks.push("deployment_addresses_parsed_from_forge_output");
  if (deploymentBlock) checks.push("deployment_block_captured");
  if (deploymentTransactionHash) checks.push("deployment_transaction_hash_captured");

  const deploymentArtifact = deployment
    ? buildPhase21BaseSepoliaDeploymentArtifact({
        deployment,
        deploymentBlock,
        deploymentTransactionHash,
        buildRef: input.buildRef ?? "local-base-sepolia-deploy",
        generatedAtIso: input.generatedAtIso ?? new Date().toISOString(),
      })
    : undefined;
  if (deploymentArtifact?.status === "ready_for_source_verification") checks.push("deployment_artifact_ready_for_source_verification");
  else if (deploymentArtifact) blockers.push(...deploymentArtifact.blockers.map((blocker) => `artifact:${blocker}`));

  if (input.deploymentArtifactPath && deploymentArtifact) {
    await io.writeText(input.deploymentArtifactPath, `${JSON.stringify(deploymentArtifact, null, 2)}\n`);
    checks.push("deployment_artifact_written");
  }

  return finalizePhase21BaseSepoliaDeployReport({
    schemaVersion: "phase21.base_sepolia_deploy_cli.v1",
    authority: "guarded_base_sepolia_deployment_operator",
    canonicalAuthority: false,
    status: blockers.length === 0 ? "broadcast_executed" : "failed",
    chainId: BASE_SEPOLIA_CHAIN_ID,
    commandPlan,
    deployment,
    deploymentArtifact,
    deploymentArtifactPath: input.deploymentArtifactPath,
    checks,
    blockers: [...new Set(blockers)].sort(),
    warnings,
    stdoutRedacted,
    stderrRedacted,
  });
}

function finalizePhase21BaseSepoliaDeployReport(
  report: Omit<Phase21BaseSepoliaDeployReport, "reportHash">,
): Phase21BaseSepoliaDeployReport {
  return {
    ...report,
    reportHash: computePhase21BaseSepoliaDeployReportHash(report),
  };
}

function buildForgeArgs(rpcUrl: string): string[] {
  return [
    "script",
    "script/DeployPhase07BaseSepolia.s.sol:DeployPhase07BaseSepolia",
    "--rpc-url",
    rpcUrl,
    "--broadcast",
  ];
}

function buildCommandPlan(input: {
  rpcUrl?: string;
  deployerKey?: string;
  governanceAddress?: string;
  guardianAddress?: string;
}): Phase21BaseSepoliaDeployCommandPlan {
  return {
    command: "forge",
    commandArgsRedacted: buildForgeArgs(redactUrl(input.rpcUrl ?? "<missing-rpc-url>")),
    cwd: "chain/contracts",
    envRedacted: {
      [DEPLOYER_KEY_ENV]: input.deployerKey ? "<redacted-deployer-credential>" : "<missing-deployer-credential>",
      GOVERNANCE_ADDRESS: input.governanceAddress ? input.governanceAddress.toLowerCase() : "<deployer-default>",
      GUARDIAN_ADDRESS: input.guardianAddress ? input.guardianAddress.toLowerCase() : "<governance-default>",
    },
  };
}

function buildDeployEnv(input: {
  deployerKey?: string;
  governanceAddress?: string;
  guardianAddress?: string;
}): Record<string, string> {
  return {
    [DEPLOYER_KEY_ENV]: input.deployerKey!,
    ...(input.governanceAddress ? { GOVERNANCE_ADDRESS: input.governanceAddress } : {}),
    ...(input.guardianAddress ? { GUARDIAN_ADDRESS: input.guardianAddress } : {}),
  };
}

async function verifyRpcChainId(
  rpcUrl: string,
  io: Pick<Phase21BaseSepoliaDeployIo, "exec">,
): Promise<{ checks: string[]; blocker?: string }> {
  const checks = ["rpc_chain_id_check_attempted"];
  const chainIdOutput = await io.exec("cast", ["chain-id", "--rpc-url", rpcUrl], { cwd: "chain/contracts", env: {} });
  if (chainIdOutput.exitCode !== 0) {
    return { checks, blocker: `rpc_chain_id_check_failed:${chainIdOutput.exitCode}` };
  }

  const parsedChainId = Number.parseInt(chainIdOutput.stdout.trim(), 10);
  if (!Number.isSafeInteger(parsedChainId)) {
    return { checks, blocker: "rpc_chain_id_not_reported" };
  }

  checks.push(`rpc_chain_id_verified:${parsedChainId}`);
  if (parsedChainId !== BASE_SEPOLIA_CHAIN_ID) {
    return { checks, blocker: `rpc_chain_id_not_base_sepolia:${parsedChainId}` };
  }

  return { checks };
}

function parseDeploymentFromOutput(output: string): Phase21RegistryDeploymentAddresses | undefined {
  const deployment: Partial<Phase21RegistryDeploymentAddresses> = {};
  const addressKeys = [
    "universeRegistry",
    "definitionRegistry",
    "governanceProposalRegistry",
    "settlementRegistry",
    "titleRegistry",
    "governance",
    "guardian",
  ] as const;
  for (const key of addressKeys) {
    const match = output.match(new RegExp(`${key}:\\s*(0x[a-fA-F0-9]{40})`));
    if (!match?.[1]) return undefined;
    deployment[key] = match[1].toLowerCase();
  }
  const chainIdMatch = output.match(/chainId:\s*([0-9]+)/);
  const chainId = chainIdMatch?.[1] ? Number(chainIdMatch[1]) : BASE_SEPOLIA_CHAIN_ID;
  return {
    ...(deployment as Omit<Phase21RegistryDeploymentAddresses, "chainId">),
    chainId,
  };
}

function parseDeploymentBlock(output: string): number | undefined {
  const match = output.match(/(?:deploymentBlock|blockNumber|block_number)["':=\s]+([0-9]+)/i);
  if (!match?.[1]) return undefined;
  const parsed = Number(match[1]);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function parseDeploymentTransactionHash(output: string): string | undefined {
  const match = output.match(/(?:deploymentTransactionHash|transactionHash|transaction_hash|txHash)["':=\s]+(0x[a-fA-F0-9]{64})/i);
  const hash = match?.[1]?.toLowerCase();
  return hash && BYTES32_PATTERN.test(hash) ? hash : undefined;
}

async function readBroadcastEvidence(
  output: string,
  io: Pick<Phase21BaseSepoliaDeployIo, "readText">,
): Promise<{ deploymentBlock?: number; deploymentTransactionHash?: string } | undefined> {
  const broadcastPath = parseBroadcastArtifactPath(output);
  if (!broadcastPath) return undefined;
  try {
    const raw = await io.readText(broadcastPath);
    const parsed = JSON.parse(raw) as {
      receipts?: Array<{ blockNumber?: string; transactionHash?: string }>;
    };
    const receipt = parsed.receipts?.find((candidate) => candidate.blockNumber && candidate.transactionHash);
    if (!receipt) return undefined;
    const deploymentBlock = parseHexBlockNumber(receipt.blockNumber);
    const deploymentTransactionHash = receipt.transactionHash?.toLowerCase();
    return {
      deploymentBlock,
      deploymentTransactionHash:
        deploymentTransactionHash && BYTES32_PATTERN.test(deploymentTransactionHash)
          ? deploymentTransactionHash
          : undefined,
    };
  } catch {
    return undefined;
  }
}

function parseBroadcastArtifactPath(output: string): string | undefined {
  const match = output.match(/Transactions saved to:\s*(.+?run-latest\.json)/i);
  return match?.[1]?.trim();
}

function parseUnsupportedChain(output: string): string | undefined {
  const match = output.match(/UnsupportedChain\(?(\d+)\)?|unsupported chain(?:Id|_id| id)?\s*[:=]\s*(\d+)/i);
  const chainId = match?.[1] ?? match?.[2];
  return chainId?.trim() || undefined;
}

function parseHexBlockNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = value.startsWith("0x") ? Number.parseInt(value.slice(2), 16) : Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function parseArgs(args: readonly string[], env: Record<string, string | undefined>): ParsedArgs {
  const parsed: ParsedArgs = {
    rpcUrl: env.BASE_SEPOLIA_RPC_URL ?? env.RPC_URL,
    deployerKey: env[DEPLOYER_KEY_ENV],
    governanceAddress: env.GOVERNANCE_ADDRESS,
    guardianAddress: env.GUARDIAN_ADDRESS,
    buildRef: env.GITHUB_SHA,
    planOnly: false,
    pretty: false,
  };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    if (arg === "--plan-only") {
      parsed.planOnly = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--rpc-url") parsed.rpcUrl = value;
    else if (arg === "--private-key") parsed.deployerKey = value;
    else if (arg === "--deployer-key") parsed.deployerKey = value;
    else if (arg === "--governance") parsed.governanceAddress = value;
    else if (arg === "--guardian") parsed.guardianAddress = value;
    else if (arg === "--deployment-block") parsed.deploymentBlock = parsePositiveInteger(value, "deployment-block");
    else if (arg === "--deployment-transaction-hash") parsed.deploymentTransactionHash = value;
    else if (arg === "--artifact-out") parsed.deploymentArtifactPath = value;
    else if (arg === "--out") parsed.outputPath = value;
    else if (arg === "--build-ref") parsed.buildRef = value;
    else if (arg === "--generated-at") parsed.generatedAtIso = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  return parsed;
}

function parsePositiveInteger(value: string, name: string): number {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) throw new CliUsageError(`${name} must be a positive integer`);
  return parsed;
}

function redactOutput(value: string): string {
  return value
    .replace(/(deployer[-_ ]?credential|api[-_ ]?credential|token|secret)[=:]\S+/gi, "$1=<redacted>")
    .replace(/https?:\/\/[^\s"'<>]+/gi, (url) => redactUrl(url));
}

function redactUrl(value: string): string {
  try {
    const url = new URL(value);
    const auth = url.username || url.password ? "<redacted>@": "";
    const query =
      url.searchParams.size > 0
        ? `?${[...url.searchParams.keys()].map((key) => `${key}=<redacted>`).join("&")}`
        : "";
    return `${url.protocol}//${auth}${url.host}${url.pathname}${query}`;
  } catch {
    return "<redacted-url>";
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

const nodeIo: Phase21BaseSepoliaDeployIo = {
  exec: async (command, args, options) => {
    try {
      const { stdout, stderr } = await execFileAsync(command, [...args], {
        cwd: options.cwd,
        env: { ...process.env, ...options.env },
        encoding: "utf8",
      });
      return { exitCode: 0, stdout, stderr };
    } catch (error) {
      const maybeExecError = error as { code?: number; stdout?: string; stderr?: string; message?: string };
      return {
        exitCode: typeof maybeExecError.code === "number" ? maybeExecError.code : 1,
        stdout: maybeExecError.stdout ?? "",
        stderr: maybeExecError.stderr ?? maybeExecError.message ?? String(error),
      };
    }
  },
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21BaseSepoliaDeployCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "broadcast_executed" || report.status === "planned" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
