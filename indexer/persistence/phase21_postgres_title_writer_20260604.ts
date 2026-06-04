import type {
  Phase08PostgresStatement,
  Phase08PostgresTransactionRunner,
} from "./phase08_postgres_verified_record_writer_20260524";
import type { Phase21IndexedTitleRecord, Phase21TitleIndexerDiff } from "../title/phase21_title_event_indexer_20260604";

const NON_CANONICAL_AUTHORITY = "non_canonical_title_indexer_mirror";

export interface Phase21PostgresTitleWriteResult {
  authority: typeof NON_CANONICAL_AUTHORITY;
  chainId: number;
  titleCount: number;
  statementLabels: readonly Phase08PostgresStatement["label"][];
}

export class Phase21PostgresTitleWriter {
  constructor(private readonly runner: Phase08PostgresTransactionRunner) {}

  async writeTitleDiff(diff: Phase21TitleIndexerDiff): Promise<Phase21PostgresTitleWriteResult> {
    if (diff.canonicalAuthority !== false) throw new Error("Phase 21 title writer only accepts non-canonical diffs");
    if (diff.authority !== NON_CANONICAL_AUTHORITY) throw new Error("Phase 21 title writer requires title indexer authority");
    const statements = [
      buildPhase21TitleMetadataUpsertStatement(),
      ...diff.changedTitles.map((title) => buildPhase21TitleUpsertStatement(diff.chainId, title)),
    ];

    await this.runner.transaction(async (client) => {
      for (const statement of statements) {
        await client.query(statement);
      }
    });

    return {
      authority: NON_CANONICAL_AUTHORITY,
      chainId: diff.chainId,
      titleCount: diff.changedTitles.length,
      statementLabels: statements.map((statement) => statement.label),
    };
  }
}

export function buildPhase21TitleMetadataUpsertStatement(): Phase08PostgresStatement {
  return {
    label: "upsert_phase21_title_metadata",
    text: `
      INSERT INTO phase21_settlement_indexer_metadata (key, value)
      VALUES ('title_authority', 'non_canonical_title_indexer_mirror')
      ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value,
          updated_at = now()
    `,
    values: [],
  };
}

export function buildPhase21TitleUpsertStatement(
  chainId: number,
  title: Phase21IndexedTitleRecord,
): Phase08PostgresStatement {
  return {
    label: "upsert_phase21_title_record",
    text: `
      INSERT INTO phase21_title_records (
        chain_id,
        title_id,
        title_kind,
        definition_id,
        location_id,
        owner,
        manifest_hash,
        transferable,
        at_risk,
        active,
        created_at_chain,
        updated_at_chain,
        last_event_kind,
        last_settlement_id,
        source_block_number,
        source_log_index,
        source_transaction_hash
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::numeric, $12::numeric, $13, $14, $15, $16, $17)
      ON CONFLICT (chain_id, title_id) DO UPDATE
      SET title_kind = EXCLUDED.title_kind,
          definition_id = EXCLUDED.definition_id,
          location_id = EXCLUDED.location_id,
          owner = EXCLUDED.owner,
          manifest_hash = EXCLUDED.manifest_hash,
          transferable = EXCLUDED.transferable,
          at_risk = EXCLUDED.at_risk,
          active = EXCLUDED.active,
          created_at_chain = EXCLUDED.created_at_chain,
          updated_at_chain = EXCLUDED.updated_at_chain,
          last_event_kind = EXCLUDED.last_event_kind,
          last_settlement_id = EXCLUDED.last_settlement_id,
          source_block_number = EXCLUDED.source_block_number,
          source_log_index = EXCLUDED.source_log_index,
          source_transaction_hash = EXCLUDED.source_transaction_hash,
          updated_at = now()
    `,
    values: [
      chainId,
      title.titleId,
      title.kind,
      title.definitionId,
      title.locationId,
      title.owner,
      title.manifestHash,
      title.transferable,
      title.atRisk,
      title.active,
      title.createdAt,
      title.updatedAt,
      title.lastEventKind,
      title.lastSettlementId ?? null,
      title.sourceBlockNumber,
      title.sourceLogIndex,
      title.sourceTransactionHash,
    ],
  };
}
