extends RefCounted

const ZONE := "summit_engine"
const LOCK_CELL := Vector2i(4, 2)
const VENT_CELL := Vector2i(4, 4)
const LIFT_CELL := Vector2i(4, 5)
const LANDING_CELL := Vector2i(0, 2)
const CUSTODIAN_CELL := Vector2i(3, 2)
const ENGINE_CELL := Vector2i(4, 2)
const MAX_STEAM_INCIDENTS := 2_147_483_647
const MAX_RETREATS := 2_147_483_647
const INITIAL_STATE := {"lock_open": false, "steam_diverted": false, "steam_incidents": 0, "summit_reached": false}
const INITIAL_ENCOUNTER_STATE := {"custodian": {}, "retreats": 0}

const MAP := {
	"area_id": ZONE,
	"map_layout": {"width": 5, "height": 4, "blocked_cells": [
		{"x": 1, "y": 1}, {"x": 1, "y": 3}, {"x": 3, "y": 0}, {"x": 4, "y": 1}, {"x": 4, "y": 3}
	]},
	"spawn_anchors": {
		"summit_engine_lift": {"x": 0, "y": 2},
		"summit_temple": {"x": 2, "y": 0},
		"ekur_gantry_custodian_anchor": {"x": CUSTODIAN_CELL.x, "y": CUSTODIAN_CELL.y},
		"celestial_engine": {"x": ENGINE_CELL.x, "y": ENGINE_CELL.y}
	}
}

static func restore(value: Variant, bridge_cleared: bool) -> Dictionary:
	if not value is Dictionary:
		return {}
	for field in ["lock_open", "steam_diverted", "summit_reached"]:
		if not value.get(field) is bool:
			return {}
	var incidents: Variant = value.get("steam_incidents")
	if not (incidents is int or incidents is float) or incidents < 0 or incidents > MAX_STEAM_INCIDENTS or int(incidents) != incidents:
		return {}
	if value["lock_open"] and not bridge_cleared:
		return {}
	if (value["steam_diverted"] or incidents > 0) and not value["lock_open"]:
		return {}
	if value["summit_reached"] and not value["steam_diverted"]:
		return {}
	return {
		"lock_open": value["lock_open"],
		"steam_diverted": value["steam_diverted"],
		"steam_incidents": int(incidents),
		"summit_reached": value["summit_reached"]
	}
