import { createHash } from "node:crypto";

export interface Phase15ValidationPackage {
  session_id: string;
  session_type?: string;
  canon_manifest_hash: string;
  ruleset_hash: string;
  pre_state_hash: string;
  command_log_hash: string;
  post_state_hash: string;
  replay_hash: string;
  risk_tier?: string;
  non_canonical?: boolean;
  settlement_requires_validation?: boolean;
  warnings_required?: string[];
  evidence_only?: boolean;
  settlement_recommendation?: string;
  anti_cheat_score?: number;
  risk_confirmations?: string[];
}

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export function validatePhase15Evidence(input: Phase15ValidationPackage): string[] {
  const errors: string[] = [];
  for (const key of ["canon_manifest_hash", "ruleset_hash", "pre_state_hash", "command_log_hash", "post_state_hash", "replay_hash"] as const) {
    if (!SHA256_PATTERN.test(input[key])) errors.push(`${key}_must_be_sha256`);
  }
  if (SHA256_PATTERN.test(input.canon_manifest_hash) && input.canon_manifest_hash !== computePhase15CanonManifestHash(input)) {
    errors.push("canon_manifest_hash_mismatch");
  }
  if (SHA256_PATTERN.test(input.ruleset_hash) && input.ruleset_hash !== computePhase15RulesetHash(input)) {
    errors.push("ruleset_hash_mismatch");
  }
  if (SHA256_PATTERN.test(input.pre_state_hash) && input.pre_state_hash !== computePhase15PreStateHash(input)) {
    errors.push("pre_state_hash_mismatch");
  }
  if (SHA256_PATTERN.test(input.command_log_hash) && input.command_log_hash !== computePhase15CommandLogHash(input)) {
    errors.push("command_log_hash_mismatch");
  }
  if (SHA256_PATTERN.test(input.post_state_hash) && input.post_state_hash !== computePhase15PostStateHash(input)) {
    errors.push("post_state_hash_mismatch");
  }
  if (SHA256_PATTERN.test(input.replay_hash) && input.replay_hash !== computePhase15ReplayHash(input)) {
    errors.push("replay_hash_mismatch");
  }
  return errors;
}

export function computePhase15CanonManifestHash(input: Pick<Phase15ValidationPackage, "session_id" | "session_type" | "non_canonical">): string {
  return stableHash({
    schemaVersion: "phase15.session_canon_manifest_hash.v1",
    sessionId: input.session_id,
    sessionType: input.session_type ?? "",
    nonCanonical: input.non_canonical ?? true,
  });
}

export function computePhase15RulesetHash(
  input: Pick<Phase15ValidationPackage, "session_id" | "session_type" | "risk_tier" | "settlement_requires_validation" | "warnings_required">,
): string {
  return stableHash({
    schemaVersion: "phase15.session_ruleset_hash.v1",
    sessionId: input.session_id,
    sessionType: input.session_type ?? "",
    riskTier: input.risk_tier ?? "",
    settlementRequiresValidation: input.settlement_requires_validation ?? true,
    warningsRequired: input.warnings_required ?? [],
  });
}

export function computePhase15PreStateHash(
  input: Pick<Phase15ValidationPackage, "session_id" | "canon_manifest_hash" | "ruleset_hash">,
): string {
  return stableHash({
    schemaVersion: "phase15.match_pre_state_hash.v1",
    sessionId: input.session_id,
    canonManifestHash: input.canon_manifest_hash,
    rulesetHash: input.ruleset_hash,
  });
}

export function computePhase15CommandLogHash(
  input: Pick<Phase15ValidationPackage, "session_id" | "pre_state_hash" | "risk_confirmations">,
): string {
  return stableHash({
    schemaVersion: "phase15.match_command_log_hash.v1",
    sessionId: input.session_id,
    preStateHash: input.pre_state_hash,
    riskConfirmations: input.risk_confirmations ?? [],
  });
}

export function computePhase15PostStateHash(
  input: Pick<
    Phase15ValidationPackage,
    "session_id" | "command_log_hash" | "evidence_only" | "settlement_recommendation" | "anti_cheat_score"
  >,
): string {
  return stableHash({
    schemaVersion: "phase15.match_post_state_hash.v1",
    sessionId: input.session_id,
    commandLogHash: input.command_log_hash,
    evidenceOnly: input.evidence_only ?? true,
    settlementRecommendation: input.settlement_recommendation ?? "",
    antiCheatScore: input.anti_cheat_score ?? null,
  });
}

export function computePhase15ReplayHash(
  input: Pick<Phase15ValidationPackage, "session_id" | "pre_state_hash" | "command_log_hash" | "post_state_hash" | "risk_confirmations">,
): string {
  return stableHash({
    schemaVersion: "phase15.match_replay_hash.v1",
    sessionId: input.session_id,
    preStateHash: input.pre_state_hash,
    commandLogHash: input.command_log_hash,
    postStateHash: input.post_state_hash,
    riskConfirmations: input.risk_confirmations ?? [],
  });
}

export function canSettleCanonDirectly(): false {
  return false;
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(stableStringify(value), "utf8").digest("hex")}`;
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, nested]) => `${JSON.stringify(key)}:${stableStringify(nested)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
