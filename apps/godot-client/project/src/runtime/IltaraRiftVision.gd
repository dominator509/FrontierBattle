extends RefCounted

const ZONE := "nibiru_iltara_rift_vision"
const ENTRY := Vector2i(0, 2)
const TRACE_CELL := Vector2i(1, 1)
const CROSSING := Vector2i(2, 2)
const ENGINE_IMPRINT := Vector2i(4, 2)

const UNSEEN := "unseen"
const SIGNAL_TRACED := "signal_traced"
const WITNESSED := "witnessed"
const REPORTED := "reported"
const STAGES := [UNSEEN, SIGNAL_TRACED, WITNESSED, REPORTED]

const ENTER := "enter_iltara_vision"
const RETURN := "return_from_iltara_vision"
const TRACE := "trace_iltara_echo"
const OBSERVE := "observe_star_engine"
const REPORT := "report_iltara_vision"
const WARNING := "The rift opens into a vision. Your party stays anchored to the harbor overlook. Follow the return anchor to wake when you are ready."
const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 5, "height": 4,
		"blocked_cells": [
			{"x": 2, "y": 0}, {"x": 2, "y": 1}, {"x": 2, "y": 3},
			{"x": 4, "y": 1}, {"x": 4, "y": 3}
		]
	},
	"spawn_anchors": {
		"iltara_vision_return": {"x": ENTRY.x, "y": ENTRY.y},
		"iltara_vision_signal": {"x": TRACE_CELL.x, "y": TRACE_CELL.y},
		"iltara_vision_crossing": {"x": CROSSING.x, "y": CROSSING.y},
		"iltara_vision_engine": {"x": ENGINE_IMPRINT.x, "y": ENGINE_IMPRINT.y}
	}
}
