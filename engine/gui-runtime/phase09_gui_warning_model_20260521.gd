# Phase 09 version 20260521. Scaffold runtime covered by the Godot headless phase runner.

extends RefCounted
class_name Phase09GuiWarningModel20260521

const SYNC_WARNINGS := [
    "STALE_CLIENT",
    "OFFLINE_LIMITED_MODE",
    "CACHE_REPAIR_REQUIRED",
    "MANIFEST_VERIFICATION_FAILED",
    "CANON_STATUS_CHANGED",
    "MINIMUM_CLIENT_VERSION_UNSUPPORTED",
    "PLATFORM_CAPABILITY_MISSING",
    "CONTENT_PACKAGE_UNAVAILABLE"
]

const HIGH_CONSEQUENCE_WARNINGS := [
    "HOSTILE_ZONE_ENTRY",
    "LOOTABLE_PVP_ZONE_ENTRY",
    "HARDCORE_ZONE_ENTRY",
    "FULL_LOOT_ARENA_ENTRY",
    "CONTRABAND_WARNING",
    "PROTECTED_NPC_ATTACK_WARNING",
    "BOUNTY_TRIGGER_WARNING",
    "ITEM_AT_RISK_WARNING"
]

func build_warning_state(warning_id: String, manifest: Dictionary) -> Dictionary:
    for warning in manifest.get("warnings", []):
        if warning.get("warning_id", "") == warning_id:
            return {
                "warning_id": warning_id,
                "severity": warning.get("severity", "caution"),
                "title_key": warning.get("title_key", ""),
                "body_key": warning.get("body_key", ""),
                "requires_confirmation": warning.get("requires_confirmation", false),
                "hold_to_confirm": warning.get("hold_to_confirm", false),
                "signature_required": warning.get("signature_required", false),
                "blocks_high_risk_actions_when_offline": warning.get("blocks_high_risk_actions_when_offline", true)
            }
    return {"warning_id": warning_id, "missing_template": true, "severity": "critical"}
