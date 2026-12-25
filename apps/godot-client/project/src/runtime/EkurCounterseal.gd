extends RefCounted

const ZONE := "ekur_sealhouse"
const ENTRY := Vector2i(0, 2)
const BAILIFF_POST := Vector2i(2, 2)
const PRESS_GATE := Vector2i(3, 2)
const PRESS := Vector2i(5, 2)

const ENTER := "enter_ekur_sealhouse"
const LEAVE := "leave_ekur_sealhouse"
const CHALLENGE := "challenge_ekur_seal_bailiff"
const TAKE_IMPRESSION := "take_ekur_counterseal_impression"
const FILE := "file_ekur_counterseal"
const REPORT_XP := 260
const WARNING := "The Bailiff can strike up to three tiles\nin a clear row or column.\nUse the file racks for cover.\nIf you lose, the party returns to the\nSealhouse entrance."

const INITIAL_PROGRESS := {"bailiff": {}, "impression": false}
const MAP := {
	"area_id": ZONE,
	"map_layout": {"width": 6, "height": 4, "blocked_cells": [
		{"x": 0, "y": 0}, {"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 3},
		{"x": 5, "y": 0}, {"x": 5, "y": 3}
	]},
	"spawn_anchors": {
		"sealhouse_exit": {"x": ENTRY.x, "y": ENTRY.y},
		"sealhouse_bailiff": {"x": BAILIFF_POST.x, "y": BAILIFF_POST.y},
		"sealhouse_press_gate": {"x": PRESS_GATE.x, "y": PRESS_GATE.y},
		"sealhouse_press": {"x": PRESS.x, "y": PRESS.y}
	}
}

static func filed(progress: Dictionary) -> bool:
	return progress["bailiff"].get("returned", false)

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("bailiff") is Dictionary or not value.get("impression") is bool:
		return {}
	if value["impression"] and value["bailiff"].is_empty():
		return {}
	return {"bailiff": value["bailiff"], "impression": value["impression"]}
