extends RefCounted

const ZONE := "ekur_canal_records_office"
const ENTRY := Vector2i(0, 2)
const RELIEF_ROSTER := Vector2i(1, 1)
const FREIGHT_TALLY := Vector2i(1, 3)
const REVIEW_DESK := Vector2i(2, 2)
const RELIEF_GATE := Vector2i(3, 1)
const FREIGHT_GATE := Vector2i(3, 3)
const REGISTER := Vector2i(5, 2)
const PASSAGE := Vector2i(6, 2)

const ENTER := "enter_canal_records"
const LEAVE := "leave_canal_records"
const READ_RELIEF := "read_water_writ_relief"
const READ_FREIGHT := "read_water_writ_freight"
const RELIEF := "authorize_relief_passage"
const FREIGHT := "authorize_freight_passage"
const FILE := "file_water_writ"
const DEPART := "depart_through_water_writ_passage"
const REENTER := "enter_through_water_writ_passage"
const REPORT_XP := 220

const GATES := {RELIEF: RELIEF_GATE, FREIGHT: FREIGHT_GATE}
const DESTINATIONS := {RELIEF: "the Lower Archive stair", FREIGHT: "the far-bank lock"}
const INITIAL_PROGRESS := {"relief_read": false, "freight_read": false, "route": "", "filed": false}
const MAP := {
	"area_id": ZONE,
	"map_layout": {"width": 7, "height": 5, "blocked_cells": [
		{"x": 0, "y": 0}, {"x": 2, "y": 4}, {"x": 3, "y": 0}, {"x": 3, "y": 2},
		{"x": 3, "y": 4}, {"x": 4, "y": 0}, {"x": 6, "y": 0}, {"x": 6, "y": 4}
	]},
	"spawn_anchors": {
		"water_writ_entry": {"x": ENTRY.x, "y": ENTRY.y},
		"water_writ_relief_roster": {"x": RELIEF_ROSTER.x, "y": RELIEF_ROSTER.y},
		"water_writ_freight_tally": {"x": FREIGHT_TALLY.x, "y": FREIGHT_TALLY.y},
		"water_writ_review_desk": {"x": REVIEW_DESK.x, "y": REVIEW_DESK.y},
		"water_writ_relief_gate": {"x": RELIEF_GATE.x, "y": RELIEF_GATE.y},
		"water_writ_freight_gate": {"x": FREIGHT_GATE.x, "y": FREIGHT_GATE.y},
		"water_writ_register": {"x": REGISTER.x, "y": REGISTER.y},
		"water_writ_passage": {"x": PASSAGE.x, "y": PASSAGE.y}
	}
}

static func records_read(progress: Dictionary) -> bool:
	return progress["relief_read"] and progress["freight_read"]

static func step_allowed(progress: Dictionary, cell: Vector2i) -> bool:
	var route: String = progress["route"]
	var divider := RELIEF_GATE.x
	return cell.x < divider or (GATES.has(route) and (cell.x > divider or cell == GATES[route]))

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("relief_read") is bool or not value.get("freight_read") is bool:
		return {}
	if not value.get("route") is String or not value.get("filed") is bool:
		return {}
	var route: String = value["route"]
	if (not route.is_empty() and (not GATES.has(route) or not records_read(value))) or (value["filed"] and route.is_empty()):
		return {}
	return {"relief_read": value["relief_read"], "freight_read": value["freight_read"], "route": route, "filed": value["filed"]}
