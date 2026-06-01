import type { Phase15SessionType } from "../session-runtime/phase15_session_runtime_20260527";

export type Phase15RiskPolicyTrustTier = "trusted" | "standard" | "new" | "restricted";

export interface Phase15RiskPolicyMatrix {
  highValueRewardThreshold: number;
  repeatedPairEventThreshold: number;
  blockedAccounts: readonly string[];
  requiredConfirmationsBySessionType: Partial<Record<Phase15SessionType, readonly string[]>>;
}

export interface Phase15RiskPolicyParticipant {
  participantId: string;
  account: string;
  deviceId: string;
  characterId?: string;
  activeSessionIds?: readonly string[];
  trustTier?: Phase15RiskPolicyTrustTier;
}

export interface Phase15RiskPolicyPairEvent {
  sourceAccount: string;
  targetAccount: string;
  eventType: "kill" | "loot" | "bounty_claim" | "trade" | "assist";
  count: number;
}

export interface Phase15RiskPolicyCommandConfirmation {
  participantId: string;
  sequence: number;
  confirmations: readonly string[];
}

export interface Phase15RiskPolicySessionInput {
  sessionId: string;
  sessionType: Phase15SessionType;
  participants: readonly Phase15RiskPolicyParticipant[];
  rewardAttemptValue?: number;
  recentPairEvents?: number;
  pairEvents?: readonly Phase15RiskPolicyPairEvent[];
  commandConfirmations?: readonly Phase15RiskPolicyCommandConfirmation[];
  commandConfirmationsByParticipant?: Readonly<Record<string, readonly string[]>>;
}

export interface Phase15RiskPolicyDecision {
  schemaVersion: "phase15.account_device_session_risk_policy.v1";
  authority: "non_canonical_local_risk_policy_fixture";
  canonicalAuthority: false;
  settlementAuthority: false;
  sessionId: string;
  sessionType: Phase15SessionType;
  duplicateDeviceSessionRisk: boolean;
  highValueRewardAttempt: boolean;
  repeatedPairEvents: number;
  requiredRiskConfirmations: string[];
  missingRiskConfirmations: string[];
  blockedAccounts: string[];
  activeSessionConflicts: string[];
  riskFlags: string[];
  checks: string[];
  blockers: string[];
  recommendedValidationMode: "advisory" | "standard" | "strict" | "quarantine";
}

const HIGH_RISK_SESSION_TYPES = new Set<Phase15SessionType>([
  "ranked_pvp",
  "lootable_arena",
  "hostile_zone_pvp",
  "bounty_pursuit",
  "hardcore_zone",
]);

export function evaluatePhase15AccountDeviceSessionRiskPolicy(
  matrix: Phase15RiskPolicyMatrix,
  input: Phase15RiskPolicySessionInput,
): Phase15RiskPolicyDecision {
  const checks = new Set<string>(["risk_policy_fixture_non_canonical"]);
  const flags = new Set<string>();
  const blockers = new Set<string>();
  const requiredRiskConfirmations = [...(matrix.requiredConfirmationsBySessionType[input.sessionType] ?? [])];
  const missingRiskConfirmations = new Set<string>();
  const blockedAccountSet = new Set(matrix.blockedAccounts.map((account) => account.toLowerCase()));
  const blockedAccounts: string[] = [];
  const activeSessionConflicts: string[] = [];
  const devices = new Map<string, string[]>();
  const participantAccounts = new Set<string>();
  const participantCountByDevice = new Map<string, number>();

  for (const participant of input.participants) {
    const account = participant.account.toLowerCase();
    const deviceId = participant.deviceId.toLowerCase();
    participantAccounts.add(account);
    if (blockedAccountSet.has(account)) {
      blockedAccounts.push(account);
      blockers.add(`blocked_account:${account}`);
    }
    devices.set(deviceId, [...(devices.get(deviceId) ?? []), participant.participantId]);
    participantCountByDevice.set(deviceId, (participantCountByDevice.get(deviceId) ?? 0) + 1);
    const activeSessionIds = new Set(participant.activeSessionIds ?? []);
    if (activeSessionIds.size > 1) {
      activeSessionConflicts.push(`${participant.participantId}:${[...activeSessionIds].sort().join(",")}`);
    }
    if (participant.trustTier === "restricted") {
      flags.add("restricted_trust_tier_present");
    }
  }

  for (const command of input.commandConfirmations ?? []) {
    const provided = new Set(command.confirmations);
    for (const confirmation of requiredRiskConfirmations) {
      if (!provided.has(confirmation)) {
        missingRiskConfirmations.add(`${command.participantId}:${command.sequence}:${confirmation}`);
      }
    }
  }
  if (!input.commandConfirmations && input.commandConfirmationsByParticipant) {
    for (const participant of input.participants) {
      const provided = new Set(input.commandConfirmationsByParticipant[participant.participantId] ?? []);
      for (const confirmation of requiredRiskConfirmations) {
        if (!provided.has(confirmation)) missingRiskConfirmations.add(`${participant.participantId}:${confirmation}`);
      }
    }
  }

  const duplicateDeviceSessionRisk =
    [...devices.values()].some((participantIds) => participantIds.length > 1 && HIGH_RISK_SESSION_TYPES.has(input.sessionType)) ||
    activeSessionConflicts.length > 0;
  const repeatedPairEvents = Math.max(
    input.recentPairEvents ?? 0,
    ...((input.pairEvents ?? [])
      .filter((event) => participantAccounts.has(event.sourceAccount.toLowerCase()) || participantAccounts.has(event.targetAccount.toLowerCase()))
      .map((event) => event.count)),
  );
  const highValueRewardAttempt = (input.rewardAttemptValue ?? 0) >= matrix.highValueRewardThreshold;
  if (duplicateDeviceSessionRisk) flags.add("duplicate_device_session_risk");
  if (highValueRewardAttempt) flags.add("high_value_reward_attempt");
  if (repeatedPairEvents >= matrix.repeatedPairEventThreshold) flags.add("repeated_pair_events_threshold_exceeded");
  if (blockedAccounts.length > 0) flags.add("blocked_account_present");
  if (missingRiskConfirmations.size > 0) flags.add("risk_confirmation_missing");
  if (activeSessionConflicts.length > 0) flags.add("multi_session_device_graph_conflict");
  if (requiredRiskConfirmations.length > 0) checks.add("session_type_confirmations_loaded");
  if ((input.commandConfirmations ?? []).length > 0) checks.add("command_level_confirmations_evaluated");
  if ((input.pairEvents ?? []).length > 0) checks.add("account_pair_event_graph_evaluated");
  if (blockedAccounts.length === 0) checks.add("account_blocklist_clear");
  if (!duplicateDeviceSessionRisk) checks.add("device_graph_unique_for_session");
  if ([...participantCountByDevice.values()].every((count) => count === 1)) checks.add("participant_device_graph_unique");
  if (missingRiskConfirmations.size === 0) checks.add("risk_confirmations_complete");

  const recommendedValidationMode =
    blockedAccounts.length > 0 ||
    duplicateDeviceSessionRisk ||
    highValueRewardAttempt ||
    repeatedPairEvents >= matrix.repeatedPairEventThreshold
      ? "quarantine"
      : HIGH_RISK_SESSION_TYPES.has(input.sessionType)
        ? "strict"
        : input.sessionType === "local_dev_test" || input.sessionType === "solo_pve_local"
          ? "advisory"
          : "standard";

  return {
    schemaVersion: "phase15.account_device_session_risk_policy.v1",
    authority: "non_canonical_local_risk_policy_fixture",
    canonicalAuthority: false,
    settlementAuthority: false,
    sessionId: input.sessionId,
    sessionType: input.sessionType,
    duplicateDeviceSessionRisk,
    highValueRewardAttempt,
    repeatedPairEvents,
    requiredRiskConfirmations,
    missingRiskConfirmations: [...missingRiskConfirmations].sort(),
    blockedAccounts: blockedAccounts.sort(),
    activeSessionConflicts: activeSessionConflicts.sort(),
    riskFlags: [...flags].sort(),
    checks: [...checks].sort(),
    blockers: [...blockers].sort(),
    recommendedValidationMode,
  };
}

export function isPhase15AccountDeviceSessionRiskPolicyCanonicalAuthority(): false {
  return false;
}
