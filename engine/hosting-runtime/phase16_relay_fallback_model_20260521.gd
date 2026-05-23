extends RefCounted
class_name Phase16RelayFallbackModel20260521

func get_failure_state(last_checkpoint_hash: String, high_risk: bool) -> Dictionary:
    return {
        "state": "review_required" if high_risk else "recoverable_pause",
        "last_checkpoint_hash": last_checkpoint_hash,
        "settle_automatically": false,
        "reason": "host_unavailable"
    }
