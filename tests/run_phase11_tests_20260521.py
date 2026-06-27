#!/usr/bin/env python3
from pathlib import Path
import json, re, sys
ROOT = Path(__file__).resolve().parents[1]
VERSION = "20260521"
PHASE = "PHASE11"
required = [
    f"PHASE_11_ROADMAP_{PHASE}_{VERSION}.md",
    f"PHASE_11_SOURCE_REVIEW_LOG_{PHASE}_{VERSION}.md",
    f"RPG_PROGRESSION_ENGINE_{PHASE}_{VERSION}.md",
    f"PROGRESSION_RESULT_FORMAT_{PHASE}_{VERSION}.md",
    f"ROADMAP_STATUS_PHASE11_{VERSION}.md",
    f"CHANGELOG_PHASE11_{VERSION}.md",
    f"DECISIONS_PHASE11_{VERSION}.md",
    f"GAPS_FOR_CODEX_PHASE11_{VERSION}.md",
    f"BUILD_ROADMAP_PHASE11_{VERSION}.md",
    f"content/schemas/progression_result_phase11_{VERSION}.schema.json",
    f"content/schemas/rpg_character_manifest_phase11_{VERSION}.schema.json",
    f"content/rpg-fixtures/dev_character_manifest_phase11_{VERSION}.json",
    f"content/rpg-fixtures/dev_progression_result_phase11_{VERSION}.json",
    "content/rpg-fixtures/phase11_progression_edge_matrix_20260606.json",
    "content/rpg-fixtures/phase11_rpg_balance_matrix_20260608.json",
    "content/rpg-fixtures/phase11_economy_title_settlement_matrix_20260608.json",
    "content/rpg-fixtures/phase11_pvp_anti_farm_xp_matrix_20260608.json",
    "content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json",
    "content/gameplay-fixtures/phase21_gameplay_breadth_matrix_20260606.json",
    "tools/rpg/phase11_progression_edge_matrix_20260606.ts",
    "tools/rpg/phase11_rpg_balance_matrix_20260608.ts",
    "tools/rpg/phase11_economy_title_settlement_matrix_20260608.ts",
    "tools/rpg/phase11_economy_operation_handoff_cli_20260608.ts",
    "tools/rpg/phase11_pvp_anti_farm_xp_matrix_20260608.ts",
    "tools/rpg/phase11_species_readiness_manifest_20260608.ts",
    "tools/gameplay/phase21_gameplay_breadth_matrix_20260606.ts",
    "tools/schema/phase21_schema_fixture_matrix_20260608.ts",
]
required_runtime = [
    "phase11_rpg_types_20260521.gd",
    "phase11_stat_block_20260521.gd",
    "phase11_xp_level_curve_20260521.gd",
    "phase11_class_archetype_model_20260521.gd",
    "phase11_species_trait_model_20260521.gd",
    "phase11_skill_tree_model_20260521.gd",
    "phase11_equipment_slot_model_20260521.gd",
    "phase11_inventory_model_20260521.gd",
    "phase11_progression_resolver_20260521.gd",
    "phase11_build_validator_20260521.gd",
    "phase11_reputation_model_20260521.gd",
    "phase11_quest_progress_model_20260521.gd",
    "phase11_progression_save_model_20260521.gd",
    "phase11_progression_result_formatter_20260521.gd",
    "phase11_progression_review_handoff_20260521.gd",
]
errors=[]
for rel in required:
    if not (ROOT/rel).exists():
        errors.append(f"missing required file: {rel}")
for name in required_runtime:
    p = ROOT/"engine/rpg-runtime"/name
    if not p.exists():
        errors.append(f"missing runtime scaffold: {name}")
    if "phase11" not in name or VERSION not in name:
        errors.append(f"runtime file not versioned: {name}")
control_files = [ROOT/f for f in [
    f"ROADMAP_STATUS_PHASE11_{VERSION}.md",
    f"CHANGELOG_PHASE11_{VERSION}.md",
    f"DECISIONS_PHASE11_{VERSION}.md",
    f"GAPS_FOR_CODEX_PHASE11_{VERSION}.md",
    f"BUILD_ROADMAP_PHASE11_{VERSION}.md",
]]
stale_phrases = [
    "blockchain stack not selected",
    "Phase 04 is next",
    "Phase 07 is next",
    "Phase 08 is next",
    "Phase 09 is next",
    "Phase 10 is next",
    "Current phase: Phase 10",
    "Phase 11 — RPG Progression Engine | Next",
]
for p in control_files:
    txt = p.read_text(encoding="utf-8")
    if "Phase 11 complete" not in txt:
        errors.append(f"{p.name} missing Phase 11 complete")
    if "Phase 12" not in txt:
        errors.append(f"{p.name} missing Phase 12 next")
    low = txt.lower()
    for phrase in stale_phrases:
        if phrase.lower() in low:
            errors.append(f"{p.name} contains stale phrase: {phrase}")
# Schema/fixture checks
progression_schema = json.loads((ROOT/f"content/schemas/progression_result_phase11_{VERSION}.schema.json").read_text())
fixture = json.loads((ROOT/f"content/rpg-fixtures/dev_progression_result_phase11_{VERSION}.json").read_text())
allowed = set(progression_schema["properties"]["authority_classification"]["enum"])
if fixture.get("authority_classification") not in allowed:
    errors.append("progression fixture has invalid authority classification")
for key in ["source_event_hash","before_state_hash","after_state_hash_candidate","result_hash"]:
    if not re.fullmatch(r"sha256:[a-f0-9]{64}", str(fixture.get(key,""))):
        errors.append(f"progression fixture {key} must be lowercase content-addressed sha256")
char_fixture = json.loads((ROOT/f"content/rpg-fixtures/dev_character_manifest_phase11_{VERSION}.json").read_text())
if not re.fullmatch(r"sha256:[a-f0-9]{64}", str(char_fixture.get("build_hash",""))):
    errors.append("character fixture build_hash must be lowercase content-addressed sha256")
if char_fixture.get("species_id") != "human_terran_baseline":
    errors.append("character fixture does not include baseline Human/Terran species")
schema_fixture_matrix_tool = (ROOT/"tools/schema/phase21_schema_fixture_matrix_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase21.schema_fixture_matrix.v1",
    "non_canonical_repo_json_schema_validator",
    "repo_json_schema_validation_uses_ajv_2020",
    "all_schema_fixture_pairs_valid",
    "required_schema_fixture_phases_covered",
    "content/schemas/rpg_character_manifest_phase11_20260521.schema.json",
    "content/schemas/progression_result_phase11_20260521.schema.json",
]:
    if marker not in schema_fixture_matrix_tool:
        errors.append(f"schema fixture matrix missing Phase 11 marker: {marker}")
progression_edge_matrix_text = (ROOT/"content/rpg-fixtures/phase11_progression_edge_matrix_20260606.json").read_text(encoding="utf-8")
for marker in [
    "phase11.progression_edge_matrix.v1",
    "CLIENT_RPG_PROGRESSION_EDGE_FIXTURE_NOT_CANONICAL",
    "negative_total_clamps_to_level_one",
    "max_level_cap_holds",
    "human_engineer_systems_allowed",
    "species_mismatch_blocked",
    "skill_tree_not_allowed_blocked",
    "species_equipment_tag_restricted",
    "clientCanApplyOfficialProgression",
    "validator_review_for_rewards",
]:
    if marker not in progression_edge_matrix_text:
        errors.append(f"progression edge matrix missing marker: {marker}")
progression_edge_tool = (ROOT/"tools/rpg/phase11_progression_edge_matrix_20260606.ts").read_text(encoding="utf-8")
for marker in [
    "phase11.progression_edge_matrix_check.v1",
    "non_canonical_rpg_progression_edge_validator",
    "policy_allows_official_progression",
    "xp_formula_drift",
    "matrix_missing_required_xp_edge_cases",
    "xp_negative_values_clamped",
    "xp_max_level_cap_enforced",
    "computePhase11XpEdgeCaseFixtureHash",
    "computePhase11BuildLegalityCaseFixtureHash",
    "fixture_hash_mismatch",
    "build_case_failed",
    "build_legality_blocked_case_present",
]:
    if marker not in progression_edge_tool:
        errors.append(f"progression edge validator missing marker: {marker}")
rpg_balance_matrix_text = (ROOT/"content/rpg-fixtures/phase11_rpg_balance_matrix_20260608.json").read_text(encoding="utf-8")
for marker in [
    "phase11.rpg_balance_matrix.v1",
    "LOCAL_RPG_BALANCE_MATRIX_NOT_CANONICAL",
    "origin_tutorial_level_two_award",
    "act_i_completion_midband_skill_point",
    "high_risk_pvp_reward_cap",
    "late_game_story_reward_cap",
    "noncombat_crafting_support_cadence",
    "clientCanApplyOfficialRewards",
    "settlement_required_before_official_reward",
]:
    if marker not in rpg_balance_matrix_text:
        errors.append(f"RPG balance matrix missing marker: {marker}")
rpg_balance_tool = (ROOT/"tools/rpg/phase11_rpg_balance_matrix_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "PHASE11_REQUIRED_RPG_BALANCE_CASES",
    "phase11.rpg_balance_matrix_check.v1",
    "non_canonical_rpg_balance_validator",
    "matrix_missing_required_rpg_balance_cases",
    "computePhase11RpgBalanceCaseHash",
    "case_hash_mismatch",
    "xp_reward_caps_enforced",
    "reputation_caps_enforced",
    "skill_point_cadence_exercised",
    "policy_allows_client_economy_settlement",
]:
    if marker not in rpg_balance_tool:
        errors.append(f"RPG balance validator missing marker: {marker}")
species_readiness_manifest_text = (ROOT/"content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json").read_text(encoding="utf-8")
for marker in [
    "phase11.species_readiness_manifest.v1",
    "LOCAL_SPECIES_READINESS_MANIFEST_NOT_CANONICAL",
    "human_terran",
    "grey_alien",
    "pleiadian",
    "starseed",
    "android",
    "requiresSidegradeBudgets",
    "requiresAvatarRigMetadata",
    "requiresEquipmentCompatibility",
    "requiresEnvironmentRules",
    "clientCanApplyOfficialTraits",
    "physical_species_resolves_start",
    "final_art_review_external",
]:
    if marker not in species_readiness_manifest_text:
        errors.append(f"species readiness manifest missing marker: {marker}")
species_readiness_tool = (ROOT/"tools/rpg/phase11_species_readiness_manifest_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase11.species_readiness_manifest_check.v1",
    "non_canonical_species_readiness_validator",
    "manifest_missing_canon_species_profiles",
    "policy_allows_client_official_traits",
    "policy_allows_equipment_bypass",
    "species_sidegrade_budget_caps_enforced",
    "computePhase11SpeciesReadinessProfileHash",
    "isPhase11SpeciesReadinessProfileHash",
    "avatar_rig_metadata_does_not_claim_final_art_approval",
    "environment_rewards_require_validator_review",
    "species_profile_hashes_verified",
]:
    if marker not in species_readiness_tool:
        errors.append(f"species readiness validator missing marker: {marker}")
if '.startsWith("sha256:")' in species_readiness_tool:
    errors.append("species readiness validator still uses prefix-only profile hash validation")
pvp_anti_farm_matrix_text = (ROOT/"content/rpg-fixtures/phase11_pvp_anti_farm_xp_matrix_20260608.json").read_text(encoding="utf-8")
for marker in [
    "phase11.pvp_anti_farm_xp_matrix.v1",
    "LOCAL_PVP_ANTI_FARM_XP_MATRIX_NOT_CANONICAL",
    "ranked_pvp_clean_xp_review",
    "lootable_arena_repeated_pair_xp_quarantine",
    "hostile_zone_restricted_trust_xp_hold",
    "requiresPairEventAntiFarm",
    "requiresDeviceSessionRiskReview",
    "clientCanApplyOfficialXp",
    "clientCanBypassAntiFarm",
    "pair_event_anti_farm_check",
    "settlement_required_before_official_reward",
]:
    if marker not in pvp_anti_farm_matrix_text:
        errors.append(f"PvP anti-farm XP matrix missing marker: {marker}")
pvp_anti_farm_tool = (ROOT/"tools/rpg/phase11_pvp_anti_farm_xp_matrix_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "PHASE11_REQUIRED_PVP_ANTI_FARM_XP_CASES",
    "phase11.pvp_anti_farm_xp_matrix_check.v1",
    "non_canonical_pvp_anti_farm_xp_validator",
    "matrix_missing_required_pvp_anti_farm_xp_cases",
    "policy_allows_client_official_xp",
    "policy_allows_client_anti_farm_bypass",
    "pvp_xp_repeated_pair_quarantine_covered",
    "pvp_xp_high_value_hold_covered",
    "pvp_xp_official_reward_boundary_preserved",
]:
    if marker not in pvp_anti_farm_tool:
        errors.append(f"PvP anti-farm XP validator missing marker: {marker}")
economy_title_matrix_text = (ROOT/"content/rpg-fixtures/phase11_economy_title_settlement_matrix_20260608.json").read_text(encoding="utf-8")
for marker in [
    "phase11.economy_title_settlement_matrix.v1",
    "LOCAL_ECONOMY_TITLE_SETTLEMENT_MATRIX_NOT_CANONICAL",
    "marketplace_purchase",
    "shop_vendor_economy",
    "land_claim",
    "home_base",
    "vehicle_title",
    "mount_title",
    "ship_title",
    "locker_storage",
    "crafting_upgrade",
    "clientCanSettleEconomy",
    "clientCanTransferOwnership",
    "clientCanApplyCraftingOutcome",
    "settlement_registry_record",
    "title_registry_review",
]:
    if marker not in economy_title_matrix_text:
        errors.append(f"economy/title settlement matrix missing marker: {marker}")
economy_title_tool = (ROOT/"tools/rpg/phase11_economy_title_settlement_matrix_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "PHASE11_REQUIRED_ECONOMY_TITLE_CATEGORIES",
    "phase11.economy_title_settlement_matrix_check.v1",
    "non_canonical_phase11_economy_title_settlement_validator",
    "matrix_missing_required_economy_title_categories",
    "policy_allows_client_economy_settlement",
    "policy_allows_client_ownership_transfer",
    "policy_allows_client_crafting_outcome",
    "crafting_upgrade_economy_review_covered",
    "marketplace_and_shop_review_covered",
    "land_claim_title_review_covered",
    "computePhase21WorldSettlementHandoffHash",
    "isPhase21WorldSettlementHash",
    "economy_title_handoff_hashes_verified",
    "phase21_world_settlement_handoff_hash_verified",
    "handoff_hash_mismatch",
]:
    if marker not in economy_title_tool:
        errors.append(f"economy/title settlement validator missing marker: {marker}")
if '.startsWith("sha256:")' in economy_title_tool:
    errors.append("economy/title settlement validator still uses prefix-only handoff hash validation")
economy_operation_handoff = (ROOT/"tools/rpg/phase11_economy_operation_handoff_cli_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase11.economy_operation_handoff.v1",
    "non_canonical_phase11_economy_operation_handoff",
    "ready_for_operator_review",
    "source_report_not_passed",
    "source_report_claims_canonical_authority",
    "source_report_matrix_hash_invalid",
    "economy_operation_handoff_is_local_review_not_production_marketplace_service",
    "official_economy_outcomes_require_validator_indexer_and_settlement_registry",
    "official_ownership_outcomes_require_title_registry_and_on_chain_confirmation",
    "production_marketplace_shop_crafting_services_remain_external",
    "production_crafting_service_required",
    "title_registry_review_required",
    "settlement_registry_record_required",
    "productionServiceAuthority: false",
]:
    if marker not in economy_operation_handoff:
        errors.append(f"economy operation handoff missing marker: {marker}")
review_handoff = (ROOT/"engine/rpg-runtime/phase11_progression_review_handoff_20260521.gd").read_text(encoding="utf-8")
exported_review_handoff = (ROOT/"apps/godot-client/project/src/exported_runtime/phase11_progression_review_handoff_20260521.gd").read_text(encoding="utf-8")
for marker in [
    "PROGRESSION_REVIEW_HANDOFF_ONLY",
    "requires_validator_review",
    "requires_indexer_review",
    "client_can_apply_official_progression",
    "client_requested_settlement_forbidden",
    "is_lower_hex",
]:
    if marker not in review_handoff:
        errors.append(f"progression review handoff missing marker: {marker}")
    if marker not in exported_review_handoff:
        errors.append(f"exported progression review handoff missing marker: {marker}")
for stale in ["is_upper_hex", "code >= 65", "code <= 70"]:
    if stale in review_handoff:
        errors.append(f"progression review handoff still accepts uppercase hash term: {stale}")
    if stale in exported_review_handoff:
        errors.append(f"exported progression review handoff still accepts uppercase hash term: {stale}")
progression_view = (ROOT/"apps/godot-client/project/src/rpg/phase11_progression_view_20260527.gd").read_text(encoding="utf-8")
if "build_validator_indexer_review_handoff" not in progression_view:
    errors.append("mounted Phase 11 progression view missing validator/indexer review handoff")
gameplay_tool = (ROOT/"tools/gameplay/phase21_gameplay_breadth_matrix_20260606.ts").read_text(encoding="utf-8")
for marker in ["computePhase21GameplayRpgLegalityFixtureHash", "fixture_hash_mismatch"]:
    if marker not in gameplay_tool:
        errors.append(f"Phase 21 gameplay breadth validator missing RPG hash marker: {marker}")
gameplay_matrix = json.loads((ROOT/"content/gameplay-fixtures/phase21_gameplay_breadth_matrix_20260606.json").read_text())
rpg_case_ids = {case.get("caseId") for case in gameplay_matrix.get("rpgLegalityCases", [])}
for case_id in [
    "species_class_equipment_allowed",
    "species_equipment_restricted",
    "skill_requires_level",
    "preview_reward_noncanonical",
]:
    if case_id not in rpg_case_ids:
        errors.append(f"Phase 21 gameplay breadth matrix missing Phase 11 RPG legality case: {case_id}")
for case in gameplay_matrix.get("rpgLegalityCases", []):
    if case.get("phase") != "11":
        errors.append(f"Phase 21 RPG breadth case has wrong phase: {case.get('caseId')}")
    if case.get("canonicalAuthority") is not False:
        errors.append(f"Phase 21 RPG breadth case claims canonical authority: {case.get('caseId')}")
    if "indexer_review_for_progression" not in case.get("reviewRequirements", []):
        errors.append(f"Phase 21 RPG breadth case missing indexer review: {case.get('caseId')}")
    if "validator_review_for_rewards" not in case.get("reviewRequirements", []):
        errors.append(f"Phase 21 RPG breadth case missing reward review: {case.get('caseId')}")
    if not re.fullmatch(r"sha256:[a-fA-F0-9]{64}", str(case.get("fixtureHash", ""))):
        errors.append(f"Phase 21 RPG breadth case fixture hash invalid: {case.get('caseId')}")
if errors:
    print("Phase 11 validation failed:")
    for e in errors:
        print("-", e)
    sys.exit(1)
print("Phase 11 validation passed: 12 check groups passed.")
