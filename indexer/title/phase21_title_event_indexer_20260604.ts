import type {
  ChainEventEnvelope,
  ChainEventSink,
} from "../world-indexer/phase08_chain_event_listener_20260521";
import {
  FetchJsonRpcTransport,
  type Phase08JsonRpcLog,
  type Phase08JsonRpcLogDecodeContext,
} from "../rpc/phase08_json_rpc_chain_event_source_20260523";

export const TITLE_CREATED_TOPIC0 = "0x1ed23c24dcb579dbcdad0904cc88e13b24d00eddbe2e248e5582ab55c8b90772";
export const TITLE_TRANSFERRED_TOPIC0 = "0x8616fd49ca2d41493bf1d4930fbcc2383fcfc3e8cc2d3efc0eafe520f4bdcd7a";
export const TITLE_SETTLEMENT_TRANSFERRED_TOPIC0 =
  "0x4bba27e4b8bcdecc431b92cdc1fd2cdf432ad1edaf7fcd2b6025cd6bae78ab6d";
export const TITLE_RISK_STATUS_CHANGED_TOPIC0 =
  "0x7886bfed87641ebb6c21919aa57f4c85f5d70d5ccad6fee6a9fa7d29afe3f0eb";
export const TITLE_LOCATION_UPDATED_TOPIC0 =
  "0x98618278a7b9b9761e5f1ca5befd88a52c8817ac142442eab4d4c0f48f952e7b";

const GET_TITLE_SELECTOR = "0x1a3e91b9";

export type Phase21IndexedTitleEventKind =
  | "TITLE_CREATED"
  | "TITLE_TRANSFERRED"
  | "TITLE_SETTLEMENT_TRANSFERRED"
  | "TITLE_RISK_STATUS_CHANGED"
  | "TITLE_LOCATION_UPDATED";

export interface Phase21IndexedTitleRecord {
  titleId: string;
  kind: string;
  definitionId: string;
  locationId: string;
  owner: string;
  manifestHash: string;
  transferable: boolean;
  atRisk: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  lastEventKind: Phase21IndexedTitleEventKind;
  lastSettlementId?: string;
  sourceBlockNumber: number;
  sourceLogIndex: number;
  sourceTransactionHash: string;
  canonicalAuthority: false;
}

export interface Phase21TitleIndexerDiff {
  schemaVersion: "phase21.title_indexer_diff.v1";
  authority: "non_canonical_title_indexer_mirror";
  chainId: number;
  fromVersion: string;
  toVersion: string;
  changedTitles: Phase21IndexedTitleRecord[];
  warnings: string[];
  canonicalAuthority: false;
}

export interface Phase21TitleStateReader {
  readTitle(event: ChainEventEnvelope): Promise<Phase21IndexedTitleRecord>;
}

export class Phase21TitleEventStore implements ChainEventSink {
  private readonly titles = new Map<string, Phase21IndexedTitleRecord>();
  private version = "phase21-title-empty";
  private chainId = 0;

  constructor(private readonly titleReader: Phase21TitleStateReader) {}

  async acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void> {
    if (!isTitleEventKind(event.kind)) throw new Error(`Unsupported Phase 21 title event kind: ${event.kind}`);
    const title = await this.titleReader.readTitle(event);
    this.titles.set(title.titleId, title);
    this.chainId = event.chainId;
    this.version = `phase21-title-${this.titles.size}-${event.blockNumber}-${event.logIndex}`;
  }

  getTitle(titleId: string): Phase21IndexedTitleRecord | undefined {
    return this.titles.get(normalizeBytes32(titleId));
  }

  createDiff(fromVersion: string, chainId = this.chainId): Phase21TitleIndexerDiff {
    return {
      schemaVersion: "phase21.title_indexer_diff.v1",
      authority: "non_canonical_title_indexer_mirror",
      chainId,
      fromVersion,
      toVersion: this.version,
      changedTitles: [...this.titles.values()].sort((left, right) => left.titleId.localeCompare(right.titleId)),
      warnings: ["title_indexer_is_rebuildable_not_canonical"],
      canonicalAuthority: false,
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }
}

export class Phase21TitleRegistryStateReader implements Phase21TitleStateReader {
  private readonly transport: FetchJsonRpcTransport;

  constructor(rpcUrl: string) {
    this.transport = new FetchJsonRpcTransport(rpcUrl);
  }

  async readTitle(event: ChainEventEnvelope): Promise<Phase21IndexedTitleRecord> {
    const result = await this.transport.request("eth_call", [
      {
        to: normalizeAddress(event.contractAddress),
        data: `${GET_TITLE_SELECTOR}${strip0x(normalizeBytes32(event.recordId))}`,
      },
      `0x${event.blockNumber.toString(16)}`,
    ]);
    if (typeof result !== "string") throw new Error("Invalid TitleRegistry getTitle response");
    return decodeTitleRecord(result, event);
  }
}

export function decodePhase21TitleRegistryLog(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope | undefined {
  const topic0 = log.topics[0]?.toLowerCase();
  if (topic0 === TITLE_CREATED_TOPIC0) return decodeTitleCreated(log, context);
  if (topic0 === TITLE_TRANSFERRED_TOPIC0) return decodeTitleTransferred(log, context);
  if (topic0 === TITLE_SETTLEMENT_TRANSFERRED_TOPIC0) return decodeTitleSettlementTransferred(log, context);
  if (topic0 === TITLE_RISK_STATUS_CHANGED_TOPIC0) return decodeTitleRiskStatusChanged(log, context);
  if (topic0 === TITLE_LOCATION_UPDATED_TOPIC0) return decodeTitleLocationUpdated(log, context);
  return undefined;
}

export function isPhase21TitleIndexerCanonicalAuthority(): false {
  return false;
}

function decodeTitleCreated(log: Phase08JsonRpcLog, context: Phase08JsonRpcLogDecodeContext): ChainEventEnvelope {
  requireTopicCount(log, 4, "TitleCreated");
  const titleId = normalizeBytes32(log.topics[1]);
  const titleKind = titleKindName(Number(readTopicUint(log.topics[2])));
  const definitionId = normalizeBytes32(log.topics[3]);
  return eventEnvelope(log, context, "TITLE_CREATED", titleId, {
    titleKind,
    definitionId,
    owner: readAddressWord(log.data, 0),
    transferable: readDataBool(log.data, 1),
  });
}

function decodeTitleTransferred(log: Phase08JsonRpcLog, context: Phase08JsonRpcLogDecodeContext): ChainEventEnvelope {
  requireTopicCount(log, 4, "TitleTransferred");
  const titleId = normalizeBytes32(log.topics[1]);
  return eventEnvelope(log, context, "TITLE_TRANSFERRED", titleId, {
    previousOwner: topicAddress(log.topics[2]),
    newOwner: topicAddress(log.topics[3]),
  });
}

function decodeTitleSettlementTransferred(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 4, "TitleSettlementTransferred");
  const titleId = normalizeBytes32(log.topics[1]);
  return eventEnvelope(log, context, "TITLE_SETTLEMENT_TRANSFERRED", titleId, {
    previousOwner: topicAddress(log.topics[2]),
    newOwner: topicAddress(log.topics[3]),
    settlementId: readDataWord(log.data, 0),
  });
}

function decodeTitleRiskStatusChanged(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 2, "TitleRiskStatusChanged");
  const titleId = normalizeBytes32(log.topics[1]);
  return eventEnvelope(log, context, "TITLE_RISK_STATUS_CHANGED", titleId, {
    atRisk: readDataBool(log.data, 0),
  });
}

function decodeTitleLocationUpdated(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
): ChainEventEnvelope {
  requireTopicCount(log, 3, "TitleLocationUpdated");
  const titleId = normalizeBytes32(log.topics[1]);
  return eventEnvelope(log, context, "TITLE_LOCATION_UPDATED", titleId, {
    locationId: normalizeBytes32(log.topics[2]),
  });
}

function eventEnvelope(
  log: Phase08JsonRpcLog,
  context: Phase08JsonRpcLogDecodeContext,
  kind: Phase21IndexedTitleEventKind,
  titleId: string,
  payload: Record<string, unknown>,
): ChainEventEnvelope {
  return {
    chainId: context.chainId,
    blockNumber: quantityToNumber(log.blockNumber),
    transactionHash: normalizeHex(log.transactionHash),
    logIndex: quantityToNumber(log.logIndex),
    contractAddress: normalizeAddress(log.address),
    kind,
    recordId: titleId,
    manifestHash: `sha256:${strip0x(titleId)}`,
    status: "ACTIVE",
    schemaVersion: "phase21.title_event.v1",
    payload,
  };
}

function decodeTitleRecord(data: string, event: ChainEventEnvelope): Phase21IndexedTitleRecord {
  const titleId = readDataWord(data, 0);
  return {
    titleId,
    kind: titleKindName(Number(readDataWordBigInt(data, 1))),
    definitionId: readDataWord(data, 2),
    locationId: readDataWord(data, 3),
    owner: readAddressWord(data, 4),
    manifestHash: readDataWord(data, 5),
    transferable: readDataBool(data, 6),
    atRisk: readDataBool(data, 7),
    active: readDataBool(data, 8),
    createdAt: readDataWordBigInt(data, 9).toString(),
    updatedAt: readDataWordBigInt(data, 10).toString(),
    lastEventKind: event.kind as Phase21IndexedTitleEventKind,
    lastSettlementId: typeof event.payload.settlementId === "string" ? normalizeBytes32(event.payload.settlementId) : undefined,
    sourceBlockNumber: event.blockNumber,
    sourceLogIndex: event.logIndex,
    sourceTransactionHash: normalizeHex(event.transactionHash),
    canonicalAuthority: false,
  };
}

function isTitleEventKind(kind: string): kind is Phase21IndexedTitleEventKind {
  return [
    "TITLE_CREATED",
    "TITLE_TRANSFERRED",
    "TITLE_SETTLEMENT_TRANSFERRED",
    "TITLE_RISK_STATUS_CHANGED",
    "TITLE_LOCATION_UPDATED",
  ].includes(kind);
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

function readDataBool(data: string, wordIndex: number): boolean {
  const value = readDataWordBigInt(data, wordIndex);
  if (value === 0n) return false;
  if (value === 1n) return true;
  throw new Error("ABI bool word must be 0 or 1");
}

function readAddressWord(data: string, wordIndex: number): string {
  return normalizeAddress(`0x${strip0x(readDataWord(data, wordIndex)).slice(24)}`);
}

function readTopicUint(topic: string): bigint {
  return BigInt(normalizeBytes32(topic));
}

function topicAddress(topic: string): string {
  return normalizeAddress(`0x${strip0x(normalizeBytes32(topic)).slice(24)}`);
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

function titleKindName(kind: number): string {
  const names = ["Unknown", "Character", "LandDeed", "VehicleTitle", "ShopLicense", "LockerVault", "Relic"];
  return names[kind] ?? `TitleKind${kind}`;
}
