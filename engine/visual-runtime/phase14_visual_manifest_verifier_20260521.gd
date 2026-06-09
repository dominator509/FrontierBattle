extends RefCounted
class_name Phase14VisualManifestVerifier20260521

const DISALLOWED_CONTROL_FIELDS := ["xp", "loot", "ownership", "combat_results", "canon_activation", "governance_outcomes", "mint", "randomness"]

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
	var record_variant: Variant = manifest.get("trusted_record", manifest.get("trustedRecord", null))
	if typeof(record_variant) != TYPE_DICTIONARY:
		return {
			"schema_version": "phase21.local_manifest_trusted_record_check.v1",
			"authority": "LOCAL_VISUAL_MANIFEST_TRUSTED_RECORD_CHECK_NOT_CANONICAL",
			"canonical_authority": false,
			"settlement_authority": false,
			"ok": true,
			"errors": [],
			"warnings": ["trusted_record_missing_or_non_dict"],
			"trust_root_id": "",
			"public_key": "",
			"algorithm": "",
			"signature_scope": "",
			"signed_payload_hash": "",
			"computed_payload_hash": _stable_hash(_manifest_without_trusted_record(manifest)),
		}
	var errors: Array[String] = []
	var record: Dictionary = record_variant
	var schema_version: String = String(_record_value(record, ["schema_version", "schemaVersion"]))
	var trust_root_id: String = String(_record_value(record, ["trust_root_id", "trustRootId"]))
	var algorithm: String = String(_record_value(record, ["algorithm"]))
	var signature_scope: String = String(_record_value(record, ["signature_scope", "signatureScope"]))
	var signed_payload_hash: String = String(_record_value(record, ["signed_payload_hash", "signedPayloadHash"]))
	var public_key: String = String(_record_value(record, ["public_key", "public_key_id", "publicKey", "publicKeyId"]))
	var signature: String = String(_record_value(record, ["signature", "signature_base64"]))
	var local_fixture_only: bool = bool(record.get("local_fixture_only", record.get("localFixtureOnly", false)))
	var canonical_authority: bool = bool(_record_value(record, ["canonical_authority", "canonicalAuthority"], true))
	var settlement_authority: bool = bool(_record_value(record, ["settlement_authority", "settlementAuthority"], true))
	if schema_version != "phase21.local_manifest_trusted_record.v1":
		errors.append("trusted_record_schema_invalid")
	if trust_root_id != "local_non_production_test_root":
		errors.append("trusted_record_root_not_local_test")
	if algorithm != "ed25519_test_fixture" and algorithm != "ed25519-test-fixture":
		errors.append("trusted_record_algorithm_not_test_fixture")
	if signature_scope != "manifest_without_trusted_record" and signature_scope != "manifest_payload":
		errors.append("trusted_record_scope_invalid")
	if local_fixture_only != true:
		errors.append("trusted_record_not_marked_local_fixture")
	if canonical_authority != false:
		errors.append("trusted_record_claims_canonical_authority")
	if settlement_authority != false:
		errors.append("trusted_record_claims_settlement_authority")
	var payload_hash: String = _stable_hash(_manifest_without_trusted_record(manifest))
	if _normalize_sha256(str(signed_payload_hash)) != payload_hash:
		errors.append("trusted_record_payload_hash_mismatch")
	if str(public_key).strip_edges() == "":
		errors.append("trusted_record_public_key_missing")
	if str(signature).strip_edges().length() < 32:
		errors.append("trusted_record_signature_missing")
	return {
		"schema_version": "phase21.local_manifest_trusted_record_check.v1",
		"authority": "LOCAL_VISUAL_MANIFEST_TRUSTED_RECORD_CHECK_NOT_CANONICAL",
		"canonical_authority": false,
		"settlement_authority": false,
		"ok": errors.is_empty(),
		"errors": errors,
		"warnings": [],
		"trust_root_id": trust_root_id,
		"public_key": public_key,
		"algorithm": algorithm,
		"signature_scope": signature_scope,
		"signed_payload_hash": signed_payload_hash,
		"computed_payload_hash": payload_hash
	}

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
