extends RefCounted
class_name Phase19SecurityEventModel20260521

const HIGH_RISK_OUTCOMES := [
	"lootable_pvp",
	"rare_drop",
	"bounty_claim",
	"hardcore_death",
	"title_transfer",
	"canon_activation"
]

static func classify_event(event_type: String, subject_ref: String, evidence_hash: String) -> Dictionary:
	var high_risk := HIGH_RISK_OUTCOMES.has(event_type)
	return {
		"phase": "PHASE19_20260521",
		"event_type": event_type,
		"subject_ref": subject_ref,
		"evidence_hash": evidence_hash,
		"high_risk": high_risk,
		"settlement_allowed": false,
		"requires_review": high_risk,
		"authority": "security_evidence_only"
	}

static func requires_quarantine(event: Dictionary) -> bool:
	return bool(event.get("high_risk", false)) or str(event.get("evidence_hash", "")).is_empty()
