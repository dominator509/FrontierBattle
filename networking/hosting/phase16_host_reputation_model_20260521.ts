export interface Phase16HostReputationInput {
  uptimeScore: number;
  replayAvailabilityScore: number;
  validatorAgreementScore: number;
  desyncPenalty: number;
  abusePenalty: number;
}

export function computePhase16HostReputation(input: Phase16HostReputationInput): number {
  const raw = input.uptimeScore + input.replayAvailabilityScore + input.validatorAgreementScore - input.desyncPenalty - input.abusePenalty;
  return Math.max(0, Math.min(100, raw));
}
