extends RefCounted
class_name Phase11ClassArchetypeModel20260521

const StatModel = preload("res://src/exported_runtime/phase11_stat_block_20260521.gd")
const SlotModel = preload("res://src/exported_runtime/phase11_equipment_slot_model_20260521.gd")

static func make_class_definition(
	class_id: String,
	role_tags: Array[String],
	allowed_skill_trees: Array[String],
	equipment_permissions: Array[String],
	stat_tendencies: Dictionary = {},
	minimum_level: int = 1,
	prerequisites: Array = [],
	legality_tags: Array = [],
	balance_budget_ref: String = ""
) -> Dictionary:
	var definition := {
		"class_id": class_id.strip_edges().to_lower(),
		"role_tags": role_tags.duplicate(),
		"allowed_skill_trees": allowed_skill_trees.duplicate(),
		"equipment_slot_permissions": equipment_permissions.duplicate(),
		"equipment_permissions": equipment_permissions.duplicate(),
		"stat_tendencies": stat_tendencies.duplicate(true),
		"minimum_level": max(1, minimum_level),
		"prerequisites": prerequisites.duplicate(true),
		"legality_tags": _string_array(legality_tags),
		"balance_budget_ref": balance_budget_ref,
		"skill_tree_restrictions_declared": true,
		"skill_tree_restrictions_valid": _is_string_array(allowed_skill_trees),
		"equipment_slot_permissions_declared": true,
		"equipment_slot_permissions_valid": _valid_equipment_slot_permissions(equipment_permissions),
		"equipment_permissions_declared": true,
		"equipment_tag_permissions_declared": false,
		"equipment_tag_permissions_valid": true,
		"stat_tendencies_declared": true,
		"stat_tendencies_valid": _valid_stat_tendencies(stat_tendencies),
		"minimum_level_declared": true,
		"minimum_level_valid": true,
		"prerequisites_declared": true,
		"prerequisites_valid": true,
		"legality_tags_declared": true,
		"legality_tags_valid": true,
		"balance_budget_ref_declared": true,
		"balance_budget_ref_valid": not balance_budget_ref.strip_edges().is_empty(),
		"manifest_driven": true,
		"clean_room": true
	}
	definition["specification_gaps"] = _specification_gaps(definition)
	definition["specification_complete"] = definition["specification_gaps"].is_empty()
	return definition

static func normalize_manifest_definition(definition: Dictionary) -> Dictionary:
	var tendency_value: Variant = definition.get("statTendencies", definition.get("stat_tendencies", {}))
	var tendencies: Dictionary = tendency_value.duplicate(true) if typeof(tendency_value) == TYPE_DICTIONARY else {}
	var role_value: Variant = definition.get("roleTags", definition.get("role_tags", definition.get("role", [])))
	var roles := _string_array(role_value)
	if typeof(role_value) == TYPE_STRING and not String(role_value).is_empty():
		roles.append(String(role_value))
	var tree_restrictions_declared := definition.has("allowedSkillTrees") or definition.has("allowed_skill_trees")
	var equipment_slot_permissions_declared := definition.has("equipmentSlotPermissions") or definition.has("equipment_slot_permissions") or definition.has("equipmentPermissions") or definition.has("equipment_permissions")
	var equipment_tag_permissions_declared := definition.has("allowedEquipmentTags") or definition.has("allowed_equipment_tags")
	var stat_tendencies_declared := definition.has("statTendencies") or definition.has("stat_tendencies")
	var minimum_level_declared := definition.has("minimumLevel") or definition.has("minimum_level")
	var prerequisites_declared := definition.has("prerequisites")
	var legality_tags_declared := definition.has("legalityTags") or definition.has("legality_tags")
	var tree_value: Variant = definition.get("allowedSkillTrees", definition.get("allowed_skill_trees", []))
	var slot_permissions_value: Variant = definition.get("equipmentSlotPermissions", definition.get("equipment_slot_permissions", definition.get("equipmentPermissions", definition.get("equipment_permissions", []))))
	var tag_permissions_value: Variant = definition.get("allowedEquipmentTags", definition.get("allowed_equipment_tags", []))
	var minimum_level_value: Variant = definition.get("minimumLevel", definition.get("minimum_level", 1))
	var prerequisites_value: Variant = definition.get("prerequisites", [])
	var legality_tags_value: Variant = definition.get("legalityTags", definition.get("legality_tags", []))
	var balance_budget_ref_value: Variant = definition.get("balanceBudgetRef", definition.get("balance_budget_ref", ""))
	var balance_budget_ref := String(balance_budget_ref_value).strip_edges()
	var tree_restrictions_valid := _is_string_array(tree_value)
	var equipment_slot_permissions_valid := _valid_equipment_slot_permissions(slot_permissions_value)
	var equipment_tag_permissions_valid := _is_string_array(tag_permissions_value)
	var stat_tendencies_valid := _valid_stat_tendencies(tendency_value)
	var minimum_level_valid := _is_positive_integer(minimum_level_value)
	var prerequisites_valid := typeof(prerequisites_value) == TYPE_ARRAY
	var legality_tags_valid := _is_string_array(legality_tags_value)
	var balance_budget_ref_valid := typeof(balance_budget_ref_value) == TYPE_STRING and not balance_budget_ref.is_empty()
	var specification_metadata := {
		"skill_tree_restrictions_declared": tree_restrictions_declared,
		"skill_tree_restrictions_valid": tree_restrictions_valid,
		"equipment_slot_permissions_declared": equipment_slot_permissions_declared,
		"equipment_slot_permissions_valid": equipment_slot_permissions_valid,
		"equipment_tag_permissions_declared": equipment_tag_permissions_declared,
		"equipment_tag_permissions_valid": equipment_tag_permissions_valid,
		"stat_tendencies_declared": stat_tendencies_declared,
		"stat_tendencies_valid": stat_tendencies_valid,
		"minimum_level_declared": minimum_level_declared,
		"minimum_level_valid": minimum_level_valid,
		"prerequisites_declared": prerequisites_declared,
		"prerequisites_valid": prerequisites_valid,
		"legality_tags_declared": legality_tags_declared,
		"legality_tags_valid": legality_tags_valid,
		"balance_budget_ref_declared": definition.has("balanceBudgetRef") or definition.has("balance_budget_ref"),
		"balance_budget_ref_valid": balance_budget_ref_valid
	}
	return {
		"class_id": String(definition.get("classId", definition.get("class_id", definition.get("id", "")))).strip_edges().to_lower(),
		"display_name": String(definition.get("displayName", definition.get("display_name", ""))),
		"role_tags": roles,
		"stat_tendencies": tendencies,
		"allowed_skill_trees": _string_array(definition.get("allowedSkillTrees", definition.get("allowed_skill_trees", []))),
		"equipment_slot_permissions": _string_array(definition.get("equipmentSlotPermissions", definition.get("equipment_slot_permissions", definition.get("equipmentPermissions", definition.get("equipment_permissions", []))))),
		"equipment_permissions": _string_array(definition.get("equipmentSlotPermissions", definition.get("equipment_slot_permissions", definition.get("equipmentPermissions", definition.get("equipment_permissions", []))))),
		"allowed_equipment_tags": _string_array(definition.get("allowedEquipmentTags", definition.get("allowed_equipment_tags", []))),
		"minimum_level": max(1, int(definition.get("minimumLevel", definition.get("minimum_level", 1)))),
		"prerequisites": definition.get("prerequisites", []).duplicate(true) if typeof(definition.get("prerequisites", [])) == TYPE_ARRAY else [],
		"legality_tags": _string_array(definition.get("legalityTags", definition.get("legality_tags", []))),
		"balance_budget_ref": balance_budget_ref,
		"skill_tree_restrictions_declared": tree_restrictions_declared,
		"skill_tree_restrictions_valid": tree_restrictions_valid,
		"equipment_slot_permissions_declared": equipment_slot_permissions_declared,
		"equipment_slot_permissions_valid": equipment_slot_permissions_valid,
		"equipment_permissions_declared": equipment_slot_permissions_declared,
		"equipment_tag_permissions_declared": equipment_tag_permissions_declared,
		"equipment_tag_permissions_valid": equipment_tag_permissions_valid,
		"stat_tendencies_declared": stat_tendencies_declared,
		"stat_tendencies_valid": stat_tendencies_valid,
		"minimum_level_declared": minimum_level_declared,
		"minimum_level_valid": minimum_level_valid,
		"prerequisites_declared": prerequisites_declared,
		"prerequisites_valid": prerequisites_valid,
		"legality_tags_declared": legality_tags_declared,
		"legality_tags_valid": legality_tags_valid,
		"balance_budget_ref_declared": definition.has("balanceBudgetRef") or definition.has("balance_budget_ref"),
		"balance_budget_ref_valid": balance_budget_ref_valid,
		"specification_gaps": _specification_gaps(specification_metadata),
		"specification_complete": _specification_gaps(specification_metadata).is_empty(),
		"manifest_driven": true,
		"clean_room": true
	}

static func validate_class_definition(definition: Dictionary, require_manifest_fields: bool = false) -> Array[String]:
	var errors: Array[String] = []
	var class_id := String(definition.get("class_id", definition.get("classId", definition.get("id", "")))).strip_edges()
	if class_id.is_empty():
		errors.append("class_id_required")
	var role_value: Variant = definition.get("role_tags", definition.get("roleTags", definition.get("role", [])))
	var role_tags := _string_array(role_value)
	if typeof(role_value) == TYPE_STRING and not String(role_value).strip_edges().is_empty():
		role_tags.append(String(role_value))
	if require_manifest_fields:
		if String(definition.get("display_name", definition.get("displayName", ""))).strip_edges().is_empty():
			errors.append("class_display_name_required")
		if role_tags.is_empty():
			errors.append("class_role_tags_required")
	var minimum_level_value: Variant = definition.get("minimum_level", definition.get("minimumLevel", 1))
	if not _is_positive_integer(minimum_level_value):
		errors.append("class_minimum_level_invalid")
	var has_tendencies := definition.has("stat_tendencies") or definition.has("statTendencies")
	if has_tendencies and not _valid_stat_tendencies(definition.get("stat_tendencies", definition.get("statTendencies", {}))):
		errors.append("class_stat_tendencies_invalid")
	var tree_key_present := definition.has("allowed_skill_trees") or definition.has("allowedSkillTrees")
	if tree_key_present and not _is_string_array(definition.get("allowed_skill_trees", definition.get("allowedSkillTrees", []))):
		errors.append("class_allowed_skill_trees_invalid")
	var slot_key_present := definition.has("equipment_slot_permissions") or definition.has("equipmentSlotPermissions") or definition.has("equipment_permissions") or definition.has("equipmentPermissions")
	if slot_key_present and not _valid_equipment_slot_permissions(definition.get("equipment_slot_permissions", definition.get("equipmentSlotPermissions", definition.get("equipment_permissions", definition.get("equipmentPermissions", []))))):
		errors.append("class_equipment_slot_permissions_invalid")
	var tag_key_present := definition.has("allowed_equipment_tags") or definition.has("allowedEquipmentTags")
	if tag_key_present and not _is_string_array(definition.get("allowed_equipment_tags", definition.get("allowedEquipmentTags", []))):
		errors.append("class_equipment_tags_invalid")
	if definition.has("prerequisites") and typeof(definition.get("prerequisites")) != TYPE_ARRAY:
		errors.append("class_prerequisites_must_be_array")
	var legality_key_present := definition.has("legality_tags") or definition.has("legalityTags")
	if legality_key_present and not _is_string_array(definition.get("legality_tags", definition.get("legalityTags", []))):
		errors.append("class_legality_tags_invalid")
	var budget_ref_value: Variant = definition.get("balance_budget_ref", definition.get("balanceBudgetRef", ""))
	if typeof(budget_ref_value) != TYPE_STRING:
		errors.append("class_balance_budget_ref_must_be_string")
	return errors

static func load_catalog_from_manifest(manifest: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	var schema_version := String(manifest.get("schemaVersion", manifest.get("schema_version", "")))
	if schema_version.is_empty():
		errors.append("class_manifest_schema_version_required")
	var balance_budgets_value: Variant = manifest.get("balanceBudgets", manifest.get("balance_budgets", {}))
	var balance_budgets: Dictionary = balance_budgets_value if typeof(balance_budgets_value) == TYPE_DICTIONARY else {}
	if typeof(balance_budgets_value) != TYPE_DICTIONARY:
		errors.append("class_balance_budgets_must_be_object")
	var definitions_value: Variant = manifest.get("classes", manifest.get("archetypes", manifest.get("profiles", [])))
	var class_by_id: Dictionary = {}
	if typeof(definitions_value) != TYPE_ARRAY:
		errors.append("class_manifest_definitions_must_be_array")
	else:
		for raw_definition in definitions_value:
			if typeof(raw_definition) != TYPE_DICTIONARY:
				errors.append("class_manifest_definition_must_be_object")
				continue
			var definition := normalize_manifest_definition(raw_definition)
			var class_id := String(definition.get("class_id", ""))
			for validation_error in validate_class_definition(raw_definition, true):
				errors.append("class_definition:" + class_id + ":" + validation_error)
			if class_id.is_empty():
				continue
			if class_by_id.has(class_id):
				errors.append("duplicate_class_id:" + class_id)
				continue
			class_by_id[class_id] = definition

	var class_ids: Array[String] = []
	for class_id in class_by_id.keys():
		class_ids.append(String(class_id))
	class_ids.sort()
	var incomplete_specs: Array[String] = []
	var specification_gaps_by_id: Dictionary = {}
	for class_id in class_ids:
		var class_definition: Dictionary = class_by_id[class_id]
		var specification_gaps := _specification_gaps(class_definition)
		class_definition["specification_gaps"] = specification_gaps
		class_definition["specification_complete"] = specification_gaps.is_empty()
		class_by_id[class_id] = class_definition
		if not specification_gaps.is_empty():
			incomplete_specs.append(class_id)
			specification_gaps_by_id[class_id] = specification_gaps
	return {
		"valid": errors.is_empty(),
		"errors": errors,
		"classes_by_id": class_by_id,
		"class_ids": class_ids,
		"balance_budgets": balance_budgets,
		"incomplete_specs": incomplete_specs,
		"specification_gaps_by_id": specification_gaps_by_id,
		"specifications_complete": incomplete_specs.is_empty(),
		"manifest_id": String(manifest.get("manifestId", manifest.get("manifest_id", manifest.get("package_id", "")))),
		"schema_version": schema_version,
		"authority": String(manifest.get("authority", "")),
		"canonical_authority": bool(manifest.get("canonicalAuthority", manifest.get("canonical_authority", false))),
		"settlement_authority": bool(manifest.get("settlementAuthority", manifest.get("settlement_authority", false))),
		"client_preview_only": true,
		"official_rewards_allowed": false
	}

static func load_catalog_from_package(canon_package: Dictionary, readiness_manifest: Dictionary = {}) -> Dictionary:
	var canonical_catalog := load_catalog_from_manifest(canon_package)
	if readiness_manifest.is_empty():
		return canonical_catalog
	var errors: Array[String] = []
	for canonical_error in canonical_catalog.get("errors", []):
		errors.append(String(canonical_error))
	var package_id := String(canon_package.get("package_id", canon_package.get("packageId", "")))
	var declared_source := String(readiness_manifest.get("canonClassSource", readiness_manifest.get("canon_class_source", "")))
	if package_id.is_empty() or not declared_source.contains(package_id):
		errors.append("class_readiness_source_mismatch")
	if bool(readiness_manifest.get("canonicalAuthority", readiness_manifest.get("canonical_authority", false))):
		errors.append("class_readiness_manifest_must_be_noncanonical")
	if bool(readiness_manifest.get("settlementAuthority", readiness_manifest.get("settlement_authority", false))):
		errors.append("class_readiness_manifest_cannot_have_settlement_authority")

	var readiness_catalog := load_catalog_from_manifest(readiness_manifest)
	for readiness_error in readiness_catalog.get("errors", []):
		errors.append("class_readiness_manifest:" + String(readiness_error))
	var canonical_classes: Dictionary = canonical_catalog.get("classes_by_id", {})
	var readiness_classes: Dictionary = readiness_catalog.get("classes_by_id", {})
	var readiness_budgets: Dictionary = readiness_catalog.get("balance_budgets", {})
	var canonical_ids: Array = canonical_catalog.get("class_ids", [])
	var readiness_ids: Array = readiness_catalog.get("class_ids", [])
	var classes_by_id: Dictionary = {}
	var incomplete_specs: Array[String] = []
	var specification_gaps_by_id: Dictionary = {}
	for class_id_value in canonical_ids:
		var class_id := String(class_id_value)
		var canonical_definition: Dictionary = canonical_classes.get(class_id, {})
		if not readiness_classes.has(class_id):
			errors.append("class_readiness_profile_missing:" + class_id)
			classes_by_id[class_id] = canonical_definition.duplicate(true)
			continue
		var profile: Dictionary = readiness_classes[class_id]
		if String(profile.get("display_name", "")) != String(canonical_definition.get("display_name", "")):
			errors.append("class_readiness_name_mismatch:" + class_id)
		var canonical_roles := _string_array(canonical_definition.get("role_tags", []))
		var profile_roles := _string_array(profile.get("role_tags", []))
		if not canonical_roles.is_empty() and canonical_roles != profile_roles:
			errors.append("class_readiness_role_mismatch:" + class_id)

		var definition := profile.duplicate(true)
		definition["class_id"] = class_id
		definition["display_name"] = String(canonical_definition.get("display_name", profile.get("display_name", "")))
		definition["role_tags"] = canonical_roles if not canonical_roles.is_empty() else profile_roles
		definition["canonical_class_definition"] = canonical_definition.duplicate(true)
		definition["canon_package_id"] = package_id
		definition["readiness_manifest_id"] = String(readiness_manifest.get("manifestId", readiness_manifest.get("manifest_id", "")))
		definition["readiness_metadata_only"] = true
		definition["client_preview_only"] = true
		definition["official_rewards_allowed"] = false

		var budget_ref := String(definition.get("balance_budget_ref", ""))
		var budget_ref_valid := not budget_ref.is_empty() and readiness_budgets.has(budget_ref)
		if budget_ref.is_empty():
			errors.append("class_balance_budget_reference_required:" + class_id)
		elif not readiness_budgets.has(budget_ref):
			errors.append("class_balance_budget_reference_missing:" + class_id + ":" + budget_ref)
		else:
			var budget_value: Variant = readiness_budgets[budget_ref]
			if typeof(budget_value) != TYPE_DICTIONARY:
				budget_ref_valid = false
				errors.append("class_balance_budget_invalid:" + class_id)
			else:
				var tendency_budget_value: Variant = budget_value.get("statTendencyWeightBudget", budget_value.get("stat_tendency_weight_budget", -1))
				if not _is_positive_or_zero_integer(tendency_budget_value):
					budget_ref_valid = false
					errors.append("class_stat_tendency_budget_invalid:" + class_id)
				elif bool(definition.get("stat_tendencies_valid", false)):
					var tendency_weight_total := 0.0
					var tendencies: Dictionary = definition.get("stat_tendencies", {})
					for tendency_value in tendencies.values():
						tendency_weight_total += abs(float(tendency_value))
					if tendency_weight_total > float(tendency_budget_value):
						budget_ref_valid = false
						errors.append("class_stat_tendency_budget_exceeded:" + class_id)
				definition["balance_budget"] = budget_value.duplicate(true)
		definition["balance_budget_ref_valid"] = budget_ref_valid
		var specification_gaps := _specification_gaps(definition)
		definition["specification_gaps"] = specification_gaps
		definition["specification_complete"] = specification_gaps.is_empty()
		classes_by_id[class_id] = definition
		if not specification_gaps.is_empty():
			incomplete_specs.append(class_id)
			specification_gaps_by_id[class_id] = specification_gaps

	for readiness_id_value in readiness_ids:
		var readiness_id := String(readiness_id_value)
		if not canonical_classes.has(readiness_id):
			errors.append("class_readiness_profile_without_class:" + readiness_id)

	return {
		"valid": errors.is_empty(),
		"errors": errors,
		"classes_by_id": classes_by_id,
		"class_ids": canonical_ids.duplicate(true),
		"balance_budgets": readiness_budgets.duplicate(true),
		"incomplete_specs": incomplete_specs,
		"specification_gaps_by_id": specification_gaps_by_id,
		"specifications_complete": incomplete_specs.is_empty(),
		"manifest_id": String(readiness_manifest.get("manifestId", readiness_manifest.get("manifest_id", ""))),
		"canonical_package_id": package_id,
		"schema_version": String(readiness_manifest.get("schemaVersion", readiness_manifest.get("schema_version", ""))),
		"authority": String(readiness_manifest.get("authority", "")),
		"canonical_authority": false,
		"settlement_authority": false,
		"client_preview_only": true,
		"official_rewards_allowed": false
	}

static func get_class_definition(catalog: Dictionary, class_id: String) -> Dictionary:
	var definitions: Variant = catalog.get("classes_by_id", {})
	if typeof(definitions) != TYPE_DICTIONARY:
		return {}
	var definition: Variant = definitions.get(class_id.strip_edges().to_lower(), {})
	return definition.duplicate(true) if typeof(definition) == TYPE_DICTIONARY else {}

static func class_allows_skill_tree(class_definition: Dictionary, tree_id: String) -> bool:
	var allowed_value: Variant = class_definition.get("allowed_skill_trees", class_definition.get("allowedSkillTrees", []))
	var restrictions_declared := bool(class_definition.get(
		"skill_tree_restrictions_declared",
		class_definition.has("allowed_skill_trees") or class_definition.has("allowedSkillTrees")
	))
	return not restrictions_declared or tree_id in _string_array(allowed_value)

static func class_allows_equipment(class_definition: Dictionary, permission_id: String) -> bool:
	var tag_permissions := _string_array(class_definition.get("allowed_equipment_tags", class_definition.get("allowedEquipmentTags", [])))
	var slot_permissions := _string_array(class_definition.get("equipment_slot_permissions", class_definition.get("equipmentSlotPermissions", class_definition.get("equipment_permissions", class_definition.get("equipmentPermissions", [])))))
	var tag_restrictions_declared := bool(class_definition.get("equipment_tag_permissions_declared", class_definition.has("allowed_equipment_tags") or class_definition.has("allowedEquipmentTags")))
	var slot_restrictions_declared := bool(class_definition.get("equipment_slot_permissions_declared", class_definition.has("equipment_slot_permissions") or class_definition.has("equipmentSlotPermissions") or class_definition.has("equipment_permissions") or class_definition.has("equipmentPermissions")))
	return (not tag_restrictions_declared and not slot_restrictions_declared) or permission_id in tag_permissions or permission_id in slot_permissions

static func _specification_gaps(definition: Dictionary) -> Array[String]:
	var gaps: Array[String] = []
	if not bool(definition.get("skill_tree_restrictions_declared", false)):
		gaps.append("allowed_skill_trees")
	elif not bool(definition.get("skill_tree_restrictions_valid", true)):
		gaps.append("allowed_skill_trees_invalid")
	if not bool(definition.get("equipment_slot_permissions_declared", definition.get("equipment_permissions_declared", false))):
		gaps.append("equipment_slot_permissions")
	elif not bool(definition.get("equipment_slot_permissions_valid", true)):
		gaps.append("equipment_slot_permissions_invalid")
	if not bool(definition.get("stat_tendencies_declared", false)):
		gaps.append("stat_tendencies")
	elif not bool(definition.get("stat_tendencies_valid", true)):
		gaps.append("stat_tendencies_invalid")
	if not bool(definition.get("minimum_level_declared", false)):
		gaps.append("minimum_level")
	elif not bool(definition.get("minimum_level_valid", true)):
		gaps.append("minimum_level_invalid")
	if not bool(definition.get("prerequisites_declared", false)):
		gaps.append("prerequisites")
	elif not bool(definition.get("prerequisites_valid", true)):
		gaps.append("prerequisites_invalid")
	if not bool(definition.get("legality_tags_declared", false)):
		gaps.append("legality_tags")
	elif not bool(definition.get("legality_tags_valid", true)):
		gaps.append("legality_tags_invalid")
	if not bool(definition.get("balance_budget_ref_declared", false)):
		gaps.append("balance_budget_ref")
	elif not bool(definition.get("balance_budget_ref_valid", true)):
		gaps.append("balance_budget_ref_invalid")
	return gaps

static func _is_string_array(value: Variant) -> bool:
	if typeof(value) != TYPE_ARRAY:
		return false
	for entry in value:
		if typeof(entry) != TYPE_STRING or String(entry).strip_edges().is_empty():
			return false
	return true

static func _valid_equipment_slot_permissions(value: Variant) -> bool:
	if not _is_string_array(value):
		return false
	for slot_id in value:
		if not _is_known_equipment_slot(String(slot_id)):
			return false
	return true

static func _is_positive_or_zero_integer(value: Variant) -> bool:
	if typeof(value) != TYPE_INT and typeof(value) != TYPE_FLOAT:
		return false
	var numeric_value := float(value)
	if numeric_value != numeric_value or abs(numeric_value) > 2147483647.0:
		return false
	return float(int(numeric_value)) == numeric_value and int(numeric_value) >= 0

static func _is_positive_integer(value: Variant) -> bool:
	if typeof(value) != TYPE_INT and typeof(value) != TYPE_FLOAT:
		return false
	var numeric_value := float(value)
	if numeric_value != numeric_value or abs(numeric_value) > 2147483647.0:
		return false
	if float(int(numeric_value)) != numeric_value:
		return false
	return int(numeric_value) >= 1

static func _valid_stat_tendencies(value: Variant) -> bool:
	if typeof(value) != TYPE_DICTIONARY:
		return false
	if value.is_empty():
		return false
	var total_weight := 0.0
	for stat_id in value.keys():
		if not _is_known_stat(String(stat_id)):
			return false
		var tendency: Variant = value[stat_id]
		if typeof(tendency) != TYPE_INT and typeof(tendency) != TYPE_FLOAT:
			return false
		var numeric_value := float(tendency)
		if numeric_value != numeric_value or abs(numeric_value) > 2147483647.0 or numeric_value < 0.0:
			return false
		total_weight += numeric_value
	return total_weight > 0.0

static func _string_array(value: Variant) -> Array[String]:
	var result: Array[String] = []
	if typeof(value) != TYPE_ARRAY:
		return result
	for entry in value:
		if typeof(entry) == TYPE_STRING:
			result.append(String(entry))
	return result

static func _is_known_stat(stat_id: String) -> bool:
	return StatModel.is_known_stat(stat_id)

static func _is_known_equipment_slot(slot_id: String) -> bool:
	return SlotModel.is_known_slot(slot_id)
