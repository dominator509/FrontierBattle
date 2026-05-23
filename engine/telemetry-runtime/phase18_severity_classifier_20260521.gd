extends RefCounted
class_name Phase18SeverityClassifier20260521

func classify(classification: String) -> String:
    match classification:
        "ENGINE_CRASH", "SCRIPT_ERROR":
            return "fatal"
        "NETWORK_DESYNC", "COMBAT_REPLAY_MISMATCH", "HOST_MIGRATION_FAILURE":
            return "critical"
        "MANIFEST_VERIFICATION_FAILURE", "CONTENT_SCHEMA_FAILURE", "GUI_UPDATE_FAILURE", "WORLD_SYNC_FAILURE":
            return "error"
        _:
            return "warning"
