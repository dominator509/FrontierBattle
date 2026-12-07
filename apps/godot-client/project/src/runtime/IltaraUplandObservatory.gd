extends RefCounted

const ZONE := "nibiru_iltara_upland_observatory"
const ENTRY := Vector2i(0, 2)
const BAND_SCOPE := Vector2i(1, 1)
const RING_SCOPE := Vector2i(2, 3)
const CHART_DESK := Vector2i(3, 2)
const DOME_DOOR := Vector2i(4, 2)
const DOME_LENS := Vector2i(6, 2)

const ENTER := "enter_upland_observatory"
const RETURN := "return_from_upland_observatory"
const READ_BAND := "read_observatory_band"
const READ_RING := "read_observatory_ring"
const PLOT_A := "plot_observatory_sector_a"
const PLOT_B := "plot_observatory_sector_b"
const PLOT_C := "plot_observatory_sector_c"
const RECORD_ECHO := "record_observatory_echo"
const FILE := "file_observatory_chart"
const REPORT_XP := 2700

const BAND_READING := "upper"
const RING_READING := "inner"
const PLOTS := {
	PLOT_A: {"name": "A", "band": "upper", "ring": "outer"},
	PLOT_B: {"name": "B", "band": "lower", "ring": "inner"},
	PLOT_C: {"name": "C", "band": "upper", "ring": "inner"}
}
const INITIAL_PROGRESS := {
	"band_read": false, "ring_read": false, "chart_plotted": false, "echo_recorded": false, "filed": false
}
const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 7, "height": 5,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 2, "y": 0}, {"x": 4, "y": 0}, {"x": 4, "y": 1},
			{"x": 4, "y": 3}, {"x": 4, "y": 4}, {"x": 5, "y": 4}, {"x": 6, "y": 4}
		]
	},
	"spawn_anchors": {
		"upland_observatory_entry": {"x": ENTRY.x, "y": ENTRY.y},
		"upland_observatory_band_scope": {"x": BAND_SCOPE.x, "y": BAND_SCOPE.y},
		"upland_observatory_ring_scope": {"x": RING_SCOPE.x, "y": RING_SCOPE.y},
		"upland_observatory_chart": {"x": CHART_DESK.x, "y": CHART_DESK.y},
		"upland_observatory_door": {"x": DOME_DOOR.x, "y": DOME_DOOR.y},
		"upland_observatory_lens": {"x": DOME_LENS.x, "y": DOME_LENS.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary:
		return {}
	var progress := INITIAL_PROGRESS.duplicate()
	for key in progress:
		if not value.get(key) is bool:
			return {}
		progress[key] = value[key]
	if progress["chart_plotted"] and not (progress["band_read"] and progress["ring_read"]):
		return {}
	if (progress["echo_recorded"] and not progress["chart_plotted"]) or (progress["filed"] and not progress["echo_recorded"]):
		return {}
	return progress

static func step_allowed(progress: Dictionary, cell: Vector2i) -> bool:
	return cell.x < DOME_DOOR.x or progress["chart_plotted"]

static func plot_matches(action: String) -> bool:
	var plot: Dictionary = PLOTS[action]
	return plot["band"] == BAND_READING and plot["ring"] == RING_READING
