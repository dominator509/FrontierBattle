import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import {
  computePhase21BaseSepoliaDeploymentArtifactHash,
  type Phase21BaseSepoliaDeploymentArtifact,
} from "./phase21_base_sepolia_deployment_artifact_20260531";
import {
  computePhase21BaseSepoliaPostDeployReportHash,
  type Phase21BaseSepoliaPostDeployReport,
} from "./phase21_base_sepolia_post_deploy_check_20260531";
import {
  computePhase21BaseSepoliaSourceVerificationReportHash,
  type Phase21BaseSepoliaSourceVerificationReport,
} from "./phase21_base_sepolia_source_verification_cli_20260531";

export interface Phase21ContractDeploymentEvidenceAuditInput {
  deploymentArtifact: Phase21BaseSepoliaDeploymentArtifact;
  postDeployReport: Phase21BaseSepoliaPostDeployReport;
  sourceVerificationReport: Phase21BaseSepoliaSourceVerificationReport;
}

export interface Phase21ContractDeploymentEvidenceAuditReport {
  schemaVersion: "phase21.contract_deployment_evidence_audit.v1";
  authority: "non_canonical_contract_deployment_evidence_audit";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  status: "passed" | "failed";
  chainId: 84532;
  network: "base-sepolia";
  deploymentArtifactHash: string;
  deploymentBlock?: number;
  deploymentTransactionHash?: string;
  auditedContractCount: number;
  verifiedContractCount: number;
  postDeployObservationCount: number;
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
  auditHash?: string;
}

export interface Phase21ContractDeploymentEvidenceAuditIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  deploymentArtifactPath: string;
  postDeployReportPath: string;
  sourceVerificationReportPath: string;
  outputPath?: string;
  pretty: boolean;
}

const BASE_SEPOLIA_CHAIN_ID = 84532;
const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const BYTES32_PATTERN = /^0x[a-fA-F0-9]{64}$/;
const REQUIRED_CONTRACTS = [
  "UniverseRegistry",
  "DefinitionRegistry",
  "GovernanceProposalRegistry",
  "SettlementRegistry",
  "TitleRegistry",
] as const;

const USAGE = [
  "Usage: npm run contracts:deployment-evidence-audit -- --deployment-artifact <artifact.json> --post-deploy <post-deploy.json> --source-verification <source-verification.json> [--out <audit.json>] [--pretty]",
  "",
  "Audits local Base Sepolia deployment/source/post-deploy evidence consistency. This is not mainnet, audit, or release approval evidence.",
].join("\n");

export async function runPhase21ContractDeploymentEvidenceAuditCli(
  args: readonly string[],
  io: Phase21ContractDeploymentEvidenceAuditIo = nodeIo,
): Promise<Phase21ContractDeploymentEvidenceAuditReport> {
  const parsed = parseArgs(args);
  const deploymentArtifact = await readJsonFile<Phase21BaseSepoliaDeploymentArtifact>(
    io,
    parsed.deploymentArtifactPath,
    "deployment artifact",
  );
  const postDeployReport = await readJsonFile<Phase21BaseSepoliaPostDeployReport>(
    io,
    parsed.postDeployReportPath,
    "post-deploy report",
  );
  const sourceVerificationReport = await readJsonFile<Phase21BaseSepoliaSourceVerificationReport>(
    io,
    parsed.sourceVerificationReportPath,
    "source verification report",
  );
  const report = evaluatePhase21ContractDeploymentEvidenceAudit({
    deploymentArtifact,
    postDeployReport,
    sourceVerificationReport,
  });
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "passed") {
    io.stderr(`Phase 21 contract deployment evidence audit failed: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export function evaluatePhase21ContractDeploymentEvidenceAudit(
  input: Phase21ContractDeploymentEvidenceAuditInput,
): Phase21ContractDeploymentEvidenceAuditReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const artifact = input.deploymentArtifact;
  const postDeploy = input.postDeployReport;
  const sourceVerification = input.sourceVerificationReport;

  if (artifact.schemaVersion !== "phase21.base_sepolia_deployment_artifact.v1") {
    blockers.push("deployment_artifact_schema_invalid");
  }
  if (postDeploy.schemaVersion !== "phase21.base_sepolia_post_deploy_check.v1") {
    blockers.push("post_deploy_report_schema_invalid");
  }
  if (sourceVerification.schemaVersion !== "phase21.base_sepolia_source_verification.v1") {
    blockers.push("source_verification_report_schema_invalid");
  }

  if (artifact.status === "ready_for_source_verification") checks.push("deployment_artifact_ready");
  else blockers.push("deployment_artifact_not_ready");
  if (postDeploy.status === "passed") checks.push("post_deploy_report_passed");
  else blockers.push("post_deploy_report_not_passed");
  if (sourceVerification.status === "verified") checks.push("source_verification_report_verified");
  else blockers.push("source_verification_report_not_verified");

  if (artifact.artifactHash === computePhase21BaseSepoliaDeploymentArtifactHash(artifact)) {
    checks.push("deployment_artifact_hash_verified");
  } else {
    blockers.push("deployment_artifact_hash_mismatch");
  }
  if (postDeploy.reportHash === computePhase21BaseSepoliaPostDeployReportHash(postDeploy)) {
    checks.push("post_deploy_report_hash_verified");
  } else {
    blockers.push("post_deploy_report_hash_mismatch");
  }
  if (sourceVerification.reportHash === computePhase21BaseSepoliaSourceVerificationReportHash(sourceVerification)) {
    checks.push("source_verification_report_hash_verified");
  } else {
    blockers.push("source_verification_report_hash_mismatch");
  }

  if (artifact.chainId === BASE_SEPOLIA_CHAIN_ID && postDeploy.chainId === BASE_SEPOLIA_CHAIN_ID && sourceVerification.chainId === BASE_SEPOLIA_CHAIN_ID) {
    checks.push("base_sepolia_chain_id_consistent");
  } else {
    blockers.push("base_sepolia_chain_id_mismatch");
  }

  if (artifact.network === "base-sepolia" && postDeploy.network === "base-sepolia" && sourceVerification.network === "base-sepolia") {
    checks.push("base_sepolia_network_consistent");
  } else {
    blockers.push("base_sepolia_network_mismatch");
  }

  if (postDeploy.deploymentArtifactHash === artifact.artifactHash && sourceVerification.deploymentArtifactHash === artifact.artifactHash) {
    checks.push("deployment_artifact_hash_bound_to_reports");
  } else {
    blockers.push("deployment_artifact_hash_mismatch");
  }

  if (
    artifact.deploymentBlock &&
    artifact.deploymentBlock === postDeploy.deploymentBlock &&
    artifact.deploymentBlock === sourceVerification.deploymentBlock
  ) {
    checks.push("deployment_block_consistent");
  } else {
    blockers.push("deployment_block_mismatch");
  }

  if (
    artifact.deploymentTransactionHash &&
    BYTES32_PATTERN.test(artifact.deploymentTransactionHash) &&
    artifact.deploymentTransactionHash === postDeploy.deploymentTransactionHash &&
    artifact.deploymentTransactionHash === sourceVerification.deploymentTransactionHash
  ) {
    checks.push("deployment_transaction_hash_consistent");
  } else {
    blockers.push("deployment_transaction_hash_mismatch");
  }

  const expected = expectedContractMap(artifact);
  const sourceNames = new Set(sourceVerification.results.map((result) => result.contractName));
  const observationNames = new Set(postDeploy.observations.map((observation) => observation.contractName));
  for (const contractName of REQUIRED_CONTRACTS) {
    const expectedAddress = expected.get(contractName);
    const sourceResult = sourceVerification.results.find((result) => result.contractName === contractName);
    const observation = postDeploy.observations.find((item) => item.contractName === contractName);
    const plan = artifact.sourceVerificationPlan.find((entry) => entry.contractName === contractName);
    if (!expectedAddress || !ADDRESS_PATTERN.test(expectedAddress)) blockers.push(`${contractName}:artifact_address_missing`);
    if (!sourceResult || sourceResult.address !== expectedAddress) blockers.push(`${contractName}:source_verification_address_mismatch`);
    if (!observation || observation.address !== expectedAddress) blockers.push(`${contractName}:post_deploy_address_mismatch`);
    if (!plan || sourceResult?.constructorArgsEncoded !== encodeConstructorArgs(plan?.constructorArgs ?? [])) {
      blockers.push(`${contractName}:constructor_args_mismatch`);
    }
    if (sourceResult?.status !== "verified" || sourceResult.executed !== true) {
      blockers.push(`${contractName}:source_not_verified`);
    }
    if (observation?.codePresent !== true) blockers.push(`${contractName}:bytecode_not_observed`);
  }
  if (REQUIRED_CONTRACTS.every((contractName) => sourceNames.has(contractName) && observationNames.has(contractName))) {
    checks.push("required_contracts_audited");
  }

  if (sourceVerification.verifiedContractCount === REQUIRED_CONTRACTS.length) checks.push("all_contracts_source_verified");
  else blockers.push("verified_contract_count_mismatch");
  if (postDeploy.observations.length === REQUIRED_CONTRACTS.length) checks.push("all_contracts_observed_post_deploy");
  else blockers.push("post_deploy_observation_count_mismatch");

  if (
    artifact.canonicalAuthority === false &&
    postDeploy.canonicalAuthority === false &&
    sourceVerification.canonicalAuthority === false
  ) {
    checks.push("reports_do_not_claim_canonical_authority");
  } else {
    blockers.push("canonical_authority_claimed");
  }

  if (jsonHasRawSecretMaterial({ artifact, postDeploy, sourceVerification })) blockers.push("raw_secret_material_present");
  else checks.push("reports_have_no_raw_secret_material");

  const uniqueBlockers = [...new Set(blockers)].sort();
  const uniqueChecks = [...new Set(checks)].sort();
  const baseReport: Omit<Phase21ContractDeploymentEvidenceAuditReport, "reportHash" | "auditHash"> = {
    schemaVersion: "phase21.contract_deployment_evidence_audit.v1",
    authority: "non_canonical_contract_deployment_evidence_audit",
    canonicalAuthority: false,
    settlementAuthority: false,
    releaseApprovalAuthority: false,
    status: uniqueBlockers.length === 0 ? "passed" : "failed",
    chainId: BASE_SEPOLIA_CHAIN_ID,
    network: "base-sepolia",
    deploymentArtifactHash: artifact.artifactHash,
    deploymentBlock: artifact.deploymentBlock,
    deploymentTransactionHash: artifact.deploymentTransactionHash,
    auditedContractCount: REQUIRED_CONTRACTS.length,
    verifiedContractCount: sourceVerification.verifiedContractCount ?? 0,
    postDeployObservationCount: postDeploy.observations?.length ?? 0,
    checks: uniqueChecks,
    blockers: uniqueBlockers,
    warnings: [
      "contract_deployment_evidence_audit_is_base_sepolia_testnet_evidence_only",
      "contract_deployment_evidence_audit_is_not_mainnet_audit_timelock_or_release_approval",
    ],
  };
  return finalizePhase21ContractDeploymentEvidenceAuditReport(
    uniqueBlockers.length === 0 ? { ...baseReport, auditHash: sha256Hash(baseReport) } : baseReport,
  );
}

export function computePhase21ContractDeploymentEvidenceAuditReportHash(
  report:
    | Phase21ContractDeploymentEvidenceAuditReport
    | Omit<Phase21ContractDeploymentEvidenceAuditReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21ContractDeploymentEvidenceAuditReport>;
  delete payload.reportHash;
  return sha256Hash(payload);
}

function finalizePhase21ContractDeploymentEvidenceAuditReport(
  report: Omit<Phase21ContractDeploymentEvidenceAuditReport, "reportHash">,
): Phase21ContractDeploymentEvidenceAuditReport {
  return {
    ...report,
    reportHash: computePhase21ContractDeploymentEvidenceAuditReportHash(report),
  };
}

function expectedContractMap(artifact: Phase21BaseSepoliaDeploymentArtifact): Map<string, string> {
  return new Map([
    ["UniverseRegistry", artifact.contractAddresses?.universeRegistry],
    ["DefinitionRegistry", artifact.contractAddresses?.definitionRegistry],
    ["GovernanceProposalRegistry", artifact.contractAddresses?.governanceProposalRegistry],
    ["SettlementRegistry", artifact.contractAddresses?.settlementRegistry],
    ["TitleRegistry", artifact.contractAddresses?.titleRegistry],
  ]);
}

function encodeConstructorArgs(args: readonly string[]): string {
  return `0x${args.map((arg) => arg.toLowerCase().replace(/^0x/, "").padStart(64, "0")).join("")}`;
}

function jsonHasRawSecretMaterial(value: unknown): boolean {
  const serialized = JSON.stringify(value).toLowerCase();
  return (
    serialized.includes("basescan-secret") ||
    serialized.includes("etherscan-secret") ||
    serialized.includes("user:secret") ||
    serialized.includes("apikey=secret") ||
    serialized.includes("private_key=")
  );
}

function sha256Hash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex")}`;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, item]) => item !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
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
    else if (arg === "--post-deploy") parsed.postDeployReportPath = value;
    else if (arg === "--source-verification") parsed.sourceVerificationReportPath = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.deploymentArtifactPath || !parsed.postDeployReportPath || !parsed.sourceVerificationReportPath) {
    throw new CliUsageError(USAGE);
  }
  return parsed as ParsedArgs;
}

async function readJsonFile<T>(io: Phase21ContractDeploymentEvidenceAuditIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

class CliUsageError extends Error {}

const nodeIo: Phase21ContractDeploymentEvidenceAuditIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21ContractDeploymentEvidenceAuditCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "passed" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
