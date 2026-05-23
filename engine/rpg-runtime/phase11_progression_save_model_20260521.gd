extends RefCounted
class_name Phase11ProgressionSaveModel20260521

const SAVE_LOCAL_DRAFT := "local_draft"
const SAVE_LOCAL_SOLO := "local_solo"
const SAVE_SESSION_VERIFIED := "session_verified"
const SAVE_CANONICAL_CHECKPOINT := "canonical_checkpoint"

static func classify_save(authority_classification: String, has_chain_checkpoint: bool) -> String:
	if has_chain_checkpoint:
		return SAVE_CANONICAL_CHECKPOINT
	if authority_classification == "session_verified" or authority_classification == "hybrid":
		return SAVE_SESSION_VERIFIED
	if authority_classification == "local_only":
		return SAVE_LOCAL_SOLO
	return SAVE_LOCAL_DRAFT

static func build_save_summary(character_state: Dictionary, state_hash: String, has_chain_checkpoint: bool) -> Dictionary:
	var authority := String(character_state.get("authority_classification", "local_only"))
	return {
		"character_id": character_state.get("character_id", "unknown_character"),
		"state_hash": state_hash,
		"save_classification": classify_save(authority, has_chain_checkpoint),
		"authority_classification": authority
	}

