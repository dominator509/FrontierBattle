-- Phase 08 verified indexer PostgreSQL schema.
-- This database is a rebuildable, non-canonical mirror of on-chain canon records.

BEGIN;

CREATE TABLE IF NOT EXISTS phase08_schema_migrations (
  migration_id text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now(),
  checksum_sha256 text NOT NULL CHECK (checksum_sha256 LIKE 'sha256:%')
);

CREATE TABLE IF NOT EXISTS phase08_indexer_metadata (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT phase08_metadata_authority_check CHECK (
    key <> 'authority' OR value = 'non_canonical_indexer_mirror'
  )
);

INSERT INTO phase08_indexer_metadata (key, value)
VALUES
  ('authority', 'non_canonical_indexer_mirror'),
  ('schema_version', 'phase08.postgres.v1')
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value,
    updated_at = now();

CREATE TABLE IF NOT EXISTS phase08_indexer_cursor (
  chain_id integer PRIMARY KEY CHECK (chain_id > 0),
  last_finalized_block bigint NOT NULL CHECK (last_finalized_block >= 0),
  last_processed_block bigint NOT NULL CHECK (last_processed_block >= 0),
  last_processed_log_index integer NOT NULL CHECK (last_processed_log_index >= -1),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT phase08_cursor_finalized_not_after_processed CHECK (
    last_finalized_block <= last_processed_block
  )
);

CREATE TABLE IF NOT EXISTS phase08_block_anchors (
  chain_id integer NOT NULL CHECK (chain_id > 0),
  block_number bigint NOT NULL CHECK (block_number >= 0),
  block_hash char(66) NOT NULL CHECK (block_hash ~ '^0x[0-9a-f]{64}$'),
  parent_hash char(66) NOT NULL CHECK (parent_hash ~ '^0x[0-9a-f]{64}$'),
  captured_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, block_number)
);

CREATE TABLE IF NOT EXISTS phase08_verified_records (
  chain_id integer NOT NULL CHECK (chain_id > 0),
  record_id text NOT NULL,
  record_type text NOT NULL,
  status text NOT NULL CHECK (
    status IN ('PENDING', 'ACTIVE', 'PAUSED', 'DEPRECATED', 'SUPERSEDED', 'REJECTED')
  ),
  manifest_hash text NOT NULL CHECK (manifest_hash LIKE 'sha256:%'),
  content_uri text NOT NULL,
  schema_version text NOT NULL,
  ruleset_version text NOT NULL,
  supersedes_record_id text,
  verified_at timestamptz NOT NULL,
  source_block_number bigint NOT NULL CHECK (source_block_number >= 0),
  source_log_index integer NOT NULL CHECK (source_log_index >= 0),
  source_transaction_hash char(66) NOT NULL CHECK (source_transaction_hash ~ '^0x[0-9a-f]{64}$'),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, record_id)
);

CREATE INDEX IF NOT EXISTS phase08_verified_records_source_order_idx
ON phase08_verified_records (chain_id, source_block_number, source_log_index);

CREATE INDEX IF NOT EXISTS phase08_verified_records_active_idx
ON phase08_verified_records (chain_id, record_type, record_id)
WHERE status = 'ACTIVE';

CREATE TABLE IF NOT EXISTS phase08_reorg_repairs (
  chain_id integer NOT NULL CHECK (chain_id > 0),
  safe_block_number bigint NOT NULL CHECK (safe_block_number >= 0),
  reason text NOT NULL CHECK (length(trim(reason)) > 0),
  dropped_record_ids jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(dropped_record_ids) = 'array'),
  repaired_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, repaired_at)
);

CREATE INDEX IF NOT EXISTS phase08_reorg_repairs_chain_order_idx
ON phase08_reorg_repairs (chain_id, safe_block_number, repaired_at);

COMMIT;
