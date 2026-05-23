extends RefCounted
class_name Phase11InventoryModel20260521

const LOCATION_CARRIED := "carried"
const LOCATION_EQUIPPED := "equipped"
const LOCATION_SECURE_STORAGE := "secure_storage"

static func classify_item_risk(item_ref: Dictionary) -> String:
	var location := String(item_ref.get("location", LOCATION_CARRIED))
	if location == LOCATION_SECURE_STORAGE:
		return "not_at_risk"
	if bool(item_ref.get("soulbound", false)):
		return "not_transferable"
	return "at_risk_if_ruleset_allows"

static func summarize_inventory_risk(item_refs: Array) -> Dictionary:
	var out := {"at_risk": [], "safe": [], "not_transferable": []}
	for item in item_refs:
		var risk := classify_item_risk(item)
		if risk == "at_risk_if_ruleset_allows":
			out["at_risk"].append(item.get("item_ref", "unknown_item"))
		elif risk == "not_transferable":
			out["not_transferable"].append(item.get("item_ref", "unknown_item"))
		else:
			out["safe"].append(item.get("item_ref", "unknown_item"))
	return out
