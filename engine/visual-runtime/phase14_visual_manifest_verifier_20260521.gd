extends RefCounted
class_name Phase14VisualManifestVerifier20260521

const DISALLOWED_CONTROL_FIELDS := ["xp", "loot", "ownership", "combat_results", "canon_activation", "governance_outcomes", "mint", "randomness"]
const TRUST_HELPER := preload("res://src/runtime/Phase21LocalManifestTrust_20260617.gd")
const VISUAL_MANIFEST_REPO_PATH := "content/visual-fixtures/dev_visual_style_manifest_phase14_20260521.json"

func verify_manifest(manifest: Dictionary) -> Dictionary:
	var result := {"ok": true, "errors": [], "manifest_id": manifest.get("manifest_id", "unknown"), "trusted_record": {}}
	var boundary = manifest.get("authority_boundary", {})
	var cannot_control = boundary.get("cannot_control", [])
	if str(manifest.get("phase", "")) != "14":
		result.ok = false
		result.errors.append("phase14_visual_manifest_phase_mismatch")
	if boundary.get("presentation_only", false) != true:
		result.ok = false
		result.errors.append("phase14_visual_manifest_not_presentation_only")
	for field in DISALLOWED_CONTROL_FIELDS:
		if field in ["xp", "loot", "ownership", "combat_results", "canon_activation", "governance_outcomes"] and not cannot_control.has(field):
			result.ok = false
			result.errors.append("phase14_visual_manifest_missing_authority_boundary:" + field)
	result["presentation_only"] = boundary.get("presentation_only", false)
	result["canonical_authority"] = false
	result["settlement_authority"] = false
	result["manifest_hash"] = _stable_hash(manifest)
	result["trusted_record_check"] = {"ok": true, "errors": []}
	if manifest.has("trusted_record"):
		var trusted_result := _verify_local_trusted_record(manifest)
		result.trusted_record = trusted_result
		result.trusted_record_check = trusted_result
		if trusted_result.get("ok") != true:
			result.ok = false
			for error in trusted_result.get("errors", []):
				result.errors.append(error)
	elif manifest.has("trustedRecord"):
		var trusted_result := _verify_local_trusted_record(manifest)
		result.trusted_record = trusted_result
		result.trusted_record_check = trusted_result
		if trusted_result.get("ok") != true:
			result.ok = false
			for error in trusted_result.get("errors", []):
				result.errors.append(error)
	else:
		result["trusted_record_check"]["errors"].append("trusted_record_missing")
	return result

func _verify_local_trusted_record(manifest: Dictionary) -> Dictionary:
	return TRUST_HELPER.new().verify_manifest_trusted_record(
		manifest,
		VISUAL_MANIFEST_REPO_PATH,
		"phase21.local_manifest_trusted_record_check.v1",
		"LOCAL_VISUAL_MANIFEST_TRUSTED_RECORD_CHECK_NOT_CANONICAL"
	)

func _manifest_without_trusted_record(manifest: Dictionary) -> Dictionary:
	var payload := manifest.duplicate(true)
	payload.erase("trusted_record")
	payload.erase("trustedRecord")
	return payload

func _stable_hash(value: Variant) -> String:
	return "sha256:" + JSON.stringify(_canonicalize(value)).sha256_text()

func _record_value(record: Dictionary, aliases: Array, fallback_boolean := false):
	for alias in aliases:
		var value = record.get(alias)
		if fallback_boolean and typeof(value) == TYPE_BOOL:
			return value
		if str(value).strip_edges() != "":
			return value
	return true if fallback_boolean else ""

func _canonicalize(value: Variant) -> Variant:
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

func _normalize_sha256(value: String) -> String:
	var normalized := value.strip_edges().to_lower()
	if normalized.begins_with("sha256:"):
		normalized = normalized.substr(7)
	if normalized.length() != 64:
		return ""
	for i in range(normalized.length()):
		var character := normalized.substr(i, 1)
		if not character in "0123456789abcdef":
			return ""
	return "sha256:" + normalized
