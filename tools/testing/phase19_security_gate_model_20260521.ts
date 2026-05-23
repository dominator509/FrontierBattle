export interface Phase19SecurityGateInput {
  prohibited_collection: string[];
  untrusted: string[];
  high_risk_outcomes: string[];
  required_controls: string[];
}

export interface Phase19SecurityGateResult {
  passed: boolean;
  authority: "evidence_only";
  missingProhibitedCollection: string[];
  missingUntrustedActors: string[];
  missingHighRiskOutcomes: string[];
  missingRequiredControls: string[];
}

export const REQUIRED_PROHIBITED_COLLECTION = [
  "seed_phrases",
  "private_keys",
  "wallet_secrets",
  "auth_tokens",
] as const;

export const REQUIRED_UNTRUSTED_ACTORS = [
  "client",
  "local_cache",
  "indexer",
  "host",
  "telemetry",
  "creator_package_upload",
] as const;

export const REQUIRED_HIGH_RISK_OUTCOMES = [
  "lootable_pvp",
  "rare_drop",
  "bounty_claim",
  "hardcore_death",
  "title_transfer",
  "canon_activation",
] as const;

export const REQUIRED_SECURITY_CONTROLS = [
  "deterministic_replay",
  "hash_verification",
  "schema_validation",
  "anomaly_scoring",
  "delayed_settlement",
  "timelock",
  "redaction",
] as const;

export function evaluatePhase19SecurityGate(input: Phase19SecurityGateInput): Phase19SecurityGateResult {
  const missingProhibitedCollection = missing(REQUIRED_PROHIBITED_COLLECTION, input.prohibited_collection);
  const missingUntrustedActors = missing(REQUIRED_UNTRUSTED_ACTORS, input.untrusted);
  const missingHighRiskOutcomes = missing(REQUIRED_HIGH_RISK_OUTCOMES, input.high_risk_outcomes);
  const missingRequiredControls = missing(REQUIRED_SECURITY_CONTROLS, input.required_controls);

  return {
    passed:
      missingProhibitedCollection.length === 0 &&
      missingUntrustedActors.length === 0 &&
      missingHighRiskOutcomes.length === 0 &&
      missingRequiredControls.length === 0,
    authority: "evidence_only",
    missingProhibitedCollection,
    missingUntrustedActors,
    missingHighRiskOutcomes,
    missingRequiredControls,
  };
}

function missing(required: readonly string[], actual: string[]): string[] {
  return required.filter((item) => !actual.includes(item));
}
