export type Phase13ProposalType =
  | 'region_expansion'
  | 'dungeon_expansion'
  | 'item_set'
  | 'questline'
  | 'faction_lore'
  | 'law_ruleset'
  | 'combat_ruleset'
  | 'rpg_ruleset'
  | 'species_or_class'
  | 'vehicle_mount_ship_set'
  | 'land_claim_event'
  | 'shop_vendor_economy'
  | 'gui_content_pack'
  | 'balance_patch'
  | 'emergency_pause'
  | 'deprecation_or_supersession';

export interface Phase13ProposalDraft {
  proposal_id: string;
  proposal_type: Phase13ProposalType;
  title: string;
  summary: string;
  proposer_wallet: string;
  target_scope: Record<string, string>;
  content_package_hash: string;
  manifest_hashes: string[];
  validation_reports: Record<string, string>;
  risk_disclosures: string[];
  rollout_plan: string[];
  rollback_plan: string[];
  governance: {
    quorum_percent: number;
    approval_threshold_percent: number;
    voting_period_seconds: number;
    timelock_seconds: number;
  };
}

export function buildPhase13ProposalManifest(draft: Phase13ProposalDraft) {
  return {
    schema_version: "phase13.20260521",
    status: "draft",
    created_by_tool: "phase13_proposal_manifest_builder_20260521",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    ...draft,
  };
}
