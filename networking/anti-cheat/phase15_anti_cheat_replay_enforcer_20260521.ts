import {
  buildPhase15NetworkIntegrityReview,
  type Phase15NetworkIntegrityReview,
} from "./phase15_network_integrity_monitor_20260521";
import {
  phase15StableHash,
  type Phase15ReplayEvidence,
  type Phase15RuntimeCommand,
  type Phase15SessionRuntimeConfig,
  type Phase15SessionType,
} from "../session-runtime/phase15_session_runtime_20260527";

export const PHASE15_REPLAY_SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export type Phase15ReplayEnforcementAction =
  | "advisory_only"
  | "allow_validator_review"
  | "quarantine_rewards"
  | "reject_replay";

export type Phase15ReplaySettlementGate =
  | "no_settlement"
  | "validator_review"
  | "quarantine"
  | "blocked";

export interface Phase15ReplayEnforcementRules {
  allowedCommandTypes?: readonly string[];
  maxMovementDistanceByCommandType?: Readonly<Record<string, number>>;
  commandCooldownMs?: Readonly<Record<string, number>>;
  validCharactersByParticipant?: Readonly<Record<string, readonly string[]>>;
  requiredRiskConfirmations?: readonly string[];
}

export interface Phase15AntiCheatReplayEnforcementInput {
  session: Phase15SessionRuntimeConfig;
  replayEvidence: Phase15ReplayEvidence;
  commandLog: readonly Phase15RuntimeCommand[];
  rules?: Phase15ReplayEnforcementRules;
  receivedAtMsByCommandKey?: Readonly<Record<string, number>>;
  highValueRewardAttempt?: boolean;
  repeatedPairEvents?: number;
  duplicateDeviceSessionRisk?: boolean;
}

export interface Phase15AntiCheatReplayEnforcementDecision {
  schemaVersion: "phase15.anti_cheat_replay_enforcement.v1";
  authority: "non_canonical_anti_cheat_replay_enforcement";
  sessionId: string;
  sessionType: Phase15SessionType;
  validationMode: Phase15ReplayEvidence["validation_mode"];
  replayDeterministic: boolean;
  commandLogHashMatches: boolean;
  replayHashMatches: boolean;
  strictMode: boolean;
  enforcementAction: Phase15ReplayEnforcementAction;
  settlementGate: Phase15ReplaySettlementGate;
  blockers: string[];
  flags: string[];
  checks: string[];
  integrityReview: Phase15NetworkIntegrityReview;
  auditEvidenceHash: string;
  settlementAuthority: false;
  canonicalAuthority: false;
  clientSettlementAllowed: false;
}

const HIGH_RISK_SESSION_TYPES = new Set<Phase15SessionType>([
  "ranked_pvp",
  "lootable_arena",
  "hostile_zone_pvp",
  "bounty_pursuit",
  "hardcore_zone",
]);

export function enforcePhase15AntiCheatReplay(
  input: Phase15AntiCheatReplayEnforcementInput,
): Phase15AntiCheatReplayEnforcementDecision {
  const blockers: string[] = [];
  const checks: string[] = ["anti_cheat_replay_enforcement_non_canonical"];
  const commandSignals = buildCommandSignals(input, blockers, checks);

  if (input.commandLog.length === 0) blockers.push("command_log_missing");
  if (input.replayEvidence.session_id !== input.session.sessionId) blockers.push("session_id_mismatch");
  if (input.replayEvidence.session_type !== input.session.sessionType) blockers.push("session_type_mismatch");
  if (input.replayEvidence.canon_manifest_hash !== input.session.canonManifestHash) blockers.push("canon_manifest_hash_mismatch");
  if (input.replayEvidence.ruleset_hash !== input.session.rulesetHash) blockers.push("ruleset_hash_mismatch");
  if (input.replayEvidence.pre_state_hash !== input.session.preStateHash) blockers.push("pre_state_hash_mismatch");

  const expectedCommandLogHash = buildPhase15CommandLogHash(input.commandLog);
  const commandLogHashMatches = input.replayEvidence.command_log_hash === expectedCommandLogHash;
  if (!commandLogHashMatches) blockers.push("command_log_hash_mismatch");

  const expectedReplayHash = phase15StableHash({
    session_id: input.session.sessionId,
    command_log_hash: expectedCommandLogHash,
    post_state_hashes: input.replayEvidence.post_state_hashes,
  });
  const replayHashMatches = input.replayEvidence.replay_hash === expectedReplayHash;
  if (!replayHashMatches) blockers.push("replay_hash_mismatch");

  const replayDeterministic = commandLogHashMatches && replayHashMatches && !input.replayEvidence.desync_detected;
  if (replayDeterministic) checks.push("deterministic_replay_hashes_verified");
  else checks.push("deterministic_replay_requires_review");

  const integrityReview = buildPhase15NetworkIntegrityReview({
    sessionId: input.session.sessionId,
    sessionType: input.session.sessionType,
    commands: commandSignals,
    desyncDetected: input.replayEvidence.desync_detected || !replayHashMatches,
    disconnectedParticipants: input.replayEvidence.disconnected_participants,
    repeatedPairEvents: input.repeatedPairEvents,
    duplicateDeviceSessionRisk: input.duplicateDeviceSessionRisk,
    highValueRewardAttempt: input.highValueRewardAttempt,
  });

  const strictMode = HIGH_RISK_SESSION_TYPES.has(input.session.sessionType);
  const flags = [...new Set([...integrityReview.flags])].sort();
  const hasBlockingReplayFailure = blockers.length > 0;
  const mustQuarantine =
    integrityReview.validationMode === "quarantine" ||
    integrityReview.rewardQuarantine ||
    input.replayEvidence.validation_mode === "quarantine" ||
    (strictMode && flags.length > 0);
  const enforcementAction: Phase15ReplayEnforcementAction = hasBlockingReplayFailure
    ? "reject_replay"
    : mustQuarantine
      ? "quarantine_rewards"
      : input.replayEvidence.validation_mode === "advisory"
        ? "advisory_only"
        : "allow_validator_review";
  const settlementGate: Phase15ReplaySettlementGate =
    enforcementAction === "reject_replay"
      ? "blocked"
      : enforcementAction === "quarantine_rewards"
        ? "quarantine"
        : enforcementAction === "advisory_only"
          ? "no_settlement"
          : "validator_review";
  if (settlementGate === "validator_review") checks.push("settlement_candidate_requires_validator_review");
  if (settlementGate === "quarantine") checks.push("settlement_quarantined_pending_replay_review");
  if (settlementGate === "blocked") checks.push("settlement_blocked_by_replay_enforcement");

  const decisionWithoutAuditHash: Omit<Phase15AntiCheatReplayEnforcementDecision, "auditEvidenceHash"> = {
    schemaVersion: "phase15.anti_cheat_replay_enforcement.v1",
    authority: "non_canonical_anti_cheat_replay_enforcement",
    sessionId: input.session.sessionId,
    sessionType: input.session.sessionType,
    validationMode: input.replayEvidence.validation_mode,
    replayDeterministic,
    commandLogHashMatches,
    replayHashMatches,
    strictMode,
    enforcementAction,
    settlementGate,
    blockers: [...new Set(blockers)].sort(),
    flags,
    checks: [...new Set([...checks, ...integrityReview.checks])].sort(),
    integrityReview,
    settlementAuthority: false,
    canonicalAuthority: false,
    clientSettlementAllowed: false,
  };

  return {
    ...decisionWithoutAuditHash,
    auditEvidenceHash: computePhase15AntiCheatReplayDecisionAuditHash(decisionWithoutAuditHash),
  };
}

export function computePhase15AntiCheatReplayDecisionAuditHash(
  decision: Omit<Phase15AntiCheatReplayEnforcementDecision, "auditEvidenceHash"> & { auditEvidenceHash?: string },
): string {
  const { auditEvidenceHash: _auditEvidenceHash, ...unsignedDecision } = decision;
  return phase15StableHash({
    schemaVersion: "phase15.anti_cheat_replay_decision_audit_hash.v1",
    decision: unsignedDecision,
  });
}

export function buildPhase15CommandLogHash(commandLog: readonly Phase15RuntimeCommand[]): string {
  return phase15StableHash(
    commandLog.map((command) => ({
      participant_id: command.participant_id,
      sequence: command.sequence,
      command_type: command.command_type,
      payload: command.payload,
      previous_hash: command.previous_hash,
    })),
  );
}

export function isPhase15AntiCheatReplayEnforcementCanonicalAuthority(): false {
  return false;
}

function buildCommandSignals(
  input: Phase15AntiCheatReplayEnforcementInput,
  blockers: string[],
  checks: string[],
): Parameters<typeof buildPhase15NetworkIntegrityReview>[0]["commands"] {
  const participants = new Set(input.session.participants);
  const rules = input.rules ?? {};
  const allowedTypes = rules.allowedCommandTypes ? new Set(rules.allowedCommandTypes) : undefined;
  const requiredRiskConfirmations = new Set(rules.requiredRiskConfirmations ?? input.session.requiredRiskConfirmations ?? []);
  const expectedSequenceByParticipant = new Map(input.session.participants.map((participant) => [participant, 1]));
  const expectedPreviousHashByParticipant = new Map(input.session.participants.map((participant) => [participant, input.session.preStateHash]));
  const lastCommandTimestampByParticipantAndType = new Map<string, number>();

  return input.commandLog.map((command) => {
    const commandKey = `${command.participant_id}:${command.sequence}`;
    const commandBlockers: string[] = [];
    if (command.session_id !== input.session.sessionId) commandBlockers.push(`wrong_session:${commandKey}`);
    if (!participants.has(command.participant_id)) commandBlockers.push(`unknown_participant:${command.participant_id}`);
    if (allowedTypes && !allowedTypes.has(command.command_type)) commandBlockers.push(`unsupported_command_type:${command.command_type}`);
    const validCharacters = rules.validCharactersByParticipant?.[command.participant_id];
    if (validCharacters && !validCharacters.includes(command.character_id)) {
      commandBlockers.push(`unauthorized_character:${command.participant_id}:${command.character_id}`);
    }
    const expectedSequence = expectedSequenceByParticipant.get(command.participant_id) ?? 1;
    if (command.sequence !== expectedSequence) commandBlockers.push(`out_of_sequence:${commandKey}`);
    expectedSequenceByParticipant.set(command.participant_id, Math.max(expectedSequence, command.sequence) + 1);

    const expectedPreviousHash = expectedPreviousHashByParticipant.get(command.participant_id) ?? input.session.preStateHash;
    const previousHashValid = command.previous_hash === expectedPreviousHash && isSha256(command.previous_hash);
    if (!previousHashValid) commandBlockers.push(`invalid_previous_hash:${commandKey}`);
    expectedPreviousHashByParticipant.set(command.participant_id, phase15StableHash(command));

    const providedConfirmations = new Set(command.risk_confirmations ?? []);
    for (const confirmation of requiredRiskConfirmations) {
      if (!providedConfirmations.has(confirmation)) commandBlockers.push(`missing_risk_confirmation:${commandKey}:${confirmation}`);
    }

    const movement = movementSignalFor(command, rules);
    const cooldownAvailable = cooldownSignalFor(command, rules, lastCommandTimestampByParticipantAndType);
    if (cooldownAvailable === false) commandBlockers.push(`cooldown_violation:${commandKey}`);
    blockers.push(...commandBlockers);
    if (commandBlockers.length === 0) checks.push(`command_enforced:${commandKey}`);

    return {
      participantId: command.participant_id,
      sequence: command.sequence,
      clientTimestampMs: command.client_timestamp_ms,
      serverReceivedAtMs: input.receivedAtMsByCommandKey?.[commandKey] ?? command.client_timestamp_ms,
      previousHashValid,
      actionLegal: commandBlockers.filter((blocker) => !blocker.startsWith("invalid_previous_hash:")).length === 0,
      distanceMoved: movement.distanceMoved,
      movementLimit: movement.movementLimit,
      cooldownAvailable,
    };
  });
}

function movementSignalFor(
  command: Phase15RuntimeCommand,
  rules: Phase15ReplayEnforcementRules,
): { distanceMoved?: number; movementLimit?: number } {
  const payload = command.payload as Record<string, unknown>;
  const distanceMoved = numberFrom(payload.distanceMoved) ?? numberFrom(payload.distance_moved) ?? manhattanDistance(payload.from, payload.to);
  const movementLimit =
    numberFrom(payload.movementLimit) ??
    numberFrom(payload.movement_limit) ??
    rules.maxMovementDistanceByCommandType?.[command.command_type];
  return { distanceMoved, movementLimit };
}

function cooldownSignalFor(
  command: Phase15RuntimeCommand,
  rules: Phase15ReplayEnforcementRules,
  lastCommandTimestampByParticipantAndType: Map<string, number>,
): boolean | undefined {
  const cooldownMs = rules.commandCooldownMs?.[command.command_type];
  const key = `${command.participant_id}:${command.command_type}`;
  const lastTimestamp = lastCommandTimestampByParticipantAndType.get(key);
  lastCommandTimestampByParticipantAndType.set(key, command.client_timestamp_ms);
  if (cooldownMs === undefined || lastTimestamp === undefined) return undefined;
  return command.client_timestamp_ms - lastTimestamp >= cooldownMs;
}

function manhattanDistance(from: unknown, to: unknown): number | undefined {
  if (!isCoord(from) || !isCoord(to)) return undefined;
  return Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
}

function isCoord(value: unknown): value is { x: number; y: number } {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.x === "number" && typeof candidate.y === "number";
}

function numberFrom(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function isSha256(value: string): boolean {
  return PHASE15_REPLAY_SHA256_PATTERN.test(value);
}
