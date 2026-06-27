import { createHash } from "node:crypto";

export interface Phase15MatchRequest {
  session_type: string;
  risk_tier: string;
  ruleset_hash: string;
  player_wallet?: string;
  wallet_auth_accepted?: boolean;
  risk_confirmations?: readonly string[];
  preferred_regions?: readonly string[];
  client_authority_claim?: boolean;
}

export interface Phase15RelayCandidate {
  candidate_id: string;
  session_type: string;
  risk_tier: string;
  ruleset_hash: string;
  region: string;
  latency_ms: number;
  open_slots: number;
  relay_ready: boolean;
  replay_storage_ready: boolean;
  validator_replay_ready: boolean;
  capabilities: readonly string[];
}

export interface Phase15MatchmakingAdmissionPolicy {
  require_wallet_auth: boolean;
  max_latency_ms: number;
  required_capabilities: readonly string[];
  required_confirmations_by_risk_tier: Readonly<Record<string, readonly string[]>>;
  blocked_wallets?: readonly string[];
}

export interface Phase15MatchmakingCandidateDecision {
  candidateId: string;
  compatible: boolean;
  reasonCodes: readonly string[];
}

export interface Phase15MatchmakingAdmissionReport {
  schemaVersion: "phase15.matchmaking_admission_report.v1";
  authority: "non_canonical_matchmaking_admission_rehearsal";
  canonicalAuthority: false;
  settlementAuthority: false;
  productionRelayAuthority: false;
  status: "matched" | "blocked";
  selectedCandidateId?: string;
  compatibleCandidateIds: readonly string[];
  rejectedCandidates: readonly Phase15MatchmakingCandidateDecision[];
  checks: readonly string[];
  blockers: readonly string[];
  warnings: readonly string[];
  reportHash: string;
}

const DEFAULT_PHASE15_MATCHMAKING_POLICY: Phase15MatchmakingAdmissionPolicy = {
  require_wallet_auth: true,
  max_latency_ms: 180,
  required_capabilities: ["command_relay", "reconnect", "replay_storage", "validator_replay_handoff"],
  required_confirmations_by_risk_tier: {
    standard_review: [],
    high_review_required: ["lootable_match", "at_risk_inventory"],
    hardcore_review_required: ["hardcore_death", "resurrection_window"],
  },
};

export function isMatchCompatible(candidate: Phase15MatchRequest, request: Phase15MatchRequest): boolean {
  return (
    candidate.session_type === request.session_type &&
    candidate.risk_tier === request.risk_tier &&
    candidate.ruleset_hash === request.ruleset_hash
  );
}

export function evaluatePhase15MatchmakingAdmission(
  request: Phase15MatchRequest,
  candidates: readonly Phase15RelayCandidate[],
  policy: Phase15MatchmakingAdmissionPolicy = DEFAULT_PHASE15_MATCHMAKING_POLICY,
): Phase15MatchmakingAdmissionReport {
  const checks: string[] = [];
  const blockers: string[] = [];
  const warnings = [
    "matchmaking_admission_is_local_rehearsal_not_deployed_relay",
    "deployed_relay_matchmaking_required_for_production",
    "validator_replay_service_required_for_production",
  ];

  if (request.client_authority_claim === true) blockers.push("client_authority_claimed_for_matchmaking");
  if (!isSha256Hash(request.ruleset_hash)) blockers.push("ruleset_hash_invalid");
  if (policy.require_wallet_auth && request.wallet_auth_accepted !== true) {
    blockers.push("wallet_auth_required_for_matchmaking");
  } else if (policy.require_wallet_auth) {
    checks.push("wallet_auth_verified_for_matchmaking");
  }

  const normalizedWallet = request.player_wallet?.toLowerCase();
  if (normalizedWallet && policy.blocked_wallets?.map((wallet) => wallet.toLowerCase()).includes(normalizedWallet)) {
    blockers.push("wallet_blocked_from_matchmaking");
  }

  const requiredRiskConfirmations = policy.required_confirmations_by_risk_tier[request.risk_tier] ?? [];
  const suppliedConfirmations = new Set(request.risk_confirmations ?? []);
  const missingRiskConfirmations = requiredRiskConfirmations.filter((confirmation) => !suppliedConfirmations.has(confirmation));
  if (missingRiskConfirmations.length > 0) {
    for (const confirmation of missingRiskConfirmations) blockers.push(`risk_confirmation_missing:${confirmation}`);
  } else {
    checks.push("risk_confirmations_complete_for_matchmaking");
  }

  const rejectedCandidates: Phase15MatchmakingCandidateDecision[] = [];
  const compatibleCandidates: Phase15RelayCandidate[] = [];
  for (const candidate of candidates) {
    const reasonCodes = evaluateRelayCandidate(request, candidate, policy);
    if (reasonCodes.length === 0) {
      compatibleCandidates.push(candidate);
    } else {
      rejectedCandidates.push({ candidateId: candidate.candidate_id, compatible: false, reasonCodes });
    }
  }

  if (compatibleCandidates.length > 0) checks.push("relay_candidate_compatibility_verified");
  if (compatibleCandidates.some((candidate) => candidate.replay_storage_ready)) checks.push("replay_storage_ready_for_matchmaking");
  if (compatibleCandidates.some((candidate) => candidate.validator_replay_ready)) checks.push("validator_replay_ready_for_matchmaking");

  const selectedCandidate = blockers.length === 0 ? compatibleCandidates[0] : undefined;
  if (selectedCandidate) checks.push("relay_candidate_selected");
  else if (blockers.length === 0) blockers.push("no_compatible_relay_candidate");

  return finalizePhase15MatchmakingAdmissionReport({
    schemaVersion: "phase15.matchmaking_admission_report.v1",
    authority: "non_canonical_matchmaking_admission_rehearsal",
    canonicalAuthority: false,
    settlementAuthority: false,
    productionRelayAuthority: false,
    status: selectedCandidate ? "matched" : "blocked",
    selectedCandidateId: selectedCandidate?.candidate_id,
    compatibleCandidateIds: compatibleCandidates.map((candidate) => candidate.candidate_id),
    rejectedCandidates,
    checks,
    blockers,
    warnings,
  });
}

function evaluateRelayCandidate(
  request: Phase15MatchRequest,
  candidate: Phase15RelayCandidate,
  policy: Phase15MatchmakingAdmissionPolicy,
): string[] {
  const reasonCodes: string[] = [];
  if (!isMatchCompatible(candidate, request)) reasonCodes.push("session_rules_or_risk_mismatch");
  if (request.preferred_regions?.length && !request.preferred_regions.includes(candidate.region)) {
    reasonCodes.push("region_not_preferred");
  }
  if (!Number.isFinite(candidate.latency_ms) || candidate.latency_ms > policy.max_latency_ms) reasonCodes.push("latency_budget_exceeded");
  if (!Number.isInteger(candidate.open_slots) || candidate.open_slots < 1) reasonCodes.push("relay_capacity_unavailable");
  if (candidate.relay_ready !== true) reasonCodes.push("relay_not_ready");
  if (candidate.replay_storage_ready !== true) reasonCodes.push("replay_storage_not_ready");
  if (candidate.validator_replay_ready !== true) reasonCodes.push("validator_replay_not_ready");
  const capabilities = new Set(candidate.capabilities);
  for (const capability of policy.required_capabilities) {
    if (!capabilities.has(capability)) reasonCodes.push(`relay_capability_missing:${capability}`);
  }
  return reasonCodes;
}

export function computePhase15MatchmakingAdmissionReportHash(
  report: Phase15MatchmakingAdmissionReport | Omit<Phase15MatchmakingAdmissionReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...hashable } = report as Phase15MatchmakingAdmissionReport;
  return `sha256:${createHash("sha256").update(canonicalizeJson(hashable)).digest("hex")}`;
}

function finalizePhase15MatchmakingAdmissionReport(
  report: Omit<Phase15MatchmakingAdmissionReport, "reportHash">,
): Phase15MatchmakingAdmissionReport {
  const withHash = { ...report, reportHash: "" };
  return { ...report, reportHash: computePhase15MatchmakingAdmissionReportHash(withHash) };
}

function isSha256Hash(value: string): boolean {
  return /^sha256:[a-f0-9]{64}$/.test(value);
}

function canonicalizeJson(value: unknown): string {
  return JSON.stringify(sortForJson(value));
}

function sortForJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortForJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, sortForJson(entry)]),
    );
  }
  return value;
}
