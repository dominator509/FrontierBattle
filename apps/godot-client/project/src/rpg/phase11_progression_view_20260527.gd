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
	"level_required": 2,
	"skill_point_cost": 1,
	"prerequisites": ["systems_basics"]
}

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
var _layout: VBoxContainer
var _title_label: Label
var _character_label: Label
var _xp_label: Label
var _skill_label: Label
var _quest_label: Label
var _inventory_label: Label
var _authority_label: Label

func _ready() -> void:
	_build_ui()
	load_character(DEFAULT_CHARACTER)

func load_character(next_character: Dictionary) -> void:
	_build_ui()
	character_state = next_character.duplicate(true)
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
	after_state_candidate["stat_block"] = _apply_stat_delta(character_state.get("stat_block", {}), stat_delta)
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
		"authority": "CLIENT_PREVIEW_NOT_CANONICAL"
	}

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
	_character_label.text = "%s: %s | %s/%s" % [_localized("phase11.rpg.character", "Character"), character_state.get("character_id", "unloaded"), character_state.get("species_id", ""), character_state.get("class_id", "")]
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
	var level_ok := int(state.get("level", 1)) >= int(skill_definition.get("level_required", 1))
	var points_ok := int(state.get("skill_points", 0)) >= int(skill_definition.get("skill_point_cost", 1))
	var learned: Array = []
	for skill_id in state.get("learned_skills", []):
		learned.append(skill_id)
	var prereq_ok := true
	for prereq in skill_definition.get("prerequisites", []):
		if not prereq in learned:
			prereq_ok = false
	return {
		"skill_id": skill_definition.get("skill_id", "unknown_skill"),
		"can_unlock": level_ok and points_ok and prereq_ok,
		"level_ok": level_ok,
		"points_ok": points_ok,
		"prerequisites_ok": prereq_ok
	}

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
	var out := base_stats.duplicate(true)
	for key in delta.keys():
		out[key] = int(out.get(key, 0)) + int(delta[key])
	return out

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
