extends RefCounted
class_name Phase21LocalManifestTrust20260617

const TRUST_BUNDLE_PATH := "content/manifest-trust/phase21_manifest_trust_bundle_20260606.json"

func verify_manifest_trusted_record(
	manifest: Dictionary,
	repo_manifest_path: String,
	report_schema_version: String,
	report_authority: String
) -> Dictionary:
	var record_variant: Variant = manifest.get("trusted_record", manifest.get("trustedRecord", null))
	var payload_hash := _stable_hash(_manifest_without_trusted_record(manifest))
	if typeof(record_variant) != TYPE_DICTIONARY:
		return {
			"schema_version": report_schema_version,
			"authority": report_authority,
			"canonical_authority": false,
			"settlement_authority": false,
			"ok": true,
			"errors": [],
			"warnings": ["trusted_record_missing_or_non_dict"],
			"checks": [],
			"trust_root_id": "",
			"public_key": "",
			"algorithm": "",
			"signature_scope": "",
			"signed_payload_hash": "",
			"computed_payload_hash": payload_hash,
			"bundle_hash": "",
			"bundle_manifest_path": repo_manifest_path,
		}

	var errors: Array[String] = []
	var checks: Array[String] = []
	var warnings: Array[String] = []
	var record := _normalize_trusted_record(record_variant)

	if record.schema_version != "phase21.local_manifest_trusted_record.v1":
		errors.append("trusted_record_schema_invalid")
	else:
		checks.append("trusted_record_schema_valid")
	if record.trust_root_id != "local_non_production_test_root":
		errors.append("trusted_record_root_not_local_test")
	else:
		checks.append("trusted_record_local_root")
	if record.algorithm != "ed25519_test_fixture":
		errors.append("trusted_record_algorithm_not_test_fixture")
	else:
		checks.append("trusted_record_test_algorithm")
	if record.signature_scope != "manifest_without_trusted_record" and record.signature_scope != "manifest_payload":
		errors.append("trusted_record_scope_invalid")
	else:
		checks.append("trusted_record_scope_valid")
	if record.local_fixture_only != true:
		errors.append("trusted_record_not_marked_local_fixture")
	else:
		checks.append("trusted_record_marked_local_fixture")
	if record.canonical_authority != false:
		errors.append("trusted_record_claims_canonical_authority")
	else:
		checks.append("trusted_record_non_canonical")
	if record.settlement_authority != false:
		errors.append("trusted_record_claims_settlement_authority")
	else:
		checks.append("trusted_record_non_settlement")
	if _normalize_sha256(record.signed_payload_hash) != payload_hash:
		errors.append("trusted_record_payload_hash_mismatch")
	else:
		checks.append("trusted_record_payload_hash_matches")
	if record.public_key.strip_edges() == "":
		errors.append("trusted_record_public_key_missing")
	else:
		checks.append("trusted_record_public_key_present")
	if record.signature.strip_edges().length() < 32:
		errors.append("trusted_record_signature_missing")
	else:
		checks.append("trusted_record_signature_present")

	var bundle_lookup := _lookup_bundle_record(repo_manifest_path)
	if bundle_lookup.get("ok", false) != true:
		errors.append_array(bundle_lookup.get("errors", []))
		warnings.append_array(bundle_lookup.get("warnings", []))
	else:
		var bundle_record: Dictionary = bundle_lookup.get("record", {})
		if not _trusted_record_matches(bundle_record, record):
			errors.append("trusted_record_bundle_entry_mismatch")
		else:
			checks.append("trusted_record_bundle_entry_matched")

	return {
		"schema_version": report_schema_version,
		"authority": report_authority,
		"canonical_authority": false,
		"settlement_authority": false,
		"ok": errors.is_empty(),
		"errors": errors,
		"warnings": warnings,
		"checks": checks,
		"trust_root_id": record.trust_root_id,
		"public_key": record.public_key,
		"algorithm": record.algorithm,
		"signature_scope": record.signature_scope,
		"signed_payload_hash": record.signed_payload_hash,
		"computed_payload_hash": payload_hash,
		"bundle_hash": bundle_lookup.get("bundle_hash", ""),
		"bundle_manifest_path": repo_manifest_path,
	}

func _lookup_bundle_record(repo_manifest_path: String) -> Dictionary:
	var bundle_path := ProjectSettings.globalize_path("res://").path_join("../../..").path_join(TRUST_BUNDLE_PATH).simplify_path()
	var file := FileAccess.open(bundle_path, FileAccess.READ)
	if file == null:
		return {
			"ok": false,
			"errors": ["trusted_record_bundle_unavailable"],
			"warnings": [],
			"bundle_hash": "",
		}
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	if typeof(parsed) != TYPE_DICTIONARY:
		return {
			"ok": false,
			"errors": ["trusted_record_bundle_invalid"],
			"warnings": [],
			"bundle_hash": "",
		}
	var bundle: Dictionary = parsed
	for entry_variant in bundle.get("manifests", []):
		if typeof(entry_variant) != TYPE_DICTIONARY:
			continue
		var entry: Dictionary = entry_variant
		if str(entry.get("manifestPath", "")) == repo_manifest_path:
			return {
				"ok": true,
				"errors": [],
				"warnings": [],
				"record": _normalize_trusted_record(entry.get("trustedRecord", entry.get("trusted_record", {}))),
				"bundle_hash": _stable_hash(entry),
			}
	return {
		"ok": false,
		"errors": ["trusted_record_bundle_entry_missing"],
		"warnings": [],
		"bundle_hash": _stable_hash(bundle),
	}

func _normalize_trusted_record(raw: Variant) -> Dictionary:
	var record: Dictionary = raw if typeof(raw) == TYPE_DICTIONARY else {}
	return {
		"schema_version": str(_record_value(record, ["schema_version", "schemaVersion"])),
		"trust_root_id": str(_record_value(record, ["trust_root_id", "trustRootId"])),
		"algorithm": _normalize_algorithm(str(_record_value(record, ["algorithm"]))),
		"signature_scope": str(_record_value(record, ["signature_scope", "signatureScope"])),
		"signed_payload_hash": str(_record_value(record, ["signed_payload_hash", "signedPayloadHash"])),
		"public_key": str(_record_value(record, ["public_key", "publicKey", "public_key_id", "publicKeyId"])),
		"signature": str(_record_value(record, ["signature", "signature_base64", "signatureBase64"])),
		"local_fixture_only": bool(record.get("local_fixture_only", record.get("localFixture", record.get("localFixtureOnly", false)))),
		"canonical_authority": bool(_record_value(record, ["canonical_authority", "canonicalAuthority"], true)),
		"settlement_authority": bool(_record_value(record, ["settlement_authority", "settlementAuthority"], true)),
	}

func _trusted_record_matches(left: Dictionary, right: Dictionary) -> bool:
	for key in [
		"schema_version",
		"trust_root_id",
		"algorithm",
		"signature_scope",
		"signed_payload_hash",
		"public_key",
		"signature",
		"local_fixture_only",
		"canonical_authority",
		"settlement_authority"
	]:
		if left.get(key) != right.get(key):
			return false
	return true

func _normalize_algorithm(value: String) -> String:
	var normalized := value.strip_edges()
	if normalized == "ed25519-test-fixture":
		return "ed25519_test_fixture"
	return normalized

func _record_value(record: Dictionary, aliases: Array, fallback_boolean := false):
	for alias in aliases:
		var value: Variant = record.get(alias)
		if value == null:
			continue
		if fallback_boolean and typeof(value) == TYPE_BOOL:
			return value
		if str(value).strip_edges() != "":
			return value
	return true if fallback_boolean else ""

func _manifest_without_trusted_record(manifest: Dictionary) -> Dictionary:
	var payload := manifest.duplicate(true)
	payload.erase("trusted_record")
	payload.erase("trustedRecord")
	return payload

func _stable_hash(value: Variant) -> String:
	return "sha256:" + JSON.stringify(_canonicalize(value)).sha256_text()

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
	if typeof(value) == TYPE_FLOAT and is_equal_approx(float(value), floor(float(value))):
		return int(value)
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
