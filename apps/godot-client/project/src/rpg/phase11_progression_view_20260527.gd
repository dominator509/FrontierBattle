extends Control
class_name Phase11ProgressionView20260527

const DeterministicStateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")
const Phase21RepoLocalization = preload("res://src/runtime/Phase21RepoLocalization.gd")

const DEFAULT_CHARACTER := {
	"character_id": "alpha_001",
	"species_id": "human_terran",
	"class_id": "engineer",
	"level": 1,
	"experience": 90,
	"skill_points": 1,
	"learned_skills": ["systems_basics"],
	"authority_classification": "session_verified",
	"ruleset_version": "phase11_20260521",
	"stat_block": {
		"health": 10,
		"action_capacity": 2,
		"movement_capacity": 4,
		"physical_power": 1,
		"special_power": 2,
		"defense": 1,
		"resistance": 0,
		"accuracy": 1,
		"evasion": 0,
		"initiative": 1,
		"focus": 2
	},
	"inventory_refs": [
		{"item_ref": "field_tool", "location": "equipped", "soulbound": false},
		{"item_ref": "archive_badge", "location": "secure_storage", "soulbound": false},
		{"item_ref": "training_mark", "location": "carried", "soulbound": true}
	],
	"quest_state": {"quest_id": "restore_relay", "completed_objectives": []},
	"reputation_tracks": {"settlement": 2}
}

const DEFAULT_LEVEL_THRESHOLDS := [
	{"level": 1, "xp": 0},
	{"level": 2, "xp": 100},
	{"level": 3, "xp": 300},
	{"level": 4, "xp": 600}
]

const DEFAULT_SKILL := {
	"skill_id": "field_repair",
	"tree_id": "systems",
	"level_required": 2,
	"skill_point_cost": 1,
	"prerequisites": ["systems_basics"]
}

const CanonMirrorLoader = preload("res://src/runtime/Phase21CanonPackageMirrorLoader.gd")
const RuntimeData = preload("res://src/runtime/PackagedRuntimeData.gd")

const SPECIES_READINESS_REPO_PATH := "content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json"
const CLASS_READINESS_REPO_PATH := "content/rpg-fixtures/phase11_class_archetype_readiness_manifest_20261113.json"
const _species_model = preload("res://src/exported_runtime/phase11_species_trait_model_20260521.gd")
const _class_model = preload("res://src/exported_runtime/phase11_class_archetype_model_20260521.gd")
const _stat_model = preload("res://src/exported_runtime/phase11_stat_block_20260521.gd")
const _campaign_encounter = preload("res://src/combat/EkurArchiveEncounter.gd")
const _skill_model = preload("res://src/exported_runtime/phase11_skill_tree_model_20260521.gd")
const _build_validator = preload("res://src/exported_runtime/phase11_build_validator_20260521.gd")

var character_state: Dictionary = {}
var source_event_hash := "sha256:phase10_dev_combat_result"
var last_progression_candidate: Dictionary = {}
var last_skill_candidate: Dictionary = {}
var last_quest_candidate: Dictionary = {}
var last_reputation_candidate: Dictionary = {}
var last_inventory_summary: Dictionary = {}
var last_result_package: Dictionary = {}
var last_review_handoff: Dictionary = {}

var _hasher := DeterministicStateHasher.new()
var _localization := Phase21RepoLocalization.new()
var _species_catalog: Dictionary = {}
var _class_catalog: Dictionary = {}
var _catalog_load_errors: Array[String] = []
var _rpg_catalogs_initialized := false
var last_character_spec_preview: Dictionary = {}
var last_stat_candidate: Dictionary = {}
var _layout: VBoxContainer
var _title_label: Label
var _character_label: Label
var _spec_label: Label
var _xp_label: Label
var _skill_label: Label
var _quest_label: Label
var _inventory_label: Label
var _authority_label: Label

func _ready() -> void:
	_load_rpg_catalogs()
	_build_ui()
	load_character(DEFAULT_CHARACTER)

func load_character(next_character: Dictionary) -> void:
	_load_rpg_catalogs()
	_build_ui()
	character_state = next_character.duplicate(true)
	last_character_spec_preview = _build_character_spec_preview(character_state)
	last_stat_candidate = {}
	last_progression_candidate = {}
	last_skill_candidate = {}
	last_quest_candidate = {}
	last_reputation_candidate = {}
	last_inventory_summary = {}
	last_result_package = {}
	last_review_handoff = {}
	_redraw()

func preview_progression_from_source(source_hash: String, xp_delta: int = 25) -> Dictionary:
	source_event_hash = source_hash
	var before_hash := _hasher.stable_hash(character_state)
	last_progression_candidate = _build_progression_candidate(character_state, xp_delta, DEFAULT_LEVEL_THRESHOLDS)
	last_skill_candidate = _can_unlock_skill(DEFAULT_SKILL, _candidate_character_state())
	last_quest_candidate = _mark_objective_complete(character_state.get("quest_state", {}), "relay_repaired")
	last_reputation_candidate = _apply_reputation_delta(character_state.get("reputation_tracks", {}), "settlement", 8)
	last_inventory_summary = _summarize_inventory_risk(character_state.get("inventory_refs", []))
	var stat_delta := {"focus": 1} if int(last_progression_candidate.get("after_level_candidate", 1)) > int(character_state.get("level", 1)) else {}
	var after_state_candidate := _candidate_character_state()
	after_state_candidate["quest_state"] = last_quest_candidate
	after_state_candidate["reputation_tracks"] = last_reputation_candidate
	last_stat_candidate = _apply_stat_delta(character_state.get("stat_block", {}), stat_delta)
	var original_stats: Variant = character_state.get("stat_block", {})
	var original_stat_block: Dictionary = original_stats if original_stats is Dictionary else {}
	after_state_candidate["stat_block"] = last_stat_candidate.get("stats", original_stat_block.duplicate(true))
	last_character_spec_preview = _build_character_spec_preview(after_state_candidate)
	var after_hash := _hasher.stable_hash(after_state_candidate)
	var result_hash := _hasher.stable_hash({
		"source_event_hash": source_event_hash,
		"before_state_hash": before_hash,
		"after_state_hash_candidate": after_hash,
		"ruleset_version": character_state.get("ruleset_version", "phase11_20260521"),
		"character_id": character_state.get("character_id", ""),
		"authority_classification": character_state.get("authority_classification", "session_verified")
	})
	last_result_package = _format_progression_result({
		"ruleset_version": character_state.get("ruleset_version", "phase11_20260521"),
		"character_id": character_state.get("character_id", ""),
		"source_event_type": "combat_result",
		"source_event_hash": source_event_hash,
		"authority_classification": character_state.get("authority_classification", "session_verified"),
		"before_state_hash": before_hash,
		"after_state_hash_candidate": after_hash,
		"xp_delta_candidate": xp_delta,
		"level_before": character_state.get("level", 1),
		"level_after_candidate": last_progression_candidate.get("after_level_candidate", character_state.get("level", 1)),
		"skill_unlock_candidates": [last_skill_candidate],
		"stat_delta_candidates": stat_delta,
		"quest_delta_candidates": [last_quest_candidate],
		"reputation_delta_candidates": [{"faction_id": "settlement", "delta": 8, "after": last_reputation_candidate.get("settlement", 0), "authority": _classify_reputation_authority("settlement", 8, ["settlement"])}],
		"equipment_legality_summary": {"legal": true, "inventory_risk": last_inventory_summary},
		"anti_cheat_flags": ["requires_session_validation"] if bool(last_progression_candidate.get("requires_validation", false)) else [],
		"result_hash": result_hash
	})
	_redraw()
	return last_result_package.duplicate(true)

func build_validator_indexer_review_handoff(session_evidence: Dictionary = {}) -> Dictionary:
	var ProgressionReviewHandoff = load("res://src/exported_runtime/phase11_progression_review_handoff_20260521.gd")
	last_review_handoff = ProgressionReviewHandoff.build_review_handoff(last_result_package, session_evidence)
	_redraw()
	return last_review_handoff.duplicate(true)

func progression_snapshot() -> Dictionary:
	return {
		"character_id": character_state.get("character_id", ""),
		"source_event_hash": source_event_hash,
		"progression_candidate": last_progression_candidate.duplicate(true),
		"skill_candidate": last_skill_candidate.duplicate(true),
		"quest_candidate": last_quest_candidate.duplicate(true),
		"reputation_candidate": last_reputation_candidate.duplicate(true),
		"inventory_summary": last_inventory_summary.duplicate(true),
		"result_package": last_result_package.duplicate(true),
		"review_handoff": last_review_handoff.duplicate(true),
		"character_spec_preview": last_character_spec_preview.duplicate(true),
		"stat_candidate": last_stat_candidate.duplicate(true),
		"species_catalog": {
			"valid": bool(_species_catalog.get("valid", false)),
			"species_ids": _species_catalog.get("species_ids", []).duplicate(true),
			"readiness_gaps_by_id": _species_catalog.get("readiness_gaps_by_id", {}).duplicate(true),
			"readiness_metadata_loaded": bool(_species_catalog.get("readiness_metadata_loaded", false)),
			"readiness_metadata_only": bool(_species_catalog.get("readiness_metadata_only", true)),
			"client_preview_only": bool(_species_catalog.get("client_preview_only", true)),
			"official_rewards_allowed": bool(_species_catalog.get("official_rewards_allowed", false))
		},
		"class_catalog": {
			"valid": bool(_class_catalog.get("valid", false)),
			"class_ids": _class_catalog.get("class_ids", []).duplicate(true),
			"incomplete_specs": _class_catalog.get("incomplete_specs", []).duplicate(true),
			"specification_gaps_by_id": _class_catalog.get("specification_gaps_by_id", {}).duplicate(true),
			"readiness_manifest_id": String(_class_catalog.get("manifest_id", "")),
			"specifications_complete": bool(_class_catalog.get("specifications_complete", false)),
			"client_preview_only": bool(_class_catalog.get("client_preview_only", true)),
			"official_rewards_allowed": bool(_class_catalog.get("official_rewards_allowed", false))
		},
		"catalog_load_errors": _catalog_load_errors.duplicate(),
		"authority": "CLIENT_PREVIEW_NOT_CANONICAL"
	}

func get_available_species_ids() -> Array[String]:
	var ids: Array[String] = []
	for species_id in _species_catalog.get("species_ids", []):
		ids.append(String(species_id))
	return ids

func get_available_class_ids() -> Array[String]:
	var ids: Array[String] = []
	for class_id in _class_catalog.get("class_ids", []):
		ids.append(String(class_id))
	return ids

func get_species_spec(species_id: String) -> Dictionary:
	return _species_model.get_species_definition(_species_catalog, species_id)

func get_class_spec(class_id: String) -> Dictionary:
	return _class_model.get_class_definition(_class_catalog, class_id)

func preview_species_origin(species_id: String, selection: Dictionary = {}) -> Dictionary:
	return _species_model.resolve_starting_origin(_species_catalog, species_id, selection)

func preview_skill_unlock(skill_definition: Dictionary, state: Dictionary) -> Dictionary:
	return _can_unlock_skill(skill_definition, state)

func preview_stat_allocation(base_stats: Dictionary, allocation: Dictionary, available_points: int) -> Dictionary:
	return _stat_model.allocate_points(base_stats, allocation, available_points)

func preview_class_stat_allocation(class_id: String, base_stats: Dictionary, available_points: int) -> Dictionary:
	var class_definition := get_class_spec(class_id)
	var tendencies: Variant = class_definition.get("stat_tendencies", {})
	if class_definition.is_empty() or not bool(class_definition.get("stat_tendencies_valid", false)):
		return {"valid": false, "errors": ["class_stat_tendencies_unavailable:" + class_id], "allocation": {}}
	if typeof(tendencies) != TYPE_DICTIONARY:
		return {"valid": false, "errors": ["class_stat_tendencies_invalid:" + class_id], "allocation": {}}
	var preview: Dictionary = _stat_model.suggest_point_allocation(base_stats, tendencies, available_points)
	preview["class_id"] = class_id
	preview["tendency_profile_status"] = "provisional_preview"
	return preview

func preview_species_stat_allocation(species_id: String, base_stats: Dictionary, available_points: int) -> Dictionary:
	var species_definition := get_species_spec(species_id)
	var tendencies: Variant = species_definition.get("stat_tendencies", {})
	if species_definition.is_empty() or not bool(species_definition.get("stat_tendencies_profiled", false)):
		return {"valid": false, "errors": ["species_stat_tendencies_unavailable:" + species_id], "allocation": {}}
	if typeof(tendencies) != TYPE_DICTIONARY or tendencies.is_empty():
		return {"valid": false, "errors": ["species_stat_tendencies_unavailable:" + species_id], "allocation": {}}
	var preview: Dictionary = _stat_model.suggest_point_allocation(base_stats, tendencies, available_points)
	preview["species_id"] = species_id
	preview["tendency_profile_status"] = String(species_definition.get("stat_tendencies_status", "provisional_preview"))
	return preview

func preview_build_stat_allocation(class_id: String, species_id: String, base_stats: Dictionary, available_points: int, physical_species_id: String = "") -> Dictionary:
	var class_definition := get_class_spec(class_id)
	var species_definition := get_species_spec(species_id)
	var class_tendencies: Variant = class_definition.get("stat_tendencies", {})
	var species_tendencies: Variant = species_definition.get("stat_tendencies", {})
	if class_definition.is_empty() or not bool(class_definition.get("stat_tendencies_valid", false)):
		return {"valid": false, "errors": ["class_stat_tendencies_unavailable:" + class_id], "allocation": {}}
	if typeof(class_tendencies) != TYPE_DICTIONARY:
		return {"valid": false, "errors": ["class_stat_tendencies_invalid:" + class_id], "allocation": {}}
	if species_definition.is_empty() or not bool(species_definition.get("stat_tendencies_profiled", false)):
		return {"valid": false, "errors": ["species_stat_tendencies_unavailable:" + species_id], "allocation": {}}
	if typeof(species_tendencies) != TYPE_DICTIONARY or species_tendencies.is_empty():
		return {"valid": false, "errors": ["species_stat_tendencies_unavailable:" + species_id], "allocation": {}}

	var profiles := [class_tendencies, species_tendencies]
	var profile_shares: Array[float] = [1.0, 1.0]
	if _species_model.canonical_species_id(species_id) == "starseed":
		physical_species_id = _species_model.canonical_species_id(physical_species_id)
		if physical_species_id.is_empty():
			return {"valid": false, "errors": ["physical_species_required_for_starseed_overlay"], "allocation": {}}
		var physical_definition := get_species_spec(physical_species_id)
		var physical_tendencies: Variant = physical_definition.get("stat_tendencies", {})
		if physical_species_id == "starseed" or not physical_definition.get("stat_tendencies_profiled", false) or not physical_tendencies is Dictionary or physical_tendencies.is_empty():
			return {"valid": false, "errors": ["physical_stat_tendencies_unavailable:" + physical_species_id], "allocation": {}}
		profiles.append(physical_tendencies)
		profile_shares = [1.0, 0.5, 0.5]
	var combined_tendencies: Dictionary = {}
	for index in range(profiles.size()):
		var profile_weights: Dictionary = profiles[index]
		var total_weight := 0.0
		for stat_id in profile_weights.keys():
			var weight_value: Variant = profile_weights[stat_id]
			if (typeof(weight_value) != TYPE_INT and typeof(weight_value) != TYPE_FLOAT) or float(weight_value) < 0.0:
				return {"valid": false, "errors": ["stat_tendency_weight_invalid:" + String(stat_id)], "allocation": {}}
			total_weight += float(weight_value)
		if total_weight <= 0.0:
			return {"valid": false, "errors": ["stat_tendencies_have_no_positive_weight"], "allocation": {}}
		for stat_id in profile_weights.keys():
			var normalized_weight := profile_shares[index] * float(profile_weights[stat_id]) / total_weight
			combined_tendencies[stat_id] = float(combined_tendencies.get(stat_id, 0.0)) + normalized_weight

	var preview: Dictionary = _stat_model.suggest_point_allocation(base_stats, combined_tendencies, available_points)
	preview["class_id"] = class_id
	preview["species_id"] = species_id
	preview["tendency_semantics"] = "equal_share_class_and_species_relative_priority_weights"
	if profiles.size() == 3:
		preview["physical_species_id"] = physical_species_id
	preview["tendency_profiles"] = {
		"class": String(class_definition.get("readiness_manifest_id", "")),
		"species": String(species_definition.get("readiness_manifest_id", ""))
	}
	preview["authority"] = "CLIENT_PREVIEW_NOT_CANONICAL"
	preview["official_rewards_allowed"] = false
	return preview

func preview_derived_stats(base_stats: Dictionary, target_stats: Dictionary = {}) -> Dictionary:
	return _stat_model.derive_preview_stats(base_stats, target_stats)

# Unmodified campaign forecast; encounter statuses and abilities are intentionally excluded.
func preview_campaign_hit_chance(attacker_stats: Dictionary, target_stats: Dictionary = {}) -> Dictionary:
	var errors: Array[String] = []
	for error in _stat_model.validate_stat_block(attacker_stats).get("errors", []):
		errors.append("attacker_" + String(error))
	for error in _stat_model.validate_stat_block(target_stats).get("errors", []):
		errors.append("target_" + String(error))
	if not errors.is_empty():
		return {"valid": false, "errors": errors, "authority": "CLIENT_PREVIEW_NOT_CANONICAL", "official_rewards_allowed": false}
	var attacker := _stat_model.normalized(attacker_stats)
	var target := _stat_model.normalized(target_stats)
	var aim: int = attacker["accuracy"] - target["evasion"]
	return {
		"valid": true,
		"errors": [],
		"hit_chance_percent": clampi(_campaign_encounter.BASE_HIT_CHANCE + aim * _campaign_encounter.HIT_CHANCE_PER_POINT, 5, 95),
		"target_evasion": target["evasion"],
		"temporary_encounter_effects_included": false,
		"authority": "CLIENT_PREVIEW_NOT_CANONICAL",
		"official_rewards_allowed": false
	}

func preview_character_build(state: Dictionary, equipped_items: Array = [], skill_defs: Array = []) -> Dictionary:
	if not _species_catalog.get("valid", false) or not _class_catalog.get("valid", false):
		return {"legal": false, "errors": ["packaged_rpg_catalog_unavailable"], "official_rewards_allowed": false}
	var species_id := _species_model.canonical_species_id(_safe_identity(state.get("species_id", state.get("speciesId", ""))))
	var origin_selection := _origin_selection_from_state(state)
	var physical_species_definition: Dictionary = {}
	if species_id == "starseed":
		var physical_species_id := _safe_identity(origin_selection.get("physical_species_id", origin_selection.get("physicalSpeciesId", "")))
		physical_species_definition = get_species_spec(physical_species_id)
	return _build_validator.validate_build(
		state,
		get_class_spec(_safe_identity(state.get("class_id", state.get("classId", "")))),
		get_species_spec(species_id),
		equipped_items,
		skill_defs,
		true,
		physical_species_definition
	)

static func _safe_identity(value: Variant) -> String:
	return String(value) if typeof(value) == TYPE_STRING or typeof(value) == TYPE_STRING_NAME else ""

func _origin_selection_from_state(state: Dictionary) -> Dictionary:
	var origin_value: Variant = state.get("origin_selection", state.get("originSelection", {}))
	var origin_selection: Dictionary = origin_value.duplicate(true) if typeof(origin_value) == TYPE_DICTIONARY else {}
	var field_aliases := {
		"physical_species_id": "physicalSpeciesId",
		"sub_origin_world_id": "subOriginWorldId",
		"lineage_branch": "lineageBranch"
	}
	for field_id in field_aliases.keys():
		var alias_id := String(field_aliases[field_id])
		if origin_selection.has(field_id) or origin_selection.has(alias_id):
			continue
		if state.has(field_id):
			origin_selection[field_id] = state[field_id]
		elif state.has(alias_id):
			origin_selection[field_id] = state[alias_id]
	return origin_selection

func _build_ui() -> void:
	if is_instance_valid(_layout):
		return
	anchor_left = 0.0
	anchor_top = 0.0
	anchor_right = 1.0
	anchor_bottom = 1.0
	visible = true
	_layout = VBoxContainer.new()
	_layout.name = "ProgressionLayout"
	_layout.add_theme_constant_override("separation", 8)
	add_child(_layout)
	_title_label = Label.new()
	_title_label.name = "TitleLabel"
	_layout.add_child(_title_label)
	_character_label = Label.new()
	_character_label.name = "CharacterLabel"
	_layout.add_child(_character_label)
	_spec_label = Label.new()
	_spec_label.name = "CharacterSpecLabel"
	_layout.add_child(_spec_label)
	_xp_label = Label.new()
	_xp_label.name = "XpLabel"
	_layout.add_child(_xp_label)
	_skill_label = Label.new()
	_skill_label.name = "SkillLabel"
	_layout.add_child(_skill_label)
	_quest_label = Label.new()
	_quest_label.name = "QuestLabel"
	_layout.add_child(_quest_label)
	_inventory_label = Label.new()
	_inventory_label.name = "InventoryLabel"
	_layout.add_child(_inventory_label)
	_authority_label = Label.new()
	_authority_label.name = "AuthorityLabel"
	_layout.add_child(_authority_label)

func _redraw() -> void:
	if not is_instance_valid(_layout):
		return
	_title_label.text = _localized("phase11.rpg.title", "Progression Preview")
	var species_definition: Dictionary = last_character_spec_preview.get("species_definition", {})
	var class_definition: Dictionary = last_character_spec_preview.get("class_definition", {})
	var stat_validation: Dictionary = last_character_spec_preview.get("stat_validation", {})
	var build_validation: Dictionary = last_character_spec_preview.get("build_validation", {})
	var build_is_legal := bool(build_validation.get("legal", build_validation.get("valid", false)))
	var class_spec_complete := bool(last_character_spec_preview.get("class_specification_complete", false))
	var species_id := _safe_identity(character_state.get("species_id", ""))
	var class_id := _safe_identity(character_state.get("class_id", ""))
	var species_name := String(species_definition.get("display_name", species_definition.get("name", species_id)))
	var class_display_name := String(class_definition.get("display_name", class_definition.get("name", class_id)))
	if species_id.is_empty():
		species_name = _localized("phase11.rpg.review_required", "review required")
	if class_id.is_empty():
		class_display_name = _localized("phase11.rpg.review_required", "review required")
	_character_label.text = "%s: %s | %s (%s) / %s (%s)" % [
		_localized("phase11.rpg.character", "Character"), character_state.get("character_id", "unloaded"),
		_localized("phase11.rpg.species", "Species"), species_name,
		_localized("phase11.rpg.class", "Class"), class_display_name
	]
	_spec_label.text = "%s: %s | %s: %s | %s: %s | %d races, %d classes" % [
		_localized("phase11.rpg.stats", "Stats"),
		_localized("phase11.rpg.valid", "valid") if bool(stat_validation.get("valid", false)) else _localized("phase11.rpg.review_required", "review required"),
		_localized("phase11.rpg.build", "Build"),
		_localized("phase11.rpg.legal", "legal") if build_is_legal else _localized("phase11.rpg.review_required", "review required"),
		_localized("phase11.rpg.class_spec", "Class spec"),
		_localized("phase11.rpg.complete", "complete") if class_spec_complete else _localized("phase11.rpg.incomplete", "incomplete"),
		_species_catalog.get("species_ids", []).size(), _class_catalog.get("class_ids", []).size()
	]
	var campaign_hit: Dictionary = last_character_spec_preview.get("campaign_hit_preview", {})
	if campaign_hit.get("valid", false):
		_spec_label.text += "\nCampaign hit preview vs 0 Evasion: %d%% (before encounter effects)" % campaign_hit["hit_chance_percent"]
	_xp_label.text = "%s: %d -> %d | %d -> %d" % [
		_localized("phase11.rpg.xp_level", "XP and level"),
		int(last_progression_candidate.get("before_experience", character_state.get("experience", 0))),
		int(last_progression_candidate.get("after_experience_candidate", character_state.get("experience", 0))),
		int(last_progression_candidate.get("before_level", character_state.get("level", 1))),
		int(last_progression_candidate.get("after_level_candidate", character_state.get("level", 1)))
	]
	_skill_label.text = "%s: %s unlock=%s" % [_localized("phase11.rpg.skill", "Skill unlock"), last_skill_candidate.get("skill_id", ""), str(last_skill_candidate.get("can_unlock", false))]
	_quest_label.text = "%s: %d" % [_localized("phase11.rpg.quest", "Quest objectives"), last_quest_candidate.get("completed_objectives", []).size()]
	_inventory_label.text = "%s: %d" % [_localized("phase11.rpg.inventory", "At-risk references"), last_inventory_summary.get("at_risk", []).size()]
	_authority_label.text = "%s: %s | %s" % [_localized("phase11.rpg.authority", "Progression authority"), character_state.get("authority_classification", ""), progression_snapshot().get("authority", "")]

func _localized(key: String, fallback: String = "") -> String:
	return _localization.text(key, fallback)

func _load_rpg_catalogs() -> void:
	if _rpg_catalogs_initialized:
		return
	_rpg_catalogs_initialized = true
	var canon_package := CanonMirrorLoader.new().load_packaged_dev_seed()
	if canon_package.is_empty():
		_catalog_load_errors.append("packaged_canon_verification_failed")
		return
	var readiness_manifest := _read_runtime_json(SPECIES_READINESS_REPO_PATH)
	var class_readiness_manifest := _read_runtime_json(CLASS_READINESS_REPO_PATH)
	if not readiness_manifest.is_empty():
		_species_catalog = _species_model.load_catalog_from_package(canon_package, readiness_manifest)
		_record_catalog_errors("species", _species_catalog)
	if not class_readiness_manifest.is_empty():
		_class_catalog = _class_model.load_catalog_from_package(canon_package, class_readiness_manifest)
		_record_catalog_errors("class", _class_catalog)

func _build_character_spec_preview(state: Dictionary) -> Dictionary:
	var species_id := _safe_identity(state.get("species_id", ""))
	var class_id := _safe_identity(state.get("class_id", ""))
	var origin_selection := _origin_selection_from_state(state)
	var origin_preview := preview_species_origin(species_id, origin_selection)
	var species_definition := get_species_spec(species_id)
	var class_definition := get_class_spec(class_id)
	var raw_stats: Variant = state.get("stat_block", {})
	var stat_block: Dictionary = raw_stats if raw_stats is Dictionary else {}
	var stat_validation := _stat_model.validate_stat_block(stat_block, true)
	var derived_stat_preview := _stat_model.derive_preview_stats(stat_block)
	var stat_allocation_preview := {
		"valid": false,
		"errors": ["available_stat_points_unprovided"],
		"allocation": {},
		"authority": "CLIENT_PREVIEW_NOT_CANONICAL",
		"official_rewards_allowed": false
	}
	var available_points_value: Variant = state.get("available_stat_points", state.get("availableStatPoints", null))
	if typeof(available_points_value) == TYPE_INT:
		var physical_species_id := _safe_identity(origin_selection.get("physical_species_id", origin_selection.get("physicalSpeciesId", "")))
		stat_allocation_preview = preview_build_stat_allocation(class_id, species_id, stat_block, int(available_points_value), physical_species_id)
	elif available_points_value != null:
		stat_allocation_preview["errors"] = ["available_stat_points_must_be_integer"]
	var equipped_items: Array = []
	var raw_equipped_items: Variant = state.get("equipped_items", [])
	if raw_equipped_items is Array:
		equipped_items = raw_equipped_items
	var build_validation := preview_character_build(state, equipped_items, [DEFAULT_SKILL])
	return {
		"species_id": species_id,
		"class_id": class_id,
		"species_definition": species_definition,
		"class_definition": class_definition,
		"origin_preview": origin_preview,
		"stat_validation": stat_validation,
		"stat_allocation_preview": stat_allocation_preview,
		"derived_stat_preview": derived_stat_preview,
		"campaign_hit_preview": preview_campaign_hit_chance(stat_block) if raw_stats is Dictionary else {"valid": false, "errors": ["attacker_stat_block_not_dictionary"], "authority": "CLIENT_PREVIEW_NOT_CANONICAL", "official_rewards_allowed": false},
		"build_validation": build_validation,
		"species_catalog_valid": bool(_species_catalog.get("valid", false)),
		"class_catalog_valid": bool(_class_catalog.get("valid", false)),
		"class_specification_complete": bool(class_definition.get("specification_complete", false)),
		"authority": "CLIENT_PREVIEW_NOT_CANONICAL"
	}

func _read_runtime_json(source_path: String) -> Dictionary:
	var parsed := RuntimeData.read_json(source_path)
	if parsed.is_empty():
		_catalog_load_errors.append("packaged_json_unavailable_or_invalid:" + source_path)
	return parsed

func _record_catalog_errors(catalog_name: String, catalog: Dictionary) -> void:
	for catalog_error in catalog.get("errors", []):
		_catalog_load_errors.append(catalog_name + ":" + String(catalog_error))

func _build_progression_candidate(state: Dictionary, xp_delta: int, level_thresholds: Array) -> Dictionary:
	var before_xp := int(state.get("experience", 0))
	var after_xp: int = max(0, before_xp + xp_delta)
	var before_level := int(state.get("level", 1))
	var after_level := before_level
	for threshold in level_thresholds:
		if after_xp >= int(threshold.get("xp", 0)):
			after_level = int(max(after_level, int(threshold.get("level", after_level))))
	return {
		"character_id": state.get("character_id", "unknown_character"),
		"before_level": before_level,
		"after_level_candidate": after_level,
		"before_experience": before_xp,
		"after_experience_candidate": after_xp,
		"requires_validation": state.get("authority_classification", "local_only") != "local_only"
	}

func _candidate_character_state() -> Dictionary:
	var candidate := character_state.duplicate(true)
	if not last_progression_candidate.is_empty():
		candidate["level"] = last_progression_candidate.get("after_level_candidate", candidate.get("level", 1))
		candidate["experience"] = last_progression_candidate.get("after_experience_candidate", candidate.get("experience", 0))
	return candidate

func _can_unlock_skill(skill_definition: Dictionary, state: Dictionary) -> Dictionary:
	var skill_state := state.duplicate(true)
	var class_definition := get_class_spec(_safe_identity(state.get("class_id", "")))
	if not class_definition.is_empty():
		skill_state["class_definition"] = class_definition
	return _skill_model.can_unlock_skill(skill_definition, skill_state, true)

func _mark_objective_complete(quest_state: Dictionary, objective_id: String) -> Dictionary:
	var out := quest_state.duplicate(true)
	var completed: Array = out.get("completed_objectives", []).duplicate(true)
	if not objective_id in completed:
		completed.append(objective_id)
	out["completed_objectives"] = completed
	out["requires_validation"] = true
	return out

func _apply_reputation_delta(reputation_tracks: Dictionary, faction_id: String, delta: int) -> Dictionary:
	var out := reputation_tracks.duplicate(true)
	out[faction_id] = int(out.get(faction_id, 0)) + delta
	return out

func _classify_reputation_authority(faction_id: String, delta: int, canonical_factions: Array) -> String:
	if faction_id in canonical_factions or abs(delta) >= 10:
		return "session_verified"
	return "local_only"

func _summarize_inventory_risk(item_refs: Array) -> Dictionary:
	var out := {"at_risk": [], "safe": [], "not_transferable": []}
	for item in item_refs:
		var location := str(item.get("location", "carried"))
		if location == "secure_storage":
			out["safe"].append(item.get("item_ref", "unknown_item"))
		elif bool(item.get("soulbound", false)):
			out["not_transferable"].append(item.get("item_ref", "unknown_item"))
		else:
			out["at_risk"].append(item.get("item_ref", "unknown_item"))
	return out

func _apply_stat_delta(base_stats: Dictionary, delta: Dictionary) -> Dictionary:
	return _stat_model.apply_delta_checked(base_stats, delta)

func _format_progression_result(input: Dictionary) -> Dictionary:
	var result_hash: String = input.get("result_hash", _hasher.stable_hash(_progression_result_hash_input(input)))
	return {
		"schema_version": "progression_result_phase11_20260521",
		"phase": "11",
		"ruleset_version": input.get("ruleset_version", "dev_ruleset_phase11"),
		"character_id": input.get("character_id", "unknown_character"),
		"source_event_type": input.get("source_event_type", "unknown"),
		"source_event_hash": input.get("source_event_hash", "sha256:unknown"),
		"authority_classification": input.get("authority_classification", "session_verified"),
		"before_state_hash": input.get("before_state_hash", "sha256:unknown"),
		"after_state_hash_candidate": input.get("after_state_hash_candidate", "sha256:unknown"),
		"xp_delta_candidate": int(input.get("xp_delta_candidate", 0)),
		"level_before": int(input.get("level_before", 1)),
		"level_after_candidate": int(input.get("level_after_candidate", 1)),
		"skill_unlock_candidates": input.get("skill_unlock_candidates", []),
		"stat_delta_candidates": input.get("stat_delta_candidates", {}),
		"quest_delta_candidates": input.get("quest_delta_candidates", []),
		"reputation_delta_candidates": input.get("reputation_delta_candidates", []),
		"equipment_legality_summary": input.get("equipment_legality_summary", {"legal": true}),
		"anti_cheat_flags": input.get("anti_cheat_flags", []),
		"result_hash": result_hash
	}

func _progression_result_hash_input(input: Dictionary) -> Dictionary:
	return {
		"ruleset_version": input.get("ruleset_version", "dev_ruleset_phase11"),
		"character_id": input.get("character_id", "unknown_character"),
		"source_event_type": input.get("source_event_type", "unknown"),
		"source_event_hash": input.get("source_event_hash", "sha256:unknown"),
		"authority_classification": input.get("authority_classification", "session_verified"),
		"before_state_hash": input.get("before_state_hash", "sha256:unknown"),
		"after_state_hash_candidate": input.get("after_state_hash_candidate", "sha256:unknown"),
		"xp_delta_candidate": int(input.get("xp_delta_candidate", 0)),
		"level_before": int(input.get("level_before", 1)),
		"level_after_candidate": int(input.get("level_after_candidate", 1))
	}
