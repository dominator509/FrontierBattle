extends RefCounted

const ZONE := "nibiru_iltara_north_meridian_relay"
const LANDING := Vector2i(0, 2)
const LOADING_RAMP := Vector2i(0, 3)
const SWITCHBOARD := Vector2i(1, 1)
const GALLERY := Vector2i(3, 2)
const SHELTER := Vector2i(6, 2)

const LIVE := "live"
const ISOLATED := "isolated"
const ESCORTING := "escorting"
const EVACUATED := "evacuated"
const RESTORED := "restored"
const FILED := "filed"
const STAGES := [LIVE, ISOLATED, ESCORTING, EVACUATED, RESTORED, FILED]
const INITIAL_PROGRESS := {"stage": LIVE, "crew_cell": {}}

const ENTER := "enter_north_meridian_relay"
const RETURN := "return_from_north_meridian_relay"
const ISOLATE := "isolate_north_meridian_feed"
const ESCORT := "escort_north_meridian_crew"
const EXTRACT := "evacuate_north_meridian_crew"
const RESTORE := "restore_north_meridian_relay"
const FILE := "file_north_meridian_rescue"
const REPORT_XP := 3100

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 7, "height": 5,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 2, "y": 4}, {"x": 3, "y": 0}, {"x": 3, "y": 1},
			{"x": 3, "y": 3}, {"x": 3, "y": 4}, {"x": 5, "y": 4}, {"x": 6, "y": 4}
		]
	},
	"spawn_anchors": {
		"north_meridian_landing": {"x": LANDING.x, "y": LANDING.y},
		"north_meridian_ramp": {"x": LOADING_RAMP.x, "y": LOADING_RAMP.y},
		"north_meridian_switchboard": {"x": SWITCHBOARD.x, "y": SWITCHBOARD.y},
		"north_meridian_gallery": {"x": GALLERY.x, "y": GALLERY.y},
		"north_meridian_shelter": {"x": SHELTER.x, "y": SHELTER.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("stage") not in STAGES or not value.get("crew_cell") is Dictionary:
		return {}
	var stage: String = value["stage"]
	var crew_cell: Dictionary = value["crew_cell"]
	if stage == ESCORTING:
		if crew_cell.size() != 2 or not crew_cell.has("x") or not crew_cell.has("y"):
			return {}
	elif not crew_cell.is_empty():
		return {}
	return {"stage": stage, "crew_cell": crew_cell}

static func step_allowed(stage: String, cell: Vector2i) -> bool:
	return cell.x < GALLERY.x or stage != LIVE
