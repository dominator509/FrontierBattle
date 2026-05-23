# Region expansion proposal scaffold for future Phase 13 governance.
class_name Phase12RegionExpansionProposalModel
extends RefCounted

static func validate_proposal(proposal: Dictionary) -> Array[String]:
	var errors: Array[String] = []
	for key in ["proposal_id", "creator", "region_manifest_hash", "validation_report_hash", "safety_summary", "governance_status"]:
		if not proposal.has(key):
			errors.append("Missing proposal field: %s" % key)
	if proposal.get("governance_status", "draft") == "active_canon":
		errors.append("Phase 12 proposals cannot self-declare active canon")
	return errors
