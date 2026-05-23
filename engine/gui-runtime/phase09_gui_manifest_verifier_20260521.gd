# Phase 09 version 20260521. Scaffold only; not runtime-validated in Godot editor.

extends RefCounted
class_name Phase09GuiManifestVerifier20260521

const DISALLOWED_KEYS := ["script", "eval", "executable", "private_key", "reward_authority", "loot_authority"]

func verify_manifest(manifest: Dictionary, expected_hash: String = "") -> Dictionary:
    var result := {"ok": true, "errors": [], "warnings": []}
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
        result.warnings.append("Hash verification placeholder: expected hash must be checked by production canonical package loader")
    return result

func _scan_for_disallowed_keys(value, path: String, result: Dictionary) -> void:
    if typeof(value) == TYPE_DICTIONARY:
        for key in value.keys():
            var key_text := str(key).to_lower()
            for bad in DISALLOWED_KEYS:
                if key_text.find(bad) >= 0:
                    result.ok = false
                    result.errors.append("Disallowed GUI manifest key at %s.%s" % [path, key])
            _scan_for_disallowed_keys(value[key], "%s.%s" % [path, key], result)
    elif typeof(value) == TYPE_ARRAY:
        for i in range(value.size()):
            _scan_for_disallowed_keys(value[i], "%s[%d]" % [path, i], result)
