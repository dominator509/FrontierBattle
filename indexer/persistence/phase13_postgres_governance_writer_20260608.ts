import type {
  Phase08PostgresStatement,
  Phase08PostgresTransactionRunner,
} from "./phase08_postgres_verified_record_writer_20260524";
import type {
  Phase13GovernanceIndexerDiff,
  Phase13IndexedGovernanceProposal,
  Phase13IndexedGovernanceVote,
} from "../governance-indexer/phase13_governance_event_indexer_20260521";

const NON_CANONICAL_AUTHORITY = "non_canonical_governance_indexer_mirror";

export interface Phase13PostgresGovernanceWriteResult {
  authority: typeof NON_CANONICAL_AUTHORITY;
  chainId: number;
  proposalCount: number;
  voteCount: number;
  statementLabels: readonly Phase08PostgresStatement["label"][];
}

export class Phase13PostgresGovernanceWriter {
  constructor(private readonly runner: Phase08PostgresTransactionRunner) {}

  async writeGovernanceDiff(diff: Phase13GovernanceIndexerDiff): Promise<Phase13PostgresGovernanceWriteResult> {
    if (diff.canonicalAuthority !== false) throw new Error("Phase 13 governance writer only accepts non-canonical diffs");
    if (diff.activationAuthority !== false) throw new Error("Phase 13 governance writer cannot accept activation authority");
    if (diff.authority !== NON_CANONICAL_AUTHORITY) throw new Error("Phase 13 governance writer requires governance indexer authority");
    const statements = [
      buildPhase13GovernanceMetadataUpsertStatement(),
      ...diff.changedProposals.map((proposal) => buildPhase13GovernanceProposalUpsertStatement(diff.chainId, proposal)),
      ...diff.changedVotes.map(({ proposalId, vote }) =>
        buildPhase13GovernanceVoteUpsertStatement(diff.chainId, proposalId, vote),
      ),
    ];

    await this.runner.transaction(async (client) => {
      for (const statement of statements) {
        await client.query(statement);
      }
    });

    return {
      authority: NON_CANONICAL_AUTHORITY,
      chainId: diff.chainId,
      proposalCount: diff.changedProposals.length,
      voteCount: diff.changedVotes.length,
      statementLabels: statements.map((statement) => statement.label),
    };
  }
}

export function buildPhase13GovernanceMetadataUpsertStatement(): Phase08PostgresStatement {
  return {
    label: "upsert_phase13_governance_metadata",
    text: `
      INSERT INTO phase21_settlement_indexer_metadata (key, value)
      VALUES ('governance_authority', 'non_canonical_governance_indexer_mirror')
      ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value,
          updated_at = now()
    `,
    values: [],
  };
}

export function buildPhase13GovernanceProposalUpsertStatement(
  chainId: number,
  proposal: Phase13IndexedGovernanceProposal,
): Phase08PostgresStatement {
  return {
    label: "upsert_phase13_governance_proposal",
    text: `
      INSERT INTO phase13_governance_proposals (
        chain_id,
        proposal_id,
        target_record_id,
        manifest_hash,
        proposer,
        content_package_hash,
        proposal_kind,
        status,
        previous_status,
        yes_votes,
        no_votes,
        vote_count,
        voting_starts_at,
        voting_ends_at,
        timelock_ends_at,
        supersedes_proposal_id,
        superseded_by_proposal_id,
        reason_hash,
        appeal_content_package_hash,
        appeal_evidence_hash,
        review_attestation_count,
        review_attestation_kind_count,
        last_review_attester,
        last_review_kind,
        last_review_content_package_hash,
        last_review_attestation_hash,
        consensus_eligible_weight,
        consensus_participation_weight,
        consensus_yes_weight,
        consensus_no_weight,
        consensus_abstain_weight,
        consensus_tally_hash,
        consensus_tally_passed,
        consensus_eligible_voter_root_hash,
        consensus_vote_weight_root_hash,
        consensus_delegation_root_hash,
        activation_readiness_content_package_hash,
        activation_schema_support_hash,
        activation_indexer_client_sync_hash,
        source_block_number,
        source_log_index,
        source_transaction_hash,
        last_event_name
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::numeric, $11::numeric, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29::numeric, $30::numeric, $31::numeric, $32::numeric, $33::numeric, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43)
      ON CONFLICT (chain_id, proposal_id) DO UPDATE
      SET target_record_id = EXCLUDED.target_record_id,
          manifest_hash = EXCLUDED.manifest_hash,
          proposer = EXCLUDED.proposer,
          content_package_hash = EXCLUDED.content_package_hash,
          proposal_kind = EXCLUDED.proposal_kind,
          status = EXCLUDED.status,
          previous_status = EXCLUDED.previous_status,
          yes_votes = EXCLUDED.yes_votes,
          no_votes = EXCLUDED.no_votes,
          vote_count = EXCLUDED.vote_count,
          voting_starts_at = EXCLUDED.voting_starts_at,
          voting_ends_at = EXCLUDED.voting_ends_at,
          timelock_ends_at = EXCLUDED.timelock_ends_at,
          supersedes_proposal_id = EXCLUDED.supersedes_proposal_id,
          superseded_by_proposal_id = EXCLUDED.superseded_by_proposal_id,
          reason_hash = EXCLUDED.reason_hash,
          appeal_content_package_hash = EXCLUDED.appeal_content_package_hash,
          appeal_evidence_hash = EXCLUDED.appeal_evidence_hash,
          review_attestation_count = EXCLUDED.review_attestation_count,
          review_attestation_kind_count = EXCLUDED.review_attestation_kind_count,
          last_review_attester = EXCLUDED.last_review_attester,
          last_review_kind = EXCLUDED.last_review_kind,
          last_review_content_package_hash = EXCLUDED.last_review_content_package_hash,
          last_review_attestation_hash = EXCLUDED.last_review_attestation_hash,
          consensus_eligible_weight = EXCLUDED.consensus_eligible_weight,
          consensus_participation_weight = EXCLUDED.consensus_participation_weight,
          consensus_yes_weight = EXCLUDED.consensus_yes_weight,
          consensus_no_weight = EXCLUDED.consensus_no_weight,
          consensus_abstain_weight = EXCLUDED.consensus_abstain_weight,
          consensus_tally_hash = EXCLUDED.consensus_tally_hash,
          consensus_tally_passed = EXCLUDED.consensus_tally_passed,
          consensus_eligible_voter_root_hash = EXCLUDED.consensus_eligible_voter_root_hash,
          consensus_vote_weight_root_hash = EXCLUDED.consensus_vote_weight_root_hash,
          consensus_delegation_root_hash = EXCLUDED.consensus_delegation_root_hash,
          activation_readiness_content_package_hash = EXCLUDED.activation_readiness_content_package_hash,
          activation_schema_support_hash = EXCLUDED.activation_schema_support_hash,
          activation_indexer_client_sync_hash = EXCLUDED.activation_indexer_client_sync_hash,
          source_block_number = EXCLUDED.source_block_number,
          source_log_index = EXCLUDED.source_log_index,
          source_transaction_hash = EXCLUDED.source_transaction_hash,
          last_event_name = EXCLUDED.last_event_name,
          updated_at = now()
    `,
    values: [
      chainId,
      proposal.proposalId,
      proposal.targetRecordId ?? null,
      proposal.manifestHash ?? null,
      proposal.proposer ?? null,
      proposal.contentPackageHash ?? null,
      proposal.proposalKind ?? null,
      proposal.status,
      proposal.previousStatus ?? null,
      proposal.yesVotes,
      proposal.noVotes,
      proposal.voteCount,
      proposal.votingStartsAt ?? null,
      proposal.votingEndsAt ?? null,
      proposal.timelockEndsAt ?? null,
      proposal.supersedesProposalId ?? null,
      proposal.supersededByProposalId ?? null,
      proposal.reasonHash ?? null,
      proposal.appealContentPackageHash ?? null,
      proposal.appealEvidenceHash ?? null,
      proposal.reviewAttestationCount ?? null,
      proposal.reviewAttestationKindCount ?? null,
      proposal.lastReviewAttester ?? null,
      proposal.lastReviewKind ?? null,
      proposal.lastReviewContentPackageHash ?? null,
      proposal.lastReviewAttestationHash ?? null,
      proposal.consensusEligibleWeight ?? null,
      proposal.consensusParticipationWeight ?? null,
      proposal.consensusYesWeight ?? null,
      proposal.consensusNoWeight ?? null,
      proposal.consensusAbstainWeight ?? null,
      proposal.consensusTallyHash ?? null,
      proposal.consensusTallyPassed ?? null,
      proposal.consensusEligibleVoterRootHash ?? null,
      proposal.consensusVoteWeightRootHash ?? null,
      proposal.consensusDelegationRootHash ?? null,
      proposal.activationReadinessContentPackageHash ?? null,
      proposal.activationSchemaSupportHash ?? null,
      proposal.activationIndexerClientSyncHash ?? null,
      proposal.sourceBlockNumber,
      proposal.sourceLogIndex,
      proposal.sourceTransactionHash,
      proposal.lastEventName,
    ],
  };
}

export function buildPhase13GovernanceVoteUpsertStatement(
  chainId: number,
  proposalId: string,
  vote: Phase13IndexedGovernanceVote,
): Phase08PostgresStatement {
  return {
    label: "upsert_phase13_governance_vote",
    text: `
      INSERT INTO phase13_governance_votes (
        chain_id,
        proposal_id,
        voter,
        support_vote,
        weight,
        source_block_number,
        source_log_index,
        source_transaction_hash
      )
      VALUES ($1, $2, $3, $4, $5::numeric, $6, $7, $8)
      ON CONFLICT (chain_id, proposal_id, voter, source_block_number, source_log_index) DO UPDATE
      SET support_vote = EXCLUDED.support_vote,
          weight = EXCLUDED.weight,
          source_transaction_hash = EXCLUDED.source_transaction_hash,
          updated_at = now()
    `,
    values: [
      chainId,
      proposalId,
      vote.voter,
      vote.supportVote,
      vote.weight,
      vote.sourceBlockNumber,
      vote.sourceLogIndex,
      vote.sourceTransactionHash,
    ],
  };
}
