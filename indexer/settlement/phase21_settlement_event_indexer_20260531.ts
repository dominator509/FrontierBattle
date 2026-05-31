import type {
  ChainEventEnvelope,
  ChainEventSink,
} from "../world-indexer/phase08_chain_event_listener_20260521";
import type {
  Phase08JsonRpcLog,
  Phase08JsonRpcLogDecodeContext,
} from "../rpc/phase08_json_rpc_chain_event_source_20260523";

export const SETTLEMENT_RECORDED_TOPIC0 =
  "0xc2f28d9a817ab5fe158ef635ec89d49a5a71d19d5fcc4fcbd0448d43346c6352";
export const ECONOMY_BALANCE_CHANGED_TOPIC0 =
  "0xc95b8e34abe14c36e6d0a1f01496b063e4477f478291976aa2643d37136ae9b3";

export type Phase21IndexedSettlementStatus = "RECORDED" | "REORG_REMOVED";

export interface Phase21IndexedSettlementRecord {
  settlementId: string;
  sessionId: string;
  settlementKind: string;
  validator: string;
  finalBalanceRoot: string;
  participantCount: number;
  balanceDeltaCount: number;
  sourceBlockNumber: number;
  sourceLogIndex: number;
  sourceTransactionHash: string;
  status: Phase21IndexedSettlementStatus;
  canonicalAuthority: false;
}

export interface Phase21IndexedEconomyBalance {
  account: string;
  assetId: string;
  balance: string;
  lastSettlementId: string;
  lastReasonHash: string;
  sourceBlockNumber: number;
  sourceLogIndex: number;
  canonicalAuthority: false;
}

export interface Phase21SettlementIndexerDiff {
  schemaVersion: "phase21.settlement_indexer_diff.v1";
  authority: "non_canonical_settlement_indexer_mirror";
  chainId: number;
  fromVersion: string;
  toVersion: string;
  changedSettlements: Phase21IndexedSettlementRecord[];
  changedBalances: Phase21IndexedEconomyBalance[];
  warnings: string[];
  canonicalAuthority: false;
}

export class Phase21SettlementEventStore implements ChainEventSink {
  private readonly settlements = new Map<string, Phase21IndexedSettlementRecord>();
  private readonly balances = new Map<string, Phase21IndexedEconomyBalance>();
  private version = "phase21-settlement-empty";
  private chainId = 0;

  async acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void> {
    if (event.kind === "SETTLEMENT_RECORDED") {
      this.acceptSettlementRecorded(event);
      return;
    }
    if (event.kind === "ECONOMY_BALANCE_CHANGED") {
      this.acceptEconomyBalanceChanged(event);
      return;
    }
    throw new Error(`Unsupported Phase 21 settlement event kind: ${event.kind}`);
  }

  getSettlement(settlementId: string): Phase21IndexedSettlementRecord | undefined {
    return this.settlements.get(normalizeBytes32(settlementId));
  }

  getBalance(account: string, assetId: string): Phase21IndexedEconomyBalance | undefined {
    return this.balances.get(balanceKey(account, assetId));
  }

  createDiff(fromVersion: string, chainId = this.chainId): Phase21SettlementIndexerDiff {
    return {
      schemaVersion: "phase21.settlement_indexer_diff.v1",
      authority: "non_canonical_settlement_indexer_mirror",
      chainId,
      fromVersion,
      toVersion: this.version,
      changedSettlements: [...this.settlements.values()].sort((left, right) =>
        left.settlementId.localeCompare(right.settlementId),
      ),
      changedBalances: [...this.balances.values()].sort((left, right) =>
        `${left.account}:${left.assetId}`.localeCompare(`${right.account}:${right.assetId}`),
      ),
      warnings: ["settlement_indexer_is_rebuildable_not_canonical"],
      canonicalAuthority: false,
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private acceptSettlementRecorded(event: ChainEventEnvelope): void {
    const payload = event.payload;
    const record: Phase21IndexedSettlementRecord = {
      settlementId: normalizeBytes32(event.recordId),
      sessionId: requireBytes32(payload.sessionId, "sessionId"),
      settlementKind: requireString(payload.settlementKind, "settlementKind"),
      validator: requireAddress(payload.validator, "validator"),
      finalBalanceRoot: requireBytes32(payload.finalBalanceRoot, "finalBalanceRoot"),
      participantCount: requireSafeNumber(payload.participantCount, "participantCount"),
      balanceDeltaCount: requireSafeNumber(payload.balanceDeltaCount, "balanceDeltaCount"),
      sourceBlockNumber: event.blockNumber,
      sourceLogIndex: event.logIndex,
      sourceTransactionHash: normalizeHex(event.transactionHash),
      status: "RECORDED",
      canonicalAuthority: false,
    };
    this.settlements.set(record.settlementId, record);
    this.chainId = event.chainId;
    this.version = `phase21-settlement-${this.settlements.size}-${this.balances.size}-${event.blockNumber}-${event.logIndex}`;
  }

  private acceptEconomyBalanceChanged(event: ChainEventEnvelope): void {
    const payload = event.payload;
    const settlementId = normalizeBytes32(event.recordId);
    if (!this.settlements.has(settlementId)) {
      throw new Error(`Economy balance event references unknown settlement: ${settlementId}`);
    }
    const balance: Phase21IndexedEconomyBalance = {
      account: requireAddress(payload.account, "account"),
      assetId: requireBytes32(payload.assetId, "assetId"),
      balance: requireBigIntString(payload.finalBalance, "finalBalance"),
      lastSettlementId: settlementId,
      lastReasonHash: requireBytes32(payload.reasonHash, "reasonHash"),
      sourceBlockNumber: event.blockNumber,
      sourceLogIndex: event.logIndex,
      canonicalAuthority: false,
    };
    this.balances.set(balanceKey(balance.account, balance.assetId), balance);
    this.chainId = event.chainId;
    this.version = `phase21-settlement-${this.settlements.size}-${this.balances.size}-${event.blockNumber}-${event.logIndex}`;
  }
}

export function decodePhase21SettlementRegistryLog(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope | undefined {
  const topic0 = log.topics[0]?.toLowerCase();
  if (topic0 === SETTLEMENT_RECORDED_TOPIC0) return decodeSettlementRecorded(log, context);
  if (topic0 === ECONOMY_BALANCE_CHANGED_TOPIC0) return decodeEconomyBalanceChanged(log, context);
  return undefined;
}

export function isPhase21SettlementIndexerCanonicalAuthority(): false {
  return false;
}

function decodeSettlementRecorded(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 4, "SettlementRecorded");
  const settlementId = normalizeBytes32(log.topics[1]);
  const sessionId = normalizeBytes32(log.topics[2]);
  const settlementKind = settlementKindName(Number(readTopicUint(log.topics[3])));
  const validator = readAddressWord(log.data, 0);
  const finalBalanceRoot = readDataWord(log.data, 1);
  const participantCount = readDataWordBigInt(log.data, 2).toString();
  const balanceDeltaCount = readDataWordBigInt(log.data, 3).toString();

  return {
    chainId: context.chainId,
    blockNumber: quantityToNumber(log.blockNumber),
    transactionHash: normalizeHex(log.transactionHash),
    logIndex: quantityToNumber(log.logIndex),
    contractAddress: normalizeAddress(log.address),
    kind: "SETTLEMENT_RECORDED",
    recordId: settlementId,
    manifestHash: `sha256:${strip0x(finalBalanceRoot)}`,
    status: "ACTIVE",
    schemaVersion: "phase21.settlement.v1",
    payload: {
      sessionId,
      settlementKind,
      validator,
      finalBalanceRoot,
      participantCount,
      balanceDeltaCount,
    },
  };
}

function decodeEconomyBalanceChanged(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 4, "EconomyBalanceChanged");
  const settlementId = normalizeBytes32(log.topics[1]);
  const account = normalizeAddress(`0x${strip0x(log.topics[2]).slice(24)}`);
  const assetId = normalizeBytes32(log.topics[3]);
  const amount = readSignedDataWord(log.data, 0).toString();
  const finalBalance = readDataWordBigInt(log.data, 1).toString();
  const reasonHash = readDataWord(log.data, 2);

  return {
    chainId: context.chainId,
    blockNumber: quantityToNumber(log.blockNumber),
    transactionHash: normalizeHex(log.transactionHash),
    logIndex: quantityToNumber(log.logIndex),
    contractAddress: normalizeAddress(log.address),
    kind: "ECONOMY_BALANCE_CHANGED",
    recordId: settlementId,
    manifestHash: `sha256:${strip0x(reasonHash)}`,
    status: "ACTIVE",
    schemaVersion: "phase21.economy_balance.v1",
    payload: {
      settlementId,
      account,
      assetId,
      amount,
      finalBalance,
      reasonHash,
    },
  };
}

function requireTopicCount(log: Phase08JsonRpcLog, count: number, eventName: string): void {
  if (log.topics.length < count) throw new Error(`${eventName} log is missing indexed topics`);
}

function readDataWord(data: string, wordIndex: number): string {
  const hex = strip0x(normalizeHex(data));
  const start = wordIndex * 64;
  const word = hex.slice(start, start + 64);
  if (word.length !== 64) throw new Error("ABI data is missing an expected word");
  return `0x${word}`;
}

function readDataWordBigInt(data: string, wordIndex: number): bigint {
  return BigInt(readDataWord(data, wordIndex));
}

function readSignedDataWord(data: string, wordIndex: number): bigint {
  const unsigned = readDataWordBigInt(data, wordIndex);
  const signBit = 1n << 255n;
  return unsigned & signBit ? unsigned - (1n << 256n) : unsigned;
}

function readAddressWord(data: string, wordIndex: number): string {
  return normalizeAddress(`0x${strip0x(readDataWord(data, wordIndex)).slice(24)}`);
}

function readTopicUint(topic: string): bigint {
  return BigInt(normalizeBytes32(topic));
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0) throw new Error(`Missing settlement payload field: ${field}`);
  return value;
}

function requireBytes32(value: unknown, field: string): string {
  if (typeof value !== "string") throw new Error(`Missing settlement bytes32 field: ${field}`);
  return normalizeBytes32(value);
}

function requireAddress(value: unknown, field: string): string {
  if (typeof value !== "string") throw new Error(`Missing settlement address field: ${field}`);
  return normalizeAddress(value);
}

function requireBigIntString(value: unknown, field: string): string {
  if (typeof value !== "string" || !/^\d+$/.test(value)) throw new Error(`Missing settlement integer field: ${field}`);
  return value;
}

function requireSafeNumber(value: unknown, field: string): number {
  const text = requireBigIntString(value, field);
  const numberValue = Number(text);
  if (!Number.isSafeInteger(numberValue)) throw new Error(`Settlement integer exceeds safe range: ${field}`);
  return numberValue;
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

function quantityToNumber(value: string): number {
  const numberValue = Number.parseInt(strip0x(normalizeHex(value)), 16);
  if (!Number.isSafeInteger(numberValue)) throw new Error("JSON-RPC quantity exceeds safe integer range");
  return numberValue;
}

function strip0x(value: string): string {
  return value.startsWith("0x") ? value.slice(2) : value;
}

function balanceKey(account: string, assetId: string): string {
  return `${normalizeAddress(account)}:${normalizeBytes32(assetId)}`;
}

function settlementKindName(kind: number): string {
  const names = [
    "Unknown",
    "PvEResult",
    "PvPResult",
    "LootTransfer",
    "BountyClaim",
    "HardcoreDeath",
    "TitleTransfer",
    "EconomyReward",
    "CanonActivation",
  ];
  return names[kind] ?? `SettlementKind${kind}`;
}
