extends RefCounted

const ZONE := "nibiru_iltara_fractured_causeway"
const ENTRY := Vector2i(0, 2)
const BREAK_CELL := Vector2i(3, 2)
const IMPRINT_CELL := Vector2i(5, 1)

const ENTER := "enter_fractured_causeway"
const LEAVE := "leave_fractured_causeway"
const CONFRONT := "confront_causeway_echo"
const COPY_IMPRINT := "copy_causeway_imprint"
const FILE := "file_causeway_imprint"
const REPORT_XP := 3500
const WARNING := "An echo holds the broken span. During the fight, end a move on each marked anchor before the final strike. A lost battle sends the party back to the survey cairn."
const INITIAL_PROGRESS := {"echo": {}, "imprint_copied": false, "filed": false}

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 6, "height": 4,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 3, "y": 0}, {"x": 3, "y": 1},
			{"x": 3, "y": 3}, {"x": 5, "y": 3}
		]
	},
	"spawn_anchors": {
		"fractured_causeway_cairn": {"x": ENTRY.x, "y": ENTRY.y},
		"fractured_causeway_break": {"x": BREAK_CELL.x, "y": BREAK_CELL.y},
		"fractured_causeway_imprint": {"x": IMPRINT_CELL.x, "y": IMPRINT_CELL.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("echo") is Dictionary:
		return {}
	if not value.get("imprint_copied") is bool or not value.get("filed") is bool:
		return {}
	if value["filed"] and not value["imprint_copied"]:
		return {}
	return {"echo": value["echo"], "imprint_copied": value["imprint_copied"], "filed": value["filed"]}
