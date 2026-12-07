extends RefCounted

const ZONE := "astral_reflection_court"
const STAIR := Vector2i(5, 1)
const ENTRY := Vector2i(0, 2)
const NEAR_MIRROR := Vector2i(1, 2)
const COURT_SEAL := Vector2i(2, 1)
const SPAN := Vector2i(3, 2)
const ECHO_SEAL := Vector2i(4, 1)
const FAR_MIRROR := Vector2i(5, 2)
const ASSESSOR := Vector2i(6, 2)

const UNSTARTED := "unstarted"
const TRACING := "tracing"
const MATCHED := "matched"
const RETURNED := "returned"
const FILED := "filed"
const STAGES := [UNSTARTED, TRACING, MATCHED, RETURNED, FILED]
const WAKING := "waking"
const REFLECTED := "reflected"
const ORIGINAL_IMPRESSION := "court_seal"
const ECHO_IMPRESSION := "echo_seal"
const SEALS := [ORIGINAL_IMPRESSION, ECHO_IMPRESSION]
const INITIAL_PROGRESS := {"stage": UNSTARTED, "layer": WAKING, "seals": []}

const ENTER := "enter_astral_reflection_court"
const LEAVE := "leave_astral_reflection_court"
const SHIFT := "shift_astral_court_layer"
const READ_ORIGINAL := "copy_astral_court_seal"
const READ_ECHO := "copy_astral_echo_seal"
const MATCH := "reconcile_astral_docket"
const FILE := "file_astral_return_bearing"
const REPORT_XP := 6700

const ARRIVAL_ANCHORS := {"astral_reflection_stair": {"x": STAIR.x, "y": STAIR.y}}
const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 7, "height": 4,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 2, "y": 0}, {"x": 6, "y": 0},
			{"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 3}
		]
	},
	"spawn_anchors": {
		"astral_reflection_exit": {"x": ENTRY.x, "y": ENTRY.y},
		"astral_near_mirror": {"x": NEAR_MIRROR.x, "y": NEAR_MIRROR.y},
		"astral_court_seal": {"x": COURT_SEAL.x, "y": COURT_SEAL.y},
		"astral_reflected_span": {"x": SPAN.x, "y": SPAN.y},
		"astral_echo_seal": {"x": ECHO_SEAL.x, "y": ECHO_SEAL.y},
		"astral_far_mirror": {"x": FAR_MIRROR.x, "y": FAR_MIRROR.y},
		"astral_assessor": {"x": ASSESSOR.x, "y": ASSESSOR.y}
	}
}

static func matched(stage: String) -> bool:
	return stage in [MATCHED, RETURNED, FILED]

static func step_allowed(progress: Dictionary, cell: Vector2i) -> bool:
	match cell:
		SPAN:
			return matched(progress["stage"]) or progress["layer"] == REFLECTED
		COURT_SEAL, ASSESSOR:
			return progress["layer"] == WAKING
		ECHO_SEAL:
			return progress["layer"] == REFLECTED
	return true

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("stage") not in STAGES or value.get("layer") not in [WAKING, REFLECTED] or not value.get("seals") is Array:
		return {}
	var seals: Array[String] = []
	for seal in value["seals"]:
		if seal not in SEALS or seal in seals:
			return {}
		seals.append(seal)
	var stage: String = value["stage"]
	var layer: String = value["layer"]
	if stage == UNSTARTED and (layer != WAKING or not seals.is_empty()):
		return {}
	if matched(stage) and (layer != WAKING or seals.size() != SEALS.size()):
		return {}
	return {"stage": stage, "layer": layer, "seals": seals}
