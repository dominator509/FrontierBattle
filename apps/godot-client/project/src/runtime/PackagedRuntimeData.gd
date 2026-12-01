extends RefCounted

const RUNTIME_DATA_ROOT := "res://assets/runtime/"

static func resource_path(source_path: String) -> String:
	return RUNTIME_DATA_ROOT + source_path

static func read_json(source_path: String) -> Dictionary:
	var path := resource_path(source_path)
	if not FileAccess.file_exists(path):
		return {}
	var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	return data if data is Dictionary else {}
