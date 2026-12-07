extends RefCounted

const ZONE := "nibiru_iltara_riftwatch_outpost"
const ENTRY := Vector2i(0, 2)
const TETHER := Vector2i(1, 1)
const NEAR_PAD := Vector2i(2, 2)
const FAR_PAD := Vector2i(4, 2)
const EXPOSED_TILE := Vector2i(5, 2)
const RECEIVER := Vector2i(6, 2)

const UNANCHORED := "unanchored"
const ANCHORED := "anchored"
const CROSSED := "crossed"
const SAMPLED := "sampled"
const FILED := "filed"
const STAGES := [UNANCHORED, ANCHORED, CROSSED, SAMPLED, FILED]
const INITIAL_PROGRESS := {"stage": UNANCHORED, "surging": false, "recoiled": false}

const ENTER := "enter_riftwatch_outpost"
const LEAVE := "leave_riftwatch_outpost"
const ANCHOR := "set_riftwatch_tether"
const WAIT := "wait_out_riftwatch_surge"
const CROSS := "cross_riftwatch_tear"
const SAMPLE := "sample_riftwatch_receiver"
const FILE := "file_riftwatch_survey"
const REPORT_XP := 3300

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 7, "height": 4,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 2, "y": 0},
			{"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 2}, {"x": 3, "y": 3},
			{"x": 4, "y": 0}, {"x": 6, "y": 3}
		]
	},
	"spawn_anchors": {
		"riftwatch_trail": {"x": ENTRY.x, "y": ENTRY.y},
		"riftwatch_tether": {"x": TETHER.x, "y": TETHER.y},
		"riftwatch_near_pad": {"x": NEAR_PAD.x, "y": NEAR_PAD.y},
		"riftwatch_far_pad": {"x": FAR_PAD.x, "y": FAR_PAD.y},
		"riftwatch_exposed": {"x": EXPOSED_TILE.x, "y": EXPOSED_TILE.y},
		"riftwatch_receiver": {"x": RECEIVER.x, "y": RECEIVER.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("stage") not in STAGES:
		return {}
	if not value.get("surging") is bool or not value.get("recoiled") is bool:
		return {}
	if value["stage"] == UNANCHORED and value["surging"]:
		return {}
	if value["recoiled"] and (value["surging"] or not has_crossed(value["stage"])):
		return {}
	return {"stage": value["stage"], "surging": value["surging"], "recoiled": value["recoiled"]}

static func has_crossed(stage: String) -> bool:
	return stage in [CROSSED, SAMPLED, FILED]
