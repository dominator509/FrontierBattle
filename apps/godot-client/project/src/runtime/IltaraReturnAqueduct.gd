extends RefCounted

const ZONE := "nibiru_iltara_return_aqueduct"
const INTAKE := Vector2i(0, 2)
const GAUGE := Vector2i(1, 1)
const COIL := Vector2i(1, 3)
const APERTURE := Vector2i(2, 2)
const RETURN_ANCHOR := Vector2i(4, 2)
const SURVEY_PLATE := Vector2i(6, 1)

const UNTRACED := "untraced"
const TRACED := "traced"
const TRIPPED := "tripped"
const ALIGNED := "aligned"
const CROSSED := "crossed"
const RECORDED := "recorded"
const FILED := "filed"
const STAGES := [UNTRACED, TRACED, TRIPPED, ALIGNED, CROSSED, RECORDED, FILED]
const PLATE_STAGES := [RECORDED, FILED]

const ENTER := "enter_iltara_aqueduct"
const LEAVE := "leave_iltara_aqueduct"
const READ_GAUGE := "read_aqueduct_gauge"
const ALIGN_EBB := "align_aqueduct_ebb"
const ALIGN_RISE := "align_aqueduct_rise"
const CROSS := "cross_aqueduct_rift"
const RETURN := "return_through_aqueduct_rift"
const COPY_PLATE := "copy_aqueduct_plate"
const FILE := "file_aqueduct_survey"
const REPORT_XP := 2000
const WARNING := "The rift leads to the sealed survey chamber across the aqueduct. On the far side, use the return anchor to come back."

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 7, "height": 4,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 2, "y": 1}, {"x": 2, "y": 3},
			{"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 2}, {"x": 3, "y": 3},
			{"x": 4, "y": 0}, {"x": 5, "y": 3}, {"x": 6, "y": 3}
		]
	},
	"spawn_anchors": {
		"iltara_aqueduct_intake": {"x": INTAKE.x, "y": INTAKE.y},
		"iltara_aqueduct_gauge": {"x": GAUGE.x, "y": GAUGE.y},
		"iltara_aqueduct_coil": {"x": COIL.x, "y": COIL.y},
		"iltara_aqueduct_aperture": {"x": APERTURE.x, "y": APERTURE.y},
		"iltara_aqueduct_return": {"x": RETURN_ANCHOR.x, "y": RETURN_ANCHOR.y},
		"iltara_aqueduct_plate": {"x": SURVEY_PLATE.x, "y": SURVEY_PLATE.y}
	}
}

static func has_crossed(stage: String) -> bool:
	return stage == CROSSED or stage in PLATE_STAGES
