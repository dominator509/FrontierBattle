export interface Phase15MatchRequest {
  session_type: string;
  risk_tier: string;
  ruleset_hash: string;
}

export function isMatchCompatible(candidate: Phase15MatchRequest, request: Phase15MatchRequest): boolean {
  return (
    candidate.session_type === request.session_type &&
    candidate.risk_tier === request.risk_tier &&
    candidate.ruleset_hash === request.ruleset_hash
  );
}
