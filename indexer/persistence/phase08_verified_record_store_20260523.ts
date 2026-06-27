import type { ChainEventEnvelope, ChainEventSink, EventCursor } from "../world-indexer/phase08_chain_event_listener_20260521";
import {
  isPhase08Sha256ManifestHash,
  type CanonRecordStatus,
  type ClientSyncDiff,
  type VerifiedCanonRecord,
} from "../cache/phase08_verified_universe_cache_20260521";

export interface PersistedPhase08CanonRecord extends VerifiedCanonRecord {
  sourceBlockNumber: number;
  sourceLogIndex: number;
  sourceTransactionHash: string;
}

export class Phase08InMemoryVerifiedRecordStore implements ChainEventSink {
  private readonly records = new Map<string, PersistedPhase08CanonRecord>();
  private cursor: EventCursor | undefined;
  private version = "phase08-store-empty";

  async acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void> {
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
  }

  createDiff(fromVersion: string, chainId: number): ClientSyncDiff {
    const records = [...this.records.values()];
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
      warnings: [],
      repairRequired: false,
    };
  }

  getCursor(): EventCursor | undefined {
    return this.cursor;
  }

  getRecord(recordId: string): PersistedPhase08CanonRecord | undefined {
    return this.records.get(recordId);
  }

  listRecords(): PersistedPhase08CanonRecord[] {
    return [...this.records.values()];
  }

  isCanonicalAuthority(): false {
    return false;
  }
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

function stringPayload(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}
