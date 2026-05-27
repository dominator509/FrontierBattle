# Phase 09 version 20260521. Scaffold runtime covered by the Godot headless phase runner.

extends RefCounted
class_name Phase09PlatformCapabilityDetector20260521

func detect_capabilities() -> Array[String]:
    var caps: Array[String] = []
    caps.append("manifest_hash_verification_v1")
    caps.append("warning_templates_v1")
    caps.append("offline_cached_gui_v1")
    caps.append("localization_v1")
    # Platform hints are conservative placeholders until real Godot export/runtime checks exist.
    caps.append("keyboard_mouse")
    caps.append("touch_controls")
    caps.append("safe_area_layout")
    return caps

func has_required_capabilities(required: Array, available: Array) -> Dictionary:
    var missing: Array[String] = []
    for cap in required:
        if not available.has(str(cap)):
            missing.append(str(cap))
    return {"ok": missing.is_empty(), "missing": missing}
