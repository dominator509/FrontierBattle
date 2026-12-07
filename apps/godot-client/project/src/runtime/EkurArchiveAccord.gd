extends RefCounted

const HEAR_HOME_ORDER := "hear_home_order"
const HEAR_HOUSES := "hear_houses"
const PUBLIC_INDEX := "public_index"
const HOUSE_COPIES := "house_copies"
const HOME_ORDER := "home_order"
const PRESSURE_FRONT := "pressure_front"
const INITIAL_PROGRESS := {"heard_home_order": false, "heard_houses": false, "decision": ""}

const STANDING := {
	PUBLIC_INDEX: {HOME_ORDER: 1},
	HOUSE_COPIES: {PRESSURE_FRONT: 1}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("heard_home_order") is bool or not value.get("heard_houses") is bool:
		return {}
	var decision: Variant = value.get("decision")
	if not decision is String:
		return {}
	if not decision.is_empty() and (not STANDING.has(decision) or not value["heard_home_order"] or not value["heard_houses"]):
		return {}
	return {"heard_home_order": value["heard_home_order"], "heard_houses": value["heard_houses"], "decision": decision}
