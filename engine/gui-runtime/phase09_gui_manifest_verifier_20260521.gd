# Phase 09 version 20260521. Scaffold runtime covered by the Godot headless phase runner.

extends RefCounted
class_name Phase09GuiManifestVerifier20260521

const DISALLOWED_KEYS := ["script", "eval", "executable", "private_key", "reward_authority", "loot_authority"]
const ALLOWED_SECURITY_POLICY_KEYS := ["allows_executable_code", "allows_eval"]
const TRUST_HELPER := preload("res://src/runtime/Phase21LocalManifestTrust_20260617.gd")
const GUI_MANIFEST_REPO_PATH := "content/gui-manifests/dev_gui_manifest_phase09_20260521.json"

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
        var payload_without_trusted_record := _manifest_without_trusted_record(manifest)
        var actual_hash := _stable_hash(payload_without_trusted_record)
        result.actual_manifest_hash = actual_hash
        var normalized_expected := _normalize_sha256(expected_hash)
        if normalized_expected == "":
            result.ok = false
            result.errors.append("Invalid expected GUI manifest hash")
        elif actual_hash != normalized_expected:
            result.ok = false
            result.errors.append("GUI manifest hash mismatch")
    if manifest.has("trusted_record") or manifest.has("trustedRecord"):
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
    return TRUST_HELPER.new().verify_manifest_trusted_record(
        manifest,
        GUI_MANIFEST_REPO_PATH,
        "phase21.local_manifest_trusted_record_check.v1",
        "LOCAL_MANIFEST_TRUSTED_RECORD_CHECK_NOT_CANONICAL"
    )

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

