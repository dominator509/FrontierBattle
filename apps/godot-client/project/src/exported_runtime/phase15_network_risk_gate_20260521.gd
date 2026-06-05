extends RefCounted
class_name Phase15NetworkRiskGateExported20260521

static func required_warnings(session_type: String) -> Array[String]:
	if session_type == "lootable_arena":
		return ["lootable_match", "at_risk_inventory"]
	if session_type == "hostile_zone_pvp":
		return ["hostile_zone", "corpse_ghost_risk"]
	if session_type == "bounty_pursuit":
		return ["bounty_exception", "pvp_exposure"]
	if session_type == "hardcore_zone":
		return ["hardcore_death", "resurrection_window"]
	return []

static func is_confirmation_required(session_type: String) -> bool:
	return not required_warnings(session_type).is_empty()
