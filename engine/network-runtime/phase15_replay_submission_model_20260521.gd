extends RefCounted
class_name Phase15ReplaySubmissionModel20260521

static func build_submission(session_id: String, replay_hash: String, command_log_hash: String) -> Dictionary:
	return {
		"session_id": session_id,
		"replay_hash": replay_hash,
		"command_log_hash": command_log_hash,
		"evidence_only": true
	}

