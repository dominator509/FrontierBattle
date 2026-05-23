export interface Phase19TestMatrix {
  phase: "PHASE19_20260521";
  domains: string[];
  authority_rule: string;
  next_phase: "PHASE20_20260521";
}

export interface Phase19TestRegistryResult {
  passed: boolean;
  missingDomains: string[];
  authorityRulePreserved: boolean;
}

export const REQUIRED_PHASE19_TEST_DOMAINS = [
  "unit",
  "integration",
  "deterministic_simulation",
  "combat_formula",
  "save_load",
  "content_validation",
  "blockchain_contract",
  "governance",
  "indexer",
  "client_sync",
  "gui_manifest",
  "multiplayer_desync",
  "network_security",
  "mobile_performance",
  "memory",
  "asset_loading",
  "crash_recovery",
  "bug_reporting",
  "anti_cheat",
  "abuse_case",
  "fuzz_property",
] as const;

export function validatePhase19TestMatrix(matrix: Phase19TestMatrix): Phase19TestRegistryResult {
  const missingDomains = REQUIRED_PHASE19_TEST_DOMAINS.filter((domain) => !matrix.domains.includes(domain));
  const authority = matrix.authority_rule.toLowerCase();
  const authorityRulePreserved =
    authority.includes("evidence") &&
    authority.includes("do not directly settle canon") &&
    authority.includes("ownership") &&
    authority.includes("hardcore death");

  return {
    passed: missingDomains.length === 0 && authorityRulePreserved,
    missingDomains,
    authorityRulePreserved,
  };
}
