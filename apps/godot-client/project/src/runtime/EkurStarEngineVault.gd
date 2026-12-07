extends RefCounted

const ZONE := "nibiru_ekur_star_engine_vault"
const ENTRY := Vector2i(0, 2)
const GROUND_CELL := Vector2i(1, 0)
const FEED_CELL := Vector2i(1, 3)
const CROSSING := Vector2i(2, 2)
const SURVEY_CELL := Vector2i(5, 2)

const UNSURVEYED := "unsurveyed"
const GROUNDED := "grounded"
const AUXILIARY_LIVE := "auxiliary_live"
const SURVEYED := "surveyed"
const FILED := "filed"
const STAGES := [UNSURVEYED, GROUNDED, AUXILIARY_LIVE, SURVEYED, FILED]
const INITIAL_PROGRESS := {"stage": UNSURVEYED, "feed_tripped": false}

const ENTER := "enter_star_engine_vault"
const RETURN := "leave_star_engine_vault"
const GROUND := "ground_star_engine_conduit"
const TEST_FEED := "test_star_engine_feed"
const SURVEY := "survey_star_engine"
const FILE := "file_star_engine_survey"
const REPORT_XP := 420
const WARNING := "The buried engine has an unstable auxiliary feed. Ground the return conduit before testing it. A surge will force the party back to the hatch."

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 6, "height": 4,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 2, "y": 0}, {"x": 2, "y": 1},
			{"x": 2, "y": 3}, {"x": 4, "y": 1}, {"x": 5, "y": 3}
		]
	},
	"spawn_anchors": {
		"star_engine_vault_return": {"x": ENTRY.x, "y": ENTRY.y},
		"star_engine_ground": {"x": GROUND_CELL.x, "y": GROUND_CELL.y},
		"star_engine_feed": {"x": FEED_CELL.x, "y": FEED_CELL.y},
		"star_engine_crossing": {"x": CROSSING.x, "y": CROSSING.y},
		"star_engine_survey": {"x": SURVEY_CELL.x, "y": SURVEY_CELL.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("stage") not in STAGES or not value.get("feed_tripped") is bool:
		return {}
	return {"stage": value["stage"], "feed_tripped": value["feed_tripped"]}
