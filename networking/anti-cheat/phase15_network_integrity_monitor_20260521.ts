export interface Phase15IntegritySignals {
  impossibleCommands: number;
  desyncs: number;
  suspiciousDisconnects: number;
}

export function scorePhase15IntegrityRisk(signals: Phase15IntegritySignals): number {
  return Math.min(1, signals.impossibleCommands * 0.4 + signals.desyncs * 0.25 + signals.suspiciousDisconnects * 0.15);
}

export type Phase15IntegritySessionType =
  | "solo_pve_local"
  | "solo_pve_online"
  | "co_op_pve"
  | "friendly_pvp"
  | "ranked_pvp"
  | "lootable_arena"
  | "hostile_zone_pvp"
  | "bounty_pursuit"
  | "hardcore_zone"
  | "local_dev_test";

export interface Phase15IntegrityCommandSignal {
  participantId: string;
  sequence: number;
  clientTimestampMs: number;
  serverReceivedAtMs: number;
  previousHashValid: boolean;
  actionLegal: boolean;
  distanceMoved?: number;
  movementLimit?: number;
  cooldownAvailable?: boolean;
}

export interface Phase15NetworkIntegrityInput {
  sessionId: string;
  sessionType: Phase15IntegritySessionType;
  commands: readonly Phase15IntegrityCommandSignal[];
  desyncDetected: boolean;
  disconnectedParticipants: readonly string[];
  repeatedPairEvents?: number;
  duplicateDeviceSessionRisk?: boolean;
  highValueRewardAttempt?: boolean;
}

export interface Phase15NetworkIntegrityReview {
  schemaVersion: "phase15.network_integrity_review.v1";
  authority: "non_canonical_anti_cheat_review";
  sessionId: string;
  sessionType: Phase15IntegritySessionType;
  validationMode: "advisory" | "standard" | "strict" | "quarantine";
  riskScore: number;
  flags: string[];
  checks: string[];
  rewardQuarantine: boolean;
  settlementRecommendation: "no_settlement" | "validator_review" | "quarantine";
  settlementAuthority: false;
}

const HIGH_RISK_SESSION_TYPES = new Set<Phase15IntegritySessionType>([
  "ranked_pvp",
  "lootable_arena",
  "hostile_zone_pvp",
  "bounty_pursuit",
  "hardcore_zone",
]);

export function buildPhase15NetworkIntegrityReview(
  input: Phase15NetworkIntegrityInput,
): Phase15NetworkIntegrityReview {
  const flags: string[] = [];
  const checks: string[] = [];
  let impossibleCommands = 0;

  if (input.commands.length > 0) checks.push("command_timing_data_present");
  else flags.push("command_evidence_missing");

  const seenSequences = new Set<string>();
  for (const command of input.commands) {
    const sequenceKey = `${command.participantId}:${command.sequence}`;
    if (seenSequences.has(sequenceKey)) flags.push(`duplicate_participant_sequence:${sequenceKey}`);
    seenSequences.add(sequenceKey);
    if (!command.previousHashValid) {
      flags.push(`invalid_previous_hash:${sequenceKey}`);
      impossibleCommands += 1;
    }
    if (!command.actionLegal) {
      flags.push(`illegal_action:${sequenceKey}`);
      impossibleCommands += 1;
    }
    if (command.distanceMoved !== undefined && command.movementLimit !== undefined && command.distanceMoved > command.movementLimit) {
      flags.push(`impossible_movement:${sequenceKey}`);
      impossibleCommands += 1;
    }
    if (command.cooldownAvailable === false) {
      flags.push(`cooldown_violation:${sequenceKey}`);
      impossibleCommands += 1;
    }
    if (command.serverReceivedAtMs < command.clientTimestampMs || command.serverReceivedAtMs - command.clientTimestampMs > 300_000) {
      flags.push(`command_timing_anomaly:${sequenceKey}`);
    }
  }

  if (input.desyncDetected) flags.push("replay_determinism_mismatch");
  if (input.disconnectedParticipants.length > 0) {
    flags.push(...input.disconnectedParticipants.map((participant) => `suspicious_disconnect:${participant}`));
  }
  if ((input.repeatedPairEvents ?? 0) >= 3) flags.push("repeated_kill_or_loot_pattern");
  if (input.duplicateDeviceSessionRisk) flags.push("duplicate_device_session_risk");

  const riskScore = scorePhase15IntegrityRisk({
    impossibleCommands,
    desyncs: input.desyncDetected ? 1 : 0,
    suspiciousDisconnects: input.disconnectedParticipants.length,
  });
  if (riskScore === 0 && flags.length === 0) checks.push("anti_cheat_handoff_clean");
  if (HIGH_RISK_SESSION_TYPES.has(input.sessionType)) checks.push("high_risk_session_requires_strict_review");
  const rewardQuarantine = input.highValueRewardAttempt === true && (riskScore >= 0.4 || flags.length > 0);
  if (rewardQuarantine) flags.push("reward_quarantine_required");

  const validationMode = input.desyncDetected || riskScore >= 0.75 || rewardQuarantine
    ? "quarantine"
    : HIGH_RISK_SESSION_TYPES.has(input.sessionType)
      ? "strict"
      : input.sessionType === "local_dev_test" || input.sessionType === "solo_pve_local"
        ? "advisory"
        : "standard";

  return {
    schemaVersion: "phase15.network_integrity_review.v1",
    authority: "non_canonical_anti_cheat_review",
    sessionId: input.sessionId,
    sessionType: input.sessionType,
    validationMode,
    riskScore,
    flags,
    checks,
    rewardQuarantine,
    settlementRecommendation: validationMode === "quarantine" ? "quarantine" : validationMode === "advisory" ? "no_settlement" : "validator_review",
    settlementAuthority: false,
  };
}

export function isPhase15NetworkIntegrityReviewCanonicalAuthority(): false {
  return false;
}
