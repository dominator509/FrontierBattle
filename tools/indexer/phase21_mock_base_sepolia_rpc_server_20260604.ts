import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { pathToFileURL } from "node:url";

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

export function handleMockBaseSepoliaJsonRpc(request: JsonRpcRequest): Record<string, unknown> {
  const id = request.id ?? null;
  if (request.jsonrpc !== "2.0" || typeof request.method !== "string") {
    return { jsonrpc: "2.0", id, error: { code: -32600, message: "invalid_request" } };
  }
  if (request.method === "eth_chainId") return { jsonrpc: "2.0", id, result: BASE_SEPOLIA_CHAIN_ID_HEX };
  if (request.method === "eth_blockNumber") return { jsonrpc: "2.0", id, result: currentBlockHex() };
  if (request.method === "eth_getLogs") return { jsonrpc: "2.0", id, result: [] };
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `unsupported_method:${request.method}` } };
}

async function readBody(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

async function handleHttp(request: IncomingMessage, response: ServerResponse): Promise<void> {
  if (request.method !== "POST") {
    response.writeHead(405, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: "mock_base_sepolia_rpc_requires_post" }));
    return;
  }
  try {
    const payload = await readBody(request);
    const result = Array.isArray(payload)
      ? payload.map((entry) => handleMockBaseSepoliaJsonRpc(entry as JsonRpcRequest))
      : handleMockBaseSepoliaJsonRpc(payload as JsonRpcRequest);
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(result));
  } catch (error) {
    response.writeHead(400, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
  }
}

export function startMockBaseSepoliaRpcServer(): void {
  const server = createServer((request, response) => {
    handleHttp(request, response).catch((error) => {
      response.writeHead(500, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
    });
  });
  server.listen(port(), "0.0.0.0", () => {
    process.stdout.write(`Phase 21 mock Base Sepolia RPC listening on port ${port()}\n`);
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    startMockBaseSepoliaRpcServer();
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}
