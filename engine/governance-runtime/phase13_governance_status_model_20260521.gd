extends RefCounted
class_name Phase13GovernanceStatusModel20260521

const VALID_STATUSES := [
    "draft",
    "packaged",
    "submitted",
    "validated",
    "review",
    "voting",
    "approved",
    "rejected",
    "appealed",
    "timelocked",
    "active",
    "paused",
    "deprecated",
    "superseded",
    "migrated"
]

static func is_pre_activation_status(status: String) -> bool:
    return status in ["draft", "packaged", "submitted", "validated", "review", "voting", "approved", "rejected", "appealed", "timelocked"]

static func is_canonical_runtime_status(status: String) -> bool:
    return status in ["active", "paused", "deprecated", "superseded", "migrated"]

static func authority_note() -> String:
    return "Client may display governance status but cannot approve or activate canon."
