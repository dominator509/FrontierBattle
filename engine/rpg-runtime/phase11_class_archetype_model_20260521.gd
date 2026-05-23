extends RefCounted
class_name Phase11ClassArchetypeModel20260521

static func make_class_definition(class_id: String, role_tags: Array[String], allowed_skill_trees: Array[String], equipment_permissions: Array[String]) -> Dictionary:
	return {
		"class_id": class_id,
		"role_tags": role_tags,
		"allowed_skill_trees": allowed_skill_trees,
		"equipment_permissions": equipment_permissions,
		"manifest_driven": true,
		"clean_room": true
	}

static func class_allows_skill_tree(class_definition: Dictionary, tree_id: String) -> bool:
	return tree_id in class_definition.get("allowed_skill_trees", [])
