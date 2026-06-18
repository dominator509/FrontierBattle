import {
  isPhase08Sha256ManifestHash,
  type CanonRecordStatus,
} from "../cache/phase08_verified_universe_cache_20260521";
import type {
  ChainEventEnvelope,
  ChainEventSink,
  EventCursor,
} from "../world-indexer/phase08_chain_event_listener_20260521";
import type { PersistedPhase08CanonRecord } from "./phase08_verified_record_store_20260523";

const NON_CANONICAL_AUTHORITY = "non_canonical_indexer_mirror";

export type Phase08PostgresStatementLabel =
  | "upsert_metadata"
  | "upsert_verified_record"
  | "upsert_cursor"
  | "execute_migration"
  | "guard_migration_checksum"
  | "journal_migration"
  | "upsert_phase21_settlement_metadata"
  | "upsert_phase21_settlement"
  | "upsert_phase21_economy_balance"
  | "upsert_phase21_title_metadata"
  | "upsert_phase21_title_record"
  | "upsert_phase13_governance_metadata"
  | "upsert_phase13_governance_proposal"
  | "upsert_phase13_governance_vote";

export interface Phase08PostgresStatement {
  label: Phase08PostgresStatementLabel;
  text: string;
  values: readonly unknown[];
}

export interface Phase08PostgresTransactionClient {
  query(statement: Phase08PostgresStatement): Promise<void>;
}

export interface Phase08PostgresTransactionRunner {
  transaction<T>(work: (client: Phase08PostgresTransactionClient) => Promise<T>): Promise<T>;
}

export interface Phase08PostgresVerifiedRecordWriterOptions {
  finalizedBlockLag?: number;
  clock?: () => Date;
}

export interface Phase08PostgresWriteResult {
  authority: typeof NON_CANONICAL_AUTHORITY;
  cursor: EventCursor;
  record: PersistedPhase08CanonRecord;
  statementLabels: readonly Phase08PostgresStatementLabel[];
}

export class Phase08PostgresVerifiedRecordWriter implements ChainEventSink {
  private readonly finalizedBlockLag: number;
  private readonly clock: () => Date;

  constructor(
    private readonly runner: Phase08PostgresTransactionRunner,
    options: Phase08PostgresVerifiedRecordWriterOptions = {},
  ) {
    this.finalizedBlockLag = options.finalizedBlockLag ?? 12;
    if (!Number.isInteger(this.finalizedBlockLag) || this.finalizedBlockLag < 0) {
      throw new Error("Phase 08 Postgres writer finalizedBlockLag must be a non-negative integer");
    }
    this.clock = options.clock ?? (() => new Date());
  }

  async acceptVerifiedEvent(event: ChainEventEnvelope): Promise<void> {
    await this.writeVerifiedEvent(event);
  }

  async writeVerifiedEvent(event: ChainEventEnvelope): Promise<Phase08PostgresWriteResult> {
    const record = buildPersistedRecord(event, this.clock());
    const cursor: EventCursor = {
      chainId: event.chainId,
      lastFinalizedBlock: Math.max(0, event.blockNumber - this.finalizedBlockLag),
      lastProcessedBlock: event.blockNumber,
      lastProcessedLogIndex: event.logIndex,
    };
    const statements = [
      buildMetadataUpsertStatement(),
      buildVerifiedRecordUpsertStatement(event.chainId, record),
      buildCursorUpsertStatement(cursor),
    ] as const;

    await this.runner.transaction(async (client) => {
      for (const statement of statements) {
        await client.query(statement);
      }
    });

    return {
      authority: NON_CANONICAL_AUTHORITY,
      cursor,
      record,
      statementLabels: statements.map((statement) => statement.label),
    };
  }

  isCanonicalAuthority(): false {
    return false;
  }
}

export function buildMetadataUpsertStatement(): Phase08PostgresStatement {
  return {
    label: "upsert_metadata",
    text: `
      INSERT INTO phase08_indexer_metadata (key, value)
      VALUES ('authority', 'non_canonical_indexer_mirror')
      ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value,
          updated_at = now()
    `,
    values: [],
  };
}

export function buildVerifiedRecordUpsertStatement(
  chainId: number,
  record: PersistedPhase08CanonRecord,
): Phase08PostgresStatement {
  return {
    label: "upsert_verified_record",
    text: `
      INSERT INTO phase08_verified_records (
        chain_id,
        record_id,
        record_type,
        status,
        manifest_hash,
        content_uri,
        schema_version,
        ruleset_version,
        supersedes_record_id,
        verified_at,
        source_block_number,
        source_log_index,
        source_transaction_hash
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::timestamptz, $11, $12, $13)
      ON CONFLICT (chain_id, record_id) DO UPDATE
      SET record_type = EXCLUDED.record_type,
          status = EXCLUDED.status,
          manifest_hash = EXCLUDED.manifest_hash,
          content_uri = EXCLUDED.content_uri,
          schema_version = EXCLUDED.schema_version,
          ruleset_version = EXCLUDED.ruleset_version,
          supersedes_record_id = EXCLUDED.supersedes_record_id,
          verified_at = EXCLUDED.verified_at,
          source_block_number = EXCLUDED.source_block_number,
          source_log_index = EXCLUDED.source_log_index,
          source_transaction_hash = EXCLUDED.source_transaction_hash,
          updated_at = now()
    `,
    values: [
      chainId,
      record.recordId,
      record.recordType,
      record.status,
      record.manifestHash,
      record.contentUri,
      record.schemaVersion,
      record.rulesetVersion,
      record.supersedesRecordId ?? null,
      record.verifiedAtIso,
      record.sourceBlockNumber,
      record.sourceLogIndex,
      record.sourceTransactionHash,
    ],
  };
}

export function buildCursorUpsertStatement(cursor: EventCursor): Phase08PostgresStatement {
  return {
    label: "upsert_cursor",
    text: `
      INSERT INTO phase08_indexer_cursor (
        chain_id,
        last_finalized_block,
        last_processed_block,
        last_processed_log_index
      )
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (chain_id) DO UPDATE
      SET last_finalized_block = EXCLUDED.last_finalized_block,
          last_processed_block = EXCLUDED.last_processed_block,
          last_processed_log_index = EXCLUDED.last_processed_log_index,
          updated_at = now()
      WHERE phase08_indexer_cursor.last_processed_block < EXCLUDED.last_processed_block
         OR (
           phase08_indexer_cursor.last_processed_block = EXCLUDED.last_processed_block
           AND phase08_indexer_cursor.last_processed_log_index <= EXCLUDED.last_processed_log_index
         )
    `,
    values: [
      cursor.chainId,
      cursor.lastFinalizedBlock,
      cursor.lastProcessedBlock,
      cursor.lastProcessedLogIndex,
    ],
  };
}

function buildPersistedRecord(event: ChainEventEnvelope, verifiedAt: Date): PersistedPhase08CanonRecord {
  const manifestHash = event.manifestHash;
  if (!isPhase08Sha256ManifestHash(manifestHash)) {
    throw new Error("Phase 08 Postgres writer requires a sha256:<64 lowercase hex> manifest hash");
  }
  if (!event.transactionHash.startsWith("0x")) {
    throw new Error("Phase 08 Postgres writer requires a 0x transaction hash");
  }

  const payload = event.payload;
  return {
    recordId: event.recordId,
    recordType: stringPayload(payload.recordType) ?? event.kind,
    status: normalizeStatus(event.status ?? stringPayload(payload.status) ?? "PENDING"),
    manifestHash,
    contentUri: stringPayload(payload.contentUri) ?? "",
    schemaVersion: event.schemaVersion ?? stringPayload(payload.schemaVersion) ?? "unknown",
    rulesetVersion: stringPayload(payload.rulesetVersion) ?? "unknown",
    supersedesRecordId: stringPayload(payload.supersedesRecordId),
    verifiedAtIso: verifiedAt.toISOString(),
    sourceBlockNumber: event.blockNumber,
    sourceLogIndex: event.logIndex,
    sourceTransactionHash: event.transactionHash.toLowerCase(),
  };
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
