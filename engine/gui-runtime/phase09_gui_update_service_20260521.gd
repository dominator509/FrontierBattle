# Phase 09 version 20260521. Scaffold runtime covered by the Godot headless phase runner.

extends RefCounted
class_name Phase09GuiUpdateService20260521

var verifier = null
var capability_detector = null
var warning_model = null

func configure_dependencies(next_verifier, next_capability_detector, next_warning_model) -> void:
    verifier = next_verifier
    capability_detector = next_capability_detector
    warning_model = next_warning_model

func evaluate_gui_update(manifest: Dictionary, sync_state: Dictionary) -> Dictionary:
    if verifier == null or capability_detector == null or warning_model == null:
        return {
            "decision": "refuse_update",
            "reason": "gui_update_dependencies_missing",
            "warning": {"warning_id": "MANIFEST_VERIFICATION_FAILED", "missing_template": true, "severity": "critical"},
            "details": {"ok": false, "errors": ["Phase 09 GUI update service dependencies not configured"]}
        }

    var verification: Dictionary = verifier.verify_manifest(manifest, sync_state.get("expected_gui_manifest_hash", ""))
    if not verification.ok:
        return {
            "decision": "refuse_update",
            "reason": "manifest_verification_failed",
            "warning": warning_model.build_warning_state("MANIFEST_VERIFICATION_FAILED", manifest),
            "details": verification
        }

    var available: Array = capability_detector.detect_capabilities()
    var required: Array = []
    for capability in manifest.get("required_capabilities", []):
        required.append(capability)
    var cap_check: Dictionary = capability_detector.has_required_capabilities(required, available)
    if not cap_check.ok:
        return {
            "decision": "refuse_update",
            "reason": "platform_capability_missing",
            "warning": warning_model.build_warning_state("PLATFORM_CAPABILITY_MISSING", manifest),
            "details": cap_check
        }

    if sync_state.get("offline", false) == true:
        return {
            "decision": "use_cached_limited_gui",
            "reason": "offline_limited_mode",
            "warning": warning_model.build_warning_state("OFFLINE_LIMITED_MODE", manifest),
            "details": {}
        }

    if sync_state.get("stale_client", false) == true:
        return {
            "decision": "apply_with_warning",
            "reason": "stale_client",
            "warning": warning_model.build_warning_state("STALE_CLIENT", manifest),
            "details": {}
        }

    return {"decision": "apply_gui_manifest", "reason": "verified_supported", "warning": {}, "details": verification}
