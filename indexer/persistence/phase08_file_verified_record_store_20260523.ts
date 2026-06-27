import { dirname } from "node:path";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import type {
  ChainEventEnvelope,
  ChainEventSink,
  EventCursor,
} from "../world-indexer/phase08_chain_event_listener_20260521";
import type {
  CanonRecordStatus,
  ClientSyncDiff,
} from "../cache/phase08_verified_universe_cache_20260521";
import { isPhase08Sha256ManifestHash } from "../cache/phase08_verified_universe_cache_20260521";
import type { PersistedPhase08CanonRecord } from "./phase08_verified_record_store_20260523";

const FILE_SCHEMA_VERSION = "phase08.file-store.v1";
const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_mirror";

interface Phase08FileStoreSnapshot {
  schemaVersion: typeof FILE_SCHEMA_VERSION;
  authority: typeof NON_CANONICAL_AUTHORITY;
  version: string;
  cursor?: EventCursor;
  records: PersistedPhase08CanonRecord[];
  lastRepair?: Phase08ReorgRepairRecord;
}

export interface Phase08ReorgRepairRecord {
  chainId: number;
  safeBlockNumber: number;
  reason: string;
  droppedRecordIds: string[];
  repairedAtIso: string;
}

export interface Phase08ReorgRepairResult extends Phase08ReorgRepairRecord {
  retainedRecordCount: number;
  cursor: EventCursor;
  authority: typeof NON_CANONICAL_AUTHORITY;
}

export class Phase08FileVerifiedRecordStore implements ChainEventSink {
  private readonly records = new Map<string, PersistedPhase08CanonRecord>();
  private cursor: EventCursor | undefined;
  private lastRepair: Phase08ReorgRepairRecord | undefined;
  private version = "phase08-store-empty";

  constructor(private readonly filePath: string) {
    this.load();
  }

  async acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void> {
    this.assertMonotonicCursor(event);

    const existing = this.records.get(event.recordId);
    const payload = event.payload;
    const manifestHash = event.manifestHash ?? existing?.manifestHash;
    if (!isPhase08Sha256ManifestHash(manifestHash)) {
      throw new Error("Verified Phase 08 records require a sha256:<64 lowercase hex> manifest hash");
    }

    const persisted: PersistedPhase08CanonRecord = {
      recordId: event.recordId,
      recordType: stringPayload(payload.recordType) ?? existing?.recordType ?? event.kind,
      status: normalizeStatus(event.status ?? stringPayload(payload.status) ?? existing?.status ?? "PENDING"),
      manifestHash,
      contentUri: stringPayload(payload.contentUri) ?? existing?.contentUri ?? "",
      schemaVersion: event.schemaVersion ?? stringPayload(payload.schemaVersion) ?? existing?.schemaVersion ?? "unknown",
      rulesetVersion: stringPayload(payload.rulesetVersion) ?? existing?.rulesetVersion ?? "unknown",
      supersedesRecordId: stringPayload(payload.supersedesRecordId) ?? existing?.supersedesRecordId,
      verifiedAtIso: new Date(0).toISOString(),
      sourceBlockNumber: event.blockNumber,
      sourceLogIndex: event.logIndex,
      sourceTransactionHash: event.transactionHash,
    };

    this.records.set(event.recordId, persisted);
    this.cursor = {
      chainId: event.chainId,
      lastFinalizedBlock: event.blockNumber,
      lastProcessedBlock: event.blockNumber,
      lastProcessedLogIndex: event.logIndex,
    };
    this.version = `phase08-store-${this.records.size}-${event.blockNumber}-${event.logIndex}`;
    this.flush();
  }

  createDiff(fromVersion: string, chainId: number): ClientSyncDiff {
    const records = this.orderedRecords();
    const warnings =
      this.cursor && this.cursor.chainId !== chainId
        ? ["Requested chainId differs from the durable indexer cursor chainId."]
        : [];

    return {
      fromVersion,
      toVersion: this.version,
      chainId,
      changedRecords: records.filter((record) => record.status === "ACTIVE"),
      removedOrPausedRecordIds: records
        .filter((record) => ["PAUSED", "DEPRECATED", "SUPERSEDED", "REJECTED"].includes(record.status))
        .map((record) => record.recordId),
      minimumClientVersion: "phase08-dev-client",
      schemaVersion: "phase08.sync.v1",
      warnings,
      repairRequired: false,
    };
  }

  getCursor(): EventCursor | undefined {
    return this.cursor;
  }

  getRecord(recordId: string): PersistedPhase08CanonRecord | undefined {
    return this.records.get(recordId);
  }

  getVersion(): string {
    return this.version;
  }

  getBackingFilePath(): string {
    return this.filePath;
  }

  getLastRepair(): Phase08ReorgRepairRecord | undefined {
    return this.lastRepair;
  }

  listRecords(): PersistedPhase08CanonRecord[] {
    return this.orderedRecords();
  }

  rewindToFinalizedBlock(chainId: number, safeBlockNumber: number, reason: string): Phase08ReorgRepairResult {
    if (!Number.isInteger(safeBlockNumber) || safeBlockNumber < 0) {
      throw new Error("Phase 08 reorg repair requires a non-negative finalized block number");
    }
    if (reason.trim().length === 0) {
      throw new Error("Phase 08 reorg repair requires an audit reason");
    }
    if (!this.cursor) {
      throw new Error("Cannot repair Phase 08 durable store before a cursor exists");
    }
    if (this.cursor.chainId !== chainId) {
      throw new Error("Cannot repair Phase 08 durable store for a different chainId");
    }
    if (safeBlockNumber > this.cursor.lastProcessedBlock) {
      throw new Error("Cannot repair Phase 08 durable store to a future block");
    }

    const droppedRecordIds: string[] = [];
    for (const record of this.orderedRecords()) {
      if (record.sourceBlockNumber > safeBlockNumber) {
        this.records.delete(record.recordId);
        droppedRecordIds.push(record.recordId);
      }
    }

    const lastProcessedLogIndex = this.maxLogIndexAtBlock(safeBlockNumber);
    this.cursor = {
      chainId,
      lastFinalizedBlock: safeBlockNumber,
      lastProcessedBlock: safeBlockNumber,
      lastProcessedLogIndex,
    };
    this.lastRepair = {
      chainId,
      safeBlockNumber,
      reason,
      droppedRecordIds,
      repairedAtIso: new Date(0).toISOString(),
    };
    this.version = `phase08-store-${this.records.size}-${safeBlockNumber}-${lastProcessedLogIndex}-repair`;
    this.flush();

    return {
      ...this.lastRepair,
      retainedRecordCount: this.records.size,
      cursor: this.cursor,
      authority: NON_CANONICAL_AUTHORITY,
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }

  private load(): void {
    if (!existsSync(this.filePath)) return;

    const parsed = JSON.parse(readFileSync(this.filePath, "utf8")) as unknown;
    if (!isSnapshot(parsed)) {
      throw new Error("Invalid Phase 08 file store snapshot");
    }

    this.records.clear();
    for (const record of parsed.records) {
      this.records.set(record.recordId, record);
    }
    this.cursor = parsed.cursor;
    this.lastRepair = parsed.lastRepair;
    this.version = parsed.version;
  }

  private flush(): void {
    mkdirSync(dirname(this.filePath), { recursive: true });
    const snapshot: Phase08FileStoreSnapshot = {
      schemaVersion: FILE_SCHEMA_VERSION,
      authority: NON_CANONICAL_AUTHORITY,
      version: this.version,
      cursor: this.cursor,
      records: this.orderedRecords(),
      lastRepair: this.lastRepair,
    };
    const tempPath = `${this.filePath}.tmp`;
    writeFileSync(tempPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
    renameSync(tempPath, this.filePath);
  }

  private orderedRecords(): PersistedPhase08CanonRecord[] {
    return [...this.records.values()].sort((left, right) => {
      if (left.sourceBlockNumber !== right.sourceBlockNumber) {
        return left.sourceBlockNumber - right.sourceBlockNumber;
      }
      if (left.sourceLogIndex !== right.sourceLogIndex) {
        return left.sourceLogIndex - right.sourceLogIndex;
      }
      return left.recordId.localeCompare(right.recordId);
    });
  }

  private assertMonotonicCursor(event: ChainEventEnvelope): void {
    if (!this.cursor || this.cursor.chainId !== event.chainId) return;

    const movesBackwards =
      event.blockNumber < this.cursor.lastProcessedBlock ||
      (event.blockNumber === this.cursor.lastProcessedBlock && event.logIndex < this.cursor.lastProcessedLogIndex);
    if (movesBackwards) {
      throw new Error("Refusing to move Phase 08 durable cursor backwards without repair mode");
    }
  }

  private maxLogIndexAtBlock(blockNumber: number): number {
    const sameBlockRecords = this.orderedRecords().filter((record) => record.sourceBlockNumber === blockNumber);
    if (sameBlockRecords.length === 0) return -1;
    return Math.max(...sameBlockRecords.map((record) => record.sourceLogIndex));
  }
}

function isSnapshot(value: unknown): value is Phase08FileStoreSnapshot {
  if (!isObject(value)) return false;
  if (value.schemaVersion !== FILE_SCHEMA_VERSION) return false;
  if (value.authority !== NON_CANONICAL_AUTHORITY) return false;
  if (typeof value.version !== "string") return false;
  if (value.cursor !== undefined && !isCursor(value.cursor)) return false;
  if (value.lastRepair !== undefined && !isRepairRecord(value.lastRepair)) return false;
  return Array.isArray(value.records) && value.records.every(isPersistedRecord);
}

function isRepairRecord(value: unknown): value is Phase08ReorgRepairRecord {
  if (!isObject(value)) return false;
  return (
    typeof value.chainId === "number" &&
    typeof value.safeBlockNumber === "number" &&
    typeof value.reason === "string" &&
    Array.isArray(value.droppedRecordIds) &&
    value.droppedRecordIds.every((recordId) => typeof recordId === "string") &&
    typeof value.repairedAtIso === "string"
  );
}

function isPersistedRecord(value: unknown): value is PersistedPhase08CanonRecord {
  if (!isObject(value)) return false;
  if (typeof value.recordId !== "string") return false;
  if (typeof value.recordType !== "string") return false;
  if (!isCanonStatus(value.status)) return false;
  if (!isPhase08Sha256ManifestHash(value.manifestHash)) return false;
  if (typeof value.contentUri !== "string") return false;
  if (typeof value.schemaVersion !== "string") return false;
  if (typeof value.rulesetVersion !== "string") return false;
  if (value.supersedesRecordId !== undefined && typeof value.supersedesRecordId !== "string") return false;
  if (typeof value.verifiedAtIso !== "string") return false;
  if (typeof value.sourceBlockNumber !== "number") return false;
  if (typeof value.sourceLogIndex !== "number") return false;
  return typeof value.sourceTransactionHash === "string";
}

function isCursor(value: unknown): value is EventCursor {
  if (!isObject(value)) return false;
  return (
    typeof value.chainId === "number" &&
    typeof value.lastFinalizedBlock === "number" &&
    typeof value.lastProcessedBlock === "number" &&
    typeof value.lastProcessedLogIndex === "number"
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeStatus(status: string): CanonRecordStatus {
  const normalized = status.toUpperCase();
  if (normalized === "ACTIVE") return "ACTIVE";
  if (normalized === "PAUSED") return "PAUSED";
  if (normalized === "DEPRECATED") return "DEPRECATED";
  if (normalized === "SUPERSEDED") return "SUPERSEDED";
  if (normalized === "REJECTED") return "REJECTED";
  return "PENDING";
}

function isCanonStatus(value: unknown): value is CanonRecordStatus {
  return (
    value === "PENDING" ||
    value === "ACTIVE" ||
    value === "PAUSED" ||
    value === "DEPRECATED" ||
    value === "SUPERSEDED" ||
    value === "REJECTED"
  );
}

function stringPayload(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}
