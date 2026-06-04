-- Phase 21 settlement/economy PostgreSQL schema.
-- This database is a rebuildable, non-canonical mirror of SettlementRegistry events.

BEGIN;

CREATE TABLE IF NOT EXISTS phase21_settlement_schema_migrations (
  migration_id text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now(),
  checksum_sha256 text NOT NULL CHECK (checksum_sha256 LIKE 'sha256:%')
);

CREATE TABLE IF NOT EXISTS phase21_settlement_indexer_metadata (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT phase21_settlement_metadata_authority_check CHECK (
    key <> 'authority' OR value = 'non_canonical_settlement_indexer_mirror'
  )
);

INSERT INTO phase21_settlement_indexer_metadata (key, value)
VALUES
  ('authority', 'non_canonical_settlement_indexer_mirror'),
  ('title_authority', 'non_canonical_title_indexer_mirror'),
  ('schema_version', 'phase21.settlement.postgres.v1')
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value,
    updated_at = now();

CREATE TABLE IF NOT EXISTS phase21_settlement_records (
  chain_id integer NOT NULL CHECK (chain_id > 0),
  settlement_id char(66) NOT NULL CHECK (settlement_id ~ '^0x[0-9a-f]{64}$'),
  session_id char(66) NOT NULL CHECK (session_id ~ '^0x[0-9a-f]{64}$'),
  settlement_kind text NOT NULL CHECK (length(trim(settlement_kind)) > 0),
  validator char(42) NOT NULL CHECK (validator ~ '^0x[0-9a-f]{40}$'),
  final_balance_root char(66) NOT NULL CHECK (final_balance_root ~ '^0x[0-9a-f]{64}$'),
  participant_count integer NOT NULL CHECK (participant_count >= 0),
  balance_delta_count integer NOT NULL CHECK (balance_delta_count >= 0),
  status text NOT NULL CHECK (status IN ('RECORDED', 'REORG_REMOVED')),
  source_block_number bigint NOT NULL CHECK (source_block_number >= 0),
  source_log_index integer NOT NULL CHECK (source_log_index >= 0),
  source_transaction_hash char(66) NOT NULL CHECK (source_transaction_hash ~ '^0x[0-9a-f]{64}$'),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, settlement_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS phase21_settlement_records_session_idx
ON phase21_settlement_records (chain_id, session_id)
WHERE status = 'RECORDED';

CREATE INDEX IF NOT EXISTS phase21_settlement_records_source_order_idx
ON phase21_settlement_records (chain_id, source_block_number, source_log_index);

CREATE TABLE IF NOT EXISTS phase21_economy_balances (
  chain_id integer NOT NULL CHECK (chain_id > 0),
  account char(42) NOT NULL CHECK (account ~ '^0x[0-9a-f]{40}$'),
  asset_id char(66) NOT NULL CHECK (asset_id ~ '^0x[0-9a-f]{64}$'),
  balance numeric(78, 0) NOT NULL CHECK (balance >= 0),
  last_settlement_id char(66) NOT NULL CHECK (last_settlement_id ~ '^0x[0-9a-f]{64}$'),
  last_reason_hash char(66) NOT NULL CHECK (last_reason_hash ~ '^0x[0-9a-f]{64}$'),
  source_block_number bigint NOT NULL CHECK (source_block_number >= 0),
  source_log_index integer NOT NULL CHECK (source_log_index >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, account, asset_id)
);

CREATE INDEX IF NOT EXISTS phase21_economy_balances_settlement_idx
ON phase21_economy_balances (chain_id, last_settlement_id);

CREATE TABLE IF NOT EXISTS phase21_title_records (
  chain_id integer NOT NULL CHECK (chain_id > 0),
  title_id char(66) NOT NULL CHECK (title_id ~ '^0x[0-9a-f]{64}$'),
  title_kind text NOT NULL CHECK (length(trim(title_kind)) > 0),
  definition_id char(66) NOT NULL CHECK (definition_id ~ '^0x[0-9a-f]{64}$'),
  location_id char(66) NOT NULL CHECK (location_id ~ '^0x[0-9a-f]{64}$'),
  owner char(42) NOT NULL CHECK (owner ~ '^0x[0-9a-f]{40}$'),
  manifest_hash char(66) NOT NULL CHECK (manifest_hash ~ '^0x[0-9a-f]{64}$'),
  transferable boolean NOT NULL,
  at_risk boolean NOT NULL,
  active boolean NOT NULL,
  created_at_chain numeric(78, 0) NOT NULL CHECK (created_at_chain >= 0),
  updated_at_chain numeric(78, 0) NOT NULL CHECK (updated_at_chain >= 0),
  last_event_kind text NOT NULL CHECK (
    last_event_kind IN (
      'TITLE_CREATED',
      'TITLE_TRANSFERRED',
      'TITLE_SETTLEMENT_TRANSFERRED',
      'TITLE_RISK_STATUS_CHANGED',
      'TITLE_LOCATION_UPDATED'
    )
  ),
  last_settlement_id char(66) CHECK (last_settlement_id IS NULL OR last_settlement_id ~ '^0x[0-9a-f]{64}$'),
  source_block_number bigint NOT NULL CHECK (source_block_number >= 0),
  source_log_index integer NOT NULL CHECK (source_log_index >= 0),
  source_transaction_hash char(66) NOT NULL CHECK (source_transaction_hash ~ '^0x[0-9a-f]{64}$'),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, title_id)
);

CREATE INDEX IF NOT EXISTS phase21_title_records_owner_idx
ON phase21_title_records (chain_id, owner);

CREATE INDEX IF NOT EXISTS phase21_title_records_settlement_idx
ON phase21_title_records (chain_id, last_settlement_id)
WHERE last_settlement_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS phase21_title_records_source_order_idx
ON phase21_title_records (chain_id, source_block_number, source_log_index);

COMMIT;
