import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import type {
  Phase21BaseSepoliaDeploymentArtifact,
  Phase21SourceVerificationPlanEntry,
} from "./phase21_base_sepolia_deployment_artifact_20260531";

export interface Phase21SourceVerificationResult {
  contractName: string;
  address: string;
  contractPath: string;
  constructorArgsEncoded: string;
  executed: boolean;
  status: "verified" | "failed" | "blocked" | "planned";
  stdout: string;
  stderr: string;
  command: "forge";
  commandArgsRedacted: readonly string[];
}

export interface Phase21BaseSepoliaSourceVerificationReport {
  schemaVersion: "phase21.base_sepolia_source_verification.v1";
  authority: "external_explorer_source_verification";
  canonicalAuthority: false;
  status: "verified" | "failed" | "blocked" | "planned";
  chainId: number;
  network: "base-sepolia";
  deploymentArtifactHash: string;
  deploymentBlock?: number;
  deploymentTransactionHash?: string;
  verifiedContractCount: number;
  plannedContractCount: number;
  results: Phase21SourceVerificationResult[];
  blockers: string[];
  failures: string[];
  warnings: string[];
  reportHash: string;
}

export interface Phase21BaseSepoliaSourceVerificationIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  exec(command: string, args: readonly string[]): Promise<{ stdout: string; stderr: string }>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  deploymentArtifactPath: string;
  apiKey?: string;
  outputPath?: string;
  pretty: boolean;
  planOnly: boolean;
}

const execFileAsync = promisify(execFile);
const BASE_SEPOLIA_CHAIN_ID = 84532;
const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const USAGE = [
  "Usage: npm run contracts:verify-source -- --deployment-artifact <artifact.json> [--etherscan-api-key <key>] [--out <report.json>] [--plan-only] [--pretty]",
  "",
  "Environment fallback:",
  "  BASESCAN_API_KEY or ETHERSCAN_API_KEY",
].join("\n");

export function computePhase21BaseSepoliaSourceVerificationReportHash(
  report:
    | Phase21BaseSepoliaSourceVerificationReport
    | Omit<Phase21BaseSepoliaSourceVerificationReport, "reportHash">,
): string {
  const payload = { ...report } as Record<string, unknown>;
  delete payload.reportHash;
  return hashJsonRecord(payload);
}

export async function runPhase21BaseSepoliaSourceVerificationCli(
  args: readonly string[],
  io: Phase21BaseSepoliaSourceVerificationIo = nodeIo,
): Promise<Phase21BaseSepoliaSourceVerificationReport> {
  const parsed = parseArgs(args);
  const artifact = await readJsonFile<Phase21BaseSepoliaDeploymentArtifact>(
    io,
    parsed.deploymentArtifactPath,
    "deployment artifact",
  );
  const apiKey = parsed.apiKey ?? io.env.BASESCAN_API_KEY ?? io.env.ETHERSCAN_API_KEY;
  const report = await buildPhase21BaseSepoliaSourceVerificationReport(artifact, {
    apiKey,
    planOnly: parsed.planOnly,
    exec: io.exec,
  });
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status === "blocked" || report.status === "failed") {
    io.stderr(`Phase 21 Base Sepolia source verification ${report.status}: ${[...report.blockers, ...report.failures].join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21BaseSepoliaSourceVerificationReport(
  artifact: Phase21BaseSepoliaDeploymentArtifact,
  options: {
    apiKey?: string;
    planOnly?: boolean;
    exec: Phase21BaseSepoliaSourceVerificationIo["exec"];
  },
): Promise<Phase21BaseSepoliaSourceVerificationReport> {
  const blockers = validateArtifact(artifact);
  if (!options.apiKey && !options.planOnly) blockers.push("etherscan_api_key_missing");
  const results = artifact.sourceVerificationPlan.map((entry) =>
    buildBlockedOrPlannedResult(entry, options.planOnly ? "planned" : "blocked"),
  );

  if (blockers.length === 0 && !options.planOnly) {
    for (let index = 0; index < artifact.sourceVerificationPlan.length; index++) {
      const entry = artifact.sourceVerificationPlan[index];
      const args = buildForgeVerifyArgs(entry, options.apiKey!);
      try {
        const { stdout, stderr } = await options.exec("forge", args);
        const verified = outputLooksVerified(stdout, stderr);
        results[index] = {
          contractName: entry.contractName,
          address: entry.address,
          contractPath: entry.contractPath,
          constructorArgsEncoded: encodeConstructorArgs(entry.constructorArgs),
          executed: true,
          status: verified ? "verified" : "failed",
          stdout: redactSourceVerificationOutput(stdout, options.apiKey!),
          stderr: redactSourceVerificationOutput(stderr, options.apiKey!),
          command: "forge",
          commandArgsRedacted: redactForgeArgs(args),
        };
      } catch (error) {
        const stdout = extractExecErrorText(error, "stdout");
        const stderr = extractExecErrorText(error, "stderr") || (error instanceof Error ? error.message : String(error));
        results[index] = {
          contractName: entry.contractName,
          address: entry.address,
          contractPath: entry.contractPath,
          constructorArgsEncoded: encodeConstructorArgs(entry.constructorArgs),
          executed: true,
          status: "failed",
          stdout: redactSourceVerificationOutput(stdout, options.apiKey!),
          stderr: redactSourceVerificationOutput(stderr, options.apiKey!),
          command: "forge",
          commandArgsRedacted: redactForgeArgs(args),
        };
      }
    }
  }

  const failures = results
    .filter((result) => result.status === "failed")
    .map((result) => `${result.contractName}:source_verification_failed`)
    .sort();
  const dedupedBlockers = [...new Set(blockers)].sort();
  const verifiedContractCount = results.filter((result) => result.status === "verified").length;
  const status = options.planOnly
    ? dedupedBlockers.length > 0
      ? "blocked"
      : "planned"
    : dedupedBlockers.length > 0
      ? "blocked"
      : failures.length > 0
        ? "failed"
        : "verified";

  const report: Omit<Phase21BaseSepoliaSourceVerificationReport, "reportHash"> = {
    schemaVersion: "phase21.base_sepolia_source_verification.v1",
    authority: "external_explorer_source_verification",
    canonicalAuthority: false,
    status,
    chainId: BASE_SEPOLIA_CHAIN_ID,
    network: "base-sepolia",
    deploymentArtifactHash: artifact.artifactHash,
    deploymentBlock: artifact.deploymentBlock,
    deploymentTransactionHash: artifact.deploymentTransactionHash,
    verifiedContractCount,
    plannedContractCount: results.length,
    results,
    blockers: dedupedBlockers,
    failures,
    warnings: ["source_verification_report_is_not_audit_or_mainnet_deployment_approval"],
  };
  return {
    ...report,
    reportHash: computePhase21BaseSepoliaSourceVerificationReportHash(report),
  };
}

function buildBlockedOrPlannedResult(
  entry: Phase21SourceVerificationPlanEntry,
  status: "blocked" | "planned",
): Phase21SourceVerificationResult {
  const args = buildForgeVerifyArgs(entry, "<missing-etherscan-api-key>");
  return {
    contractName: entry.contractName,
    address: entry.address,
    contractPath: entry.contractPath,
    constructorArgsEncoded: encodeConstructorArgs(entry.constructorArgs),
    executed: false,
    status,
    stdout: "",
    stderr: "",
    command: "forge",
    commandArgsRedacted: redactForgeArgs(args),
  };
}

function buildForgeVerifyArgs(entry: Phase21SourceVerificationPlanEntry, apiKey: string): string[] {
  return [
    "verify-contract",
    entry.address,
    entry.contractPath,
    "--chain",
    String(BASE_SEPOLIA_CHAIN_ID),
    "--constructor-args",
    encodeConstructorArgs(entry.constructorArgs),
    "--etherscan-api-key",
    apiKey,
    "--watch",
  ];
}

function encodeConstructorArgs(args: readonly string[]): string {
  return `0x${args.map((arg) => encodeAddress(arg)).join("")}`;
}

function encodeAddress(address: string): string {
  if (!ADDRESS_PATTERN.test(address)) throw new Error(`Invalid constructor address: ${address}`);
  return address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
}

function redactForgeArgs(args: readonly string[]): readonly string[] {
  return args.map((arg, index) => {
    if (args[index - 1] === "--etherscan-api-key") return "<redacted-etherscan-api-key>";
    return arg;
  });
}

function redactSourceVerificationOutput(text: string, apiKey: string): string {
  return text
    .replaceAll(apiKey, "<redacted-etherscan-api-key>")
    .replace(/--etherscan-api-key\s+\S+/g, "--etherscan-api-key <redacted-etherscan-api-key>")
    .replace(/https?:\/\/\S+/g, "<redacted-url>");
}

function extractExecErrorText(error: unknown, field: "stdout" | "stderr"): string {
  if (error && typeof error === "object" && field in error) {
    const value = (error as Record<string, unknown>)[field];
    return typeof value === "string" ? value : "";
  }
  return "";
}

function outputLooksVerified(stdout: string, stderr: string): boolean {
  const combined = `${stdout}\n${stderr}`.toLowerCase();
  return combined.includes("verified") || combined.includes("already verified") || combined.includes("pass - verified");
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
  if (!Array.isArray(artifact.sourceVerificationPlan) || artifact.sourceVerificationPlan.length !== 5) {
    blockers.push("source_verification_plan_incomplete");
  }
  return blockers;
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
    else if (arg === "--etherscan-api-key") parsed.apiKey = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.deploymentArtifactPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

async function readJsonFile<T>(io: Phase21BaseSepoliaSourceVerificationIo, path: string, label: string): Promise<T> {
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

const nodeIo: Phase21BaseSepoliaSourceVerificationIo = {
  readText: (path) => readFile(path, "utf8"),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  exec: async (command, args) => {
    const { stdout, stderr } = await execFileAsync(command, [...args], {
      cwd: "chain/contracts",
      encoding: "utf8",
    });
    return { stdout, stderr };
  },
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  env: process.env,
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21BaseSepoliaSourceVerificationCli(process.argv.slice(2)).then(
    (report) => {
      process.exitCode = report.status === "verified" || report.status === "planned" ? 0 : 2;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
