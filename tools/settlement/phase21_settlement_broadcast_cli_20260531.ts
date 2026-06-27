import { readFile, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";
import type { Phase21OnChainSettlementPackage } from "./phase21_on_chain_settlement_package_20260531";
import {
  computePhase21SettlementValidatorDecisionHash,
  type Phase21SettlementValidatorDecision,
} from "./phase21_settlement_validator_service_20260531";

export type Phase21SettlementBroadcastMode = "dry-run" | "base-sepolia";

export interface Phase21SettlementBroadcastReceipt {
  schemaVersion: "phase21.settlement_broadcast_receipt.v1";
  authority: "settlement_registry_transaction_execution";
  canonicalAuthority: false;
  reportHash: string;
  mode: Phase21SettlementBroadcastMode;
  chainId: number;
  settlementRegistryAddress: string;
  settlementPackageHash: string;
  validatorDecisionHash: string;
  method: "recordSettlement";
  command: "cast";
  commandArgsRedacted: string[];
  executed: boolean;
  status: "simulated" | "submitted" | "blocked";
  stdout: string;
  stderr: string;
  blockers: string[];
}

export interface Phase21SettlementBroadcastIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  exec(command: string, args: readonly string[]): Promise<{ stdout: string; stderr: string }>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  packagePath: string;
  decisionPath: string;
  mode: Phase21SettlementBroadcastMode;
  outputPath?: string;
  rpcUrl?: string;
  privateKey?: string;
  from?: string;
  pretty: boolean;
  planOnly: boolean;
}

const execFileAsync = promisify(execFile);
const BASE_SEPOLIA_CHAIN_ID = 84532;
const RECORD_SETTLEMENT_SIGNATURE =
  "recordSettlement((uint8,bytes32,bytes32,bytes32,bytes32,bytes32,bytes32,bytes32,bytes32,bytes32,address[],address,string,bytes32),(address,bytes32,int256,bytes32)[])";
const USAGE = [
  "Usage: npm run settlement:broadcast -- --package <package.json> --decision <decision.json> --mode <dry-run|base-sepolia> [--out <receipt.json>] [--rpc-url <url>] [--private-key <key>] [--from <address>] [--plan-only] [--pretty]",
  "",
  "Environment fallbacks:",
  "  BASE_SEPOLIA_RPC_URL or RPC_URL",
  "  DEPLOYER_PRIVATE_KEY or VALIDATOR_PRIVATE_KEY",
].join("\n");

export async function runPhase21SettlementBroadcastCli(
  args: readonly string[],
  io: Phase21SettlementBroadcastIo = nodeIo,
): Promise<Phase21SettlementBroadcastReceipt> {
  const parsed = parseArgs(args);
  const [settlementPackage, decision] = await Promise.all([
    readJsonFile<Phase21OnChainSettlementPackage>(io, parsed.packagePath, "settlement package"),
    readJsonFile<Phase21SettlementValidatorDecision>(io, parsed.decisionPath, "validator decision"),
  ]);
  const blockers = validateBroadcastInputs(settlementPackage, decision, parsed.mode);
  const castArgs = buildCastArgs(settlementPackage, decision, parsed, io.env, blockers);
  const commandArgsRedacted = redactCastArgs(castArgs);

  let stdout = "";
  let stderr = "";
  let executed = false;
  if (blockers.length === 0 && !parsed.planOnly) {
    const result = await io.exec("cast", castArgs);
    stdout = result.stdout;
    stderr = result.stderr;
    executed = true;
  }

  const receipt = finalizePhase21SettlementBroadcastReceipt({
    schemaVersion: "phase21.settlement_broadcast_receipt.v1",
    authority: "settlement_registry_transaction_execution",
    canonicalAuthority: false,
    mode: parsed.mode,
    chainId: settlementPackage.chainId,
    settlementRegistryAddress: settlementPackage.settlementRegistryAddress,
    settlementPackageHash: settlementPackage.exports.settlementPackageHash,
    validatorDecisionHash: decision.validatorAttestationHash,
    method: "recordSettlement",
    command: "cast",
    commandArgsRedacted,
    executed,
    status: blockers.length > 0 ? "blocked" : parsed.mode === "dry-run" ? "simulated" : "submitted",
    stdout,
    stderr,
    blockers,
  });
  const json = `${JSON.stringify(receipt, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (receipt.status === "blocked") io.stderr(`Phase 21 settlement broadcast blocked: ${blockers.join(", ")}\n`);
  return receipt;
}

function finalizePhase21SettlementBroadcastReceipt(
  receipt: Omit<Phase21SettlementBroadcastReceipt, "reportHash">,
): Phase21SettlementBroadcastReceipt {
  return {
    ...receipt,
    reportHash: computePhase21SettlementBroadcastReceiptHash(receipt),
  };
}

export function computePhase21SettlementBroadcastReceiptHash(
  receipt: Phase21SettlementBroadcastReceipt | Omit<Phase21SettlementBroadcastReceipt, "reportHash">,
): string {
  const payload = { ...receipt } as Record<string, unknown>;
  delete payload.reportHash;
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

function validateBroadcastInputs(
  settlementPackage: Phase21OnChainSettlementPackage,
  decision: Phase21SettlementValidatorDecision,
  mode: Phase21SettlementBroadcastMode,
): string[] {
  const blockers: string[] = [];
  if (settlementPackage.schemaVersion !== "phase21.on_chain_settlement_package.v1") blockers.push("settlement_package_schema_invalid");
  if (!settlementPackage.readyForBroadcast) blockers.push("settlement_package_not_ready_for_broadcast");
  if (settlementPackage.contractCall.method !== "recordSettlement") blockers.push("settlement_contract_method_invalid");
  if (settlementPackage.contractCall.target !== settlementPackage.settlementRegistryAddress) blockers.push("settlement_contract_target_mismatch");
  if (decision.schemaVersion !== "phase21.settlement_validator_decision.v1") blockers.push("validator_decision_schema_invalid");
  if (!decision.broadcastAllowed || decision.status !== "approved_for_broadcast") blockers.push(`validator_decision_not_approved:${decision.status}`);
  if (decision.validatorAttestationHash !== computePhase21SettlementValidatorDecisionHash(decision)) {
    blockers.push("validator_decision_attestation_hash_mismatch");
  }
  if (decision.settlementPackageHash !== settlementPackage.exports.settlementPackageHash) blockers.push("validator_decision_package_hash_mismatch");
  if (decision.sessionId !== settlementPackage.settlementInput.sessionId) blockers.push("validator_decision_session_mismatch");
  if (decision.settlementRegistryAddress !== settlementPackage.settlementRegistryAddress) blockers.push("validator_decision_registry_mismatch");
  if (decision.validatorAddress !== settlementPackage.settlementInput.validator) blockers.push("validator_decision_validator_mismatch");
  if (mode === "base-sepolia" && settlementPackage.chainId !== BASE_SEPOLIA_CHAIN_ID) blockers.push("base_sepolia_chain_id_required");
  return [...new Set(blockers)].sort();
}

function buildCastArgs(
  settlementPackage: Phase21OnChainSettlementPackage,
  decision: Phase21SettlementValidatorDecision,
  parsed: ParsedArgs,
  env: Record<string, string | undefined>,
  blockers: string[],
): string[] {
  const rpcUrl = parsed.rpcUrl ?? env.BASE_SEPOLIA_RPC_URL ?? env.RPC_URL;
  if (!rpcUrl) blockers.push("rpc_url_missing");
  const inputArg = formatSettlementInputArg(settlementPackage);
  const deltasArg = formatBalanceDeltasArg(settlementPackage);
  if (parsed.mode === "dry-run") {
    const from = parsed.from ?? decision.validatorAddress;
    return [
      "call",
      settlementPackage.settlementRegistryAddress,
      RECORD_SETTLEMENT_SIGNATURE,
      inputArg,
      deltasArg,
      "--rpc-url",
      rpcUrl ?? "<missing-rpc-url>",
      "--from",
      from,
    ];
  }

  const privateKey = parsed.privateKey ?? env.DEPLOYER_PRIVATE_KEY ?? env.VALIDATOR_PRIVATE_KEY;
  if (!privateKey) blockers.push("private_key_missing_for_base_sepolia_broadcast");
  return [
    "send",
    settlementPackage.settlementRegistryAddress,
    RECORD_SETTLEMENT_SIGNATURE,
    inputArg,
    deltasArg,
    "--rpc-url",
    rpcUrl ?? "<missing-rpc-url>",
    "--private-key",
    privateKey ?? "<missing-private-key>",
    "--chain",
    String(BASE_SEPOLIA_CHAIN_ID),
  ];
}

function formatSettlementInputArg(settlementPackage: Phase21OnChainSettlementPackage): string {
  const input = settlementPackage.settlementInput;
  return `(${[
    input.kind,
    input.sessionId,
    input.rulesetHash,
    input.preStateHash,
    input.commandLogHash,
    input.replayHash,
    input.resultHash,
    input.rewardRoot,
    input.finalBalanceRoot,
    input.validatorEvidenceHash,
    `[${input.participants.join(",")}]`,
    input.validator,
    JSON.stringify(input.evidenceUri),
    input.salt,
  ].join(",")})`;
}

function formatBalanceDeltasArg(settlementPackage: Phase21OnChainSettlementPackage): string {
  return `[${settlementPackage.balanceDeltas
    .map((delta) => `(${delta.account},${delta.assetId},${delta.amount},${delta.reasonHash})`)
    .join(",")}]`;
}

function redactCastArgs(args: readonly string[]): string[] {
  return args.map((arg, index) => (args[index - 1] === "--private-key" ? "<redacted-private-key>" : arg));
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
    if (arg === "--package") parsed.packagePath = value;
    else if (arg === "--decision") parsed.decisionPath = value;
    else if (arg === "--mode") parsed.mode = parseMode(value);
    else if (arg === "--out") parsed.outputPath = value;
    else if (arg === "--rpc-url") parsed.rpcUrl = value;
    else if (arg === "--private-key") parsed.privateKey = value;
    else if (arg === "--from") parsed.from = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.packagePath || !parsed.decisionPath || !parsed.mode) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

function parseMode(value: string): Phase21SettlementBroadcastMode {
  if (value === "dry-run" || value === "base-sepolia") return value;
  throw new CliUsageError(`Invalid mode: ${value}\n\n${USAGE}`);
}

async function readJsonFile<T>(io: Phase21SettlementBroadcastIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

class CliUsageError extends Error {}

const nodeIo: Phase21SettlementBroadcastIo = {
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
  runPhase21SettlementBroadcastCli(process.argv.slice(2)).then(
    (receipt) => {
      process.exitCode = receipt.status === "blocked" ? 2 : 0;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
