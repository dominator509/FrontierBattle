extends RefCounted

const ZONE := "nibiru_iltara_upstream_survey_station"
const LANDING := Vector2i(0, 2)
const HARBOR_RECEIVER := Vector2i(1, 1)
const UPLAND_RECEIVER := Vector2i(1, 3)
const POWER_SWITCH := Vector2i(2, 2)
const SERVICE_BRIDGE := Vector2i(3, 1)
const MAINTENANCE_STAIR := Vector2i(3, 3)
const RECORDS := Vector2i(6, 2)
const WEIR_COLUMN := 3

const ENTER := "enter_upstream_survey_station"
const RETURN := "return_from_upstream_station"
const READ_HARBOR := "read_station_harbor_receiver"
const READ_UPLAND := "read_station_upland_receiver"
const POWER_BRIDGE := "power_station_service_bridge"
const POWER_STAIR := "power_station_maintenance_stair"
const COPY_LOG := "copy_station_log"
const FILE := "file_station_log"
const REPORT_XP := 2500

const PASSAGES := {POWER_BRIDGE: SERVICE_BRIDGE, POWER_STAIR: MAINTENANCE_STAIR}
const INITIAL_PROGRESS := {
	"harbor_reading": false, "upland_reading": false, "powered_route": "",
	"log_copied": false, "filed": false
}

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 7, "height": 5,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 2, "y": 4},
			{"x": 3, "y": 0}, {"x": 3, "y": 2}, {"x": 3, "y": 4},
			{"x": 5, "y": 0}, {"x": 6, "y": 4}
		]
	},
	"spawn_anchors": {
		"survey_station_landing": {"x": LANDING.x, "y": LANDING.y},
		"survey_station_harbor_receiver": {"x": HARBOR_RECEIVER.x, "y": HARBOR_RECEIVER.y},
		"survey_station_upland_receiver": {"x": UPLAND_RECEIVER.x, "y": UPLAND_RECEIVER.y},
		"survey_station_switch": {"x": POWER_SWITCH.x, "y": POWER_SWITCH.y},
		"survey_station_bridge": {"x": SERVICE_BRIDGE.x, "y": SERVICE_BRIDGE.y},
		"survey_station_stair": {"x": MAINTENANCE_STAIR.x, "y": MAINTENANCE_STAIR.y},
		"survey_station_records": {"x": RECORDS.x, "y": RECORDS.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary:
		return {}
	var progress := INITIAL_PROGRESS.duplicate()
	for key in ["harbor_reading", "upland_reading", "log_copied", "filed"]:
		if not value.get(key) is bool:
			return {}
		progress[key] = value[key]
	var route: Variant = value.get("powered_route")
	if not route is String or (not route.is_empty() and not PASSAGES.has(route)):
		return {}
	if not route.is_empty() and not readings_complete(progress):
		return {}
	if (progress["log_copied"] and route.is_empty()) or (progress["filed"] and not progress["log_copied"]):
		return {}
	progress["powered_route"] = route
	return progress

static func readings_complete(progress: Dictionary) -> bool:
	return progress["harbor_reading"] and progress["upland_reading"]

static func step_allowed(progress: Dictionary, cell: Vector2i) -> bool:
	if cell.x < WEIR_COLUMN:
		return true
	var route: String = progress["powered_route"]
	return PASSAGES.has(route) and (cell.x > WEIR_COLUMN or cell == PASSAGES[route])
