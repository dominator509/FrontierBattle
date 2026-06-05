import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import type { Phase08JsonRpcLog } from "../../indexer/rpc/phase08_json_rpc_chain_event_source_20260523";

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: unknown;
}

const DEFAULT_PORT = 8545;
const BASE_SEPOLIA_CHAIN_ID_HEX = "0x14a34";

function currentBlockHex(): string {
  const raw = process.env.MOCK_BASE_SEPOLIA_HEAD_BLOCK ?? "42410100";
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || String(parsed) !== raw) {
    throw new Error("MOCK_BASE_SEPOLIA_HEAD_BLOCK must be a non-negative integer");
  }
  return `0x${parsed.toString(16)}`;
}

function port(): number {
  const raw = process.env.MOCK_BASE_SEPOLIA_RPC_PORT ?? String(DEFAULT_PORT);
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0 || parsed > 65535 || String(parsed) !== raw) {
    throw new Error("MOCK_BASE_SEPOLIA_RPC_PORT must be a valid TCP port");
  }
  return parsed;
}

export function handleMockBaseSepoliaJsonRpc(
  request: JsonRpcRequest,
  fixtureLogs: readonly Phase08JsonRpcLog[] = [],
): Record<string, unknown> {
  const id = request.id ?? null;
  if (request.jsonrpc !== "2.0" || typeof request.method !== "string") {
    return { jsonrpc: "2.0", id, error: { code: -32600, message: "invalid_request" } };
  }
  if (request.method === "eth_chainId") return { jsonrpc: "2.0", id, result: BASE_SEPOLIA_CHAIN_ID_HEX };
  if (request.method === "eth_blockNumber") return { jsonrpc: "2.0", id, result: currentBlockHex() };
  if (request.method === "eth_getLogs") {
    return { jsonrpc: "2.0", id, result: filterFixtureLogs(fixtureLogs, request.params) };
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `unsupported_method:${request.method}` } };
}

async function readBody(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

async function handleHttp(
  request: IncomingMessage,
  response: ServerResponse,
  fixtureLogs: readonly Phase08JsonRpcLog[],
): Promise<void> {
  if (request.method !== "POST") {
    response.writeHead(405, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: "mock_base_sepolia_rpc_requires_post" }));
    return;
  }
  try {
    const payload = await readBody(request);
    const result = Array.isArray(payload)
      ? payload.map((entry) => handleMockBaseSepoliaJsonRpc(entry as JsonRpcRequest, fixtureLogs))
      : handleMockBaseSepoliaJsonRpc(payload as JsonRpcRequest, fixtureLogs);
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(result));
  } catch (error) {
    response.writeHead(400, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
  }
}

export function startMockBaseSepoliaRpcServer(): void {
  const fixtureLogs = loadFixtureLogsFromEnv();
  const server = createServer((request, response) => {
    handleHttp(request, response, fixtureLogs).catch((error) => {
      response.writeHead(500, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
    });
  });
  server.listen(port(), "0.0.0.0", () => {
    process.stdout.write(
      `Phase 21 mock Base Sepolia RPC listening on port ${port()} with ${fixtureLogs.length} fixture logs\n`,
    );
  });
}

function loadFixtureLogsFromEnv(): readonly Phase08JsonRpcLog[] {
  const path = process.env.MOCK_BASE_SEPOLIA_LOGS_PATH;
  if (!path) return [];
  const parsed = JSON.parse(readFileSync(path, "utf8")) as unknown;
  if (!Array.isArray(parsed)) throw new Error("MOCK_BASE_SEPOLIA_LOGS_PATH must contain a JSON array of RPC logs");
  return parsed.map(parseFixtureLog);
}

function filterFixtureLogs(logs: readonly Phase08JsonRpcLog[], params: unknown): Phase08JsonRpcLog[] {
  const filter = parseLogFilter(params);
  return logs
    .filter((log) => matchesAddress(log, filter.addresses))
    .filter((log) => matchesBlockRange(log, filter.fromBlock, filter.toBlock))
    .filter((log) => matchesTopics(log, filter.topics))
    .sort((left, right) => {
      const blockDelta = quantityToNumber(left.blockNumber) - quantityToNumber(right.blockNumber);
      return blockDelta !== 0 ? blockDelta : quantityToNumber(left.logIndex) - quantityToNumber(right.logIndex);
    });
}

function parseLogFilter(params: unknown): {
  addresses: string[] | undefined;
  fromBlock: number | undefined;
  toBlock: number | undefined;
  topics: readonly unknown[] | undefined;
} {
  const firstParam = Array.isArray(params) ? params[0] : undefined;
  if (!isObject(firstParam)) return { addresses: undefined, fromBlock: undefined, toBlock: undefined, topics: undefined };
  const address = firstParam.address;
  const topics = Array.isArray(firstParam.topics) ? firstParam.topics : undefined;
  return {
    addresses:
      typeof address === "string"
        ? [normalizeHex(address)]
        : Array.isArray(address) && address.every((entry) => typeof entry === "string")
          ? address.map(normalizeHex)
          : undefined,
    fromBlock: typeof firstParam.fromBlock === "string" ? quantityToNumber(firstParam.fromBlock) : undefined,
    toBlock: typeof firstParam.toBlock === "string" ? quantityToNumber(firstParam.toBlock) : undefined,
    topics,
  };
}

function matchesAddress(log: Phase08JsonRpcLog, addresses: readonly string[] | undefined): boolean {
  if (!addresses) return true;
  return addresses.includes(normalizeHex(log.address));
}

function matchesBlockRange(log: Phase08JsonRpcLog, fromBlock: number | undefined, toBlock: number | undefined): boolean {
  const blockNumber = quantityToNumber(log.blockNumber);
  return (fromBlock === undefined || blockNumber >= fromBlock) && (toBlock === undefined || blockNumber <= toBlock);
}

function matchesTopics(log: Phase08JsonRpcLog, topicFilters: readonly unknown[] | undefined): boolean {
  if (!topicFilters) return true;
  return topicFilters.every((filter, index) => {
    if (filter === null || filter === undefined) return true;
    const topic = log.topics[index]?.toLowerCase();
    if (!topic) return false;
    if (typeof filter === "string") return topic === normalizeHex(filter);
    if (Array.isArray(filter) && filter.every((entry) => typeof entry === "string")) {
      return filter.map(normalizeHex).includes(topic);
    }
    return false;
  });
}

function parseFixtureLog(value: unknown): Phase08JsonRpcLog {
  if (!isObject(value)) throw new Error("Invalid mock Base Sepolia fixture log object");
  if (typeof value.address !== "string") throw new Error("Invalid mock Base Sepolia fixture log address");
  if (typeof value.blockNumber !== "string") throw new Error("Invalid mock Base Sepolia fixture log blockNumber");
  if (typeof value.transactionHash !== "string") throw new Error("Invalid mock Base Sepolia fixture log transactionHash");
  if (typeof value.logIndex !== "string") throw new Error("Invalid mock Base Sepolia fixture log logIndex");
  if (typeof value.data !== "string") throw new Error("Invalid mock Base Sepolia fixture log data");
  if (!Array.isArray(value.topics) || !value.topics.every((topic) => typeof topic === "string")) {
    throw new Error("Invalid mock Base Sepolia fixture log topics");
  }
  return {
    address: normalizeHex(value.address),
    blockNumber: normalizeHex(value.blockNumber),
    transactionHash: normalizeHex(value.transactionHash),
    logIndex: normalizeHex(value.logIndex),
    data: normalizeHex(value.data),
    topics: value.topics.map(normalizeHex),
    removed: typeof value.removed === "boolean" ? value.removed : undefined,
  };
}

function quantityToNumber(value: string): number {
  const parsed = Number.parseInt(strip0x(normalizeHex(value)), 16);
  if (!Number.isSafeInteger(parsed)) throw new Error("Mock Base Sepolia fixture quantity exceeds safe integer range");
  return parsed;
}

function normalizeHex(value: string): string {
  if (!value.startsWith("0x")) throw new Error("Mock Base Sepolia fixture hex values must be 0x-prefixed");
  const body = strip0x(value);
  if (!/^[0-9a-fA-F]*$/.test(body)) throw new Error("Invalid mock Base Sepolia fixture hex value");
  return `0x${body.toLowerCase()}`;
}

function strip0x(value: string): string {
  return value.startsWith("0x") ? value.slice(2) : value;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    startMockBaseSepoliaRpcServer();
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}
