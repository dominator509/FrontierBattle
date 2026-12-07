extends RefCounted

const ZONE := "nibiru_iltara_meridian_anchorhouse"
const ENTRY := Vector2i(0, 2)
const LIFT := Vector2i(0, 3)
const HOME_ANCHOR := Vector2i(1, 1)
const TEST_PAD := Vector2i(2, 2)
const CRADLE := Vector2i(4, 2)
const STAMPING_PLATE := Vector2i(6, 1)

const UNBOUND := "unbound"
const BOUND := "bound"
const OUTBOUND := "outbound"
const STAMPED := "stamped"
const RETURNED := "returned"
const VERIFIED := "verified"
const FILED := "filed"
const STAGES := [UNBOUND, BOUND, OUTBOUND, STAMPED, RETURNED, VERIFIED, FILED]

const ENTER := "enter_meridian_anchorhouse"
const LEAVE := "leave_meridian_anchorhouse"
const BIND := "bind_anchorhouse_home_anchor"
const SEND_TEST := "run_anchorhouse_outbound_test"
const STAMP := "stamp_anchorhouse_test_token"
const RECALL := "recall_anchorhouse_test"
const RETURN_TEST := "run_anchorhouse_return_test"
const VERIFY := "verify_anchorhouse_trace"
const USE_LIFT := "use_anchorhouse_service_lift"
const FILE := "file_anchorhouse_calibration"
const REPORT_XP := 3700

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 7, "height": 4,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 2, "y": 0},
			{"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 2}, {"x": 3, "y": 3},
			{"x": 4, "y": 0}, {"x": 5, "y": 3}, {"x": 6, "y": 3}
		]
	},
	"spawn_anchors": {
		"anchorhouse_causeway_trail": {"x": ENTRY.x, "y": ENTRY.y},
		"anchorhouse_lift": {"x": LIFT.x, "y": LIFT.y},
		"anchorhouse_home": {"x": HOME_ANCHOR.x, "y": HOME_ANCHOR.y},
		"anchorhouse_test_pad": {"x": TEST_PAD.x, "y": TEST_PAD.y},
		"anchorhouse_cradle": {"x": CRADLE.x, "y": CRADLE.y},
		"anchorhouse_stamp": {"x": STAMPING_PLATE.x, "y": STAMPING_PLATE.y}
	}
}

static func testing_far_anchor(stage: String) -> bool:
	return stage in [OUTBOUND, STAMPED]

static func lift_available(stage: String) -> bool:
	return stage in [VERIFIED, FILED]
