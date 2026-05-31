import type {
  Phase08PostgresStatement,
  Phase08PostgresTransactionRunner,
} from "./phase08_postgres_verified_record_writer_20260524";
import type {
  Phase21IndexedEconomyBalance,
  Phase21IndexedSettlementRecord,
  Phase21SettlementIndexerDiff,
} from "../settlement/phase21_settlement_event_indexer_20260531";

const NON_CANONICAL_AUTHORITY = "non_canonical_settlement_indexer_mirror";

export interface Phase21PostgresSettlementWriteResult {
  authority: typeof NON_CANONICAL_AUTHORITY;
  chainId: number;
  settlementCount: number;
  balanceCount: number;
  statementLabels: readonly Phase08PostgresStatement["label"][];
}

export class Phase21PostgresSettlementWriter {
  constructor(private readonly runner: Phase08PostgresTransactionRunner) {}

  async writeSettlementDiff(diff: Phase21SettlementIndexerDiff): Promise<Phase21PostgresSettlementWriteResult> {
    if (diff.canonicalAuthority !== false) throw new Error("Phase 21 settlement writer only accepts non-canonical diffs");
    if (diff.authority !== NON_CANONICAL_AUTHORITY) throw new Error("Phase 21 settlement writer requires settlement indexer authority");
    const statements = [
      buildPhase21SettlementMetadataUpsertStatement(),
      ...diff.changedSettlements.map((settlement) => buildPhase21SettlementUpsertStatement(diff.chainId, settlement)),
      ...diff.changedBalances.map((balance) => buildPhase21EconomyBalanceUpsertStatement(diff.chainId, balance)),
    ];

    await this.runner.transaction(async (client) => {
      for (const statement of statements) {
        await client.query(statement);
      }
    });

    return {
      authority: NON_CANONICAL_AUTHORITY,
      chainId: diff.chainId,
      settlementCount: diff.changedSettlements.length,
      balanceCount: diff.changedBalances.length,
      statementLabels: statements.map((statement) => statement.label),
    };
  }
}

export function buildPhase21SettlementMetadataUpsertStatement(): Phase08PostgresStatement {
  return {
    label: "upsert_phase21_settlement_metadata",
    text: `
      INSERT INTO phase21_settlement_indexer_metadata (key, value)
      VALUES ('authority', 'non_canonical_settlement_indexer_mirror')
      ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value,
          updated_at = now()
    `,
    values: [],
  };
}

export function buildPhase21SettlementUpsertStatement(
  chainId: number,
  settlement: Phase21IndexedSettlementRecord,
): Phase08PostgresStatement {
  return {
    label: "upsert_phase21_settlement",
    text: `
      INSERT INTO phase21_settlement_records (
        chain_id,
        settlement_id,
        session_id,
        settlement_kind,
        validator,
        final_balance_root,
        participant_count,
        balance_delta_count,
        status,
        source_block_number,
        source_log_index,
        source_transaction_hash
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (chain_id, settlement_id) DO UPDATE
      SET session_id = EXCLUDED.session_id,
          settlement_kind = EXCLUDED.settlement_kind,
          validator = EXCLUDED.validator,
          final_balance_root = EXCLUDED.final_balance_root,
          participant_count = EXCLUDED.participant_count,
          balance_delta_count = EXCLUDED.balance_delta_count,
          status = EXCLUDED.status,
          source_block_number = EXCLUDED.source_block_number,
          source_log_index = EXCLUDED.source_log_index,
          source_transaction_hash = EXCLUDED.source_transaction_hash,
          updated_at = now()
    `,
    values: [
      chainId,
      settlement.settlementId,
      settlement.sessionId,
      settlement.settlementKind,
      settlement.validator,
      settlement.finalBalanceRoot,
      settlement.participantCount,
      settlement.balanceDeltaCount,
      settlement.status,
      settlement.sourceBlockNumber,
      settlement.sourceLogIndex,
      settlement.sourceTransactionHash,
    ],
  };
}

export function buildPhase21EconomyBalanceUpsertStatement(
  chainId: number,
  balance: Phase21IndexedEconomyBalance,
): Phase08PostgresStatement {
  return {
    label: "upsert_phase21_economy_balance",
    text: `
      INSERT INTO phase21_economy_balances (
        chain_id,
        account,
        asset_id,
        balance,
        last_settlement_id,
        last_reason_hash,
        source_block_number,
        source_log_index
      )
      VALUES ($1, $2, $3, $4::numeric, $5, $6, $7, $8)
      ON CONFLICT (chain_id, account, asset_id) DO UPDATE
      SET balance = EXCLUDED.balance,
          last_settlement_id = EXCLUDED.last_settlement_id,
          last_reason_hash = EXCLUDED.last_reason_hash,
          source_block_number = EXCLUDED.source_block_number,
          source_log_index = EXCLUDED.source_log_index,
          updated_at = now()
    `,
    values: [
      chainId,
      balance.account,
      balance.assetId,
      balance.balance,
      balance.lastSettlementId,
      balance.lastReasonHash,
      balance.sourceBlockNumber,
      balance.sourceLogIndex,
    ],
  };
}
