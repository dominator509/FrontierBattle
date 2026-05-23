# Travel route resolver scaffold. High-consequence transitions require warnings.
class_name Phase12TravelRouteResolver
extends RefCounted

func evaluate_route(route: Dictionary, character_state: Dictionary = {}) -> Dictionary:
	var warnings: Array[String] = []
	if bool(route.get("enters_hostile_zone", false)):
		warnings.append("hostile_zone_warning_required")
	if bool(route.get("enters_hardcore_zone", false)):
		warnings.append("hardcore_zone_warning_required")
	if bool(route.get("makes_inventory_at_risk", false)):
		warnings.append("inventory_at_risk_warning_required")
	if bool(route.get("tech_policy_check_required", false)):
		warnings.append("tech_policy_warning_required")
	return {"allowed_preview": true, "warnings": warnings, "route": route}
