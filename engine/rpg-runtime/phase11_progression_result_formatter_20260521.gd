extends RefCounted
class_name Phase11ProgressionResultFormatter20260521

static func format_progression_result(input: Dictionary) -> Dictionary:
	var result_hash: String = input.get("result_hash", _stable_hash(_result_hash_input(input)))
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

static func _result_hash_input(input: Dictionary) -> Dictionary:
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

static func _stable_hash(value: Variant) -> String:
	return "sha256:" + JSON.stringify(_canonicalize(value)).sha256_text()

static func _canonicalize(value: Variant) -> Variant:
	if value is Dictionary:
		var out := {}
		var key_names: Array[String] = []
		for key in value.keys():
			key_names.append(str(key))
		key_names.sort()
		for key_name in key_names:
			out[key_name] = _canonicalize(value.get(key_name))
		return out
	if value is Array:
		var out: Array = []
		for item in value:
			out.append(_canonicalize(item))
		return out
	return value
