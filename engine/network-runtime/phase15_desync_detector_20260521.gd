extends RefCounted
class_name Phase15DesyncDetector20260521

static func compare_hashes(local_hash: String, remote_hash: String) -> Dictionary:
	var desynced := local_hash != remote_hash
	return {
		"desynced": desynced,
		"settlement_allowed": not desynced,
		"requires_review": desynced
	}

