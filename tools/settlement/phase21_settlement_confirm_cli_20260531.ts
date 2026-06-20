import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import {
  decodePhase21SettlementRegistryLog,
  Phase21SettlementEventStore,
  type Phase21SettlementIndexerDiff,
} from "../../indexer/settlement/phase21_settlement_event_indexer_20260531";
import type { Phase08JsonRpcLog } from "../../indexer/rpc/phase08_json_rpc_chain_event_source_20260523";
import {
  computePhase21SettlementBroadcastReceiptHash,
  type Phase21SettlementBroadcastReceipt,
} from "./phase21_settlement_broadcast_cli_20260531";

export interface Phase21SettlementConfirmationArtifact {
  schemaVersion: "phase21.settlement_confirmation.v1";
  authority: "non_canonical_settlement_confirmation_indexer_handoff";
  canonicalAuthority: false;
  chainId: number;
  transactionHash: string;
  receiptStatus: "success" | "failed" | "unknown";
  settlementRegistryAddress?: string;
  decodedLogCount: number;
  ignoredLogCount: number;
  blockers: string[];
  warnings: string[];
  indexerDiff: Phase21SettlementIndexerDiff;
}

export interface Phase21SettlementConfirmIo {
  readText(path: string): Promise<string>;
  writeText(path: string, text: string): Promise<void>;
  exec(command: string, args: readonly string[]): Promise<{ stdout: string; stderr: string }>;
  stdout(text: string): void;
  stderr(text: string): void;
  env: Record<string, string | undefined>;
}

interface ParsedArgs {
  txHash?: string;
  broadcastReceiptPath?: string;
  rpcUrl?: string;
  chainId: number;
  fromVersion: string;
  outputPath?: string;
  pretty: boolean;
}

interface CastReceiptJson {
  status?: string | number | boolean;
  transactionHash?: string;
  logs?: unknown[];
}

const execFileAsync = promisify(execFile);
const DEFAULT_CHAIN_ID = 84532;
const USAGE = [
  "Usage: npm run settlement:confirm -- (--tx-hash <hash> | --broadcast-receipt <receipt.json>) [--rpc-url <url>] [--chain-id <id>] [--from-version <version>] [--out <confirmation.json>] [--pretty]",
  "",
  "Environment fallbacks:",
  "  BASE_SEPOLIA_RPC_URL or RPC_URL",
].join("\n");

export async function runPhase21SettlementConfirmCli(
  args: readonly string[],
  io: Phase21SettlementConfirmIo = nodeIo,
): Promise<Phase21SettlementConfirmationArtifact> {
  const parsed = parseArgs(args);
  const broadcastReceipt = parsed.broadcastReceiptPath
    ? await readJsonFile<Phase21SettlementBroadcastReceipt>(io, parsed.broadcastReceiptPath, "broadcast receipt")
    : undefined;
  const txHash = parsed.txHash ?? extractTransactionHash(broadcastReceipt);
  const rpcUrl = parsed.rpcUrl ?? io.env.BASE_SEPOLIA_RPC_URL ?? io.env.RPC_URL;
  const blockers: string[] = [];
  if (broadcastReceipt) validateBroadcastReceiptForConfirmation(broadcastReceipt, blockers);
  if (!txHash) blockers.push("transaction_hash_missing");
  if (!rpcUrl) blockers.push("rpc_url_missing");

  const receiptJson =
    blockers.length === 0
      ? parseCastReceipt((await io.exec("cast", ["receipt", txHash!, "--rpc-url", rpcUrl!, "--json"])).stdout)
      : { logs: [] };
  const receiptStatus = parseReceiptStatus(receiptJson.status);
  if (receiptStatus === "failed") blockers.push("transaction_receipt_failed");
  const store = new Phase21SettlementEventStore();
  let decodedLogCount = 0;
  let ignoredLogCount = 0;
  let settlementRegistryAddress = broadcastReceipt?.settlementRegistryAddress;

  for (const rawLog of Array.isArray(receiptJson.logs) ? receiptJson.logs : []) {
    const log = normalizeReceiptLog(rawLog, txHash ?? receiptJson.transactionHash);
    if (!log) {
      ignoredLogCount++;
      continue;
    }
    const event = decodePhase21SettlementRegistryLog(log, { chainId: parsed.chainId });
    if (!event) {
      ignoredLogCount++;
      continue;
    }
    settlementRegistryAddress ??= event.contractAddress;
    await store.acceptVerifiedEvent(event);
    decodedLogCount++;
  }
  if (blockers.length === 0 && decodedLogCount === 0) blockers.push("settlement_registry_logs_missing");

  const indexerDiff = store.createDiff(parsed.fromVersion, parsed.chainId);
  const artifact: Phase21SettlementConfirmationArtifact = {
    schemaVersion: "phase21.settlement_confirmation.v1",
    authority: "non_canonical_settlement_confirmation_indexer_handoff",
    canonicalAuthority: false,
    chainId: parsed.chainId,
    transactionHash: txHash ?? "",
    receiptStatus,
    settlementRegistryAddress,
    decodedLogCount,
    ignoredLogCount,
    blockers: [...new Set(blockers)].sort(),
    warnings: indexerDiff.warnings,
    indexerDiff,
  };

  const json = `${JSON.stringify(artifact, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (artifact.blockers.length > 0) {
    io.stderr(`Phase 21 settlement confirmation blocked: ${artifact.blockers.join(", ")}\n`);
  }
  return artifact;
}

function validateBroadcastReceiptForConfirmation(
  receipt: Phase21SettlementBroadcastReceipt,
  blockers: string[],
): void {
  if (receipt.schemaVersion !== "phase21.settlement_broadcast_receipt.v1") blockers.push("broadcast_receipt_schema_invalid");
  if (receipt.authority !== "settlement_registry_transaction_execution") blockers.push("broadcast_receipt_authority_invalid");
  if (receipt.canonicalAuthority !== false) blockers.push("broadcast_receipt_claims_canonical_authority");
  if (receipt.reportHash !== computePhase21SettlementBroadcastReceiptHash(receipt)) {
    blockers.push("broadcast_receipt_hash_mismatch");
  }
  if (receipt.status !== "submitted") blockers.push(`broadcast_receipt_not_submitted:${receipt.status}`);
  if (receipt.executed !== true) blockers.push("broadcast_receipt_not_executed");
  for (const blocker of receipt.blockers ?? []) blockers.push(`broadcast_receipt_blocked:${blocker}`);
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: Partial<ParsedArgs> = {
    chainId: DEFAULT_CHAIN_ID,
    fromVersion: "phase21-settlement-empty",
    pretty: false,
  };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") throw new CliUsageError(USAGE);
    if (arg === "--pretty") {
      parsed.pretty = true;
      continue;
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new CliUsageError(`Missing value for ${arg}\n\n${USAGE}`);
    if (arg === "--tx-hash") parsed.txHash = value;
    else if (arg === "--broadcast-receipt") parsed.broadcastReceiptPath = value;
    else if (arg === "--rpc-url") parsed.rpcUrl = value;
    else if (arg === "--chain-id") parsed.chainId = positiveInteger(value, "chain-id");
    else if (arg === "--from-version") parsed.fromVersion = value;
    else if (arg === "--out") parsed.outputPath = value;
    else throw new CliUsageError(`Unknown argument: ${arg}\n\n${USAGE}`);
    index++;
  }
  if (!parsed.txHash && !parsed.broadcastReceiptPath) throw new CliUsageError(USAGE);
  return parsed as ParsedArgs;
}

function extractTransactionHash(receipt?: Phase21SettlementBroadcastReceipt): string | undefined {
  if (!receipt) return undefined;
  const stdoutHash = receipt.stdout.match(/0x[a-fA-F0-9]{64}/)?.[0];
  return stdoutHash;
}

function parseCastReceipt(stdout: string): CastReceiptJson {
  try {
    return JSON.parse(stdout) as CastReceiptJson;
  } catch (error) {
    throw new Error(`Failed to parse cast receipt JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function parseReceiptStatus(status: unknown): "success" | "failed" | "unknown" {
  if (status === true || status === 1 || status === "1" || status === "0x1" || status === "success") return "success";
  if (status === false || status === 0 || status === "0" || status === "0x0" || status === "failed") return "failed";
  return "unknown";
}

function normalizeReceiptLog(rawLog: unknown, fallbackTransactionHash?: string): Phase08JsonRpcLog | undefined {
  if (!rawLog || typeof rawLog !== "object") return undefined;
  const log = rawLog as Record<string, unknown>;
  const address = stringField(log.address);
  const topics = Array.isArray(log.topics) ? log.topics.filter((topic): topic is string => typeof topic === "string") : [];
  const data = stringField(log.data);
  const blockNumber = quantity(log.blockNumber);
  const logIndex = quantity(log.logIndex ?? log.transactionLogIndex ?? log.index);
  const transactionHash = stringField(log.transactionHash) ?? fallbackTransactionHash;
  if (!address || topics.length === 0 || !data || !blockNumber || !logIndex || !transactionHash) return undefined;
  return {
    address,
    topics,
    data,
    blockNumber,
    logIndex,
    transactionHash,
  };
}

function quantity(value: unknown): string | undefined {
  if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) return `0x${value.toString(16)}`;
  if (typeof value === "bigint" && value >= 0n) return `0x${value.toString(16)}`;
  if (typeof value !== "string" || value.length === 0) return undefined;
  if (value.startsWith("0x")) return value;
  if (/^\d+$/.test(value)) return `0x${BigInt(value).toString(16)}`;
  return undefined;
}

function stringField(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function positiveInteger(value: string, label: string): number {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) throw new CliUsageError(`Invalid ${label}: ${value}\n\n${USAGE}`);
  return parsed;
}

async function readJsonFile<T>(io: Phase21SettlementConfirmIo, path: string, label: string): Promise<T> {
  try {
    return JSON.parse(await io.readText(path)) as T;
  } catch (error) {
    throw new Error(`Failed to read ${label} JSON from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

class CliUsageError extends Error {}

const nodeIo: Phase21SettlementConfirmIo = {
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
  runPhase21SettlementConfirmCli(process.argv.slice(2)).then(
    (artifact) => {
      process.exitCode = artifact.blockers.length > 0 ? 2 : 0;
    },
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = error instanceof CliUsageError ? 2 : 1;
    },
  );
}
