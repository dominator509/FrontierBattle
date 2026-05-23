extends RefCounted
class_name Phase11BuildValidator20260521

static func validate_build(character_state: Dictionary, class_definition: Dictionary, species_definition: Dictionary, equipped_items: Array, skill_defs: Array) -> Dictionary:
	var errors: Array[String] = []
	if character_state.get("species_id", "") != species_definition.get("species_id", ""):
		errors.append("species_definition_mismatch")
	if character_state.get("class_id", "") != class_definition.get("class_id", ""):
		errors.append("class_definition_mismatch")
	for skill in skill_defs:
		var tree_id := String(skill.get("tree_id", ""))
		if not tree_id in class_definition.get("allowed_skill_trees", []):
			errors.append("skill_tree_not_allowed:" + tree_id)
	return {"legal": errors.is_empty(), "errors": errors, "ruleset_version": character_state.get("ruleset_version", "unknown")}
