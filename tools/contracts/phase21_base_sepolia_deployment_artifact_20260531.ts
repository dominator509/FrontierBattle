import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";

export interface Phase21RegistryDeploymentAddresses {
  universeRegistry: string;
  definitionRegistry: string;
  governanceProposalRegistry: string;
  settlementRegistry: string;
  titleRegistry: string;
  governance: string;
  guardian: string;
  chainId: number;
}

export interface Phase21BaseSepoliaDeploymentArtifactInput {
  deployment: Phase21RegistryDeploymentAddresses;
  deploymentBlock?: number;
  deploymentTransactionHash?: string;
  buildRef: string;
  generatedAtIso: string;
}

export interface Phase21SourceVerificationPlanEntry {
  contractName: string;
  contractPath: string;
  address: string;
  constructorArgs: readonly string[];
  command: "forge";
  commandArgsRedacted: readonly string[];
}

export interface Phase21BaseSepoliaDeploymentArtifact {
  schemaVersion: "phase21.base_sepolia_deployment_artifact.v1";
  authority: "deployment_address_capture_requires_chain_evidence";
  canonicalAuthority: false;
  status: "ready_for_source_verification" | "blocked";
  chainId: number;
  network: "base-sepolia";
  buildRef: string;
  generatedAtIso: string;
  deploymentBlock?: number;
  deploymentTransactionHash?: string;
  contractAddresses: {
    universeRegistry: string;
    definitionRegistry: string;
    governanceProposalRegistry: string;
    settlementRegistry: string;
    titleRegistry: string;
  };
  releaseManifestContractAddresses: {
    settlementRegistry: string;
    titleRegistry: string;
  };
  governance: string;
  guardian: string;
  sourceVerificationPlan: Phase21SourceVerificationPlanEntry[];
  artifactHash: string;
  checks: string[];
  blockers: string[];
  warnings: string[];
}

export interface Phase21BaseSepoliaDeploymentArtifactIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  deploymentPath: string;
  outputPath?: string;
  buildRef?: string;
  generatedAtIso?: string;
  pretty: boolean;
}

const BASE_SEPOLIA_CHAIN_ID = 84532;
const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const BYTES32_PATTERN = /^0x[a-fA-F0-9]{64}$/;
const USAGE = [
  "Usage: npm run contracts:deployment-artifact -- --deployment-json <deployment.json> [--build-ref <ref>] [--generated-at <iso>] [--out <artifact.json>] [--pretty]",
  "",
  "deployment.json must contain a DeployPhase07Registries Deployment object or { deployment, deploymentBlock, deploymentTransactionHash }.",
].join("\n");

export async function runPhase21BaseSepoliaDeploymentArtifactCli(
  args: readonly string[],
  io: Phase21BaseSepoliaDeploymentArtifactIo = nodeIo,
): Promise<Phase21BaseSepoliaDeploymentArtifact> {
  const parsed = parseArgs(args);
  const raw = await readJsonFile<Record<string, unknown>>(io, parsed.deploymentPath, "deployment");
  const deployment = normalizeDeploymentInput(raw);
  const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
    deployment,
    deploymentBlock: optionalNumber(raw.deploymentBlock),
    deploymentTransactionHash: optionalString(raw.deploymentTransactionHash),
    buildRef: parsed.buildRef ?? io.env.GITHUB_SHA ?? "local-uncommitted",
    generatedAtIso: parsed.generatedAtIso ?? new Date().toISOString(),
  });
  const json = `${JSON.stringify(artifact, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (artifact.status === "blocked") {
    io.stderr(`Phase 21 deployment artifact blocked: ${artifact.blockers.join(", ")}\n`);
  }
  return artifact;
}

export function buildPhase21BaseSepoliaDeploymentArtifact(
  input: Phase21BaseSepoliaDeploymentArtifactInput,
): Phase21BaseSepoliaDeploymentArtifact {
  const deployment = normalizeDeployment(input.deployment);
  const blockers = validateDeploymentInput(deployment, input);
  const checks: string[] = [];
  if (blockers.length === 0) {
    checks.push("base_sepolia_chain_id_confirmed");
    checks.push("registry_addresses_captured");
    checks.push("release_manifest_contract_addresses_ready");
    checks.push("source_verification_plan_ready");
  }

  const artifactWithoutHash: Omit<Phase21BaseSepoliaDeploymentArtifact, "artifactHash"> = {
    schemaVersion: "phase21.base_sepolia_deployment_artifact.v1",
    authority: "deployment_address_capture_requires_chain_evidence",
    canonicalAuthority: false,
    status: blockers.length === 0 ? "ready_for_source_verification" : "blocked",
    chainId: deployment.chainId,
    network: "base-sepolia",
    buildRef: input.buildRef,
    generatedAtIso: input.generatedAtIso,
    deploymentBlock: input.deploymentBlock,
    deploymentTransactionHash: input.deploymentTransactionHash?.toLowerCase(),
    contractAddresses: {
      universeRegistry: deployment.universeRegistry,
      definitionRegistry: deployment.definitionRegistry,
      governanceProposalRegistry: deployment.governanceProposalRegistry,
      settlementRegistry: deployment.settlementRegistry,
      titleRegistry: deployment.titleRegistry,
    },
    releaseManifestContractAddresses: {
      settlementRegistry: deployment.settlementRegistry,
      titleRegistry: deployment.titleRegistry,
    },
    governance: deployment.governance,
    guardian: deployment.guardian,
    sourceVerificationPlan: buildSourceVerificationPlan(deployment),
    checks,
    blockers: [...new Set(blockers)].sort(),
    warnings: ["deployment_artifact_is_not_chain_finality_or_source_verification_evidence"],
  };
  return {
    ...artifactWithoutHash,
    artifactHash: computePhase21BaseSepoliaDeploymentArtifactHash(artifactWithoutHash),
  };
}

export function computePhase21BaseSepoliaDeploymentArtifactHash(
  artifact: Phase21BaseSepoliaDeploymentArtifact | Omit<Phase21BaseSepoliaDeploymentArtifact, "artifactHash">,
): string {
  const { artifactHash: _artifactHash, ...payload } = artifact as Phase21BaseSepoliaDeploymentArtifact;
  return sha256Hash(payload);
}

function buildSourceVerificationPlan(
  deployment: Phase21RegistryDeploymentAddresses,
): Phase21SourceVerificationPlanEntry[] {
  return [
    verifyEntry("UniverseRegistry", "src/UniverseRegistry.sol:UniverseRegistry", deployment.universeRegistry, [
      deployment.governance,
      deployment.guardian,
    ]),
    verifyEntry("DefinitionRegistry", "src/DefinitionRegistry.sol:DefinitionRegistry", deployment.definitionRegistry, [
      deployment.governance,
      deployment.guardian,
    ]),
    verifyEntry(
      "GovernanceProposalRegistry",
      "src/GovernanceProposalRegistry.sol:GovernanceProposalRegistry",
      deployment.governanceProposalRegistry,
      [deployment.governance, deployment.guardian],
    ),
    verifyEntry("SettlementRegistry", "src/SettlementRegistry.sol:SettlementRegistry", deployment.settlementRegistry, [
      deployment.governance,
      deployment.guardian,
    ]),
    verifyEntry("TitleRegistry", "src/TitleRegistry.sol:TitleRegistry", deployment.titleRegistry, [
      deployment.governance,
      deployment.guardian,
      deployment.settlementRegistry,
    ]),
  ];
}

function verifyEntry(
  contractName: string,
  contractPath: string,
  address: string,
  constructorArgs: readonly string[],
): Phase21SourceVerificationPlanEntry {
  return {
    contractName,
    contractPath,
    address,
    constructorArgs,
    command: "forge",
    commandArgsRedacted: [
      "verify-contract",
      address,
      contractPath,
      "--chain",
      String(BASE_SEPOLIA_CHAIN_ID),
      "--constructor-args",
      "<abi-encoded-constructor-args>",
      "--etherscan-api-key",
      "<redacted-etherscan-api-key>",
      "--watch",
    ],
  };
}

function validateDeploymentInput(
  deployment: Phase21RegistryDeploymentAddresses,
  input: Phase21BaseSepoliaDeploymentArtifactInput,
): string[] {
  const blockers: string[] = [];
  if (deployment.chainId !== BASE_SEPOLIA_CHAIN_ID) blockers.push("base_sepolia_chain_id_required");
  for (const [key, value] of Object.entries(deployment)) {
    if (key === "chainId") continue;
    if (!ADDRESS_PATTERN.test(String(value))) blockers.push(`${snakeCase(key)}_invalid`);
  }
  const uniqueAddresses = new Set([
    deployment.universeRegistry,
    deployment.definitionRegistry,
    deployment.governanceProposalRegistry,
    deployment.settlementRegistry,
    deployment.titleRegistry,
  ]);
  if (uniqueAddresses.size !== 5) blockers.push("registry_addresses_must_be_unique");
  if (!input.buildRef) blockers.push("build_ref_missing");
  if (!Number.isInteger(input.deploymentBlock) || (input.deploymentBlock ?? 0) <= 0) {
    blockers.push("deployment_block_missing");
  }
  if (!input.deploymentTransactionHash || !BYTES32_PATTERN.test(input.deploymentTransactionHash)) {
    blockers.push("deployment_transaction_hash_missing");
  }
  if (Number.isNaN(Date.parse(input.generatedAtIso))) blockers.push("generated_at_invalid");
  return blockers;
}

function normalizeDeploymentInput(raw: Record<string, unknown>): Phase21RegistryDeploymentAddresses {
  const candidate = isRecord(raw.deployment) ? raw.deployment : raw;
  return normalizeDeployment(candidate as unknown as Phase21RegistryDeploymentAddresses);
}

function normalizeDeployment(deployment: Phase21RegistryDeploymentAddresses): Phase21RegistryDeploymentAddresses {
  return {
    universeRegistry: String(deployment.universeRegistry ?? "").toLowerCase(),
    definitionRegistry: String(deployment.definitionRegistry ?? "").toLowerCase(),
    governanceProposalRegistry: String(deployment.governanceProposalRegistry ?? "").toLowerCase(),
    settlementRegistry: String(deployment.settlementRegistry ?? "").toLowerCase(),
    titleRegistry: String(deployment.titleRegistry ?? "").toLowerCase(),
    governance: String(deployment.governance ?? "").toLowerCase(),
    guardian: String(deployment.guardian ?? "").toLowerCase(),
    chainId: Number(deployment.chainId),
  };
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
    if (arg === "--deployment-json") parsed.deploymentPath = value;
    else if (arg === "--out") parsed.outputPath = value;
    else if (arg === "--build-ref") parsed.buildRef = value;
    else if (arg === "--generated-at") parsed.generatedAtIso = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.deploymentPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

async function readJsonFile<T>(io: Phase21BaseSepoliaDeploymentArtifactIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function optionalNumber(value: unknown): number | undefined {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function snakeCase(value: string): string {
  return value.replace(/[A-Z]/g, (match) => `_${match.toLowerCase()}`);
}

function sha256Hash(value: unknown): string {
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

class CliUsageError extends Error {}

const nodeIo: Phase21BaseSepoliaDeploymentArtifactIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21BaseSepoliaDeploymentArtifactCli(process.argv.slice(2)).then(
    (artifact) => {
      process.exitCode = artifact.status === "blocked" ? 2 : 0;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
