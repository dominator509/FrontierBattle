extends RefCounted
class_name Phase11SkillTreeModel20260521

static func can_unlock_skill(skill_definition: Dictionary, character_state: Dictionary, require_complete_class_spec: bool = false) -> Dictionary:
	var skill_id := String(skill_definition.get("skill_id", skill_definition.get("skillId", "unknown_skill")))
	var level_required := int(skill_definition.get("level_required", skill_definition.get("levelRequired", 1)))
	var point_cost := int(skill_definition.get("skill_point_cost", skill_definition.get("skillPointCost", 1)))
	var character_level := int(character_state.get("level", 1))
	var available_points := int(character_state.get("skill_points", character_state.get("skillPoints", 0)))
	var learned := _string_array(character_state.get("learned_skills", character_state.get("learnedSkills", [])))
	var prerequisites := _string_array(skill_definition.get("prerequisites", skill_definition.get("prerequisiteSkills", [])))
	var prereq_ok := true
	for prerequisite in prerequisites:
		if not prerequisite in learned:
			prereq_ok = false
	var allowed_trees: Array[String] = []
	var class_value: Variant = character_state.get("class_definition", character_state.get("classDefinition", {}))
	var class_specification_complete := false
	var class_level_ok := true
	var tree_restrictions_declared := false
	if typeof(class_value) == TYPE_DICTIONARY:
		class_specification_complete = bool(class_value.get("specification_complete", false))
		var class_minimum_level := int(class_value.get("minimum_level", class_value.get("minimumLevel", 1)))
		class_level_ok = character_level >= class_minimum_level
		var class_tree_restrictions_declared := bool(class_value.get(
			"skill_tree_restrictions_declared",
			class_value.has("allowed_skill_trees") or class_value.has("allowedSkillTrees")
		))
		if class_tree_restrictions_declared:
			tree_restrictions_declared = true
			allowed_trees = _string_array(class_value.get("allowed_skill_trees", class_value.get("allowedSkillTrees", [])))
		else:
			tree_restrictions_declared = character_state.has("allowed_skill_trees") or character_state.has("allowedSkillTrees")
			allowed_trees = _string_array(character_state.get("allowed_skill_trees", character_state.get("allowedSkillTrees", [])))
	else:
		tree_restrictions_declared = character_state.has("allowed_skill_trees") or character_state.has("allowedSkillTrees")
		allowed_trees = _string_array(character_state.get("allowed_skill_trees", character_state.get("allowedSkillTrees", [])))
	var tree_value: Variant = skill_definition.get("tree_id", skill_definition.get("treeId", ""))
	var tree_value_valid := typeof(tree_value) == TYPE_STRING or typeof(tree_value) == TYPE_STRING_NAME
	var tree_id := String(tree_value) if tree_value_valid else ""
	var tree_missing := tree_id.strip_edges().is_empty()
	var tree_ok := tree_value_valid and (not tree_restrictions_declared or (not tree_missing and tree_id in allowed_trees))
	var allowed_classes := _string_array(skill_definition.get("allowed_classes", skill_definition.get("allowedClasses", skill_definition.get("classIds", []))))
	var class_id := String(character_state.get("class_id", character_state.get("classId", "")))
	var class_ok := allowed_classes.is_empty() or class_id in allowed_classes
	var allowed_species := _string_array(skill_definition.get("allowed_species", skill_definition.get("allowedSpecies", skill_definition.get("speciesIds", []))))
	var species_id := String(character_state.get("species_id", character_state.get("speciesId", "")))
	var species_ok := allowed_species.is_empty() or species_id in allowed_species
	var required_factions := _string_array(skill_definition.get("required_factions", skill_definition.get("requiredFactions", [])))
	var faction_id := String(character_state.get("faction_id", character_state.get("factionId", "")))
	var faction_ok := required_factions.is_empty() or faction_id in required_factions
	var required_equipment := _string_array(skill_definition.get("required_equipment_tags", skill_definition.get("requiredEquipmentTags", [])))
	var equipment_tags := _string_array(character_state.get("equipment_tags", character_state.get("equipmentTags", [])))
	var equipment_ok := true
	for required_tag in required_equipment:
		if not required_tag in equipment_tags:
			equipment_ok = false
	var required_legality_tags := _string_array(skill_definition.get("required_legality_tags", skill_definition.get("requiredLegalityTags", skill_definition.get("legalityTags", []))))
	var allowed_legality_tags := _string_array(character_state.get("legality_tags", character_state.get("legalityTags", [])))
	var legality_ok := true
	for required_tag in required_legality_tags:
		if not required_tag in allowed_legality_tags:
			legality_ok = false
	var legal_rulesets := _string_array(skill_definition.get("legal_rulesets", skill_definition.get("legalRulesets", [])))
	var ruleset_version := String(character_state.get("ruleset_version", character_state.get("rulesetVersion", "")))
	var ruleset_ok := bool(skill_definition.get("ruleset_legal", skill_definition.get("rulesetLegal", true)))
	if not legal_rulesets.is_empty():
		ruleset_ok = ruleset_ok and ruleset_version in legal_rulesets
	var already_learned := skill_id in learned
	var level_ok := level_required >= 1 and character_level >= level_required
	var points_ok := point_cost >= 0 and available_points >= point_cost
	var errors: Array[String] = []
	if require_complete_class_spec and not class_specification_complete:
		errors.append("class_specification_incomplete")
	if not class_level_ok:
		errors.append("class_level_requirement_not_met")
	if level_required < 1:
		errors.append("invalid_skill_level_requirement")
	if point_cost < 0:
		errors.append("invalid_skill_point_cost")
	if not level_ok:
		errors.append("level_requirement_not_met")
	if not points_ok:
		errors.append("insufficient_skill_points")
	if not prereq_ok:
		errors.append("skill_prerequisite_missing")
	if already_learned:
		errors.append("skill_already_learned")
	if not tree_value_valid:
		errors.append("skill_tree_id_invalid")
	elif tree_restrictions_declared and tree_missing:
		errors.append("skill_tree_required")
	elif not tree_ok:
		errors.append("skill_tree_not_allowed:" + tree_id)
	if not class_ok:
		errors.append("skill_class_not_allowed:" + class_id)
	if not species_ok:
		errors.append("skill_species_not_allowed:" + species_id)
	if not faction_ok:
		errors.append("skill_faction_requirement_not_met")
	if not equipment_ok:
		errors.append("skill_equipment_requirement_not_met")
	if not legality_ok:
		errors.append("skill_legality_tags_not_met")
	if not ruleset_ok:
		errors.append("skill_ruleset_not_legal")
	return {
		"skill_id": skill_id,
		"can_unlock": errors.is_empty(),
		"level_ok": level_ok,
		"points_ok": points_ok,
		"prerequisites_ok": prereq_ok,
		"already_learned": already_learned,
		"tree_compatibility_ok": tree_ok,
		"class_compatibility_ok": class_ok,
		"class_specification_complete": class_specification_complete,
		"class_level_ok": class_level_ok,
		"species_compatibility_ok": species_ok,
		"faction_compatibility_ok": faction_ok,
		"equipment_requirements_ok": equipment_ok,
		"ruleset_legal": ruleset_ok,
		"errors": errors,
		"skill_points_remaining_candidate": max(0, available_points - point_cost) if errors.is_empty() else max(0, available_points),
		"requires_validation": String(character_state.get("authority_classification", character_state.get("authorityClassification", "local_only"))) != "local_only"
	}

static func _string_array(value: Variant) -> Array[String]:
	var result: Array[String] = []
	if typeof(value) != TYPE_ARRAY:
		return result
	for entry in value:
		if typeof(entry) == TYPE_STRING:
			result.append(String(entry))
	return result
