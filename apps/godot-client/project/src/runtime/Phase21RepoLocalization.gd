extends RefCounted
class_name Phase21RepoLocalization

const CATALOG_REPO_PATH := "content/localization/phase21_repo_en_US_catalog_20260606.json"
const AUTHORITY := "CLIENT_REPO_LOCALIZATION_LOOKUP_NOT_CANONICAL"

var _entries: Dictionary = {}
var _loaded := false

func text(key: String, fallback: String = "") -> String:
	_ensure_loaded()
	if _entries.has(key) and str(_entries[key]).strip_edges() != "":
		return str(_entries[key])
	if fallback.strip_edges() != "":
		return fallback
	return key

func snapshot(required_keys: Array[String] = []) -> Dictionary:
	_ensure_loaded()
	var missing: Array[String] = []
	for key in required_keys:
		if not _entries.has(key) or str(_entries[key]).strip_edges() == "":
			missing.append(key)
	return {
		"schema_version": "phase21.repo_localization_runtime_lookup.v1",
		"authority": AUTHORITY,
		"canonical_authority": false,
		"settlement_authority": false,
		"catalog_path": CATALOG_REPO_PATH,
		"entry_count": _entries.size(),
		"required_key_count": required_keys.size(),
		"missing_required_keys": missing,
		"fallback_to_key_enabled": true,
		"ok": missing.is_empty()
	}

func _ensure_loaded() -> void:
	if _loaded:
		return
	_loaded = true
	var catalog_path := _repo_path(CATALOG_REPO_PATH)
	if not FileAccess.file_exists(catalog_path):
		return
	var text := FileAccess.get_file_as_string(catalog_path)
	var parsed = JSON.parse_string(text)
	if not parsed is Dictionary:
		return
	var entries = parsed.get("entries", {})
	if entries is Dictionary:
		_entries = entries.duplicate(true)

func _repo_path(relative_path: String) -> String:
	return ProjectSettings.globalize_path("res://").path_join("../../..").path_join(relative_path).simplify_path()
