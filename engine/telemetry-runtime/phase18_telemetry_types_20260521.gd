extends RefCounted
class_name Phase18TelemetryTypes20260521

const SCHEMA_VERSION := "phase18_20260521"

const CLASSIFICATIONS := [
    "ENGINE_CRASH", "SCRIPT_ERROR", "MANIFEST_VERIFICATION_FAILURE",
    "CONTENT_SCHEMA_FAILURE", "GUI_UPDATE_FAILURE", "WORLD_SYNC_FAILURE",
    "NETWORK_DESYNC", "SESSION_RECONNECT_FAILURE", "HOST_MIGRATION_FAILURE",
    "COMBAT_REPLAY_MISMATCH", "PROGRESSION_VALIDATION_FAILURE",
    "GOVERNANCE_PACKAGE_FAILURE", "MOD_CONTENT_FAILURE", "UNKNOWN"
]

const SEVERITIES := ["info", "warning", "error", "critical", "fatal"]

static func is_valid_classification(value: String) -> bool:
    return CLASSIFICATIONS.has(value)

static func is_valid_severity(value: String) -> bool:
    return SEVERITIES.has(value)
