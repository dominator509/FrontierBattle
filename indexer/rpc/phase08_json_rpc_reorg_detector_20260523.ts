import {
  FetchJsonRpcTransport,
  type JsonRpcTransport,
} from "./phase08_json_rpc_chain_event_source_20260523";

export interface Phase08BlockAnchor {
  chainId: number;
  blockNumber: number;
  blockHash: string;
  parentHash: string;
}

export interface Phase08JsonRpcReorgDetectorOptions {
  rpcUrl?: string;
  chainId?: number;
  confirmationDepth?: number;
  transport?: JsonRpcTransport;
}

export type Phase08ReorgCheckResult =
  | {
      ok: true;
      repairRequired: false;
      anchor: Phase08BlockAnchor;
      warnings: string[];
    }
  | {
      ok: false;
      repairRequired: true;
      reason: "block_missing" | "block_hash_mismatch" | "chain_id_mismatch";
      expectedAnchor: Phase08BlockAnchor;
      observedAnchor?: Phase08BlockAnchor;
      safeBlockNumber: number;
      warnings: string[];
    };

export class Phase08JsonRpcReorgDetector {
  private readonly transport: JsonRpcTransport;
  private readonly confirmationDepth: number;
  private cachedChainId: number | undefined;

  constructor(private readonly options: Phase08JsonRpcReorgDetectorOptions) {
    if (!options.transport && !options.rpcUrl) {
      throw new Error("Phase 08 JSON-RPC reorg detector requires a transport or rpcUrl");
    }
    if (options.confirmationDepth !== undefined && options.confirmationDepth < 0) {
      throw new Error("Phase 08 JSON-RPC reorg detector confirmationDepth cannot be negative");
    }

    this.transport = options.transport ?? new FetchJsonRpcTransport(options.rpcUrl ?? "");
    this.confirmationDepth = options.confirmationDepth ?? 12;
    this.cachedChainId = options.chainId;
  }

  async captureAnchor(blockNumber: number): Promise<Phase08BlockAnchor> {
    const chainId = await this.getChainId();
    const block = await this.readBlock(blockNumber);
    if (!block) {
      throw new Error("Cannot capture Phase 08 block anchor for missing block");
    }

    return {
      chainId,
      blockNumber,
      blockHash: normalizeBytes32(block.hash),
      parentHash: normalizeBytes32(block.parentHash),
    };
  }

  async checkAnchor(expectedAnchor: Phase08BlockAnchor): Promise<Phase08ReorgCheckResult> {
    const chainId = await this.getChainId();
    if (chainId !== expectedAnchor.chainId) {
      return {
        ok: false,
        repairRequired: true,
        reason: "chain_id_mismatch",
        expectedAnchor,
        safeBlockNumber: this.safeBlockBefore(expectedAnchor.blockNumber),
        warnings: ["JSON-RPC chainId differs from the stored Phase 08 block anchor."],
      };
    }

    const block = await this.readBlock(expectedAnchor.blockNumber);
    if (!block) {
      return {
        ok: false,
        repairRequired: true,
        reason: "block_missing",
        expectedAnchor,
        safeBlockNumber: this.safeBlockBefore(expectedAnchor.blockNumber),
        warnings: ["JSON-RPC provider no longer returns the anchored Phase 08 block."],
      };
    }

    const observedAnchor: Phase08BlockAnchor = {
      chainId,
      blockNumber: expectedAnchor.blockNumber,
      blockHash: normalizeBytes32(block.hash),
      parentHash: normalizeBytes32(block.parentHash),
    };
    if (observedAnchor.blockHash !== expectedAnchor.blockHash) {
      return {
        ok: false,
        repairRequired: true,
        reason: "block_hash_mismatch",
        expectedAnchor,
        observedAnchor,
        safeBlockNumber: this.safeBlockBefore(expectedAnchor.blockNumber),
        warnings: ["JSON-RPC block hash differs from the stored Phase 08 block anchor."],
      };
    }

    return {
      ok: true,
      repairRequired: false,
      anchor: observedAnchor,
      warnings: [],
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private safeBlockBefore(blockNumber: number): number {
    return Math.max(0, blockNumber - this.confirmationDepth);
  }

  private async getChainId(): Promise<number> {
    if (this.cachedChainId !== undefined) return this.cachedChainId;
    const result = await this.transport.request("eth_chainId", []);
    if (typeof result !== "string") {
      throw new Error("Invalid JSON-RPC eth_chainId response for Phase 08 reorg detector");
    }
    this.cachedChainId = quantityToNumber(result);
    return this.cachedChainId;
  }

  private async readBlock(blockNumber: number): Promise<Phase08JsonRpcBlock | undefined> {
    if (!Number.isInteger(blockNumber) || blockNumber < 0) {
      throw new Error("Phase 08 JSON-RPC reorg detector blockNumber must be non-negative");
    }
    const result = await this.transport.request("eth_getBlockByNumber", [toQuantityHex(blockNumber), false]);
    if (result === null) return undefined;
    return parseBlock(result);
  }
}

interface Phase08JsonRpcBlock {
  hash: string;
  parentHash: string;
}

function parseBlock(value: unknown): Phase08JsonRpcBlock {
  if (!isObject(value)) throw new Error("Invalid JSON-RPC block object");
  if (typeof value.hash !== "string") throw new Error("Invalid JSON-RPC block hash");
  if (typeof value.parentHash !== "string") throw new Error("Invalid JSON-RPC block parentHash");
  return {
    hash: value.hash,
    parentHash: value.parentHash,
  };
}

function normalizeBytes32(value: string): string {
  const normalized = normalizeHex(value);
  if (strip0x(normalized).length !== 64) throw new Error("Expected bytes32 block hash");
  return normalized;
}

function normalizeHex(value: string): string {
  if (!value.startsWith("0x")) throw new Error("Expected 0x-prefixed hex value");
  const body = strip0x(value);
  if (!/^[0-9a-fA-F]*$/.test(body)) throw new Error("Invalid hex value");
  return `0x${body.toLowerCase()}`;
}

function quantityToNumber(value: string): number {
  const numberValue = Number.parseInt(strip0x(normalizeHex(value)), 16);
  if (!Number.isSafeInteger(numberValue)) throw new Error("JSON-RPC quantity exceeds safe integer range");
  return numberValue;
}

function toQuantityHex(value: number): string {
  return `0x${value.toString(16)}`;
}

function strip0x(value: string): string {
  return value.startsWith("0x") ? value.slice(2) : value;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
