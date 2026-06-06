extends RefCounted
class_name Phase13GovernanceStatusModel20260521

const VALID_STATUSES := [
	"draft",
	"packaged",
	"proposed",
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
	"migrated",
	"unknown"
]

const PRE_ACTIVATION_STATUSES := [
	"draft",
	"packaged",
	"proposed",
	"submitted",
	"validated",
	"review",
	"voting",
	"approved",
	"rejected",
	"appealed",
	"timelocked"
]

const CANONICAL_RUNTIME_STATUSES := [
	"active",
	"paused",
	"deprecated",
	"superseded",
	"migrated"
]

const TERMINAL_STATUSES := [
	"rejected",
	"active",
	"deprecated",
	"superseded",
	"migrated"
]

static func is_pre_activation_status(status: String) -> bool:
	return normalize_status(status) in PRE_ACTIVATION_STATUSES

static func is_canonical_runtime_status(status: String) -> bool:
	return normalize_status(status) in CANONICAL_RUNTIME_STATUSES

static func authority_note() -> String:
	return "Client may display governance status but cannot approve, reject, settle, or activate canon."

static func normalize_status(status: String) -> String:
	var normalized := status.strip_edges().to_lower()
	if normalized == "time_locked":
		normalized = "timelocked"
	if normalized == "underreview" or normalized == "under_review":
		normalized = "review"
	if normalized in VALID_STATUSES:
		return normalized
	return "unknown"

static func interpret_proposal_mirror(proposal: Dictionary) -> Dictionary:
	var proposal_id := str(proposal.get("proposalId", proposal.get("proposal_id", ""))).strip_edges()
	var status := normalize_status(str(proposal.get("status", "unknown")))
	var previous_status := normalize_status(str(proposal.get("previousStatus", proposal.get("previous_status", ""))))
	var yes_votes := _read_int_string(proposal.get("yesVotes", proposal.get("yes_votes", "0")))
	var no_votes := _read_int_string(proposal.get("noVotes", proposal.get("no_votes", "0")))
	var vote_count := int(proposal.get("voteCount", proposal.get("vote_count", 0)))
	var warnings: Array[String] = [
		"governance_status_is_display_only",
		"governance_runtime_cannot_activate_or_approve_canon"
	]
	var blockers: Array[String] = []
	var checks: Array[String] = []
	if proposal_id == "":
		blockers.append("proposal_id_missing")
	if status == "unknown":
		blockers.append("proposal_status_unknown")
	if bool(proposal.get("canonicalAuthority", proposal.get("canonical_authority", false))):
		blockers.append("proposal_claims_canonical_authority")
	if bool(proposal.get("activationAuthority", proposal.get("activation_authority", false))):
		blockers.append("proposal_claims_activation_authority")
	if yes_votes < 0 or no_votes < 0 or vote_count < 0:
		blockers.append("proposal_vote_totals_invalid")
	if blockers.is_empty():
		checks.append("governance_status_snapshot_valid")
	if is_pre_activation_status(status):
		checks.append("governance_status_pre_activation")
	if is_canonical_runtime_status(status):
		checks.append("governance_status_canonical_lifecycle_display_only")
	if status in TERMINAL_STATUSES:
		checks.append("governance_status_terminal_display_only")
	return {
		"schema_version": "phase13.governance_runtime_status.v1",
		"authority": "CLIENT_GOVERNANCE_STATUS_DISPLAY_NOT_CANONICAL",
		"proposal_id": proposal_id,
		"status": status,
		"previous_status": previous_status,
		"yes_votes": str(yes_votes),
		"no_votes": str(no_votes),
		"vote_count": vote_count,
		"ready_for_display": blockers.is_empty(),
		"pre_activation": is_pre_activation_status(status),
		"canonical_lifecycle_status": is_canonical_runtime_status(status),
		"terminal_status": status in TERMINAL_STATUSES,
		"canonical_authority": false,
		"activation_authority": false,
		"settlement_authority": false,
		"checks": checks,
		"warnings": warnings,
		"blockers": blockers,
		"status_summary_key": _status_summary_key(proposal_id, previous_status, status, yes_votes, no_votes, vote_count)
	}

static func interpret_indexer_diff(diff: Dictionary) -> Dictionary:
	var proposals: Array = diff.get("changedProposals", diff.get("changed_proposals", []))
	var interpreted: Array[Dictionary] = []
	var blockers: Array[String] = []
	var checks: Array[String] = []
	if str(diff.get("schemaVersion", diff.get("schema_version", ""))) != "phase13.governance_indexer_diff.v1":
		blockers.append("governance_indexer_diff_schema_unrecognized")
	if str(diff.get("authority", "")) != "non_canonical_governance_indexer_mirror":
		blockers.append("governance_indexer_diff_authority_unrecognized")
	if bool(diff.get("canonicalAuthority", diff.get("canonical_authority", false))):
		blockers.append("governance_indexer_diff_claims_canonical_authority")
	if bool(diff.get("activationAuthority", diff.get("activation_authority", false))):
		blockers.append("governance_indexer_diff_claims_activation_authority")
	for proposal in proposals:
		if proposal is Dictionary:
			var interpreted_proposal := interpret_proposal_mirror(proposal)
			interpreted.append(interpreted_proposal)
			for blocker in interpreted_proposal.get("blockers", []):
				blockers.append(str(interpreted_proposal.get("proposal_id", "")) + ":" + str(blocker))
	if blockers.is_empty():
		checks.append("governance_indexer_diff_display_ready")
	return {
		"schema_version": "phase13.governance_runtime_indexer_diff_view.v1",
		"authority": "CLIENT_GOVERNANCE_STATUS_DISPLAY_NOT_CANONICAL",
		"proposal_count": interpreted.size(),
		"ready_for_display": blockers.is_empty(),
		"canonical_authority": false,
		"activation_authority": false,
		"settlement_authority": false,
		"checks": checks,
		"warnings": [
			"governance_indexer_diff_is_rebuildable_not_canonical",
			"governance_runtime_cannot_activate_or_approve_canon"
		],
		"blockers": blockers,
		"proposals": interpreted
	}

static func runtime_policy_snapshot() -> Dictionary:
	return {
		"schema_version": "phase13.governance_runtime_policy.v1",
		"authority": "CLIENT_GOVERNANCE_STATUS_DISPLAY_NOT_CANONICAL",
		"valid_statuses": VALID_STATUSES.duplicate(),
		"pre_activation_statuses": PRE_ACTIVATION_STATUSES.duplicate(),
		"canonical_runtime_statuses": CANONICAL_RUNTIME_STATUSES.duplicate(),
		"canonical_authority": false,
		"activation_authority": false,
		"settlement_authority": false,
		"client_can_submit_vote": false,
		"client_can_change_status": false,
		"client_can_activate_proposal": false,
		"authority_note": authority_note()
	}

static func _read_int_string(value: Variant) -> int:
	if value is int:
		return value
	if value is float:
		return int(value)
	var text := str(value).strip_edges()
	if text == "":
		return 0
	if not text.is_valid_int():
		return -1
	return int(text)

static func _status_summary_key(
	proposal_id: String,
	previous_status: String,
	status: String,
	yes_votes: int,
	no_votes: int,
	vote_count: int
) -> String:
	return "%s|%s|%s|%s|%s|%s" % [proposal_id, previous_status, status, yes_votes, no_votes, vote_count]
