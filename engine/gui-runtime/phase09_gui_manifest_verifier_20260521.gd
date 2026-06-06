# Phase 09 version 20260521. Scaffold runtime covered by the Godot headless phase runner.

extends RefCounted
class_name Phase09GuiManifestVerifier20260521

const DISALLOWED_KEYS := ["script", "eval", "executable", "private_key", "reward_authority", "loot_authority"]
const ALLOWED_SECURITY_POLICY_KEYS := ["allows_executable_code", "allows_eval"]

func verify_manifest(manifest: Dictionary, expected_hash: String = "") -> Dictionary:
    var result := {"ok": true, "errors": [], "warnings": [], "actual_manifest_hash": "", "trusted_record": {}}
    var required := ["manifest_id", "manifest_version", "minimum_client_version", "approved_status", "required_capabilities", "screens", "warnings", "security"]
    for key in required:
        if not manifest.has(key):
            result.ok = false
            result.errors.append("Missing required GUI manifest key: %s" % key)
    if manifest.has("security"):
        var security: Dictionary = manifest.get("security", {})
        if security.get("allows_executable_code", true) != false:
            result.ok = false
            result.errors.append("GUI manifest cannot allow executable code")
        if security.get("allows_eval", true) != false:
            result.ok = false
            result.errors.append("GUI manifest cannot allow eval")
    _scan_for_disallowed_keys(manifest, "root", result)
    if expected_hash != "":
        var actual_hash := _stable_hash(manifest)
        result.actual_manifest_hash = actual_hash
        var normalized_expected := _normalize_sha256(expected_hash)
        if normalized_expected == "":
            result.ok = false
            result.errors.append("Invalid expected GUI manifest hash")
        elif actual_hash != normalized_expected:
            result.ok = false
            result.errors.append("GUI manifest hash mismatch")
    if manifest.has("trusted_record"):
        var trusted_result := _verify_local_trusted_record(manifest)
        result.trusted_record = trusted_result
        if trusted_result.get("ok") != true:
            result.ok = false
            for error in trusted_result.get("errors", []):
                result.errors.append(error)
    return result

func _scan_for_disallowed_keys(value, path: String, result: Dictionary) -> void:
    if typeof(value) == TYPE_DICTIONARY:
        for key in value.keys():
            var key_text := str(key).to_lower()
            for bad in DISALLOWED_KEYS:
                if key_text.find(bad) >= 0 and not ALLOWED_SECURITY_POLICY_KEYS.has(key_text):
                    result.ok = false
                    result.errors.append("Disallowed GUI manifest key at %s.%s" % [path, key])
            _scan_for_disallowed_keys(value[key], "%s.%s" % [path, key], result)
    elif typeof(value) == TYPE_ARRAY:
        for i in range(value.size()):
            _scan_for_disallowed_keys(value[i], "%s[%d]" % [path, i], result)

func _stable_hash(value: Variant) -> String:
    return "sha256:" + JSON.stringify(_canonicalize(value)).sha256_text()

func _verify_local_trusted_record(manifest: Dictionary) -> Dictionary:
    var errors: Array[String] = []
    var record: Dictionary = manifest.get("trusted_record", {})
    if record.get("schema_version") != "phase21.local_manifest_trusted_record.v1":
        errors.append("trusted_record_schema_invalid")
    if record.get("trust_root_id") != "local_non_production_test_root":
        errors.append("trusted_record_root_not_local_test")
    if record.get("algorithm") != "ed25519-test-fixture":
        errors.append("trusted_record_algorithm_not_test_fixture")
    if record.get("signature_scope") != "manifest_without_trusted_record":
        errors.append("trusted_record_scope_invalid")
    if record.get("local_fixture_only") != true:
        errors.append("trusted_record_not_marked_local_fixture")
    if record.get("canonical_authority") != false:
        errors.append("trusted_record_claims_canonical_authority")
    if record.get("settlement_authority") != false:
        errors.append("trusted_record_claims_settlement_authority")
    var payload_hash := _stable_hash(_manifest_without_trusted_record(manifest))
    if _normalize_sha256(str(record.get("signed_payload_hash", ""))) != payload_hash:
        errors.append("trusted_record_payload_hash_mismatch")
    if str(record.get("public_key_id", "")).strip_edges() == "":
        errors.append("trusted_record_public_key_missing")
    if str(record.get("signature_base64", "")).strip_edges().length() < 32:
        errors.append("trusted_record_signature_missing")
    return {
        "schema_version": "phase21.local_manifest_trusted_record_check.v1",
        "authority": "LOCAL_MANIFEST_TRUSTED_RECORD_CHECK_NOT_CANONICAL",
        "canonical_authority": false,
        "settlement_authority": false,
        "ok": errors.is_empty(),
        "errors": errors,
        "trust_root_id": record.get("trust_root_id", ""),
        "public_key_id": record.get("public_key_id", ""),
        "algorithm": record.get("algorithm", ""),
        "signature_scope": record.get("signature_scope", ""),
        "signed_payload_hash": record.get("signed_payload_hash", ""),
        "computed_payload_hash": payload_hash
    }

func _manifest_without_trusted_record(manifest: Dictionary) -> Dictionary:
    var payload := manifest.duplicate(true)
    payload.erase("trusted_record")
    return payload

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
