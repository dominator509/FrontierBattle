extends RefCounted

const ARRIVAL_ID := "astral_plane_veilcourt"
const ZONE := "veilcourt_witness_gallery"
const CLERK := Vector2i(1, 2)
const ENTRY := Vector2i(0, 2)
const HEARING_BENCH := Vector2i(1, 1)
const NEAR_ARCH := Vector2i(2, 2)
const FAR_ARCH := Vector2i(4, 2)
const HOLD_PLATE := Vector2i(4, 3)
const WITNESS_ALCOVE := Vector2i(6, 1)

const UNSTARTED := "unstarted"
const BRIEFED := "briefed"
const ESCORTING_FAR := "escorting_far"
const ESCORTING_NEAR := "escorting_near"
const TESTIMONY_RECORDED := "testimony_recorded"
const FILED := "filed"
const STAGES := [UNSTARTED, BRIEFED, ESCORTING_FAR, ESCORTING_NEAR, TESTIMONY_RECORDED, FILED]
const INITIAL_PROGRESS := {"stage": UNSTARTED, "witness_cell": {}}

const ACCEPT := "accept_veilcourt_unheard_petition"
const ENTER := "enter_veilcourt_witness_gallery"
const LEAVE := "leave_veilcourt_witness_gallery"
const CROSS := "cross_veilcourt_gallery_arch"
const ESCORT := "escort_veilcourt_witness"
const GUIDE_ACROSS := "hold_veilcourt_arch_for_witness"
const HEAR := "record_veilcourt_witness_testimony"
const FILE := "file_veilcourt_petition"
const REPORT_XP := 2800

const ARRIVAL_ANCHORS := {"veilcourt_petitions_clerk": {"x": CLERK.x, "y": CLERK.y}}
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
		"veilcourt_gallery_exit": {"x": ENTRY.x, "y": ENTRY.y},
		"veilcourt_hearing_bench": {"x": HEARING_BENCH.x, "y": HEARING_BENCH.y},
		"veilcourt_near_arch": {"x": NEAR_ARCH.x, "y": NEAR_ARCH.y},
		"veilcourt_far_arch": {"x": FAR_ARCH.x, "y": FAR_ARCH.y},
		"veilcourt_hold_plate": {"x": HOLD_PLATE.x, "y": HOLD_PLATE.y},
		"veilcourt_witness_alcove": {"x": WITNESS_ALCOVE.x, "y": WITNESS_ALCOVE.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("stage") not in STAGES or not value.get("witness_cell") is Dictionary:
		return {}
	var stage: String = value["stage"]
	var witness: Dictionary = value["witness_cell"]
	if escorting(stage):
		if witness.size() != 2 or not witness.has("x") or not witness.has("y"):
			return {}
	elif not witness.is_empty():
		return {}
	return {"stage": stage, "witness_cell": witness}

static func escorting(stage: String) -> bool:
	return stage in [ESCORTING_FAR, ESCORTING_NEAR]

static func on_far_bank(cell: Vector2i) -> bool:
	return cell.x >= FAR_ARCH.x
