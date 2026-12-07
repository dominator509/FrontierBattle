extends RefCounted

const ZONE := "ekur_lower_pump_gallery"
const ENTRY := Vector2i(0, 2)
const DRAIN_CONTROL := Vector2i(1, 3)
const FLOODED_AISLE := Vector2i(2, 2)
const WATCH_PLATFORM := Vector2i(4, 2)

const UNSTARTED := "unstarted"
const ASSIGNED := "assigned"
const DRAINED := "drained"
const ESCORTING := "escorting"
const AT_CARRIAGE := "at_carriage"
const AT_DESK := "at_desk"
const FILED := "filed"
const STAGES := [UNSTARTED, ASSIGNED, DRAINED, ESCORTING, AT_CARRIAGE, AT_DESK, FILED]
const GALLERY_STAGES := [ASSIGNED, DRAINED, ESCORTING]

const ACCEPT := "accept_missing_lockkeeper"
const ENTER := "enter_lower_pump_gallery"
const DRAIN := "drain_lower_pump_gallery"
const RESCUE := "reach_stranded_lockkeeper"
const EXIT := "leave_lower_pump_gallery"
const FILE := "file_lockkeeper_rescue"

const REPORT_XP := 180
const MAP := {
	"area_id": ZONE,
	"map_layout": {"width": 5, "height": 4, "blocked_cells": [
		{"x": 2, "y": 0}, {"x": 2, "y": 1}, {"x": 2, "y": 3}, {"x": 4, "y": 0}
	]},
	"spawn_anchors": {
		"pump_gallery_hatch": {"x": ENTRY.x, "y": ENTRY.y},
		"pump_gallery_drain": {"x": DRAIN_CONTROL.x, "y": DRAIN_CONTROL.y},
		"pump_gallery_aisle": {"x": FLOODED_AISLE.x, "y": FLOODED_AISLE.y},
		"pump_gallery_watch": {"x": WATCH_PLATFORM.x, "y": WATCH_PLATFORM.y}
	}
}

static func step_allowed(stage: String, cell: Vector2i) -> bool:
	return stage != ASSIGNED or cell.x < FLOODED_AISLE.x
