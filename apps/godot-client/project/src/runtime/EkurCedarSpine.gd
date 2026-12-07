extends RefCounted

const Wilderness = preload("res://src/runtime/EkurCedarWilderness.gd")

const ZONE := "ekur_cedar_spine"
const ENTRY := Vector2i(0, 2)
const LOOKOUT := Vector2i(2, 1)
const CAMP := Vector2i(3, 2)
const LANDING := Vector2i(5, 3)

const ENTER := "enter_cedar_spine"
const LEAVE := "return_from_cedar_spine"
const CHART := "chart_ridge"
const CONFRONT := "confront_marauders"
const FIND_HOUSES := "find_houses"
const REPORT := "report_expedition"
const REPORT_XP := 360
const WARNING := "Cedar Spine is a war zone beyond the capital. If the party loses a fight during this private expedition, it regroups at the frontier gate with its gear."

const INITIAL_PROGRESS := {"trail_charted": false, "marauder": {}, "houses_found": false, "reported": false}
const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 6, "height": 4,
		"blocked_cells": [{"x": 1, "y": 0}, {"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 3}]
	},
	"spawn_anchors": {
		"cedar_spine_return": {"x": ENTRY.x, "y": ENTRY.y},
		"cedar_boundary_marker": {"x": 1, "y": 3},
		"cedar_ridge_lookout": {"x": LOOKOUT.x, "y": LOOKOUT.y},
		"cedar_marauder_camp": {"x": CAMP.x, "y": CAMP.y},
		"cedar_caravan_landing": {"x": LANDING.x, "y": LANDING.y},
		"cedar_wilderness_grove": {"x": Wilderness.GROVE_CELL.x, "y": Wilderness.GROVE_CELL.y},
		"cedar_wilderness_patrol": {"x": Wilderness.PATROL_CELL.x, "y": Wilderness.PATROL_CELL.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("marauder") is Dictionary:
		return {}
	for key in ["trail_charted", "houses_found", "reported"]:
		if not value.get(key) is bool:
			return {}
	var marauder: Dictionary = value["marauder"]
	if (not marauder.is_empty() and not value["trail_charted"]) or (value["houses_found"] and marauder.is_empty()):
		return {}
	if value["reported"] and not value["houses_found"]:
		return {}
	return {
		"trail_charted": value["trail_charted"], "marauder": marauder,
		"houses_found": value["houses_found"], "reported": value["reported"]
	}
