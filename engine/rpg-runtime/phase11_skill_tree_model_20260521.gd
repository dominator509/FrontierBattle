extends RefCounted
class_name Phase11SkillTreeModel20260521

static func can_unlock_skill(skill_definition: Dictionary, character_state: Dictionary) -> Dictionary:
	var level_ok := int(character_state.get("level", 1)) >= int(skill_definition.get("level_required", 1))
	var points_ok := int(character_state.get("skill_points", 0)) >= int(skill_definition.get("skill_point_cost", 1))
	var learned: Array = []
	for skill_id in character_state.get("learned_skills", []):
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
