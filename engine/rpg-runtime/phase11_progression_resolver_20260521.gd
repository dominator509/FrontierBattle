extends RefCounted
class_name Phase11ProgressionResolver20260521

static func build_progression_candidate(character_state: Dictionary, xp_delta: int, level_thresholds: Array) -> Dictionary:
	var before_xp := int(character_state.get("experience", 0))
	var after_xp: int = max(0, before_xp + xp_delta)
	var before_level := int(character_state.get("level", 1))
	var after_level := before_level
	for threshold in level_thresholds:
		if after_xp >= int(threshold.get("xp", 0)):
			after_level = int(max(after_level, int(threshold.get("level", after_level))))
	return {
		"character_id": character_state.get("character_id", "unknown_character"),
		"before_level": before_level,
		"after_level_candidate": after_level,
		"before_experience": before_xp,
		"after_experience_candidate": after_xp,
		"requires_validation": character_state.get("authority_classification", "local_only") != "local_only"
	}
