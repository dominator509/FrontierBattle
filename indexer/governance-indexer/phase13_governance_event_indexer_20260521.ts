/** Phase 13 governance indexer scaffold. Not production-ready. */
export type GovernanceEventName =
  | 'ProposalSubmitted'
  | 'ProposalStatusChanged'
  | 'ProposalTimelockScheduled'
  | 'ProposalActivated'
  | 'ProposalSuperseded';

export interface GovernanceEventRecord {
  event_name: GovernanceEventName;
  proposal_id: string;
  block_number: number;
  tx_hash: string;
  log_index: number;
  canonical: boolean;
}

export function normalizeGovernanceEvent(event: GovernanceEventRecord) {
  return {
    ...event,
    mirror_only: true,
    authority_note: 'Indexer mirrors governance events; blockchain registry remains canonical.'
  };
}
