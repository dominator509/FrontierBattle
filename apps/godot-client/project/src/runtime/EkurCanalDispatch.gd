extends RefCounted

const WaterWrit = preload("res://src/runtime/EkurWaterWrit.gd")
const DryQuays = preload("res://src/runtime/EkurDryQuays.gd")

const ZONE := "ekur_outer_sluice_depot"
const TITLE := "Outer Sluice Depot"
const LANDING := Vector2i(0, 2)
const SIGNAL_POST := Vector2i(2, 3)
const SWING_GATE := Vector2i(3, 2)
const RELIEF_DESK := Vector2i(5, 1)
const FREIGHT_DESK := Vector2i(5, 3)
const DESKS := {WaterWrit.RELIEF: RELIEF_DESK, WaterWrit.FREIGHT: FREIGHT_DESK}
const DESK_NAMES := {WaterWrit.RELIEF: "the relief desk", WaterWrit.FREIGHT: "the freight desk"}

const UNISSUED := "unissued"
const ISSUED := "issued"
const SIGNALLED := "signalled"
const DELIVERED := "delivered"
const STAGES := [UNISSUED, ISSUED, SIGNALLED, DELIVERED]

const COLLECT := "collect_sealed_canal_dispatch"
const DEPART := "take_canal_skiff_to_outer_sluice"
const SIGNAL := "signal_outer_sluice_gate"
const DELIVER := "deliver_outer_sluice_dispatch"
const RETURN := "return_by_outer_sluice_skiff"
const REPORT_XP := 280

const MAP := {
	"area_id": ZONE,
	"map_layout": {"width": 6, "height": 5, "blocked_cells": [
		{"x": 0, "y": 0}, {"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 3},
		{"x": 3, "y": 4}, {"x": 4, "y": 4}, {"x": 5, "y": 0}
	]},
	"spawn_anchors": {
		"dispatch_landing": {"x": LANDING.x, "y": LANDING.y},
		"dispatch_signal_post": {"x": SIGNAL_POST.x, "y": SIGNAL_POST.y},
		"dispatch_swing_gate": {"x": SWING_GATE.x, "y": SWING_GATE.y},
		"dispatch_relief_desk": {"x": RELIEF_DESK.x, "y": RELIEF_DESK.y},
		"dispatch_freight_desk": {"x": FREIGHT_DESK.x, "y": FREIGHT_DESK.y},
		"dispatch_dry_quays_walkway": {"x": DryQuays.DEPOT_WALKWAY.x, "y": DryQuays.DEPOT_WALKWAY.y}
	}
}

static func step_allowed(stage: String, cell: Vector2i) -> bool:
	return cell.x < SWING_GATE.x or stage in [SIGNALLED, DELIVERED]
