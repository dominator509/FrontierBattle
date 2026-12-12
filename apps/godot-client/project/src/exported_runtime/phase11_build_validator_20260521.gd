extends RefCounted
class_name Phase11BuildValidator20260521

const SpeciesModel = preload("res://src/exported_runtime/phase11_species_trait_model_20260521.gd")
const StatModel = preload("res://src/exported_runtime/phase11_stat_block_20260521.gd")
const EquipmentModel = preload("res://src/exported_runtime/phase11_equipment_slot_model_20260521.gd")

static func validate_build(character_state: Dictionary, class_definition: Dictionary, species_definition: Dictionary, equipped_items: Array, skill_defs: Array, require_complete_class_spec: bool = false, physical_species_definition: Dictionary = {}) -> Dictionary:
	var errors: Array[String] = []
	var review_required_tags: Array[String] = []
	var character_species_id := _canonical_species_id(_read_string(character_state, "species_id", "speciesId"))
	var definition_species_id := _canonical_species_id(_read_string(species_definition, "species_id", "speciesId"))
	var character_class_id := _read_string(character_state, "class_id", "classId").strip_edges().to_lower()
	var definition_class_id := _read_string(class_definition, "class_id", "classId").strip_edges().to_lower()
	var class_specification_complete := bool(class_definition.get("specification_complete", false))
	var character_level_value: Variant = character_state.get("level", character_state.get("characterLevel", 1))
	var class_minimum_value: Variant = class_definition.get("minimum_level", class_definition.get("minimumLevel", 1))
	var levels_valid := _valid_level(character_level_value) and _valid_level(class_minimum_value)
	if not _valid_level(character_level_value):
		_append_unique(errors, "character_level_invalid")
	if not _valid_level(class_minimum_value):
		_append_unique(errors, "class_minimum_level_invalid")
	var character_level := int(character_level_value) if _valid_level(character_level_value) else 0
	var class_minimum_level := int(class_minimum_value) if _valid_level(class_minimum_value) else 0
	if character_species_id.is_empty():
		_append_unique(errors, "species_id_required")
	if definition_species_id.is_empty():
		_append_unique(errors, "species_definition_id_required")
	if character_class_id.is_empty():
		_append_unique(errors, "class_id_required")
	if definition_class_id.is_empty():
		_append_unique(errors, "class_definition_id_required")
	var species_class_compatibility := {"allowed": true, "compatibility_declared": false, "review_required": false, "errors": []}
	if character_species_id != definition_species_id:
		_append_unique(errors, "species_definition_mismatch")
	if character_class_id != definition_class_id:
		_append_unique(errors, "class_definition_mismatch")
	if not definition_species_id.is_empty():
		if SpeciesModel == null:
			_append_unique(errors, "species_engine_unavailable")
		else:
			species_class_compatibility = SpeciesModel.check_class_compatibility(species_definition, character_class_id)
			for compatibility_error in species_class_compatibility.get("errors", []):
				_append_unique(errors, String(compatibility_error))
	var species_profile_kind := String(species_definition.get("profile_kind", species_definition.get("profileKind", "")))
	var species_equipment_value: Variant = species_definition.get("equipment_compatibility", species_definition.get("equipmentCompatibility", {}))
	var species_equipment: Dictionary = species_equipment_value if typeof(species_equipment_value) == TYPE_DICTIONARY else {}
	var inherits_physical_equipment := bool(species_equipment.get("inherit_physical_species_compatibility", species_equipment.get("inheritPhysicalSpeciesCompatibility", species_equipment.get("inherit_physical_species_slots", species_equipment.get("inheritPhysicalSpeciesSlots", false)))))
	if species_profile_kind == "soul_overlay_species" or inherits_physical_equipment:
		var origin_selection_value: Variant = character_state.get("origin_selection", character_state.get("originSelection", {}))
		var origin_selection: Dictionary = origin_selection_value if typeof(origin_selection_value) == TYPE_DICTIONARY else {}
		var physical_species_id := _read_string(character_state, "physical_species_id", "physicalSpeciesId")
		if physical_species_id.is_empty():
			physical_species_id = _read_string(origin_selection, "physical_species_id", "physicalSpeciesId")
		physical_species_id = _canonical_species_id(physical_species_id)
		var physical_definition_id := _canonical_species_id(_read_string(physical_species_definition, "species_id", "speciesId"))
		if physical_species_id.is_empty():
			_append_unique(errors, "physical_species_required_for_starseed_overlay")
		elif physical_species_definition.is_empty():
			_append_unique(errors, "physical_species_definition_required")
		elif physical_definition_id != physical_species_id:
			_append_unique(errors, "physical_species_definition_mismatch")
		elif physical_definition_id == "starseed" or String(physical_species_definition.get("profile_kind", physical_species_definition.get("profileKind", ""))) == "soul_overlay_species":
			_append_unique(errors, "physical_species_must_be_incarnated_species")
		elif not bool(physical_species_definition.get("playable", false)):
			_append_unique(errors, "physical_species_not_playable")
	var faction_context_tags := _string_array(character_state.get("faction_tags", character_state.get("factionTags", [])))
	var law_context_tags := _string_array(character_state.get("law_tags", character_state.get("lawTags", [])))
	var faction_id := _read_string(character_state, "faction_id", "factionId")
	var law_status := _read_string(character_state, "law_status", "lawStatus")
	if not faction_id.is_empty() and not faction_id in faction_context_tags:
		faction_context_tags.append(faction_id)
	if not law_status.is_empty() and not law_status in law_context_tags:
		law_context_tags.append(law_status)
	var faction_law_preview: Dictionary = {"review_required": true, "errors": ["species_engine_unavailable"]}
	if SpeciesModel != null:
		faction_law_preview = SpeciesModel.preview_faction_law_implications(
			species_definition,
			faction_context_tags,
			law_context_tags
		)
	if require_complete_class_spec and not class_specification_complete:
		_append_unique(errors, "class_specification_incomplete")
	if levels_valid and character_level < class_minimum_level:
		_append_unique(errors, "class_level_requirement_not_met")
	if species_definition.has("playable") and not bool(species_definition.get("playable", false)):
		_append_unique(errors, "species_not_playable")

	var stat_block_value: Variant = character_state.get("stat_block", character_state.get("statBlock", null))
	var stat_preview: Dictionary = {}
	var stat_block_valid := true
	if typeof(stat_block_value) != TYPE_NIL:
		if typeof(stat_block_value) != TYPE_DICTIONARY:
			stat_block_valid = false
			_append_unique(errors, "stat_block_must_be_object")
		else:
			if StatModel == null:
				stat_block_valid = false
				_append_unique(errors, "stat_engine_unavailable")
			else:
				var stat_validation: Dictionary = StatModel.validate_stat_block(stat_block_value)
				stat_block_valid = bool(stat_validation.get("valid", false))
				if not stat_block_valid:
					for stat_error in stat_validation.get("errors", []):
						_append_unique(errors, "invalid_stat_block:" + String(stat_error))
				else:
					stat_preview = StatModel.normalized(stat_block_value)

	var equipment_policy := _species_equipment_policy(species_definition, physical_species_definition)
	for policy_error in equipment_policy.get("inheritance_errors", []):
		_append_unique(errors, String(policy_error))
	if not _valid_equipment_tags(character_state, ["equipment_tags", "equipmentTags"]):
		_append_unique(errors, "equipment_tags_invalid")
	var equipment_tags := _collect_equipment_tags(character_state, equipped_items)
	var class_allowed_equipment_tags := _string_array(class_definition.get("allowed_equipment_tags", class_definition.get("allowedEquipmentTags", [])))
	var class_tag_restrictions_declared := bool(class_definition.get(
		"equipment_tag_permissions_declared",
		class_definition.has("allowed_equipment_tags") or class_definition.has("allowedEquipmentTags")
	))
	for tag in equipment_tags:
		if class_tag_restrictions_declared and not tag in class_allowed_equipment_tags:
			_append_unique(errors, "class_equipment_tag_not_allowed:" + tag)
		if tag in equipment_policy.get("restricted_tags", []):
			_append_unique(errors, "equipment_tag_restricted:" + tag)
		elif not equipment_policy.get("allowed_tags", []).is_empty() and not tag in equipment_policy.get("allowed_tags", []):
			_append_unique(errors, "equipment_tag_not_allowed:" + tag)
		if tag in equipment_policy.get("review_required_tags", []):
			if not tag in review_required_tags:
				review_required_tags.append(tag)

	var class_permissions := _string_array(class_definition.get("equipment_slot_permissions", class_definition.get("equipmentSlotPermissions", class_definition.get("equipment_permissions", class_definition.get("equipmentPermissions", [])))))
	var class_slot_restrictions_declared := bool(class_definition.get(
		"equipment_slot_permissions_declared",
		class_definition.has("equipment_slot_permissions") or class_definition.has("equipmentSlotPermissions") or class_definition.has("equipment_permissions") or class_definition.has("equipmentPermissions")
	))
	var species_allowed_slots := _string_array(equipment_policy.get("allowed_slots", []))
	var species_restricted_slots := _string_array(equipment_policy.get("restricted_slots", []))
	var species_slot_restrictions_declared := not species_allowed_slots.is_empty() or not species_restricted_slots.is_empty()
	var occupied_slots := {}
	for item in equipped_items:
		if typeof(item) == TYPE_STRING:
			if String(item).strip_edges().is_empty():
				_append_unique(errors, "equipment_tag_empty")
			continue
		if typeof(item) != TYPE_DICTIONARY:
			_append_unique(errors, "equipment_entry_invalid")
			continue
		if not _valid_equipment_tags(item, ["equipment_tags", "equipmentTags", "tags"]):
			_append_unique(errors, "equipment_tags_invalid")
		for single_key in ["equipment_tag", "equipmentTag", "tag"]:
			if item.has(single_key) and typeof(item[single_key]) != TYPE_STRING:
				_append_unique(errors, "equipment_tags_invalid")
		for definition_key in ["item_definition", "itemDefinition"]:
			if item.has(definition_key) and (typeof(item[definition_key]) != TYPE_DICTIONARY or not _valid_equipment_tags(item[definition_key], ["equipment_tags", "equipmentTags", "tags"])):
				_append_unique(errors, "equipment_tags_invalid")
		var slot_value: Variant = item.get("slot", item.get("slotId", item.get("slot_id", "")))
		if typeof(slot_value) != TYPE_STRING and typeof(slot_value) != TYPE_STRING_NAME:
			_append_unique(errors, "equipment_slot_not_string")
			continue
		var equipment_slot := String(slot_value)
		if equipment_slot.is_empty():
			_append_unique(errors, "equipment_slot_missing")
		elif not EquipmentModel.is_known_slot(equipment_slot):
			_append_unique(errors, "equipment_slot_invalid:" + equipment_slot)
		elif occupied_slots.has(equipment_slot):
			_append_unique(errors, "equipment_slot_occupied:" + equipment_slot)
		else:
			occupied_slots[equipment_slot] = true
		if class_slot_restrictions_declared:
			if EquipmentModel == null:
				_append_unique(errors, "equipment_slot_engine_unavailable")
			else:
				var slot_validation: Dictionary = EquipmentModel.validate_equipment_slot(item, class_permissions)
				for slot_error in slot_validation.get("errors", []):
					if String(slot_error).begins_with("missing_slot"):
						_append_unique(errors, "class_equipment_slot_missing")
					elif String(slot_error).begins_with("unknown_slot:"):
						_append_unique(errors, "class_equipment_slot_invalid:" + equipment_slot)
					else:
						_append_unique(errors, "class_equipment_slot_not_allowed:" + equipment_slot)
		if species_slot_restrictions_declared:
			if SpeciesModel == null:
				_append_unique(errors, "species_engine_unavailable")
			else:
				var species_slot_result: Dictionary = SpeciesModel.check_equipment_slot(species_definition, equipment_slot, physical_species_definition)
				for species_slot_error in species_slot_result.get("errors", []):
					var error_text := String(species_slot_error)
					if error_text.begins_with("physical_species_"):
						_append_unique(errors, error_text)
					elif error_text.begins_with("equipment_slot_unknown:"):
						_append_unique(errors, "species_equipment_slot_invalid:" + equipment_slot)
					elif error_text.begins_with("equipment_slot_restricted:"):
						_append_unique(errors, "species_equipment_slot_restricted:" + equipment_slot)
					else:
						_append_unique(errors, "species_equipment_slot_not_allowed:" + equipment_slot)

	var allowed_skill_trees := _string_array(class_definition.get("allowed_skill_trees", class_definition.get("allowedSkillTrees", [])))
	var tree_restrictions_declared := bool(class_definition.get(
		"skill_tree_restrictions_declared",
		class_definition.has("allowed_skill_trees") or class_definition.has("allowedSkillTrees")
	))
	for skill in skill_defs:
		var tree_id := ""
		if typeof(skill) == TYPE_STRING or typeof(skill) == TYPE_STRING_NAME:
			tree_id = String(skill)
		elif typeof(skill) == TYPE_DICTIONARY:
			tree_id = _read_string(skill, "tree_id", "treeId")
		else:
			_append_unique(errors, "skill_entry_invalid")
			continue
		if tree_id.strip_edges().is_empty():
			_append_unique(errors, "skill_tree_id_required")
			continue
		if tree_restrictions_declared and not tree_id in allowed_skill_trees:
			_append_unique(errors, "skill_tree_not_allowed:" + tree_id)

	var authority_classification := String(character_state.get("authority_classification", character_state.get("authorityClassification", "local_only")))
	var profile_reviews := _string_array(species_definition.get("review_requirements", species_definition.get("reviewRequirements", [])))
	var requires_validation := authority_classification != "local_only" or not review_required_tags.is_empty() or not profile_reviews.is_empty() or bool(species_class_compatibility.get("review_required", false)) or bool(faction_law_preview.get("review_required", true)) or (require_complete_class_spec and not class_specification_complete)
	return {
		"legal": errors.is_empty(),
		"errors": errors,
		"ruleset_version": character_state.get("ruleset_version", character_state.get("rulesetVersion", "unknown")),
		"stat_block_valid": stat_block_valid,
		"stat_block_preview": stat_preview,
		"class_specification_complete": class_specification_complete,
		"class_level_ok": levels_valid and character_level >= class_minimum_level,
		"species_class_compatibility": species_class_compatibility,
		"species_faction_law_preview": faction_law_preview,
		"equipment_review_required_tags": review_required_tags,
		"requires_validation": requires_validation,
		"official_rewards_allowed": false
	}

static func _species_equipment_policy(species_definition: Dictionary, physical_species_definition: Dictionary = {}) -> Dictionary:
	var compatibility: Variant = species_definition.get("equipment_compatibility", species_definition.get("equipmentCompatibility", []))
	var allowed_value: Variant = species_definition.get("allowed_equipment_tags", species_definition.get("allowedEquipmentTags", []))
	var restricted_value: Variant = species_definition.get("restricted_equipment_tags", species_definition.get("restrictedEquipmentTags", []))
	var review_value: Variant = species_definition.get("review_required_equipment_tags", species_definition.get("reviewRequiredEquipmentTags", []))
	var allowed_slots_value: Variant = species_definition.get("allowed_equipment_slots", species_definition.get("allowedEquipmentSlots", []))
	var restricted_slots_value: Variant = species_definition.get("restricted_equipment_slots", species_definition.get("restrictedEquipmentSlots", []))
	var inherits_physical_slots := false
	if typeof(compatibility) == TYPE_ARRAY:
		allowed_value = compatibility
	elif typeof(compatibility) == TYPE_DICTIONARY:
		allowed_value = compatibility.get("allowed_tags", compatibility.get("allowedTags", allowed_value))
		restricted_value = compatibility.get("restricted_tags", compatibility.get("restrictedTags", restricted_value))
		review_value = compatibility.get("review_required_tags", compatibility.get("reviewRequiredTags", review_value))
		allowed_slots_value = compatibility.get("allowed_slots", compatibility.get("allowedSlots", allowed_slots_value))
		restricted_slots_value = compatibility.get("restricted_slots", compatibility.get("restrictedSlots", restricted_slots_value))
		inherits_physical_slots = bool(compatibility.get("inherit_physical_species_compatibility", compatibility.get("inheritPhysicalSpeciesCompatibility", compatibility.get("inherit_physical_species_slots", compatibility.get("inheritPhysicalSpeciesSlots", false)))))
	var allowed_tags := _string_array(allowed_value)
	var restricted_tags := _string_array(restricted_value)
	var review_required_tags := _string_array(review_value)
	var allowed_slots := _string_array(allowed_slots_value)
	var restricted_slots := _string_array(restricted_slots_value)
	var inheritance_errors: Array[String] = []
	var physical_allowed_slots: Array[String] = []
	var physical_restricted_slots: Array[String] = []
	if inherits_physical_slots:
		if physical_species_definition.is_empty():
			inheritance_errors.append("physical_species_required_for_starseed_overlay")
		elif _canonical_species_id(_read_string(physical_species_definition, "species_id", "speciesId")) == "starseed" or String(physical_species_definition.get("profile_kind", physical_species_definition.get("profileKind", ""))) == "soul_overlay_species":
			inheritance_errors.append("physical_species_must_be_incarnated_species")
		else:
			var physical_policy := _species_equipment_policy(physical_species_definition)
			var physical_allowed_tags := _string_array(physical_policy.get("allowed_tags", []))
			var physical_restricted_tags := _string_array(physical_policy.get("restricted_tags", []))
			var physical_review_tags := _string_array(physical_policy.get("review_required_tags", []))
			physical_allowed_slots = _string_array(physical_policy.get("allowed_slots", []))
			physical_restricted_slots = _string_array(physical_policy.get("restricted_slots", []))
			if not physical_allowed_tags.is_empty():
				allowed_tags = physical_allowed_tags.duplicate()
				for overlay_tag in _string_array(allowed_value):
					if overlay_tag != "physical_species_allowed":
						_append_unique(allowed_tags, overlay_tag)
			else:
				allowed_tags.clear()
			for physical_tag in physical_restricted_tags:
				_append_unique(restricted_tags, physical_tag)
			for physical_tag in physical_review_tags:
				_append_unique(review_required_tags, physical_tag)
		if not physical_allowed_slots.is_empty():
			if allowed_slots.is_empty():
				allowed_slots = physical_allowed_slots.duplicate()
			else:
				var intersected_slots: Array[String] = []
				for physical_slot in physical_allowed_slots:
					if physical_slot in allowed_slots:
						intersected_slots.append(physical_slot)
				allowed_slots = intersected_slots
		for physical_slot in physical_restricted_slots:
			_append_unique(restricted_slots, physical_slot)
	return {
		"allowed_tags": allowed_tags,
		"restricted_tags": restricted_tags,
		"review_required_tags": review_required_tags,
		"allowed_slots": allowed_slots,
		"restricted_slots": restricted_slots,
		"inheritance_errors": inheritance_errors
	}

static func _valid_equipment_tags(source: Dictionary, keys: Array) -> bool:
	for key in keys:
		if not source.has(key):
			continue
		if typeof(source[key]) != TYPE_ARRAY:
			return false
		for tag in source[key]:
			if typeof(tag) != TYPE_STRING or String(tag).strip_edges().is_empty():
				return false
	return true

static func _collect_equipment_tags(character_state: Dictionary, equipped_items: Array) -> Array[String]:
	var tags: Array[String] = []
	for tag in _string_array(character_state.get("equipment_tags", character_state.get("equipmentTags", []))):
		if not tag in tags:
			tags.append(tag)
	for item in equipped_items:
		if typeof(item) == TYPE_STRING:
			if not String(item) in tags:
				tags.append(String(item))
			continue
		if typeof(item) != TYPE_DICTIONARY:
			continue
		var item_tags := _string_array(item.get("equipment_tags", item.get("equipmentTags", item.get("tags", []))))
		var single_tag := _read_string(item, "equipment_tag", "equipmentTag")
		if single_tag.is_empty():
			single_tag = _read_string(item, "tag", "tag")
		if not single_tag.is_empty():
			item_tags.append(single_tag)
		var definition_value: Variant = item.get("item_definition", item.get("itemDefinition", {}))
		if typeof(definition_value) == TYPE_DICTIONARY:
			for nested_tag in _string_array(definition_value.get("equipment_tags", definition_value.get("equipmentTags", definition_value.get("tags", [])))):
				item_tags.append(nested_tag)
		for tag in item_tags:
			if not tag in tags:
				tags.append(tag)
	return tags

static func _canonical_species_id(species_id: String) -> String:
	var normalized := species_id.strip_edges().to_lower()
	return "human_terran" if normalized == "human_terran_baseline" else normalized

static func _read_string(source: Dictionary, snake_key: String, camel_key: String) -> String:
	var value: Variant = source.get(snake_key, source.get(camel_key, ""))
	return String(value) if typeof(value) == TYPE_STRING or typeof(value) == TYPE_STRING_NAME else ""

static func _valid_level(value: Variant) -> bool:
	if typeof(value) != TYPE_INT and typeof(value) != TYPE_FLOAT:
		return false
	var number := float(value)
	return is_finite(number) and number >= 1.0 and number <= 2147483647.0 and float(int(number)) == number

static func _string_array(value: Variant) -> Array[String]:
	var result: Array[String] = []
	if typeof(value) != TYPE_ARRAY:
		return result
	for entry in value:
		if typeof(entry) == TYPE_STRING:
			result.append(String(entry))
	return result

static func _append_unique(errors: Array[String], error: String) -> void:
	if not error in errors:
		errors.append(error)
