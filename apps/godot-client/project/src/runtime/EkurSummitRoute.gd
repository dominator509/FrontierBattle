extends RefCounted

const ZONE := "summit_engine"
const LOCK_CELL := Vector2i(4, 2)
const VENT_CELL := Vector2i(4, 4)
const LIFT_CELL := Vector2i(4, 5)
const LANDING_CELL := Vector2i(0, 2)
const TEMPLE_CELL := Vector2i(2, 0)
const CUSTODIAN_CELL := Vector2i(3, 2)
const ENGINE_CELL := Vector2i(4, 2)
const COOLANT_CELL := Vector2i(3, 3)
const ACTIVATION_EVENT_ID := "ekur_engine_activation_attempt"
const ACTIVATION_XP := 300
const MAX_STEAM_INCIDENTS := 2_147_483_647
const MAX_RETREATS := 2_147_483_647
const MAX_SURGES := 2_147_483_647
const INITIAL_STATE := {"lock_open": false, "steam_diverted": false, "steam_incidents": 0, "summit_reached": false}
const INITIAL_ENGINE_STATE := {"coolant_open": false, "active": false, "surges": 0}
const INITIAL_ENCOUNTER_STATE := {"custodian": {}, "retreats": 0, "engine": INITIAL_ENGINE_STATE}

const MAP := {
	"area_id": ZONE,
	"map_layout": {"width": 5, "height": 4, "blocked_cells": [
		{"x": 1, "y": 1}, {"x": 1, "y": 3}, {"x": 3, "y": 0}, {"x": 4, "y": 1}, {"x": 4, "y": 3}
	]},
	"spawn_anchors": {
		"summit_engine_lift": {"x": 0, "y": 2},
		"summit_temple": {"x": TEMPLE_CELL.x, "y": TEMPLE_CELL.y},
		"ekur_gantry_custodian_anchor": {"x": CUSTODIAN_CELL.x, "y": CUSTODIAN_CELL.y},
		"coolant_return": {"x": COOLANT_CELL.x, "y": COOLANT_CELL.y},
		ACTIVATION_EVENT_ID: {"x": ENGINE_CELL.x, "y": ENGINE_CELL.y}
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

static func restore_engine(value: Variant, custodian_cleared: bool) -> Dictionary:
	if not value is Dictionary or not value.get("coolant_open") is bool or not value.get("active") is bool:
		return {}
	var surges: Variant = value.get("surges")
	if not (surges is int or surges is float) or surges < 0 or surges > MAX_SURGES or int(surges) != surges:
		return {}
	if not custodian_cleared and (value["coolant_open"] or value["active"] or surges > 0):
		return {}
	if value["active"] and not value["coolant_open"]:
		return {}
	return {"coolant_open": value["coolant_open"], "active": value["active"], "surges": int(surges)}
