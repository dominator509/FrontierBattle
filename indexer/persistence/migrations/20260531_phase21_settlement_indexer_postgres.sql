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
  ('governance_authority', 'non_canonical_governance_indexer_mirror'),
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

CREATE TABLE IF NOT EXISTS phase13_governance_proposals (
  chain_id integer NOT NULL CHECK (chain_id > 0),
  proposal_id char(66) NOT NULL CHECK (proposal_id ~ '^0x[0-9a-f]{64}$'),
  target_record_id char(66) CHECK (target_record_id IS NULL OR target_record_id ~ '^0x[0-9a-f]{64}$'),
  manifest_hash text CHECK (manifest_hash IS NULL OR manifest_hash ~ '^(0x[0-9a-f]{64}|sha256:[0-9a-f]{64})$'),
  proposer char(42) CHECK (proposer IS NULL OR proposer ~ '^0x[0-9a-f]{40}$'),
  content_package_hash char(66) CHECK (content_package_hash IS NULL OR content_package_hash ~ '^0x[0-9a-f]{64}$'),
  proposal_kind text CHECK (proposal_kind IS NULL OR length(trim(proposal_kind)) > 0),
  status text NOT NULL CHECK (
    status IN (
      'DRAFT',
      'PROPOSED',
      'SUBMITTED',
      'VALIDATED',
      'REVIEW',
      'VOTING',
      'APPROVED',
      'REJECTED',
      'APPEALED',
      'TIMELOCKED',
      'ACTIVE',
      'PAUSED',
      'DEPRECATED',
      'SUPERSEDED',
      'MIGRATED',
      'UNKNOWN'
    )
  ),
  previous_status text CHECK (
    previous_status IS NULL OR previous_status IN (
      'DRAFT',
      'PROPOSED',
      'SUBMITTED',
      'VALIDATED',
      'REVIEW',
      'VOTING',
      'APPROVED',
      'REJECTED',
      'APPEALED',
      'TIMELOCKED',
      'ACTIVE',
      'PAUSED',
      'DEPRECATED',
      'SUPERSEDED',
      'MIGRATED',
      'UNKNOWN'
    )
  ),
  yes_votes numeric(78, 0) NOT NULL CHECK (yes_votes >= 0),
  no_votes numeric(78, 0) NOT NULL CHECK (no_votes >= 0),
  vote_count integer NOT NULL CHECK (vote_count >= 0),
  voting_starts_at bigint CHECK (voting_starts_at IS NULL OR voting_starts_at >= 0),
  voting_ends_at bigint CHECK (voting_ends_at IS NULL OR voting_ends_at >= 0),
  timelock_ends_at bigint CHECK (timelock_ends_at IS NULL OR timelock_ends_at >= 0),
  supersedes_proposal_id char(66) CHECK (supersedes_proposal_id IS NULL OR supersedes_proposal_id ~ '^0x[0-9a-f]{64}$'),
  superseded_by_proposal_id char(66) CHECK (superseded_by_proposal_id IS NULL OR superseded_by_proposal_id ~ '^0x[0-9a-f]{64}$'),
  reason_hash char(66) CHECK (reason_hash IS NULL OR reason_hash ~ '^0x[0-9a-f]{64}$'),
  appeal_content_package_hash char(66) CHECK (appeal_content_package_hash IS NULL OR appeal_content_package_hash ~ '^0x[0-9a-f]{64}$'),
  appeal_evidence_hash char(66) CHECK (appeal_evidence_hash IS NULL OR appeal_evidence_hash ~ '^0x[0-9a-f]{64}$'),
  review_attestation_count integer CHECK (review_attestation_count IS NULL OR review_attestation_count >= 0),
  review_attestation_kind_count integer CHECK (review_attestation_kind_count IS NULL OR review_attestation_kind_count >= 0),
  last_review_attester char(42) CHECK (last_review_attester IS NULL OR last_review_attester ~ '^0x[0-9a-f]{40}$'),
  last_review_kind integer CHECK (last_review_kind IS NULL OR last_review_kind >= 0),
  last_review_content_package_hash char(66) CHECK (last_review_content_package_hash IS NULL OR last_review_content_package_hash ~ '^0x[0-9a-f]{64}$'),
  last_review_attestation_hash char(66) CHECK (last_review_attestation_hash IS NULL OR last_review_attestation_hash ~ '^0x[0-9a-f]{64}$'),
  consensus_eligible_weight numeric(78, 0) CHECK (consensus_eligible_weight IS NULL OR consensus_eligible_weight >= 0),
  consensus_participation_weight numeric(78, 0) CHECK (consensus_participation_weight IS NULL OR consensus_participation_weight >= 0),
  consensus_yes_weight numeric(78, 0) CHECK (consensus_yes_weight IS NULL OR consensus_yes_weight >= 0),
  consensus_no_weight numeric(78, 0) CHECK (consensus_no_weight IS NULL OR consensus_no_weight >= 0),
  consensus_abstain_weight numeric(78, 0) CHECK (consensus_abstain_weight IS NULL OR consensus_abstain_weight >= 0),
  consensus_tally_hash char(66) CHECK (consensus_tally_hash IS NULL OR consensus_tally_hash ~ '^0x[0-9a-f]{64}$'),
  consensus_tally_passed boolean,
  consensus_eligible_voter_root_hash char(66) CHECK (consensus_eligible_voter_root_hash IS NULL OR consensus_eligible_voter_root_hash ~ '^0x[0-9a-f]{64}$'),
  consensus_vote_weight_root_hash char(66) CHECK (consensus_vote_weight_root_hash IS NULL OR consensus_vote_weight_root_hash ~ '^0x[0-9a-f]{64}$'),
  consensus_delegation_root_hash char(66) CHECK (consensus_delegation_root_hash IS NULL OR consensus_delegation_root_hash ~ '^0x[0-9a-f]{64}$'),
  activation_readiness_content_package_hash char(66) CHECK (activation_readiness_content_package_hash IS NULL OR activation_readiness_content_package_hash ~ '^0x[0-9a-f]{64}$'),
  activation_schema_support_hash char(66) CHECK (activation_schema_support_hash IS NULL OR activation_schema_support_hash ~ '^0x[0-9a-f]{64}$'),
  activation_indexer_client_sync_hash char(66) CHECK (activation_indexer_client_sync_hash IS NULL OR activation_indexer_client_sync_hash ~ '^0x[0-9a-f]{64}$'),
  source_block_number bigint NOT NULL CHECK (source_block_number >= 0),
  source_log_index integer NOT NULL CHECK (source_log_index >= 0),
  source_transaction_hash char(66) NOT NULL CHECK (source_transaction_hash ~ '^0x[0-9a-f]{64}$'),
  last_event_name text NOT NULL CHECK (
    last_event_name IN (
      'ProposalCreated',
      'ProposalVoteCast',
      'ProposalStatusChanged',
      'ProposalSubmitted',
      'ProposalTimelockScheduled',
      'ProposalActivated',
      'ProposalSuperseded',
      'ProposalAppealEvidenceRecorded',
      'ProposalReviewAttested',
      'ProposalConsensusTallyRecorded',
      'ProposalConsensusVoterEvidenceRecorded',
      'ProposalActivationReadinessRecorded'
    )
  ),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, proposal_id)
);

ALTER TABLE phase13_governance_proposals
  ADD COLUMN IF NOT EXISTS appeal_content_package_hash char(66) CHECK (appeal_content_package_hash IS NULL OR appeal_content_package_hash ~ '^0x[0-9a-f]{64}$'),
  ADD COLUMN IF NOT EXISTS appeal_evidence_hash char(66) CHECK (appeal_evidence_hash IS NULL OR appeal_evidence_hash ~ '^0x[0-9a-f]{64}$'),
  ADD COLUMN IF NOT EXISTS review_attestation_count integer CHECK (review_attestation_count IS NULL OR review_attestation_count >= 0),
  ADD COLUMN IF NOT EXISTS review_attestation_kind_count integer CHECK (review_attestation_kind_count IS NULL OR review_attestation_kind_count >= 0),
  ADD COLUMN IF NOT EXISTS last_review_attester char(42) CHECK (last_review_attester IS NULL OR last_review_attester ~ '^0x[0-9a-f]{40}$'),
  ADD COLUMN IF NOT EXISTS last_review_kind integer CHECK (last_review_kind IS NULL OR last_review_kind >= 0),
  ADD COLUMN IF NOT EXISTS last_review_content_package_hash char(66) CHECK (last_review_content_package_hash IS NULL OR last_review_content_package_hash ~ '^0x[0-9a-f]{64}$'),
  ADD COLUMN IF NOT EXISTS last_review_attestation_hash char(66) CHECK (last_review_attestation_hash IS NULL OR last_review_attestation_hash ~ '^0x[0-9a-f]{64}$'),
  ADD COLUMN IF NOT EXISTS consensus_eligible_weight numeric(78, 0) CHECK (consensus_eligible_weight IS NULL OR consensus_eligible_weight >= 0),
  ADD COLUMN IF NOT EXISTS consensus_participation_weight numeric(78, 0) CHECK (consensus_participation_weight IS NULL OR consensus_participation_weight >= 0),
  ADD COLUMN IF NOT EXISTS consensus_yes_weight numeric(78, 0) CHECK (consensus_yes_weight IS NULL OR consensus_yes_weight >= 0),
  ADD COLUMN IF NOT EXISTS consensus_no_weight numeric(78, 0) CHECK (consensus_no_weight IS NULL OR consensus_no_weight >= 0),
  ADD COLUMN IF NOT EXISTS consensus_abstain_weight numeric(78, 0) CHECK (consensus_abstain_weight IS NULL OR consensus_abstain_weight >= 0),
  ADD COLUMN IF NOT EXISTS consensus_tally_hash char(66) CHECK (consensus_tally_hash IS NULL OR consensus_tally_hash ~ '^0x[0-9a-f]{64}$'),
  ADD COLUMN IF NOT EXISTS consensus_tally_passed boolean,
  ADD COLUMN IF NOT EXISTS consensus_eligible_voter_root_hash char(66) CHECK (consensus_eligible_voter_root_hash IS NULL OR consensus_eligible_voter_root_hash ~ '^0x[0-9a-f]{64}$'),
  ADD COLUMN IF NOT EXISTS consensus_vote_weight_root_hash char(66) CHECK (consensus_vote_weight_root_hash IS NULL OR consensus_vote_weight_root_hash ~ '^0x[0-9a-f]{64}$'),
  ADD COLUMN IF NOT EXISTS consensus_delegation_root_hash char(66) CHECK (consensus_delegation_root_hash IS NULL OR consensus_delegation_root_hash ~ '^0x[0-9a-f]{64}$'),
  ADD COLUMN IF NOT EXISTS activation_readiness_content_package_hash char(66) CHECK (activation_readiness_content_package_hash IS NULL OR activation_readiness_content_package_hash ~ '^0x[0-9a-f]{64}$'),
  ADD COLUMN IF NOT EXISTS activation_schema_support_hash char(66) CHECK (activation_schema_support_hash IS NULL OR activation_schema_support_hash ~ '^0x[0-9a-f]{64}$'),
  ADD COLUMN IF NOT EXISTS activation_indexer_client_sync_hash char(66) CHECK (activation_indexer_client_sync_hash IS NULL OR activation_indexer_client_sync_hash ~ '^0x[0-9a-f]{64}$');

ALTER TABLE phase13_governance_proposals
  DROP CONSTRAINT IF EXISTS phase13_governance_proposals_last_event_name_check;

ALTER TABLE phase13_governance_proposals
  ADD CONSTRAINT phase13_governance_proposals_last_event_name_check CHECK (
    last_event_name IN (
      'ProposalCreated',
      'ProposalVoteCast',
      'ProposalStatusChanged',
      'ProposalSubmitted',
      'ProposalTimelockScheduled',
      'ProposalActivated',
      'ProposalSuperseded',
      'ProposalAppealEvidenceRecorded',
      'ProposalReviewAttested',
      'ProposalConsensusTallyRecorded',
      'ProposalConsensusVoterEvidenceRecorded',
      'ProposalActivationReadinessRecorded'
    )
  );

CREATE INDEX IF NOT EXISTS phase13_governance_proposals_status_idx
ON phase13_governance_proposals (chain_id, status);

CREATE INDEX IF NOT EXISTS phase13_governance_proposals_source_order_idx
ON phase13_governance_proposals (chain_id, source_block_number, source_log_index);

CREATE TABLE IF NOT EXISTS phase13_governance_votes (
  chain_id integer NOT NULL CHECK (chain_id > 0),
  proposal_id char(66) NOT NULL CHECK (proposal_id ~ '^0x[0-9a-f]{64}$'),
  voter char(42) NOT NULL CHECK (voter ~ '^0x[0-9a-f]{40}$'),
  support_vote boolean NOT NULL,
  weight numeric(78, 0) NOT NULL CHECK (weight >= 0),
  source_block_number bigint NOT NULL CHECK (source_block_number >= 0),
  source_log_index integer NOT NULL CHECK (source_log_index >= 0),
  source_transaction_hash char(66) NOT NULL CHECK (source_transaction_hash ~ '^0x[0-9a-f]{64}$'),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, proposal_id, voter, source_block_number, source_log_index)
);

CREATE INDEX IF NOT EXISTS phase13_governance_votes_proposal_idx
ON phase13_governance_votes (chain_id, proposal_id);

COMMIT;
