/**
 * phase08_verified_universe_cache_20260521.ts
 * Phase 08 scaffold: rebuildable verified mirror of canonical universe records.
 *
 * SECURITY RULE: this cache is NOT the source of truth. It is a performance mirror
 * derived from chain records and verified content-addressed packages.
 */

export type CanonRecordStatus = "PENDING" | "ACTIVE" | "PAUSED" | "DEPRECATED" | "SUPERSEDED" | "REJECTED";

export interface VerifiedCanonRecord {
  recordId: string;
  recordType: string;
  status: CanonRecordStatus;
  manifestHash: string;
  contentUri: string;
  schemaVersion: string;
  rulesetVersion: string;
  supersedesRecordId?: string;
  verifiedAtIso: string;
}

export interface ClientSyncDiff {
  fromVersion: string;
  toVersion: string;
  chainId: number;
  changedRecords: VerifiedCanonRecord[];
  removedOrPausedRecordIds: string[];
  minimumClientVersion: string;
  schemaVersion: string;
  warnings: string[];
  repairRequired: boolean;
}

export class Phase08VerifiedUniverseCache {
  private records = new Map<string, VerifiedCanonRecord>();
  private version = "phase08-empty";

  getVersion(): string {
    return this.version;
  }

  upsertVerifiedRecord(record: Omit<VerifiedCanonRecord, "verifiedAtIso">): VerifiedCanonRecord {
    if (!record.manifestHash || !record.manifestHash.startsWith("sha256:")) {
      throw new Error("Verified records require a sha256 manifestHash");
    }
    const verified: VerifiedCanonRecord = {
      ...record,
      verifiedAtIso: new Date().toISOString(),
    };
    this.records.set(record.recordId, verified);
    this.version = `phase08-${this.records.size}-${record.recordId}`;
    return verified;
  }

  createDiff(fromVersion: string, chainId: number): ClientSyncDiff {
    const changedRecords = Array.from(this.records.values()).filter((record) => record.status === "ACTIVE");
    const removedOrPausedRecordIds = Array.from(this.records.values())
      .filter((record) => record.status === "PAUSED" || record.status === "DEPRECATED" || record.status === "SUPERSEDED" || record.status === "REJECTED")
      .map((record) => record.recordId);

    return {
      fromVersion,
      toVersion: this.version,
      chainId,
      changedRecords,
      removedOrPausedRecordIds,
      minimumClientVersion: "phase08-dev-client",
      schemaVersion: "phase08.sync.v1",
      warnings: [],
      repairRequired: false,
    };
  }

  markRepairRequired(fromVersion: string, chainId: number, reason: string): ClientSyncDiff {
    return {
      fromVersion,
      toVersion: this.version,
      chainId,
      changedRecords: [],
      removedOrPausedRecordIds: [],
      minimumClientVersion: "phase08-dev-client",
      schemaVersion: "phase08.sync.v1",
      warnings: [reason],
      repairRequired: true,
    };
  }
}
