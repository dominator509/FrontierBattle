export interface Phase15ValidationPackage {
  session_id: string;
  canon_manifest_hash: string;
  ruleset_hash: string;
  pre_state_hash: string;
  command_log_hash: string;
  post_state_hash: string;
  replay_hash: string;
  risk_confirmations?: string[];
}

export function validatePhase15Evidence(input: Phase15ValidationPackage): string[] {
  const errors: string[] = [];
  for (const key of ["canon_manifest_hash", "ruleset_hash", "pre_state_hash", "command_log_hash", "post_state_hash", "replay_hash"] as const) {
    if (!input[key].startsWith("sha256:")) errors.push(`${key}_must_be_sha256`);
  }
  return errors;
}

export function canSettleCanonDirectly(): false {
  return false;
}
