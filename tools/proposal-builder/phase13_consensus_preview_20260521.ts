export interface ConsensusPreviewInput {
  yes_weight: number;
  no_weight: number;
  abstain_weight: number;
  eligible_weight: number;
  quorum_percent: number;
  approval_threshold_percent: number;
}

export function previewConsensus(input: ConsensusPreviewInput) {
  const participating = input.yes_weight + input.no_weight + input.abstain_weight;
  const quorumRequired = input.eligible_weight * (input.quorum_percent / 100);
  const yesNoTotal = input.yes_weight + input.no_weight;
  const approvalPercent = yesNoTotal === 0 ? 0 : (input.yes_weight / yesNoTotal) * 100;
  return {
    schemaVersion: "phase13.consensus_preview.v1",
    authority: "non_canonical_governance_consensus_preview",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    quorum_met: participating >= quorumRequired,
    approval_percent: approvalPercent,
    approval_threshold_met: approvalPercent >= input.approval_threshold_percent,
    would_pass: participating >= quorumRequired && approvalPercent >= input.approval_threshold_percent,
    note: "Preview only. Chain/governance contracts remain authoritative.",
  };
}
