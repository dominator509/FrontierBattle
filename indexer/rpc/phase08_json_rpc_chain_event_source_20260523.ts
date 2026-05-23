import type {
  ChainEventEnvelope,
  ChainEventSource,
} from "../world-indexer/phase08_chain_event_listener_20260521";

export const CANON_RECORD_REGISTERED_TOPIC0 =
  "0x1853d620af3ca32bf280753599239c0707a4024f3193a9dbb41f55c44a25db74";

export interface JsonRpcTransport {
  request(method: string, params: readonly unknown[]): Promise<unknown>;
}

export interface Phase08JsonRpcLog {
  address: string;
  blockNumber: string;
  transactionHash: string;
  logIndex: string;
  topics: string[];
  data: string;
  removed?: boolean;
}

export interface Phase08JsonRpcLogDecodeContext {
  chainId: number;
}

export type Phase08JsonRpcLogDecoder = (
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
) => ChainEventEnvelope | undefined;

export interface Phase08JsonRpcChainEventSourceOptions {
  rpcUrl?: string;
  chainId?: number;
  contractAddresses: string[];
  topic0?: string[];
  transport?: JsonRpcTransport;
  decodeLog?: Phase08JsonRpcLogDecoder;
}

export class Phase08JsonRpcChainEventSource implements ChainEventSource {
  private readonly transport: JsonRpcTransport;
  private readonly topic0: string[];
  private readonly decodeLog: Phase08JsonRpcLogDecoder;
  private cachedChainId: number | undefined;

  constructor(private readonly options: Phase08JsonRpcChainEventSourceOptions) {
    if (options.contractAddresses.length === 0) {
      throw new Error("Phase 08 JSON-RPC source requires at least one contract address");
    }
    if (!options.transport && !options.rpcUrl) {
      throw new Error("Phase 08 JSON-RPC source requires a transport or rpcUrl");
    }

    this.transport = options.transport ?? new FetchJsonRpcTransport(options.rpcUrl ?? "");
    this.topic0 = options.topic0 ?? [CANON_RECORD_REGISTERED_TOPIC0];
    this.decodeLog = options.decodeLog ?? decodePhase08CanonRecordRegisteredLog;
    this.cachedChainId = options.chainId;
  }

  async readEvents(fromBlock: number, toBlock: number): Promise<ChainEventEnvelope[]> {
    if (!Number.isInteger(fromBlock) || !Number.isInteger(toBlock) || fromBlock < 0 || toBlock < fromBlock) {
      throw new Error("Invalid JSON-RPC block range for Phase 08 event source");
    }

    const chainId = await this.getChainId();
    const rawLogs = await this.transport.request("eth_getLogs", [
      {
        address:
          this.options.contractAddresses.length === 1
            ? normalizeAddress(this.options.contractAddresses[0])
            : this.options.contractAddresses.map(normalizeAddress),
        fromBlock: toQuantityHex(fromBlock),
        toBlock: toQuantityHex(toBlock),
        topics: [this.topic0.length === 1 ? this.topic0[0] : this.topic0],
      },
    ]);

    if (!Array.isArray(rawLogs)) {
      throw new Error("Invalid JSON-RPC eth_getLogs response for Phase 08 event source");
    }

    const events: ChainEventEnvelope[] = [];
    for (const rawLog of rawLogs) {
      const log = parseJsonRpcLog(rawLog);
      if (log.removed) {
        throw new Error("JSON-RPC returned a removed log; run Phase 08 reorg repair before ingesting");
      }
      const decoded = this.decodeLog(log, { chainId });
      if (decoded) events.push(decoded);
    }

    return events.sort((left, right) => {
      if (left.blockNumber !== right.blockNumber) return left.blockNumber - right.blockNumber;
      return left.logIndex - right.logIndex;
    });
  }

  private async getChainId(): Promise<number> {
    if (this.cachedChainId !== undefined) return this.cachedChainId;
    const result = await this.transport.request("eth_chainId", []);
    if (typeof result !== "string") {
      throw new Error("Invalid JSON-RPC eth_chainId response for Phase 08 event source");
    }
    this.cachedChainId = Number.parseInt(strip0x(result), 16);
    return this.cachedChainId;
  }
}

export class FetchJsonRpcTransport implements JsonRpcTransport {
  private nextId = 1;

  constructor(private readonly rpcUrl: string) {
    if (!rpcUrl) throw new Error("FetchJsonRpcTransport requires an rpcUrl");
  }

  async request(method: string, params: readonly unknown[]): Promise<unknown> {
    const response = await fetch(this.rpcUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: this.nextId++,
        method,
        params,
      }),
    });

    if (!response.ok) {
      throw new Error(`JSON-RPC HTTP request failed with status ${response.status}`);
    }

    const payload = (await response.json()) as unknown;
    if (!isObject(payload)) throw new Error("Invalid JSON-RPC response payload");
    if ("error" in payload) throw new Error(`JSON-RPC error response for ${method}`);
    return payload.result;
  }
}

export function decodePhase08CanonRecordRegisteredLog(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope | undefined {
  if (log.topics[0]?.toLowerCase() !== CANON_RECORD_REGISTERED_TOPIC0) return undefined;
  if (log.topics.length < 4) {
    throw new Error("CanonRecordRegistered log is missing indexed topics");
  }

  const recordId = normalizeBytes32(log.topics[1]);
  const contentKind = Number(parseTopicUint(log.topics[2]));
  const parentId = normalizeBytes32(log.topics[3]);
  const manifestHash = readDataWord(log.data, 0);
  const contentUriOffset = Number(readDataWordBigInt(log.data, 1));
  const schemaVersion = readDataWordBigInt(log.data, 2).toString();
  const rulesetVersion = readDataWordBigInt(log.data, 3).toString();
  const creator = readAddressWord(log.data, 4);

  return {
    chainId: context.chainId,
    blockNumber: quantityToNumber(log.blockNumber),
    transactionHash: normalizeHex(log.transactionHash),
    logIndex: quantityToNumber(log.logIndex),
    contractAddress: normalizeAddress(log.address),
    kind: "CANON_REGISTERED",
    recordId,
    manifestHash: `sha256:${strip0x(manifestHash)}`,
    status: "PENDING",
    schemaVersion,
    payload: {
      recordType: contentKindName(contentKind),
      contentUri: readAbiString(log.data, contentUriOffset),
      rulesetVersion,
      parentId,
      creator,
      canonStatus: "APPROVED",
    },
  };
}

function parseJsonRpcLog(value: unknown): Phase08JsonRpcLog {
  if (!isObject(value)) throw new Error("Invalid JSON-RPC log object");
  if (typeof value.address !== "string") throw new Error("Invalid JSON-RPC log address");
  if (typeof value.blockNumber !== "string") throw new Error("Invalid JSON-RPC log blockNumber");
  if (typeof value.transactionHash !== "string") throw new Error("Invalid JSON-RPC log transactionHash");
  if (typeof value.logIndex !== "string") throw new Error("Invalid JSON-RPC log logIndex");
  if (typeof value.data !== "string") throw new Error("Invalid JSON-RPC log data");
  if (!Array.isArray(value.topics) || !value.topics.every((topic) => typeof topic === "string")) {
    throw new Error("Invalid JSON-RPC log topics");
  }

  return {
    address: value.address,
    blockNumber: value.blockNumber,
    transactionHash: value.transactionHash,
    logIndex: value.logIndex,
    data: value.data,
    topics: value.topics,
    removed: typeof value.removed === "boolean" ? value.removed : undefined,
  };
}

function readDataWord(data: string, wordIndex: number): string {
  const hex = strip0x(data);
  const start = wordIndex * 64;
  const word = hex.slice(start, start + 64);
  if (word.length !== 64) throw new Error("ABI data is missing an expected word");
  return `0x${word}`;
}

function readDataWordBigInt(data: string, wordIndex: number): bigint {
  return BigInt(readDataWord(data, wordIndex));
}

function readAddressWord(data: string, wordIndex: number): string {
  return normalizeAddress(`0x${strip0x(readDataWord(data, wordIndex)).slice(24)}`);
}

function readAbiString(data: string, offsetBytes: number): string {
  if (offsetBytes % 32 !== 0) throw new Error("Invalid ABI string offset");
  const length = Number(readDataWordBigInt(data, offsetBytes / 32));
  const hex = strip0x(data).slice((offsetBytes + 32) * 2, (offsetBytes + 32 + length) * 2);
  return Buffer.from(hex, "hex").toString("utf8");
}

function parseTopicUint(topic: string): bigint {
  return BigInt(normalizeBytes32(topic));
}

function normalizeBytes32(value: string): string {
  const normalized = normalizeHex(value);
  if (strip0x(normalized).length !== 64) throw new Error("Expected bytes32 hex value");
  return normalized;
}

function normalizeAddress(value: string): string {
  const normalized = normalizeHex(value).toLowerCase();
  if (strip0x(normalized).length !== 40) throw new Error("Expected address hex value");
  return normalized;
}

function normalizeHex(value: string): string {
  if (!value.startsWith("0x")) throw new Error("Expected 0x-prefixed hex value");
  const body = strip0x(value);
  if (!/^[0-9a-fA-F]*$/.test(body)) throw new Error("Invalid hex value");
  return `0x${body.toLowerCase()}`;
}

function toQuantityHex(value: number): string {
  return `0x${value.toString(16)}`;
}

function quantityToNumber(value: string): number {
  const numberValue = Number.parseInt(strip0x(normalizeHex(value)), 16);
  if (!Number.isSafeInteger(numberValue)) throw new Error("JSON-RPC quantity exceeds safe integer range");
  return numberValue;
}

function strip0x(value: string): string {
  return value.startsWith("0x") ? value.slice(2) : value;
}

function contentKindName(kind: number): string {
  const names = [
    "Unknown",
    "UniverseRoot",
    "Sector",
    "World",
    "Region",
    "Zone",
    "LandParcel",
    "Structure",
    "Locker",
    "Shop",
    "Vehicle",
    "Mount",
    "Ship",
    "SpeciesDefinition",
    "ClassDefinition",
    "CharacterArchetype",
    "EntityArchetype",
    "ItemDefinition",
    "SkillDefinition",
    "QuestDefinition",
    "LootTable",
    "LawRuleset",
    "BountyRuleset",
    "PvPRuleset",
    "HardcoreRuleset",
    "ArenaRuleset",
    "GuiManifest",
    "ExpansionPack",
    "RulesetVersion",
    "SchemaVersion",
    "GovernanceConfig",
  ];
  return names[kind] ?? `ContentKind${kind}`;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
