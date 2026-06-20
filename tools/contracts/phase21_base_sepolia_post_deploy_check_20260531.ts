import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import type { Phase21BaseSepoliaDeploymentArtifact } from "./phase21_base_sepolia_deployment_artifact_20260531";

export interface Phase21BaseSepoliaPostDeployObservation {
  contractName: string;
  address: string;
  codePresent: boolean;
  governance?: string;
  guardian?: string;
  paused?: boolean;
  settlementOperator?: string;
  commandFailures?: string[];
}

export interface Phase21BaseSepoliaPostDeployCommandPlan {
  label: string;
  command: "cast";
  commandArgsRedacted: readonly string[];
}

export interface Phase21BaseSepoliaPostDeployReport {
  schemaVersion: "phase21.base_sepolia_post_deploy_check.v1";
  authority: "non_canonical_chain_post_deploy_observation";
  canonicalAuthority: false;
  status: "passed" | "failed" | "blocked";
  chainId: number;
  observedChainId?: number;
  network: "base-sepolia";
  deploymentArtifactHash: string;
  deploymentBlock?: number;
  deploymentTransactionHash?: string;
  releaseManifestContractAddresses: {
    settlementRegistry: string;
    titleRegistry: string;
  };
  observations: Phase21BaseSepoliaPostDeployObservation[];
  commandPlan: Phase21BaseSepoliaPostDeployCommandPlan[];
  checks: string[];
  failures: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
}

export interface Phase21BaseSepoliaPostDeployIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  exec(command: string, args: readonly string[]): Promise<{ stdout: string; stderr: string }>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  deploymentArtifactPath: string;
  rpcUrl?: string;
  outputPath?: string;
  pretty: boolean;
  planOnly: boolean;
}

interface ContractCheckTarget {
  contractName: string;
  address: string;
  expectedGovernance: string;
  expectedGuardian: string;
  expectedSettlementOperator?: string;
}

const execFileAsync = promisify(execFile);
const BASE_SEPOLIA_CHAIN_ID = 84532;
const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const USAGE = [
  "Usage: npm run contracts:post-deploy-check -- --deployment-artifact <artifact.json> [--rpc-url <url>] [--out <report.json>] [--plan-only] [--pretty]",
  "",
  "Environment fallback:",
  "  BASE_SEPOLIA_RPC_URL or RPC_URL",
].join("\n");

export function computePhase21BaseSepoliaPostDeployReportHash(
  report: Phase21BaseSepoliaPostDeployReport | Omit<Phase21BaseSepoliaPostDeployReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return hashJsonRecord(payload);
}

export async function runPhase21BaseSepoliaPostDeployCheckCli(
  args: readonly string[],
  io: Phase21BaseSepoliaPostDeployIo = nodeIo,
): Promise<Phase21BaseSepoliaPostDeployReport> {
  const parsed = parseArgs(args);
  const artifact = await readJsonFile<Phase21BaseSepoliaDeploymentArtifact>(
    io,
    parsed.deploymentArtifactPath,
    "deployment artifact",
  );
  const rpcUrl = parsed.rpcUrl ?? io.env.BASE_SEPOLIA_RPC_URL ?? io.env.RPC_URL;
  const report = await buildPhase21BaseSepoliaPostDeployReport(artifact, {
    rpcUrl,
    planOnly: parsed.planOnly,
    exec: io.exec,
  });
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(
      `Phase 21 Base Sepolia post-deploy check ${report.status}: ${[...report.blockers, ...report.failures].join(", ")}\n`,
    );
  }
  return report;
}

export async function buildPhase21BaseSepoliaPostDeployReport(
  artifact: Phase21BaseSepoliaDeploymentArtifact,
  options: {
    rpcUrl?: string;
    planOnly?: boolean;
    exec: Phase21BaseSepoliaPostDeployIo["exec"];
  },
): Promise<Phase21BaseSepoliaPostDeployReport> {
  const blockers = validateArtifact(artifact);
  if (!options.rpcUrl) blockers.push("rpc_url_missing");
  if (options.planOnly) blockers.push("post_deploy_checks_not_executed_plan_only");

  const targets = buildTargets(artifact);
  const commandPlan = buildCommandPlan(targets, options.rpcUrl);
  const observations: Phase21BaseSepoliaPostDeployObservation[] = [];
  const failures: string[] = [];
  let observedChainId: number | undefined;

  if (blockers.length === 0) {
    const chainIdResult = await readChainId(options.exec, options.rpcUrl!);
    observedChainId = chainIdResult.observedChainId;
    if (chainIdResult.failure) failures.push(chainIdResult.failure);
    else if (observedChainId !== BASE_SEPOLIA_CHAIN_ID) failures.push("base_sepolia_chain_id_mismatch");
    if (observedChainId === BASE_SEPOLIA_CHAIN_ID) {
      for (const target of targets) {
        const observation = await observeTarget(options.exec, options.rpcUrl!, target);
        observations.push(observation);
        failures.push(...compareObservation(target, observation));
      }
    }
  }

  const dedupedFailures = [...new Set(failures)].sort();
  const dedupedBlockers = [...new Set(blockers)].sort();
  const report: Omit<Phase21BaseSepoliaPostDeployReport, "reportHash"> = {
    schemaVersion: "phase21.base_sepolia_post_deploy_check.v1",
    authority: "non_canonical_chain_post_deploy_observation",
    canonicalAuthority: false,
    status: dedupedBlockers.length > 0 ? "blocked" : dedupedFailures.length > 0 ? "failed" : "passed",
    chainId: BASE_SEPOLIA_CHAIN_ID,
    observedChainId,
    network: "base-sepolia",
    deploymentArtifactHash: artifact.artifactHash,
    deploymentBlock: artifact.deploymentBlock,
    deploymentTransactionHash: artifact.deploymentTransactionHash,
    releaseManifestContractAddresses: artifact.releaseManifestContractAddresses,
    observations,
    commandPlan,
    checks:
      dedupedBlockers.length === 0 && dedupedFailures.length === 0
        ? [
            "base_sepolia_chain_id_observed",
            "registry_bytecode_present",
            "registry_governance_matches_artifact",
            "registry_guardian_matches_artifact",
            "registries_unpaused",
            "title_registry_settlement_operator_matches_settlement_registry",
          ]
        : [],
    failures: dedupedFailures,
    blockers: dedupedBlockers,
    warnings: ["post_deploy_check_is_not_source_verification_audit_or_finality_evidence"],
  };
  return {
    ...report,
    reportHash: computePhase21BaseSepoliaPostDeployReportHash(report),
  };
}

function buildTargets(artifact: Phase21BaseSepoliaDeploymentArtifact): ContractCheckTarget[] {
  const governance = artifact.governance.toLowerCase();
  const guardian = artifact.guardian.toLowerCase();
  return [
    {
      contractName: "UniverseRegistry",
      address: artifact.contractAddresses.universeRegistry,
      expectedGovernance: governance,
      expectedGuardian: guardian,
    },
    {
      contractName: "DefinitionRegistry",
      address: artifact.contractAddresses.definitionRegistry,
      expectedGovernance: governance,
      expectedGuardian: guardian,
    },
    {
      contractName: "GovernanceProposalRegistry",
      address: artifact.contractAddresses.governanceProposalRegistry,
      expectedGovernance: governance,
      expectedGuardian: guardian,
    },
    {
      contractName: "SettlementRegistry",
      address: artifact.contractAddresses.settlementRegistry,
      expectedGovernance: governance,
      expectedGuardian: guardian,
    },
    {
      contractName: "TitleRegistry",
      address: artifact.contractAddresses.titleRegistry,
      expectedGovernance: governance,
      expectedGuardian: guardian,
      expectedSettlementOperator: artifact.contractAddresses.settlementRegistry,
    },
  ];
}

function buildCommandPlan(
  targets: readonly ContractCheckTarget[],
  rpcUrl?: string,
): Phase21BaseSepoliaPostDeployCommandPlan[] {
  const redactedRpc = rpcUrl ? redactRpcUrl(rpcUrl) : "<missing-rpc-url>";
  const plans: Phase21BaseSepoliaPostDeployCommandPlan[] = [
    {
      label: "chain-id",
      command: "cast",
      commandArgsRedacted: ["chain-id", "--rpc-url", redactedRpc],
    },
  ];
  for (const target of targets) {
    plans.push({
      label: `${target.contractName}.code`,
      command: "cast",
      commandArgsRedacted: ["code", target.address, "--rpc-url", redactedRpc],
    });
    for (const method of ["governance()(address)", "guardian()(address)", "paused()(bool)"]) {
      plans.push({
        label: `${target.contractName}.${method.split("(")[0]}`,
        command: "cast",
        commandArgsRedacted: ["call", target.address, method, "--rpc-url", redactedRpc],
      });
    }
    if (target.expectedSettlementOperator) {
      plans.push({
        label: `${target.contractName}.settlementOperator`,
        command: "cast",
        commandArgsRedacted: ["call", target.address, "settlementOperator()(address)", "--rpc-url", redactedRpc],
      });
    }
  }
  return plans;
}

async function readChainId(
  exec: Phase21BaseSepoliaPostDeployIo["exec"],
  rpcUrl: string,
): Promise<{ observedChainId?: number; failure?: string }> {
  const result = await safeCast(exec, "chain_id", ["chain-id", "--rpc-url", rpcUrl]);
  if (result.failure) return { failure: result.failure };
  const { stdout } = result;
  const parsed = Number(stdout.trim());
  if (!Number.isSafeInteger(parsed)) return { failure: "chain_id:cast_output_unparseable" };
  return { observedChainId: parsed };
}

async function observeTarget(
  exec: Phase21BaseSepoliaPostDeployIo["exec"],
  rpcUrl: string,
  target: ContractCheckTarget,
): Promise<Phase21BaseSepoliaPostDeployObservation> {
  const [code, governance, guardian, paused, settlementOperator] = await Promise.all([
    safeCast(exec, `${target.contractName}:code`, ["code", target.address, "--rpc-url", rpcUrl]),
    safeCast(exec, `${target.contractName}:governance`, [
      "call",
      target.address,
      "governance()(address)",
      "--rpc-url",
      rpcUrl,
    ]),
    safeCast(exec, `${target.contractName}:guardian`, [
      "call",
      target.address,
      "guardian()(address)",
      "--rpc-url",
      rpcUrl,
    ]),
    safeCast(exec, `${target.contractName}:paused`, ["call", target.address, "paused()(bool)", "--rpc-url", rpcUrl]),
    target.expectedSettlementOperator
      ? safeCast(exec, `${target.contractName}:settlement_operator`, [
          "call",
          target.address,
          "settlementOperator()(address)",
          "--rpc-url",
          rpcUrl,
        ])
      : Promise.resolve({ stdout: "", stderr: "", failure: undefined }),
  ]);
  const commandFailures = [code, governance, guardian, paused, settlementOperator]
    .map((result) => result.failure)
    .filter((failure): failure is string => Boolean(failure));
  return {
    contractName: target.contractName,
    address: target.address,
    codePresent: code.stdout.trim().toLowerCase() !== "0x" && code.stdout.trim().length > 2,
    governance: parseAbiAddress(governance.stdout),
    guardian: parseAbiAddress(guardian.stdout),
    paused: parseAbiBool(paused.stdout),
    settlementOperator: target.expectedSettlementOperator ? parseAbiAddress(settlementOperator.stdout) : undefined,
    commandFailures: commandFailures.length > 0 ? commandFailures : undefined,
  };
}

function compareObservation(
  target: ContractCheckTarget,
  observation: Phase21BaseSepoliaPostDeployObservation,
): string[] {
  const failures: string[] = [];
  failures.push(...(observation.commandFailures ?? []));
  if (!observation.codePresent) failures.push(`${target.contractName}:bytecode_missing`);
  if (observation.governance !== target.expectedGovernance) failures.push(`${target.contractName}:governance_mismatch`);
  if (observation.guardian !== target.expectedGuardian) failures.push(`${target.contractName}:guardian_mismatch`);
  if (observation.paused !== false) failures.push(`${target.contractName}:paused_not_false`);
  if (
    target.expectedSettlementOperator &&
    observation.settlementOperator !== target.expectedSettlementOperator.toLowerCase()
  ) {
    failures.push(`${target.contractName}:settlement_operator_mismatch`);
  }
  return failures;
}

async function safeCast(
  exec: Phase21BaseSepoliaPostDeployIo["exec"],
  label: string,
  args: readonly string[],
): Promise<{ stdout: string; stderr: string; failure?: string }> {
  try {
    return await exec("cast", args);
  } catch (error) {
    return {
      stdout: "",
      stderr: "",
      failure: `${label}:cast_failed:${sanitizeFailureReason(error)}`,
    };
  }
}

function sanitizeFailureReason(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message
      .toLowerCase()
      .replace(/https?:\/\/\S+/g, "<redacted-url>")
      .replace(/[^a-z0-9:_-]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 96) || "unknown"
  );
}

function validateArtifact(artifact: Phase21BaseSepoliaDeploymentArtifact): string[] {
  const blockers: string[] = [];
  if (artifact.schemaVersion !== "phase21.base_sepolia_deployment_artifact.v1") {
    blockers.push("deployment_artifact_schema_invalid");
  }
  if (artifact.status !== "ready_for_source_verification") blockers.push("deployment_artifact_not_ready");
  if (artifact.chainId !== BASE_SEPOLIA_CHAIN_ID) blockers.push("base_sepolia_chain_id_required");
  if (!artifact.deploymentBlock || artifact.deploymentBlock <= 0) blockers.push("deployment_block_missing");
  if (!artifact.deploymentTransactionHash) blockers.push("deployment_transaction_hash_missing");
  for (const [label, address] of Object.entries({
    ...artifact.contractAddresses,
    governance: artifact.governance,
    guardian: artifact.guardian,
  })) {
    if (!ADDRESS_PATTERN.test(String(address))) blockers.push(`${snakeCase(label)}_invalid`);
  }
  return blockers;
}

function parseAbiAddress(value: string): string | undefined {
  const normalized = value.trim().toLowerCase();
  const direct = normalized.match(/^0x[a-f0-9]{40}$/)?.[0];
  if (direct) return direct;
  const word = normalized.match(/^0x[a-f0-9]{24}([a-f0-9]{40})$/)?.[1];
  return word ? `0x${word}` : undefined;
}

function parseAbiBool(value: string): boolean | undefined {
  const normalized = value.trim().toLowerCase();
  if (normalized === "true") return true;
  if (normalized === "false") return false;
  if (/^0x0{64}$/.test(normalized)) return false;
  if (/^0x0{63}1$/.test(normalized)) return true;
  return undefined;
}

function redactRpcUrl(rpcUrl: string): string {
  try {
    const url = new URL(rpcUrl);
    const auth = url.username || url.password ? "<redacted>@": "";
    const query =
      url.searchParams.size > 0
        ? `?${[...url.searchParams.keys()].map((key) => `${key}=<redacted>`).join("&")}`
        : "";
    return `${url.protocol}//${auth}${url.host}${url.pathname}${query}`;
  } catch {
    return "<redacted-rpc-url>";
  }
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: Partial<ParsedArgs> = { pretty: false, planOnly: false };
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
    if (arg === "--deployment-artifact") parsed.deploymentArtifactPath = value;
    else if (arg === "--rpc-url") parsed.rpcUrl = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.deploymentArtifactPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

async function readJsonFile<T>(io: Phase21BaseSepoliaPostDeployIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function snakeCase(value: string): string {
  return value.replace(/[A-Z]/g, (match) => `_${match.toLowerCase()}`);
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

const nodeIo: Phase21BaseSepoliaPostDeployIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  exec: async (command, args) => {
    const { stdout, stderr } = await execFileAsync(command, [...args], { encoding: "utf8" });
    return { stdout, stderr };
  },
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21BaseSepoliaPostDeployCheckCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
