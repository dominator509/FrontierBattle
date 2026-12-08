extends RefCounted

const ZONE := "nibiru_iltara_breakwater"
const ENTRY := Vector2i(0, 2)
const SENTRY_CELL := Vector2i(3, 2)
const RELAY_CELL := Vector2i(5, 1)
const ENTER := "enter_iltara_breakwater"
const RETURN := "return_to_iltara_harbor"
const CONFRONT := "confront_breakwater_sentry"
const SAMPLE := "sample_breakwater_relay"
const REPORT := "file_breakwater_findings"
const REPORT_XP := 1300
const WARNING := "The breakwater is exposed to hostile machinery and alternating tide surges. Party members with pressure resistance take less surge damage. A lost battle sends the party back to the foot of the harbor steps."
const INITIAL_PROGRESS := {"sentry": {}, "relay_sampled": false, "reported": false}

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 6, "height": 4,
		"blocked_cells": [
			{"x": 1, "y": 0}, {"x": 3, "y": 0}, {"x": 3, "y": 1},
			{"x": 3, "y": 3}, {"x": 5, "y": 3}
		]
	},
	"spawn_anchors": {
		"iltara_breakwater_return": {"x": ENTRY.x, "y": ENTRY.y},
		"iltara_breakwater_sentry": {"x": SENTRY_CELL.x, "y": SENTRY_CELL.y},
		"iltara_breakwater_relay": {"x": RELAY_CELL.x, "y": RELAY_CELL.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("sentry") is Dictionary:
		return {}
	if not value.get("relay_sampled") is bool or not value.get("reported") is bool:
		return {}
	if value["reported"] and not value["relay_sampled"]:
		return {}
	return {"sentry": value["sentry"], "relay_sampled": value["relay_sampled"], "reported": value["reported"]}
