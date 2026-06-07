extends Control
class_name Phase21OriginProductionView20260606

const DeterministicStateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")
const Phase21RepoLocalization = preload("res://src/runtime/Phase21RepoLocalization.gd")

const CANON_PACKAGE_REPO_PATH := "content/canon-packages/dev/dev_seed_universe_package.json"

var canon_package: Dictionary = {}
var _hasher := DeterministicStateHasher.new()
var _localization := Phase21RepoLocalization.new()
var _layout: VBoxContainer
var _halls_label: Label
var _species_selector: OptionButton
var _party_label: Label
var _origin_summary_label: Label
var _starting_area_label: Label
var _convergence_label: Label
var _confirm_button: Button
var _start_renderer_panel: PanelContainer
var _start_map_grid: GridContainer
var _arrival_button: Button
var _mentor_button: Button
var _explore_button: Button
var _conflict_button: Button
var _safe_return_button: Button

func _ready() -> void:
	load_canon_package()
	_build_ui()

func load_canon_package() -> Dictionary:
	if not canon_package.is_empty():
		return canon_package
	var text := FileAccess.get_file_as_string(_repo_path(CANON_PACKAGE_REPO_PATH))
	var parsed = JSON.parse_string(text)
	if parsed is Dictionary:
		canon_package = parsed
	else:
		canon_package = {}
	return canon_package

func origin_creation_snapshot() -> Dictionary:
	load_canon_package()
	_build_ui()
	var creation: Dictionary = canon_package.get("origin_character_creation", {})
	var species_ids: Array[String] = []
	for species in canon_package.get("species", []):
		if species is Dictionary and species.get("playable") == true:
			species_ids.append(str(species.get("id", "")))
	species_ids.sort()
	var required_controls := [
		"HallsPrologueLabel",
		"MainSpeciesSelector",
		"PartyPreviewLabel",
		"OriginResolverSummaryLabel",
		"StartingAreaSummaryLabel",
		"ConvergenceEquationLabel",
		"OriginConfirmButton",
		"OriginStartRenderer",
		"OriginStartMapGrid",
		"OriginStartArrivalButton",
		"OriginStartMentorButton",
		"OriginStartExploreButton",
		"OriginStartConflictButton",
		"OriginStartSafeReturnButton"
	]
	var snapshot := {
		"schema_version": "phase21.origin_character_creation_ui.v1",
		"client_authority": "ORIGIN_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"halls_area_id": creation.get("halls_area_id", "halls_first_hall"),
		"main_character_first": creation.get("main_character_first") == true,
		"party_preview_enabled": creation.get("party_preview_enabled") == true,
		"playable_species_count": species_ids.size(),
		"playable_species_ids": species_ids,
		"required_controls": required_controls,
		"all_required_controls_present": _controls_present(required_controls),
		"branch_rules": creation.get("branch_rules", {}),
		"review_required_for_official_origin": true
	}
	snapshot["origin_creation_hash"] = _hash(snapshot)
	return snapshot

func resolve_origin_for_species(species_id: String, options: Dictionary = {}) -> Dictionary:
	load_canon_package()
	var selected_species_id := species_id
	var overlay_ids: Array[String] = []
	if selected_species_id == "starseed":
		overlay_ids.append("starseed")
		selected_species_id = str(options.get("physical_species_id", ""))
	var resolver: Dictionary = _resolver_entry(selected_species_id)
	var errors: Array[String] = []
	var resolved_world_id := ""
	if selected_species_id == "":
		errors.append("physical_species_required_for_starseed_overlay")
	elif resolver.is_empty():
		errors.append("unknown_species:" + selected_species_id)
	elif resolver.has("starting_origin_world_id"):
		resolved_world_id = str(resolver.get("starting_origin_world_id", ""))
	elif selected_species_id == "pleiadian":
		var requested_sub_origin := str(options.get("sub_origin_world_id", ""))
		var allowed: Array = resolver.get("starting_origin_world_ids", [])
		if requested_sub_origin == "" or not allowed.has(requested_sub_origin):
			errors.append("pleiadian_sub_origin_required")
		else:
			resolved_world_id = requested_sub_origin
	elif selected_species_id == "nephilim":
		var branch := str(options.get("lineage_branch", ""))
		if branch == "fallen":
			resolved_world_id = "omega_ultimus"
		elif branch == "source_aligned" or branch == "original":
			resolved_world_id = "alpha_primus"
		else:
			errors.append("nephilim_lineage_branch_required")
	else:
		errors.append("unresolved_species:" + selected_species_id)
	var area: Dictionary = _starting_area_for_world(resolved_world_id)
	if resolved_world_id != "" and area.is_empty():
		errors.append("missing_starting_area_for_world:" + resolved_world_id)
	var party_preview: Array[Dictionary] = [
		{"slot": "main", "species_id": selected_species_id, "is_main_character": true, "overlay_ids": overlay_ids},
		{"slot": "companion_1", "species_id": "human_terran", "is_main_character": false},
		{"slot": "companion_2", "species_id": "android", "is_main_character": false}
	]
	var result := {
		"schema_version": "phase21.origin_resolution.v1",
		"client_authority": "ORIGIN_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"selected_species_id": species_id,
		"physical_species_id": selected_species_id,
		"resolved_world_id": resolved_world_id,
		"resolved_starting_area_id": area.get("id", ""),
		"resolved_starting_area_name": area.get("display_name", ""),
		"party_preview": party_preview,
		"requires_validator_review_for_official_start": true,
		"can_apply_official_origin_locally": false,
		"errors": errors,
		"ok": errors.is_empty()
	}
	result["origin_resolution_hash"] = _hash(result)
	return result

func starting_area_snapshot(area_id: String) -> Dictionary:
	load_canon_package()
	var area := _starting_area(area_id)
	var area_map := _starting_area_map(area_id)
	var errors: Array[String] = []
	for anchor_id in ["arrival", "mentor", "safe_return", "first_conflict"]:
		if not area_map.get("spawn_anchors", {}).has(anchor_id):
			errors.append("missing_spawn_anchor:" + area_id + ":" + anchor_id)
	var snapshot := {
		"schema_version": "phase21.starting_area_scene.v1",
		"client_authority": "STARTING_AREA_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"area_id": area_id,
		"world_id": area.get("world_id", ""),
		"location_id": area.get("location_id", ""),
		"display_name": area.get("display_name", ""),
		"starting_area_type": area.get("starting_area_type", ""),
		"map_layout": area_map.get("map_layout", {}),
		"spawn_anchors": area_map.get("spawn_anchors", {}),
		"safety_profile": area_map.get("safety_profile", ""),
		"tech_magic_profile": area_map.get("tech_magic_profile", ""),
		"visual_theme_tokens": area_map.get("visual_theme_tokens", {}),
		"asset_policy": area_map.get("asset_policy", ""),
		"rendered_by_reusable_scene": true,
		"errors": errors,
		"ok": not area.is_empty() and not area_map.is_empty() and errors.is_empty()
	}
	snapshot["starting_area_hash"] = _hash(snapshot)
	return snapshot

func act_i_content_snapshot(area_id: String) -> Dictionary:
	load_canon_package()
	var quest := _act_i_quest(area_id)
	var errors: Array[String] = []
	if quest.is_empty():
		errors.append("missing_act_i_quest:" + area_id)
	var objective_ids: Array[String] = []
	for objective in quest.get("objectives", []):
		objective_ids.append(str(objective.get("objective_id", "")))
	for required_objective in ["arrival_briefing", "mentor_contact", "explore_origin_poi", "resolve_first_conflict"]:
		if not objective_ids.has(required_objective):
			errors.append("missing_objective:" + area_id + ":" + required_objective)
	var snapshot := {
		"schema_version": "phase21.act_i_origin_content.v1",
		"client_authority": "ACT_I_CONTENT_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"quest_id": quest.get("quest_id", ""),
		"origin_world_id": quest.get("origin_world_id", ""),
		"starting_area_id": area_id,
		"opening_scene_beat": quest.get("opening_scene_beat", ""),
		"mentor_interaction": quest.get("mentor_interaction", ""),
		"local_conflict": quest.get("local_conflict", ""),
		"objectives": quest.get("objectives", []),
		"completion_flags": quest.get("completion_flags", []),
		"reputation_preview": quest.get("reputation_preview", []),
		"reward_authority": quest.get("reward_authority", ""),
		"official_rewards_require_validation": true,
		"can_apply_rewards_locally": false,
		"errors": errors,
		"ok": errors.is_empty()
	}
	snapshot["quest_state_hash"] = _hash(snapshot)
	return snapshot

func act_i_progression_preview(area_id: String, completed_objective_ids: Array = []) -> Dictionary:
	load_canon_package()
	var quest_snapshot := act_i_content_snapshot(area_id)
	var quest := _act_i_quest(area_id)
	var completed_lookup := {}
	for objective_id in completed_objective_ids:
		completed_lookup[str(objective_id)] = true
	var objective_previews: Array[Dictionary] = []
	var completed_count := 0
	var required_count := 0
	var missing_required: Array[String] = []
	for objective in quest.get("objectives", []):
		var objective_id := str(objective.get("objective_id", ""))
		var required := bool(objective.get("required", true))
		var complete := completed_lookup.has(objective_id)
		if required:
			required_count += 1
			if not complete:
				missing_required.append(objective_id)
		if complete:
			completed_count += 1
		objective_previews.append({
			"objective_id": objective_id,
			"type": objective.get("type", ""),
			"required": required,
			"complete": complete,
			"review_required_for_official_progression": true,
			"can_apply_reward_locally": false,
			"can_apply_reputation_locally": false
		})
	var all_required_complete := missing_required.is_empty() and required_count > 0 and not quest.is_empty()
	var completion_flags: Array = []
	if all_required_complete:
		completion_flags = quest.get("completion_flags", []).duplicate(true)
	var convergence_gate_candidate := all_required_complete and completion_flags.has("first_origin_arc_seed_complete")
	var preview := {
		"schema_version": "phase21.act_i_origin_progression_preview.v1",
		"client_authority": "ACT_I_ORIGIN_PROGRESSION_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"area_id": area_id,
		"origin_world_id": quest.get("origin_world_id", ""),
		"quest_id": quest.get("quest_id", ""),
		"objective_count": quest.get("objectives", []).size(),
		"required_objective_count": required_count,
		"completed_objective_count": completed_count,
		"objective_previews": objective_previews,
		"missing_required_objectives": missing_required,
		"all_required_objectives_complete_preview": all_required_complete,
		"completion_flags_preview": completion_flags,
		"first_origin_arc_seed_complete_preview": completion_flags.has("first_origin_arc_seed_complete"),
		"convergence_gate_candidate": convergence_gate_candidate,
		"reputation_preview": quest.get("reputation_preview", []),
		"reward_authority": quest.get("reward_authority", ""),
		"quest_state_hash": quest_snapshot.get("quest_state_hash", ""),
		"validator_review_required_for_official_completion": true,
		"indexer_review_required_for_official_completion": true,
		"can_apply_xp_locally": false,
		"can_apply_rewards_locally": false,
		"can_apply_reputation_locally": false,
		"can_apply_world_state_locally": false,
		"can_unlock_convergence_locally": false,
		"ok": quest_snapshot.get("ok") == true
	}
	preview["act_i_progression_hash"] = _hash(preview)
	return preview

func local_law_warning_snapshot(area_id: String) -> Dictionary:
	load_canon_package()
	var law := _local_law(area_id)
	var npcs := _npcs_for_area(area_id)
	var factions := _factions_for_area(area_id)
	var warnings: Array = law.get("warning_text_keys", [])
	var errors: Array[String] = []
	if law.is_empty():
		errors.append("missing_local_law:" + area_id)
	if npcs.size() < 3:
		errors.append("missing_npc_archetypes:" + area_id)
	if factions.size() < 2:
		errors.append("missing_local_factions:" + area_id)
	for warning_key in ["origin.warning.protected_npc", "origin.warning.restricted_zone", "origin.warning.contraband_or_forbidden_power", "origin.warning.hostile_entry", "origin.warning.high_risk_combat"]:
		if not warnings.has(warning_key):
			errors.append("missing_warning_key:" + area_id + ":" + warning_key)
	var snapshot := {
		"schema_version": "phase21.origin_local_law_warning.v1",
		"client_authority": "LOCAL_LAW_WARNING_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"area_id": area_id,
		"law_profile": law,
		"npc_archetypes": npcs,
		"factions": factions,
		"protected_npc_warning_triggers": law.get("hostile_bounty_triggers", []).has("attack_protected_npc"),
		"restricted_zone_warning_triggers": law.get("warning_trigger_actions", []).has("enter_restricted_zone"),
		"high_risk_confirmation_required": law.get("phase15_confirmation_required") == true,
		"phase09_warning_family": law.get("phase09_warning_family", ""),
		"reputation_changes_preview_only": true,
		"errors": errors,
		"ok": errors.is_empty()
	}
	snapshot["local_law_hash"] = _hash(snapshot)
	return snapshot

func origin_start_renderer_snapshot(area_id: String, tutorial_actions: Array = []) -> Dictionary:
	load_canon_package()
	_build_ui()
	var area_snapshot := starting_area_snapshot(area_id)
	var quest_snapshot := act_i_content_snapshot(area_id)
	var law_snapshot := local_law_warning_snapshot(area_id)
	var tutorial := _origin_start_tutorial(area_id)
	var errors: Array[String] = []
	if tutorial.is_empty():
		errors.append("missing_origin_start_tutorial:" + area_id)
	var completed_steps: Array[String] = []
	var pending_steps: Array[String] = []
	var step_previews: Array[Dictionary] = []
	var action_set := {}
	for action in tutorial_actions:
		action_set[str(action)] = true
	for step in tutorial.get("tutorial_steps", []):
		var required_action := str(step.get("required_action", ""))
		var step_id := str(step.get("step_id", ""))
		var complete := action_set.has(required_action)
		if complete:
			completed_steps.append(step_id)
		else:
			pending_steps.append(step_id)
		step_previews.append({
			"step_id": step_id,
			"required_action": required_action,
			"anchor_id": step.get("anchor_id", ""),
			"ui_control_id": step.get("ui_control_id", ""),
			"preview_state_key": step.get("preview_state_key", ""),
			"complete": complete
		})
	var encounter: Dictionary = tutorial.get("encounter_script", {})
	var encounter_actions: Array = encounter.get("tutorial_actions", [])
	var encounter_ready := action_set.has("resolve_tutorial_conflict")
	var encounter_resolved := encounter_ready and _has_required_actions(action_set, encounter_actions)
	var warning_actions: Array[String] = []
	for action in tutorial_actions:
		var action_id := str(action)
		if tutorial.get("local_law_preview_bindings", {}).get("warning_actions", []).has(action_id) or tutorial.get("local_law_preview_bindings", {}).get("hostile_actions", []).has(action_id):
			warning_actions.append(action_id)
	var rendered_controls := [
		"OriginStartRenderer",
		"OriginStartMapGrid",
		"OriginStartArrivalButton",
		"OriginStartMentorButton",
		"OriginStartExploreButton",
		"OriginStartConflictButton",
		"OriginStartSafeReturnButton"
	]
	var all_steps_complete := pending_steps.is_empty() and not tutorial.is_empty()
	var snapshot := {
		"schema_version": "phase21.origin_start_renderer.v1",
		"client_authority": "ORIGIN_START_RENDERER_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"area_id": area_id,
		"world_id": tutorial.get("world_id", ""),
		"renderer_scene_id": tutorial.get("renderer_scene_id", "phase21_reusable_origin_start_renderer"),
		"renderer_scene_path": tutorial.get("renderer_scene_path", ""),
		"rendered_by_reusable_scene": true,
		"rendered_controls": rendered_controls,
		"all_renderer_controls_present": _controls_present(rendered_controls),
		"map_preview": area_snapshot,
		"quest_preview": quest_snapshot,
		"law_preview": law_snapshot,
		"tutorial_script_id": tutorial.get("script_id", ""),
		"tutorial_steps": step_previews,
		"completed_step_ids": completed_steps,
		"pending_step_ids": pending_steps,
		"tutorial_actions": tutorial_actions,
		"encounter_script": encounter,
		"encounter_ready": encounter_ready,
		"encounter_resolved_preview": encounter_resolved,
		"encounter_completion_state": encounter.get("completion_state", "") if encounter_resolved else encounter.get("failure_state", ""),
		"warning_actions_previewed": warning_actions,
		"high_risk_confirmation_required": tutorial.get("local_law_preview_bindings", {}).get("phase15_confirmation_required") == true,
		"preview_outcomes": tutorial.get("preview_outcomes", {}),
		"all_steps_complete_preview": all_steps_complete,
		"can_apply_rewards_locally": false,
		"can_apply_reputation_locally": false,
		"can_apply_world_state_locally": false,
		"requires_validator_review_for_official_completion": true,
		"errors": errors,
		"ok": errors.is_empty() and area_snapshot.get("ok") == true and quest_snapshot.get("ok") == true and law_snapshot.get("ok") == true and _controls_present(rendered_controls)
	}
	snapshot["origin_start_renderer_hash"] = _hash(snapshot)
	return snapshot

func origin_start_presentation_snapshot(area_id: String) -> Dictionary:
	load_canon_package()
	_build_ui()
	var profile := _origin_start_presentation(area_id)
	var renderer := origin_start_renderer_snapshot(area_id)
	var errors: Array[String] = []
	if profile.is_empty():
		errors.append("missing_origin_start_presentation:" + area_id)
	var focus_order: Array = profile.get("layout_profile", {}).get("focus_order", [])
	for control_name in focus_order:
		if find_child(str(control_name), true, false) == null:
			errors.append("missing_focus_control:" + str(control_name))
	var encounter_variants: Array = profile.get("encounter_variants", [])
	var audio_cues: Array = profile.get("audio_cues", [])
	if encounter_variants.size() < 3:
		errors.append("missing_encounter_variants:" + area_id)
	if audio_cues.size() < 3:
		errors.append("missing_audio_cues:" + area_id)
	for cue in audio_cues:
		if cue.get("external_asset_required") == true:
			errors.append("external_audio_asset_required:" + str(cue.get("cue_id", "")))
	var visual: Dictionary = profile.get("visual_composition", {})
	if visual.get("tile_styles", []).size() < 6:
		errors.append("missing_tile_styles:" + area_id)
	var snapshot := {
		"schema_version": "phase21.origin_start_presentation.v1",
		"client_authority": "ORIGIN_START_PRESENTATION_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"area_id": area_id,
		"world_id": profile.get("world_id", ""),
		"profile_id": profile.get("profile_id", ""),
		"asset_policy": profile.get("asset_policy", ""),
		"layout_profile": profile.get("layout_profile", {}),
		"visual_composition": visual,
		"encounter_variants": encounter_variants,
		"audio_cues": audio_cues,
		"production_review": profile.get("production_review", {}),
		"preview_authority": profile.get("preview_authority", {}),
		"renderer_hash": renderer.get("origin_start_renderer_hash", ""),
		"renderer_controls_present": renderer.get("all_renderer_controls_present") == true,
		"all_audio_cues_native": _all_audio_cues_native(audio_cues),
		"encounter_variant_count": encounter_variants.size(),
		"audio_cue_count": audio_cues.size(),
		"can_apply_rewards_locally": false,
		"can_apply_reputation_locally": false,
		"can_apply_world_state_locally": false,
		"errors": errors,
		"ok": errors.is_empty() and renderer.get("ok") == true
	}
	snapshot["origin_start_presentation_hash"] = _hash(snapshot)
	return snapshot

func origin_encounter_chain_snapshot(area_id: String, completed_action_ids: Array = []) -> Dictionary:
	load_canon_package()
	var tutorial := _origin_start_tutorial(area_id)
	var presentation := origin_start_presentation_snapshot(area_id)
	var quest := act_i_content_snapshot(area_id)
	var law := local_law_warning_snapshot(area_id)
	var errors: Array[String] = []
	if tutorial.is_empty():
		errors.append("missing_origin_start_tutorial:" + area_id)
	if presentation.get("ok") != true:
		errors.append("origin_start_presentation_not_ready:" + area_id)
	var action_set := {}
	for action_id in completed_action_ids:
		action_set[str(action_id)] = true
	var variants_by_role := {}
	for variant in presentation.get("encounter_variants", []):
		variants_by_role[str(variant.get("role", ""))] = variant
	for required_role in ["movement_tutorial", "mentor_dialogue", "first_conflict_tutorial"]:
		if not variants_by_role.has(required_role):
			errors.append("missing_encounter_variant_role:" + area_id + ":" + required_role)
	var tutorial_encounter: Dictionary = tutorial.get("encounter_script", {})
	if tutorial_encounter.is_empty():
		errors.append("missing_tutorial_encounter_script:" + area_id)
	var stages: Array[Dictionary] = [
		_origin_encounter_stage("arrival_orientation", "arrival_briefing", "movement_tutorial", variants_by_role.get("movement_tutorial", {}), ["acknowledge_arrival"], action_set, "safe"),
		_origin_encounter_stage("mentor_read", "mentor_contact", "mentor_dialogue", variants_by_role.get("mentor_dialogue", {}), ["speak_to_mentor"], action_set, "safe"),
		_origin_encounter_stage("local_recon", "explore_origin_poi", "exploration_probe", {}, ["inspect_safe_return"], action_set, "warning_preview"),
		_origin_encounter_stage("first_conflict", "resolve_first_conflict", "first_conflict_tutorial", variants_by_role.get("first_conflict_tutorial", {}), tutorial_encounter.get("tutorial_actions", []), action_set, "high_risk_confirm_required"),
		_origin_encounter_stage("aftermath_safe_return", "safe_return_confirmed", "safe_return_anchor", {}, ["confirm_safe_return_anchor"], action_set, "safe")
	]
	var completed_stage_count := 0
	var high_risk_stage_count := 0
	var nonlethal_resolution_present := false
	var beyond_first_conflict_stage_count := 0
	var stage_hashes: Array[String] = []
	for stage in stages:
		if stage.get("complete") == true:
			completed_stage_count += 1
		if str(stage.get("risk_level", "")).contains("high_risk"):
			high_risk_stage_count += 1
		if stage.get("required_actions", []).has("nonlethal_finish"):
			nonlethal_resolution_present = true
		if stage.get("stage_id") == "aftermath_safe_return":
			beyond_first_conflict_stage_count += 1
		stage_hashes.append(str(stage.get("stage_hash", "")))
	if beyond_first_conflict_stage_count < 1:
		errors.append("missing_post_conflict_stage:" + area_id)
	if not nonlethal_resolution_present:
		errors.append("missing_nonlethal_resolution:" + area_id)
	if high_risk_stage_count < 1:
		errors.append("missing_high_risk_conflict_stage:" + area_id)
	var preview_bindings: Dictionary = tutorial.get("local_law_preview_bindings", {})
	var snapshot := {
		"schema_version": "phase21.origin_encounter_chain.v1",
		"client_authority": "ORIGIN_ENCOUNTER_CHAIN_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"reward_authority": false,
		"area_id": area_id,
		"world_id": tutorial.get("world_id", ""),
		"quest_id": quest.get("quest_id", ""),
		"tutorial_script_id": tutorial.get("script_id", ""),
		"encounter_id": tutorial_encounter.get("encounter_id", ""),
		"stage_count": stages.size(),
		"completed_stage_count": completed_stage_count,
		"beyond_first_conflict_stage_count": beyond_first_conflict_stage_count,
		"high_risk_stage_count": high_risk_stage_count,
		"nonlethal_resolution_present": nonlethal_resolution_present,
		"stage_hashes": stage_hashes,
		"stages": stages,
		"local_law_warning_keys": _dedupe(tutorial_encounter.get("law_warning_keys", []) + preview_bindings.get("warning_actions", []) + preview_bindings.get("hostile_actions", [])),
		"law_hash": law.get("local_law_hash", ""),
		"presentation_hash": presentation.get("origin_start_presentation_hash", ""),
		"quest_state_hash": quest.get("quest_state_hash", ""),
		"validator_review_required_for_official_resolution": true,
		"indexer_review_required_for_official_resolution": true,
		"can_apply_rewards_locally": false,
		"can_apply_reputation_locally": false,
		"can_apply_world_state_locally": false,
		"errors": errors,
		"ok": errors.is_empty() and presentation.get("ok") == true and quest.get("ok") == true and law.get("ok") == true
	}
	snapshot["origin_encounter_chain_hash"] = _hash(snapshot)
	return snapshot

func convergence_equation_snapshot(origin_world_id: String, player_state: Dictionary = {}) -> Dictionary:
	load_canon_package()
	var convergence: Dictionary = canon_package.get("convergence_equation", {})
	var variant: Dictionary = convergence.get("origin_discovery_variants", {}).get(origin_world_id, {})
	var missing: Array[String] = []
	if not player_state.get("completion_flags", []).has(convergence.get("required_gate", "first_origin_world_main_arc_complete")):
		missing.append("first_origin_world_main_arc_complete")
	if int(player_state.get("party_level", 0)) < int(convergence.get("recommended_level", 20)):
		missing.append("party_level_20")
	if player_state.get("danger_warning_acknowledged") != true:
		missing.append("danger_warning_acknowledgement")
	if player_state.get("return_anchor_confirmed") != true:
		missing.append("return_anchor")
	var state := "locked"
	if bool(player_state.get("parallax_collider_unlocked", false)):
		state = "unlocked"
	elif missing.is_empty():
		state = "eligible"
	var snapshot := {
		"schema_version": "phase21.convergence_equation_preview.v1",
		"client_authority": "CONVERGENCE_UNLOCK_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"quest_id": convergence.get("quest_id", "the_convergence_equation"),
		"origin_world_id": origin_world_id,
		"starting_area_id": variant.get("starting_area_id", ""),
		"recommended_level": convergence.get("recommended_level", 20),
		"required_gate": convergence.get("required_gate", ""),
		"unlock_result": convergence.get("unlock_result", {}),
		"discovery_variant": variant.get("variant", ""),
		"first_approved_destination_ids": variant.get("first_approved_destination_ids", []),
		"return_anchor_required": convergence.get("return_anchor_required") == true,
		"danger_warning_acknowledgement_required": convergence.get("danger_warning_acknowledgement_required") == true,
		"missing_requirements": missing,
		"collider_unlock_preview_state": state,
		"validator_review_required": convergence.get("validator_review_required") == true,
		"indexer_review_required": convergence.get("indexer_review_required") == true,
		"can_apply_travel_unlock_locally": false,
		"ok": not variant.is_empty()
	}
	snapshot["convergence_equation_hash"] = _hash(snapshot)
	return snapshot

func parallax_collider_destination_preview(
	origin_world_id: String,
	selected_destination_id: String,
	player_state: Dictionary = {}
) -> Dictionary:
	load_canon_package()
	var convergence := convergence_equation_snapshot(origin_world_id, player_state)
	var approved_destinations: Array = convergence.get("first_approved_destination_ids", [])
	var missing: Array[String] = []
	for requirement in convergence.get("missing_requirements", []):
		missing.append(str(requirement))
	if selected_destination_id.strip_edges() == "":
		missing.append("selected_destination_required")
	elif not approved_destinations.has(selected_destination_id):
		missing.append("destination_not_approved_for_origin:" + selected_destination_id)
	if convergence.get("collider_unlock_preview_state", "") == "locked" and not missing.has("convergence_eligible_or_unlocked"):
		missing.append("convergence_eligible_or_unlocked")
	var destination_area := _starting_area_for_world(selected_destination_id)
	if selected_destination_id.strip_edges() != "" and destination_area.is_empty():
		missing.append("missing_destination_starting_area:" + selected_destination_id)
	var accepted: bool = missing.is_empty() and convergence.get("ok") == true
	var handoff := {
		"origin_world_id": origin_world_id,
		"origin_starting_area_id": convergence.get("starting_area_id", ""),
		"selected_destination_id": selected_destination_id,
		"destination_starting_area_id": destination_area.get("id", ""),
		"convergence_equation_hash": convergence.get("convergence_equation_hash", ""),
		"return_anchor_confirmed": player_state.get("return_anchor_confirmed") == true,
		"danger_warning_acknowledged": player_state.get("danger_warning_acknowledged") == true
	}
	var snapshot := {
		"schema_version": "phase21.parallax_collider_destination_preview.v1",
		"client_authority": "PARALLAX_COLLIDER_DESTINATION_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"travel_authority": false,
		"origin_world_id": origin_world_id,
		"quest_id": convergence.get("quest_id", "the_convergence_equation"),
		"collider_unlock_preview_state": convergence.get("collider_unlock_preview_state", "locked"),
		"approved_destination_ids": approved_destinations,
		"selected_destination_id": selected_destination_id,
		"destination_starting_area_id": destination_area.get("id", ""),
		"destination_display_name": destination_area.get("display_name", ""),
		"return_anchor_required": convergence.get("return_anchor_required") == true,
		"return_anchor_confirmed": player_state.get("return_anchor_confirmed") == true,
		"danger_warning_acknowledgement_required": convergence.get("danger_warning_acknowledgement_required") == true,
		"danger_warning_acknowledged": player_state.get("danger_warning_acknowledged") == true,
		"missing_requirements": _dedupe(missing),
		"destination_preview_accepted": accepted,
		"validator_review_required": true,
		"indexer_review_required": true,
		"on_chain_confirmation_required": true,
		"can_apply_travel_locally": false,
		"can_apply_world_state_locally": false,
		"can_settle_destination_locally": false,
		"handoff": handoff,
		"ok": convergence.get("ok") == true
	}
	snapshot["destination_handoff_hash"] = _hash(handoff)
	snapshot["parallax_destination_hash"] = _hash(snapshot)
	return snapshot

func full_origin_pipeline_snapshot() -> Dictionary:
	load_canon_package()
	var creation := origin_creation_snapshot()
	var area_snapshots: Array[Dictionary] = []
	var quest_snapshots: Array[Dictionary] = []
	var law_snapshots: Array[Dictionary] = []
	var progression_previews: Array[Dictionary] = []
	var convergence_snapshots: Array[Dictionary] = []
	var collider_destination_previews: Array[Dictionary] = []
	var renderer_snapshots: Array[Dictionary] = []
	var presentation_snapshots: Array[Dictionary] = []
	var encounter_chain_snapshots: Array[Dictionary] = []
	for area in canon_package.get("starting_areas", []):
		var area_id := str(area.get("id", ""))
		if area_id == "":
			continue
		area_snapshots.append(starting_area_snapshot(area_id))
		if area.has("world_id"):
			quest_snapshots.append(act_i_content_snapshot(area_id))
			progression_previews.append(act_i_progression_preview(area_id, ["arrival_briefing", "mentor_contact", "explore_origin_poi", "resolve_first_conflict"]))
			law_snapshots.append(local_law_warning_snapshot(area_id))
			convergence_snapshots.append(convergence_equation_snapshot(str(area.get("world_id", ""))))
			var convergence: Dictionary = canon_package.get("convergence_equation", {})
			var variant: Dictionary = convergence.get("origin_discovery_variants", {}).get(str(area.get("world_id", "")), {})
			var first_destination := ""
			var destinations: Array = variant.get("first_approved_destination_ids", [])
			if not destinations.is_empty():
				first_destination = str(destinations[0])
			collider_destination_previews.append(parallax_collider_destination_preview(str(area.get("world_id", "")), first_destination, {"party_level": 20, "completion_flags": ["first_origin_world_main_arc_complete"], "danger_warning_acknowledged": true, "return_anchor_confirmed": true}))
			renderer_snapshots.append(origin_start_renderer_snapshot(area_id, ["acknowledge_arrival", "speak_to_mentor", "inspect_safe_return", "resolve_tutorial_conflict", "guard", "basic_attack", "nonlethal_finish", "confirm_safe_return_anchor"]))
			presentation_snapshots.append(origin_start_presentation_snapshot(area_id))
			encounter_chain_snapshots.append(origin_encounter_chain_snapshot(area_id, ["acknowledge_arrival", "speak_to_mentor", "inspect_safe_return", "resolve_tutorial_conflict", "guard", "basic_attack", "nonlethal_finish", "confirm_safe_return_anchor"]))
	var species_resolutions: Array[Dictionary] = [
		resolve_origin_for_species("human_terran"),
		resolve_origin_for_species("grey_alien"),
		resolve_origin_for_species("pleiadian", {"sub_origin_world_id": "pleiades_erra"}),
		resolve_origin_for_species("pleiadian", {"sub_origin_world_id": "pleiades_temmer"}),
		resolve_origin_for_species("white_alien"),
		resolve_origin_for_species("mantid"),
		resolve_origin_for_species("starseed", {"physical_species_id": "human_terran"}),
		resolve_origin_for_species("arcturian"),
		resolve_origin_for_species("sirian"),
		resolve_origin_for_species("anunnaki"),
		resolve_origin_for_species("elohim"),
		resolve_origin_for_species("nephilim", {"lineage_branch": "source_aligned"}),
		resolve_origin_for_species("nephilim", {"lineage_branch": "fallen"}),
		resolve_origin_for_species("angel"),
		resolve_origin_for_species("djinn"),
		resolve_origin_for_species("naga"),
		resolve_origin_for_species("elf"),
		resolve_origin_for_species("dwarf"),
		resolve_origin_for_species("reptilian"),
		resolve_origin_for_species("android")
	]
	var all_ok: bool = creation.get("all_required_controls_present") == true
	var content_snapshots: Array[Dictionary] = []
	content_snapshots.append_array(area_snapshots)
	content_snapshots.append_array(quest_snapshots)
	content_snapshots.append_array(progression_previews)
	content_snapshots.append_array(law_snapshots)
	content_snapshots.append_array(convergence_snapshots)
	content_snapshots.append_array(collider_destination_previews)
	content_snapshots.append_array(renderer_snapshots)
	content_snapshots.append_array(presentation_snapshots)
	content_snapshots.append_array(encounter_chain_snapshots)
	content_snapshots.append_array(species_resolutions)
	for item in content_snapshots:
		all_ok = all_ok and item.get("ok") == true
	var snapshot := {
		"schema_version": "phase21.full_origin_pipeline.v1",
		"client_authority": "ORIGIN_TO_EXPORT_PIPELINE_PREVIEW_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"origin_creation": creation,
		"species_resolution_count": species_resolutions.size(),
		"species_resolutions": species_resolutions,
		"starting_area_count": area_snapshots.size(),
		"starting_area_hashes": _hashes(area_snapshots, "starting_area_hash"),
		"act_i_quest_count": quest_snapshots.size(),
		"act_i_quest_hashes": _hashes(quest_snapshots, "quest_state_hash"),
		"act_i_progression_preview_count": progression_previews.size(),
		"act_i_progression_hashes": _hashes(progression_previews, "act_i_progression_hash"),
		"local_law_count": law_snapshots.size(),
		"local_law_hashes": _hashes(law_snapshots, "local_law_hash"),
		"convergence_variant_count": convergence_snapshots.size(),
		"convergence_hashes": _hashes(convergence_snapshots, "convergence_equation_hash"),
		"parallax_destination_preview_count": collider_destination_previews.size(),
		"parallax_destination_hashes": _hashes(collider_destination_previews, "parallax_destination_hash"),
		"origin_start_renderer_count": renderer_snapshots.size(),
		"origin_start_renderer_hashes": _hashes(renderer_snapshots, "origin_start_renderer_hash"),
		"origin_start_presentation_count": presentation_snapshots.size(),
		"origin_start_presentation_hashes": _hashes(presentation_snapshots, "origin_start_presentation_hash"),
		"origin_encounter_chain_count": encounter_chain_snapshots.size(),
		"origin_encounter_chain_hashes": _hashes(encounter_chain_snapshots, "origin_encounter_chain_hash"),
		"origin_asset_ids": _origin_asset_ids(),
		"all_origin_content_ok": all_ok,
		"export_plumbing_only": true,
		"signed_platform_approval_external": true
	}
	snapshot["origin_pipeline_hash"] = _hash(snapshot)
	return snapshot

func _build_ui() -> void:
	if is_instance_valid(_layout):
		return
	_layout = VBoxContainer.new()
	_layout.name = "OriginProductionLayout"
	add_child(_layout)
	_halls_label = Label.new()
	_halls_label.name = "HallsPrologueLabel"
	_halls_label.text = _localized("phase21.origin.halls.title", "Halls of The Creator")
	_layout.add_child(_halls_label)
	_species_selector = OptionButton.new()
	_species_selector.name = "MainSpeciesSelector"
	_species_selector.custom_minimum_size = Vector2(220, 44)
	for species in load_canon_package().get("species", []):
		if species.get("playable") == true:
			_species_selector.add_item(str(species.get("display_name", species.get("id", ""))))
	_layout.add_child(_species_selector)
	_party_label = Label.new()
	_party_label.name = "PartyPreviewLabel"
	_party_label.text = _localized("phase21.origin.party_preview", "Party preview follows the main character origin.")
	_layout.add_child(_party_label)
	_origin_summary_label = Label.new()
	_origin_summary_label.name = "OriginResolverSummaryLabel"
	_origin_summary_label.text = _localized("phase21.origin.resolver_preview", "Origin resolver preview only.")
	_layout.add_child(_origin_summary_label)
	_starting_area_label = Label.new()
	_starting_area_label.name = "StartingAreaSummaryLabel"
	_starting_area_label.text = _localized("phase21.origin.starting_area_pending", "Starting area handoff pending.")
	_layout.add_child(_starting_area_label)
	_convergence_label = Label.new()
	_convergence_label.name = "ConvergenceEquationLabel"
	_convergence_label.text = _localized("phase21.origin.convergence_locked", "The Convergence Equation is locked until Act III.")
	_layout.add_child(_convergence_label)
	_confirm_button = Button.new()
	_confirm_button.name = "OriginConfirmButton"
	_confirm_button.text = _localized("phase21.origin.confirm_preview", "Confirm origin preview")
	_confirm_button.custom_minimum_size = Vector2(220, 44)
	_layout.add_child(_confirm_button)
	_start_renderer_panel = PanelContainer.new()
	_start_renderer_panel.name = "OriginStartRenderer"
	_layout.add_child(_start_renderer_panel)
	var renderer_layout := VBoxContainer.new()
	renderer_layout.name = "OriginStartRendererLayout"
	_start_renderer_panel.add_child(renderer_layout)
	_start_map_grid = GridContainer.new()
	_start_map_grid.name = "OriginStartMapGrid"
	_start_map_grid.columns = 6
	renderer_layout.add_child(_start_map_grid)
	for index in range(30):
		var tile := ColorRect.new()
		tile.name = "OriginStartTile%02d" % index
		tile.custom_minimum_size = Vector2(24, 24)
		tile.color = Color(0.18, 0.24, 0.27, 1.0)
		_start_map_grid.add_child(tile)
	_arrival_button = _origin_start_button("OriginStartArrivalButton", _localized("phase21.origin.start.arrival", "Arrival"))
	renderer_layout.add_child(_arrival_button)
	_mentor_button = _origin_start_button("OriginStartMentorButton", _localized("phase21.origin.start.mentor", "Mentor"))
	renderer_layout.add_child(_mentor_button)
	_explore_button = _origin_start_button("OriginStartExploreButton", _localized("phase21.origin.start.explore", "Explore"))
	renderer_layout.add_child(_explore_button)
	_conflict_button = _origin_start_button("OriginStartConflictButton", _localized("phase21.origin.start.conflict", "Conflict"))
	renderer_layout.add_child(_conflict_button)
	_safe_return_button = _origin_start_button("OriginStartSafeReturnButton", _localized("phase21.origin.start.safe_return", "Safe return"))
	renderer_layout.add_child(_safe_return_button)

func _origin_start_button(control_name: String, display_text: String) -> Button:
	var button := Button.new()
	button.name = control_name
	button.text = display_text
	button.custom_minimum_size = Vector2(160, 44)
	return button

func _localized(key: String, fallback: String = "") -> String:
	return _localization.text(key, fallback)

func _repo_path(relative_path: String) -> String:
	return ProjectSettings.globalize_path("res://").path_join("../../..").path_join(relative_path).simplify_path()

func _controls_present(control_names: Array) -> bool:
	for control_name in control_names:
		if find_child(str(control_name), true, false) == null:
			return false
	return true

func _resolver_entry(species_id: String) -> Dictionary:
	for entry in canon_package.get("species_origin_resolver", []):
		if entry is Dictionary and entry.get("species_id") == species_id:
			return entry
	return {}

func _starting_area_for_world(world_id: String) -> Dictionary:
	for area in canon_package.get("starting_areas", []):
		if area is Dictionary and area.get("world_id") == world_id:
			return area
	return {}

func _starting_area(area_id: String) -> Dictionary:
	for area in canon_package.get("starting_areas", []):
		if area is Dictionary and area.get("id") == area_id:
			return area
	return {}

func _starting_area_map(area_id: String) -> Dictionary:
	for area_map in canon_package.get("starting_area_maps", []):
		if area_map is Dictionary and area_map.get("area_id") == area_id:
			return area_map
	return {}

func _act_i_quest(area_id: String) -> Dictionary:
	for quest in canon_package.get("act_i_origin_quests", []):
		if quest is Dictionary and quest.get("starting_area_id") == area_id:
			return quest
	return {}

func _local_law(area_id: String) -> Dictionary:
	for law in canon_package.get("origin_local_laws", []):
		if law is Dictionary and law.get("area_id") == area_id:
			return law
	return {}

func _origin_start_tutorial(area_id: String) -> Dictionary:
	for tutorial in canon_package.get("origin_start_tutorial_scripts", []):
		if tutorial is Dictionary and tutorial.get("area_id") == area_id:
			return tutorial
	return {}

func _origin_start_presentation(area_id: String) -> Dictionary:
	for profile in canon_package.get("origin_start_presentation_profiles", []):
		if profile is Dictionary and profile.get("area_id") == area_id:
			return profile
	return {}

func _npcs_for_area(area_id: String) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for npc in canon_package.get("origin_npcs", []):
		if npc is Dictionary and npc.get("area_id") == area_id:
			out.append(npc)
	return out

func _factions_for_area(area_id: String) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for faction in canon_package.get("origin_factions", []):
		if faction is Dictionary and faction.get("area_id") == area_id:
			out.append(faction)
	return out

func _origin_asset_ids() -> Array[String]:
	var ids: Array[String] = []
	for area_map in canon_package.get("starting_area_maps", []):
		var asset_id := str(area_map.get("visual_theme_tokens", {}).get("native_asset_id", ""))
		if asset_id != "":
			ids.append(asset_id)
	ids.sort()
	return ids

func _hashes(items: Array, field_name: String) -> Array[String]:
	var out: Array[String] = []
	for item in items:
		var value := str(item.get(field_name, ""))
		if value != "":
			out.append(value)
	out.sort()
	return out

func _dedupe(items: Array) -> Array[String]:
	var seen := {}
	var out: Array[String] = []
	for item in items:
		var value := str(item)
		if value == "" or seen.has(value):
			continue
		seen[value] = true
		out.append(value)
	return out

func _hash(value: Variant) -> String:
	return _hasher.stable_hash(value)

func _has_required_actions(action_set: Dictionary, required_actions: Array) -> bool:
	for action in required_actions:
		if not action_set.has(str(action)):
			return false
	return true

func _origin_encounter_stage(
	stage_id: String,
	objective_id: String,
	role: String,
	variant: Dictionary,
	required_actions: Array,
	action_set: Dictionary,
	risk_level: String
) -> Dictionary:
	var complete := _has_required_actions(action_set, required_actions)
	var stage := {
		"stage_id": stage_id,
		"objective_id": objective_id,
		"role": role,
		"variant_id": variant.get("variant_id", ""),
		"trigger_step_id": variant.get("trigger_step_id", objective_id),
		"risk_level": variant.get("risk_level", risk_level),
		"required_actions": required_actions,
		"complete": complete,
		"preview_only": true,
		"validator_review_required": true,
		"can_apply_reward_locally": false,
		"can_apply_world_state_locally": false
	}
	stage["stage_hash"] = _hash(stage)
	return stage

func _all_audio_cues_native(audio_cues: Array) -> bool:
	if audio_cues.is_empty():
		return false
	for cue in audio_cues:
		if cue.get("external_asset_required") == true:
			return false
		if str(cue.get("native_generator", "")) == "":
			return false
	return true
