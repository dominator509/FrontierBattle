extends RefCounted
class_name Phase11ProgressionReviewHandoffExported20260521

static func build_review_handoff(progression_result: Dictionary, session_evidence: Dictionary = {}) -> Dictionary:
	var errors: Array[String] = []
	var source_hash := str(progression_result.get("source_event_hash", ""))
	var before_hash := str(progression_result.get("before_state_hash", ""))
	var after_hash := str(progression_result.get("after_state_hash_candidate", ""))
	var result_hash := str(progression_result.get("result_hash", ""))
	if progression_result.get("schema_version", "") != "progression_result_phase11_20260521":
		errors.append("unsupported_progression_result_schema")
	for pair in [
		["source_event_hash", source_hash],
		["before_state_hash", before_hash],
		["after_state_hash_candidate", after_hash],
		["result_hash", result_hash],
	]:
		if not _is_sha256_hash(str(pair[1])):
			errors.append("invalid_hash:" + str(pair[0]))
	if str(progression_result.get("authority_classification", "")) == "local_only":
		errors.append("local_only_progression_not_reviewable")
	if bool(progression_result.get("canonical_authority", false)):
		errors.append("progression_result_claims_canonical_authority")
	if bool(progression_result.get("settlement_authority", false)):
		errors.append("progression_result_claims_settlement_authority")
	if bool(session_evidence.get("settlement_requested_by_client", false)):
		errors.append("client_requested_settlement_forbidden")
	var review_targets: Array[String] = ["validator_replay", "indexer_record_lookup"]
	if int(progression_result.get("xp_delta_candidate", 0)) != 0:
		review_targets.append("xp_award_review")
	if not progression_result.get("quest_delta_candidates", []).is_empty():
		review_targets.append("quest_progress_review")
	if not progression_result.get("reputation_delta_candidates", []).is_empty():
		review_targets.append("reputation_delta_review")
	if not progression_result.get("skill_unlock_candidates", []).is_empty():
		review_targets.append("skill_unlock_review")
	return {
		"ok": errors.is_empty(),
		"errors": errors,
		"schema_version": "phase11_progression_review_handoff_20260521",
		"character_id": progression_result.get("character_id", ""),
		"ruleset_version": progression_result.get("ruleset_version", ""),
		"source_event_hash": source_hash,
		"before_state_hash": before_hash,
		"after_state_hash_candidate": after_hash,
		"progression_result_hash": result_hash,
		"authority_classification": progression_result.get("authority_classification", ""),
		"review_targets": review_targets,
		"session_evidence_hash": session_evidence.get("session_evidence_hash", ""),
		"command_log_hash": session_evidence.get("command_log_hash", ""),
		"replay_hash": session_evidence.get("replay_hash", ""),
		"requires_validator_review": true,
		"requires_indexer_review": true,
		"canonical_authority": false,
		"settlement_authority": false,
		"client_can_apply_official_progression": false,
		"authority": "PROGRESSION_REVIEW_HANDOFF_ONLY"
	}

static func _is_sha256_hash(value: String) -> bool:
	if not value.begins_with("sha256:"):
		return false
	if value.length() != 71:
		return false
	for index in range(7, value.length()):
		var code := value.unicode_at(index)
		var is_digit := code >= 48 and code <= 57
		var is_lower_hex := code >= 97 and code <= 102
		var is_upper_hex := code >= 65 and code <= 70
		if not (is_digit or is_lower_hex or is_upper_hex):
			return false
	return true
