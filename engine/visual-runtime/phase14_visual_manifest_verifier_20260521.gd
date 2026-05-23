extends RefCounted
class_name Phase14VisualManifestVerifier20260521

const DISALLOWED_CONTROL_FIELDS := ["xp", "loot", "ownership", "combat_results", "canon_activation", "governance_outcomes", "mint", "randomness"]

func verify_manifest(manifest: Dictionary) -> Dictionary:
    if str(manifest.get("phase", "")) != "14":
        return {"ok": false, "error": "phase_mismatch"}
    var boundary = manifest.get("authority_boundary", {})
    if boundary.get("presentation_only", false) != true:
        return {"ok": false, "error": "not_presentation_only"}
    var cannot_control = boundary.get("cannot_control", [])
    for field in DISALLOWED_CONTROL_FIELDS:
        if not cannot_control.has(field) and field in ["xp", "loot", "ownership", "combat_results", "canon_activation", "governance_outcomes"]:
            return {"ok": false, "error": "missing_authority_boundary_" + field}
    return {"ok": true, "manifest_id": manifest.get("manifest_id", "unknown")}
