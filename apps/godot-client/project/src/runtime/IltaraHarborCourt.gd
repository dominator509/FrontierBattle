extends RefCounted

const ZONE := "nibiru_iltara_harbor_court"
const ARRIVAL := Vector2i(0, 2)
const REGISTRAR := Vector2i(2, 1)
const OVERLOOK := Vector2i(4, 2)
const BREAKWATER_STEPS := Vector2i(5, 2)
const AQUEDUCT_GATE := Vector2i(1, 3)
const SURVEY_JETTY := Vector2i(0, 3)
const NORTH_ROAD := Vector2i(2, 0)
const ANCHORHOUSE_LIFT := Vector2i(3, 1)
const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 6, "height": 4,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 1, "y": 0}, {"x": 3, "y": 0},
			{"x": 4, "y": 1}, {"x": 5, "y": 1}, {"x": 5, "y": 3}
		]
	},
	"spawn_anchors": {
		"iltara_nexus": {"x": ARRIVAL.x, "y": ARRIVAL.y},
		"iltara_harbor_registrar": {"x": REGISTRAR.x, "y": REGISTRAR.y},
		"iltara_harbor_overlook": {"x": OVERLOOK.x, "y": OVERLOOK.y},
		"iltara_breakwater_steps": {"x": BREAKWATER_STEPS.x, "y": BREAKWATER_STEPS.y},
		"iltara_aqueduct_gate": {"x": AQUEDUCT_GATE.x, "y": AQUEDUCT_GATE.y},
		"iltara_survey_jetty": {"x": SURVEY_JETTY.x, "y": SURVEY_JETTY.y},
		"iltara_north_road": {"x": NORTH_ROAD.x, "y": NORTH_ROAD.y},
		"iltara_anchorhouse_lift": {"x": ANCHORHOUSE_LIFT.x, "y": ANCHORHOUSE_LIFT.y}
	}
}
