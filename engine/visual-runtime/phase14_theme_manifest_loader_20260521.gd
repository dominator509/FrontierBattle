extends RefCounted
class_name Phase14ThemeManifestLoader20260521

func load_manifest_from_string(raw_json: String) -> Dictionary:
    var parsed = JSON.parse_string(raw_json)
    if typeof(parsed) != TYPE_DICTIONARY:
        return {"ok": false, "error": "manifest_json_invalid"}
    if str(parsed.get("phase", "")) != "14":
        return {"ok": false, "error": "manifest_phase_mismatch"}
    var boundary = parsed.get("authority_boundary", {})
    if boundary.get("presentation_only", false) != true:
        return {"ok": false, "error": "manifest_not_presentation_only"}
    return {"ok": true, "manifest": parsed}

func summarize_manifest(manifest: Dictionary) -> Dictionary:
    return {
        "manifest_id": manifest.get("manifest_id", "unknown"),
        "warning_state_count": manifest.get("warning_states", []).size(),
        "ui_surface_count": manifest.get("ui_surfaces", []).size(),
        "presentation_only": manifest.get("authority_boundary", {}).get("presentation_only", false)
    }
