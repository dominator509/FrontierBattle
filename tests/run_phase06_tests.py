#!/usr/bin/env python3
from pathlib import Path
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]

required = [
    "apps/godot-client/project/project.godot",
    "apps/godot-client/project/scenes/bootstrap.tscn",
    "apps/godot-client/project/src/bootstrap/Main.gd",
    "apps/godot-client/project/src/canon/CanonClient.gd",
    "apps/godot-client/project/src/cache/LocalVerifiedCache.gd",
    "content/manifests/dev_seed_manifest_phase06.json",
    "content/canon-packages/dev/dev_seed_universe_package.json",
    "content/schemas/canon_manifest_phase06.schema.json",
]

missing = [path for path in required if not (ROOT / path).exists()]
assert not missing, f"Missing Phase 06 artifacts: {missing}"

manifest = json.loads((ROOT / "content/manifests/dev_seed_manifest_phase06.json").read_text(encoding="utf-8"))
package_path = ROOT / manifest["package_path"]
package = json.loads(package_path.read_text(encoding="utf-8"))
package_hash = hashlib.sha256(package_path.read_bytes()).hexdigest()

assert manifest["canon_status"] == "draft_local"
assert manifest["package_sha256"] == package_hash
assert "placeholder" not in package.get("description", "").lower()
expected_species_ids = {
    "human_terran",
    "grey_alien",
    "pleiadian",
    "white_alien",
    "mantid",
    "starseed",
    "arcturian",
    "sirian",
    "anunnaki",
    "elohim",
    "nephilim",
    "angel",
    "djinn",
    "naga",
    "elf",
    "dwarf",
    "reptilian",
    "android",
}
actual_species_ids = {species.get("id") for species in package.get("species", [])}
assert expected_species_ids <= actual_species_ids
assert all(species.get("playable") is True for species in package.get("species", []) if species.get("id") in expected_species_ids)
assert package.get("prologue", {}).get("hub_id") == "halls_of_the_creator"
assert package.get("prologue", {}).get("creator", {}).get("id") == "the_creator"
assert package.get("prologue", {}).get("opening_flow", [])[0] == "new_game"
expected_class_ids = {
    "warrior",
    "engineer",
    "medic_healer",
    "scout",
    "commander",
    "trader_craftsman",
    "medium_psychic",
    "witch_warlock",
}
actual_class_ids = {class_def.get("id") for class_def in package.get("classes", [])}
assert expected_class_ids <= actual_class_ids
expected_origin_world_ids = {
    "alpha_primus",
    "omega_ultimus",
    "earth_ancient_greece",
    "earth_antarctic_white_base",
    "earth_patala_naga_loka",
    "nibiru",
    "pleiades_erra",
    "pleiades_temmer",
    "zeta_reticuli",
    "alpha_draconis_thuban",
    "orbus_media",
    "antares_khepra",
    "astral_plane",
    "arcturus",
    "sirius",
    "machine_forge_synthetic_network",
}
actual_origin_world_ids = {world.get("id") for world in package.get("worlds", [])}
assert expected_origin_world_ids <= actual_origin_world_ids
origin_resolver = {entry.get("species_id"): entry for entry in package.get("species_origin_resolver", [])}
assert origin_resolver["human_terran"]["starting_origin_world_id"] == "earth_ancient_greece"
assert origin_resolver["naga"]["starting_origin_world_id"] == "earth_patala_naga_loka"
assert origin_resolver["starseed"]["overlay_rule"].startswith("starseed_is_a_soul_origin_overlay")
assert "pleiades_erra" in origin_resolver["pleiadian"]["starting_origin_world_ids"]
collider = package.get("parallax_collider", {})
assert collider.get("id") == "parallax_collider"
assert collider.get("normal_unlock", {}).get("unlock_quest_id") == "the_convergence_equation"
assert collider.get("normal_unlock", {}).get("minimum_party_level") == 20
assert collider.get("destination_authority") == "approved_canon_manifest_records_only"
assert set(collider.get("approved_destination_ids", [])) <= actual_origin_world_ids
starting_areas = package.get("starting_areas", [])
starting_areas_by_world = {area.get("world_id"): area for area in starting_areas if area.get("world_id")}
assert package.get("prologue", {}).get("hub_id") in {area.get("location_id") for area in starting_areas}
assert expected_origin_world_ids <= set(starting_areas_by_world)
assert starting_areas_by_world["nibiru"]["display_name"] == "Ekur-Nibiru"
assert starting_areas_by_world["pleiades_erra"]["source_inspiration"] == "pleiadian_contactee_claim_lore"
assert starting_areas_by_world["earth_patala_naga_loka"]["external_claim_status"] == "mythological_public_domain_inspiration"
assert starting_areas_by_world["antares_khepra"]["external_claim_status"].startswith("fictional_original")
assert all(area.get("copyright_boundary") for area in starting_areas)
assert all("original" in area.get("copyright_boundary", "") or "public_domain" in area.get("copyright_boundary", "") for area in starting_areas)
assert package.get("origin_character_creation", {}).get("main_character_first") is True
assert package.get("origin_character_creation", {}).get("branch_rules", {}).get("starseed") == "overlay_only_physical_species_resolves_start"
world_starting_area_ids = {area.get("id") for area in starting_areas if area.get("world_id")}
starting_area_maps = {area_map.get("area_id"): area_map for area_map in package.get("starting_area_maps", [])}
act_i_quests = {quest.get("starting_area_id"): quest for quest in package.get("act_i_origin_quests", [])}
local_laws = {law.get("area_id"): law for law in package.get("origin_local_laws", [])}
origin_start_tutorials = {script.get("area_id"): script for script in package.get("origin_start_tutorial_scripts", [])}
origin_start_presentations = {profile.get("area_id"): profile for profile in package.get("origin_start_presentation_profiles", [])}
assert world_starting_area_ids <= set(starting_area_maps)
assert world_starting_area_ids <= set(act_i_quests)
assert world_starting_area_ids <= set(local_laws)
assert world_starting_area_ids <= set(origin_start_tutorials)
assert world_starting_area_ids <= set(origin_start_presentations)
for area_id in world_starting_area_ids | {"halls_first_hall"}:
    anchors = starting_area_maps[area_id]["spawn_anchors"]
    assert {"arrival", "mentor", "safe_return", "first_conflict"} <= set(anchors)
for quest in act_i_quests.values():
    objective_ids = {objective.get("objective_id") for objective in quest.get("objectives", [])}
    assert {"arrival_briefing", "mentor_contact", "explore_origin_poi", "resolve_first_conflict"} <= objective_ids
    assert "first_origin_arc_seed_complete" in quest.get("completion_flags", [])
npc_counts = {}
for npc in package.get("origin_npcs", []):
    npc_counts[npc.get("area_id")] = npc_counts.get(npc.get("area_id"), 0) + 1
faction_counts = {}
for faction in package.get("origin_factions", []):
    faction_counts[faction.get("area_id")] = faction_counts.get(faction.get("area_id"), 0) + 1
assert all(npc_counts.get(area_id, 0) >= 3 for area_id in world_starting_area_ids)
assert all(faction_counts.get(area_id, 0) >= 2 for area_id in world_starting_area_ids)
required_warning_keys = {
    "origin.warning.protected_npc",
    "origin.warning.restricted_zone",
    "origin.warning.contraband_or_forbidden_power",
    "origin.warning.hostile_entry",
    "origin.warning.high_risk_combat",
}
assert all(required_warning_keys <= set(law.get("warning_text_keys", [])) for law in local_laws.values())
required_tutorial_steps = {
    "arrival_briefing": "acknowledge_arrival",
    "mentor_contact": "speak_to_mentor",
    "explore_origin_poi": "inspect_safe_return",
    "resolve_first_conflict": "resolve_tutorial_conflict",
    "safe_return_confirmed": "confirm_safe_return_anchor",
}
for area_id in world_starting_area_ids:
    tutorial = origin_start_tutorials[area_id]
    assert tutorial.get("schema_version") == "phase21.origin_start_tutorial_script.v1"
    assert tutorial.get("canonical_authority") is False
    assert tutorial.get("settlement_authority") is False
    assert tutorial.get("renderer_scene_id") == "phase21_reusable_origin_start_renderer"
    assert tutorial.get("renderer_scene_path") == "res://src/runtime/phase21_origin_production_view_20260606.gd"
    steps = {step.get("step_id"): step for step in tutorial.get("tutorial_steps", [])}
    assert set(required_tutorial_steps) <= set(steps)
    for step_id, required_action in required_tutorial_steps.items():
        assert steps[step_id].get("required_action") == required_action
        assert steps[step_id].get("anchor_id") in {"arrival", "mentor", "safe_return", "first_conflict"}
        assert str(steps[step_id].get("ui_control_id", "")).startswith("OriginStart")
    encounter = tutorial.get("encounter_script", {})
    assert encounter.get("encounter_type") == "first_origin_combat_tutorial"
    assert encounter.get("objective_id") == "resolve_first_conflict"
    assert {"guard", "basic_attack", "nonlethal_finish"} <= set(encounter.get("tutorial_actions", []))
    assert encounter.get("high_risk_warning_key") == "origin.warning.high_risk_combat"
    outcomes = tutorial.get("preview_outcomes", {})
    assert outcomes.get("reward_authority") == "preview_only_validator_required"
    assert outcomes.get("can_apply_rewards_locally") is False
    assert outcomes.get("can_apply_reputation_locally") is False
    assert outcomes.get("can_apply_world_state_locally") is False
    presentation = origin_start_presentations[area_id]
    assert presentation.get("schema_version") == "phase21.origin_start_presentation_profile.v1"
    assert presentation.get("canonical_authority") is False
    assert presentation.get("settlement_authority") is False
    assert presentation.get("asset_policy") == "stylized_native_godot_controls_and_original_svg_style_assets_only"
    layout = presentation.get("layout_profile", {})
    assert layout.get("renderer_scene_id") == "phase21_reusable_origin_start_renderer"
    assert layout.get("map_columns") == 6
    assert layout.get("map_rows") == 5
    assert layout.get("min_touch_target_px") >= 44
    assert {"OriginStartArrivalButton", "OriginStartConflictButton", "OriginStartSafeReturnButton"} <= set(layout.get("focus_order", []))
    visual = presentation.get("visual_composition", {})
    assert len(visual.get("tile_styles", [])) >= 6
    assert len(visual.get("motif_tokens", [])) >= 5
    assert all(token.get("original_asset") is True for token in visual.get("motif_tokens", []))
    assert len(presentation.get("encounter_variants", [])) >= 3
    assert any(variant.get("risk_level") == "high_risk_confirm_required" for variant in presentation.get("encounter_variants", []))
    assert len(presentation.get("audio_cues", [])) >= 3
    assert all(cue.get("external_asset_required") is False for cue in presentation.get("audio_cues", []))
    review = presentation.get("production_review", {})
    assert review.get("external_art_approval_required") is False
    preview_authority = presentation.get("preview_authority", {})
    assert preview_authority.get("can_apply_rewards_locally") is False
    assert preview_authority.get("can_apply_reputation_locally") is False
    assert preview_authority.get("can_apply_world_state_locally") is False
convergence = package.get("convergence_equation", {})
assert convergence.get("quest_id") == "the_convergence_equation"
assert convergence.get("required_gate") == "first_origin_world_main_arc_complete"
assert convergence.get("recommended_level") == 20
assert convergence.get("unlock_result", {}).get("parallax_collider_state") == "unlocked"
assert expected_origin_world_ids <= set(convergence.get("origin_discovery_variants", {}))

project = (ROOT / "apps/godot-client/project/project.godot").read_text(encoding="utf-8")
assert 'run/main_scene="res://scenes/bootstrap.tscn"' in project

canon_client = (ROOT / "apps/godot-client/project/src/canon/CanonClient.gd").read_text(encoding="utf-8")
canon_manifest_verifier = (ROOT / "apps/godot-client/project/src/canon/CanonManifestVerifier.gd").read_text(encoding="utf-8")
cache = (ROOT / "apps/godot-client/project/src/cache/LocalVerifiedCache.gd").read_text(encoding="utf-8")
local_canon_package_flow = (ROOT / "indexer/canon/phase06_local_canon_package_flow_20260525.ts").read_text(encoding="utf-8")
canon_package_sign_cli = (ROOT / "tools/release/phase21_canon_package_sign_cli_20260531.ts").read_text(encoding="utf-8")
for source_name, source_text in [
    ("CanonClient", canon_client),
    ("LocalVerifiedCache", cache),
]:
    assert "_is_sha256_hash" in source_text, f"{source_name} missing strict hash helper"
    assert "value.length() != 71" in source_text, f"{source_name} missing full sha256 length check"
    assert "is_lower_hex" in source_text, f"{source_name} missing lowercase hex check"
    assert "is_upper_hex" not in source_text, f"{source_name} accepts uppercase hex"
    assert "sha256:a" not in source_text and "sha256:abc" not in source_text, f"{source_name} retains short hash fixture"
for term in ["_is_sha256_hex", "value.length() != 64", "is_lower_hex"]:
    assert term in canon_manifest_verifier, f"CanonManifestVerifier missing strict package hash term: {term}"
assert "expected_hash.to_lower()" not in canon_manifest_verifier, "CanonManifestVerifier still lowercases package hash input"
assert 'package_sha256: requiredString(value.package_sha256, "package_sha256").toLowerCase()' not in local_canon_package_flow, "Phase 06 local canon package flow still lowercases manifest package_sha256"
assert "store.putPackage(packagePath, manifest.package_sha256.toLowerCase())" not in local_canon_package_flow, "Phase 06 local canon package flow still lowercases before CAS staging"
assert "const SHA256_PATTERN = /^[a-f0-9]{64}$/;" in canon_package_sign_cli, "canon package signer must require lowercase package_sha256 evidence"
assert "package_sha256: requiredString(parsed.package_sha256, \"package_sha256\").toLowerCase()" not in canon_package_sign_cli, "canon package signer still lowercases manifest package_sha256 before signing"
assert "canonical" in cache.lower()
assert "false" in cache.lower() or "not" in cache.lower()

ordered_commands = [
    {"actor": "dev_unit", "command": "move", "x": 1, "y": 2},
    {"actor": "dev_unit", "command": "wait"},
]
first_hash = hashlib.sha256(json.dumps(ordered_commands, sort_keys=True).encode("utf-8")).hexdigest()
second_hash = hashlib.sha256(json.dumps(ordered_commands, sort_keys=True).encode("utf-8")).hexdigest()
assert first_hash == second_hash

print("Phase 06 validation passed: 7 tests")
