# Phase 09 version 20260521. Scaffold only; not runtime-validated in Godot editor.

extends RefCounted
class_name Phase09GuiUpdateService20260521

var verifier := Phase09GuiManifestVerifier20260521.new()
var capability_detector := Phase09PlatformCapabilityDetector20260521.new()
var warning_model := Phase09GuiWarningModel20260521.new()

func evaluate_gui_update(manifest: Dictionary, sync_state: Dictionary) -> Dictionary:
    var verification := verifier.verify_manifest(manifest, sync_state.get("expected_gui_manifest_hash", ""))
    if not verification.ok:
        return {
            "decision": "refuse_update",
            "reason": "manifest_verification_failed",
            "warning": warning_model.build_warning_state("MANIFEST_VERIFICATION_FAILED", manifest),
            "details": verification
        }

    var available := capability_detector.detect_capabilities()
    var required := manifest.get("required_capabilities", [])
    var cap_check := capability_detector.has_required_capabilities(required, available)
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
