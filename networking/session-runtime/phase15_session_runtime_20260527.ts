import { createHash } from "node:crypto";

export type Phase15SessionType =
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

export type Phase15SettlementTarget =
  | "xp_progression_settlement"
  | "pve_loot_settlement"
  | "pvp_result_settlement"
  | "corpse_ghost_workflow_creation"
  | "bounty_claim_settlement"
  | "lootable_arena_outcome_evidence"
  | "hardcore_death_resurrection_update";

export type Phase15RiskWorkflow =
  | "lootable_arena_at_risk_inventory_review"
  | "corpse_ghost_handoff"
  | "bounty_claim_review"
  | "hardcore_resurrection_window_handoff";

export interface Phase15RuntimeCommand {
  session_id: string;
  participant_id: string;
  character_id: string;
  sequence: number;
  command_type: string;
  payload: Record<string, unknown>;
  client_timestamp_ms: number;
  previous_hash: string;
  command_signature?: {
    algorithm: "ed25519_test_fixture";
    signature_scope: "phase15_runtime_command_without_signature";
    signature_base64: string;
    local_fixture: true;
  };
  risk_confirmations?: string[];
}

export interface Phase15SessionRuntimeConfig {
  sessionId: string;
  sessionType: Phase15SessionType;
  participants: string[];
  canonManifestHash: string;
  rulesetHash: string;
  preStateHash: string;
  reconnectGraceMs: number;
  requiredRiskConfirmations?: string[];
  createdAtMs?: number;
}

export interface Phase15SubmitResult {
  accepted: boolean;
  reason?: string;
  commandHash?: string;
  participantCursor?: number;
}

export interface Phase15ReconnectResult {
  accepted: boolean;
  reason?: string;
  participant_id: string;
  command_cursor: number;
  replay_from_sequence: number;
  snapshot_required: boolean;
  settlementAuthority: false;
}

export interface Phase15ReplayEvidence {
  schemaVersion: "phase15.session_runtime_replay.v1";
  authority: "non_canonical_session_runtime";
  session_id: string;
  session_type: Phase15SessionType;
  canon_manifest_hash: string;
  ruleset_hash: string;
  pre_state_hash: string;
  command_log_hash: string;
  replay_hash: string;
  participant_cursors: Record<string, number>;
  post_state_hashes: Record<string, string>;
  desync_detected: boolean;
  disconnected_participants: string[];
  validation_mode: "advisory" | "standard" | "strict" | "quarantine";
  settlement_targets: Phase15SettlementTarget[];
  risk_workflows: Phase15RiskWorkflow[];
  settlement_recommendation: "no_settlement" | "validator_review" | "quarantine";
  settlementAuthority: false;
}

interface ParticipantRuntimeState {
  connected: boolean;
  cursor: number;
  disconnectedAtMs?: number;
}

const PHASE15_SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export class Phase15SessionRuntime {
  private readonly participants = new Map<string, ParticipantRuntimeState>();
  private readonly commands: Phase15RuntimeCommand[] = [];

  constructor(private readonly config: Phase15SessionRuntimeConfig) {
    if (!config.sessionId) throw new Error("sessionId is required");
    if (config.participants.length === 0) throw new Error("at least one participant is required");
    for (const participant of config.participants) {
      this.participants.set(participant, { connected: true, cursor: 0 });
    }
  }

  submitCommand(command: Phase15RuntimeCommand, nowMs = this.config.createdAtMs ?? 0): Phase15SubmitResult {
    const participant = this.participants.get(command.participant_id);
    if (command.session_id !== this.config.sessionId) return { accepted: false, reason: "wrong_session" };
    if (!participant) return { accepted: false, reason: "unknown_participant" };
    if (Object.prototype.hasOwnProperty.call(command, "signature_placeholder")) {
      return { accepted: false, reason: "signature_placeholder_rejected" };
    }
    if (!this.hasValidSignatureMetadata(command)) return { accepted: false, reason: "bad_command_signature_metadata" };
    if (!PHASE15_SHA256_PATTERN.test(command.previous_hash)) return { accepted: false, reason: "bad_previous_hash" };
    if (!this.hasRequiredRiskConfirmations(command)) return { accepted: false, reason: "missing_risk_confirmation" };
    if (!participant.connected && !this.isWithinReconnectGrace(participant, nowMs)) {
      return { accepted: false, reason: "participant_disconnect_grace_expired" };
    }
    if (command.sequence !== participant.cursor + 1) return { accepted: false, reason: "out_of_sequence" };

    participant.cursor = command.sequence;
    participant.connected = true;
    participant.disconnectedAtMs = undefined;
    this.commands.push(structuredClone(command));

    return {
      accepted: true,
      commandHash: phase15StableHash(command),
      participantCursor: participant.cursor,
    };
  }

  markDisconnected(participantId: string, disconnectedAtMs: number): void {
    const participant = this.requireParticipant(participantId);
    participant.connected = false;
    participant.disconnectedAtMs = disconnectedAtMs;
  }

  reconnect(participantId: string, nowMs: number): Phase15ReconnectResult {
    const participant = this.participants.get(participantId);
    if (!participant) {
      return {
        accepted: false,
        reason: "unknown_participant",
        participant_id: participantId,
        command_cursor: 0,
        replay_from_sequence: 1,
        snapshot_required: true,
        settlementAuthority: false,
      };
    }
    if (!this.isWithinReconnectGrace(participant, nowMs)) {
      return {
        accepted: false,
        reason: "reconnect_grace_expired",
        participant_id: participantId,
        command_cursor: participant.cursor,
        replay_from_sequence: participant.cursor + 1,
        snapshot_required: true,
        settlementAuthority: false,
      };
    }
    participant.connected = true;
    participant.disconnectedAtMs = undefined;
    return {
      accepted: true,
      participant_id: participantId,
      command_cursor: participant.cursor,
      replay_from_sequence: participant.cursor + 1,
      snapshot_required: participant.cursor > 0,
      settlementAuthority: false,
    };
  }

  assembleReplayEvidence(postStateHashes: Record<string, string>): Phase15ReplayEvidence {
    const disconnected = [...this.participants.entries()]
      .filter(([, state]) => !state.connected)
      .map(([participantId]) => participantId)
      .sort();
    const participantCursors = Object.fromEntries(
      [...this.participants.entries()].map(([participantId, state]) => [participantId, state.cursor]).sort(),
    );
    const commandLogHash = phase15StableHash(
      this.commands.map((command) => ({
        participant_id: command.participant_id,
        sequence: command.sequence,
        command_type: command.command_type,
        payload: command.payload,
        previous_hash: command.previous_hash,
      })),
    );
    const uniquePostHashes = new Set(Object.values(postStateHashes));
    const desyncDetected = uniquePostHashes.size > 1;
    const validationMode = this.validationMode(desyncDetected);
    const settlementTargets = this.settlementTargets();
    const riskWorkflows = this.riskWorkflows();
    return {
      schemaVersion: "phase15.session_runtime_replay.v1",
      authority: "non_canonical_session_runtime",
      session_id: this.config.sessionId,
      session_type: this.config.sessionType,
      canon_manifest_hash: this.config.canonManifestHash,
      ruleset_hash: this.config.rulesetHash,
      pre_state_hash: this.config.preStateHash,
      command_log_hash: commandLogHash,
      replay_hash: phase15StableHash({
        session_id: this.config.sessionId,
        command_log_hash: commandLogHash,
        post_state_hashes: postStateHashes,
      }),
      participant_cursors: participantCursors,
      post_state_hashes: { ...postStateHashes },
      desync_detected: desyncDetected,
      disconnected_participants: disconnected,
      validation_mode: validationMode,
      settlement_targets: settlementTargets,
      risk_workflows: riskWorkflows,
      settlement_recommendation: desyncDetected ? "quarantine" : validationMode === "advisory" ? "no_settlement" : "validator_review",
      settlementAuthority: false,
    };
  }

  commandLog(): Phase15RuntimeCommand[] {
    return this.commands.map((command) => structuredClone(command));
  }

  private validationMode(desyncDetected: boolean): Phase15ReplayEvidence["validation_mode"] {
    if (desyncDetected) return "quarantine";
    if (this.config.sessionType === "local_dev_test" || this.config.sessionType === "solo_pve_local") return "advisory";
    if (
      this.config.sessionType === "ranked_pvp" ||
      this.config.sessionType === "lootable_arena" ||
      this.config.sessionType === "hostile_zone_pvp" ||
      this.config.sessionType === "bounty_pursuit" ||
      this.config.sessionType === "hardcore_zone"
    ) {
      return "strict";
    }
    return "standard";
  }

  private settlementTargets(): Phase15SettlementTarget[] {
    switch (this.config.sessionType) {
      case "solo_pve_online":
      case "co_op_pve":
        return ["xp_progression_settlement", "pve_loot_settlement"];
      case "friendly_pvp":
      case "ranked_pvp":
        return ["pvp_result_settlement"];
      case "lootable_arena":
        return ["pvp_result_settlement", "lootable_arena_outcome_evidence"];
      case "hostile_zone_pvp":
        return ["pvp_result_settlement", "corpse_ghost_workflow_creation"];
      case "bounty_pursuit":
        return ["pvp_result_settlement", "bounty_claim_settlement"];
      case "hardcore_zone":
        return ["hardcore_death_resurrection_update"];
      case "local_dev_test":
      case "solo_pve_local":
      default:
        return [];
    }
  }

  private riskWorkflows(): Phase15RiskWorkflow[] {
    switch (this.config.sessionType) {
      case "lootable_arena":
        return ["lootable_arena_at_risk_inventory_review"];
      case "hostile_zone_pvp":
        return ["corpse_ghost_handoff"];
      case "bounty_pursuit":
        return ["bounty_claim_review"];
      case "hardcore_zone":
        return ["hardcore_resurrection_window_handoff"];
      default:
        return [];
    }
  }

  private hasRequiredRiskConfirmations(command: Phase15RuntimeCommand): boolean {
    const required = this.config.requiredRiskConfirmations ?? [];
    const provided = new Set(command.risk_confirmations ?? []);
    return required.every((confirmation) => provided.has(confirmation));
  }

  private hasValidSignatureMetadata(command: Phase15RuntimeCommand): boolean {
    const signature = command.command_signature;
    if (!signature) return true;
    return (
      signature.algorithm === "ed25519_test_fixture" &&
      signature.signature_scope === "phase15_runtime_command_without_signature" &&
      signature.local_fixture === true &&
      typeof signature.signature_base64 === "string" &&
      signature.signature_base64.trim().length > 0
    );
  }

  private isWithinReconnectGrace(participant: ParticipantRuntimeState, nowMs: number): boolean {
    if (participant.connected || participant.disconnectedAtMs === undefined) return true;
    return nowMs - participant.disconnectedAtMs <= this.config.reconnectGraceMs;
  }

  private requireParticipant(participantId: string): ParticipantRuntimeState {
    const participant = this.participants.get(participantId);
    if (!participant) throw new Error(`unknown participant: ${participantId}`);
    return participant;
  }
}

export function phase15StableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableJson(value)).digest("hex")}`;
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
