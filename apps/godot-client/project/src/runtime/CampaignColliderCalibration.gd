extends RefCounted

const Expedition = preload("res://src/runtime/CampaignColliderExpedition.gd")
const Waybill = preload("res://src/runtime/StonebriarWaybill.gd")
const Procession = preload("res://src/runtime/AsterionProcession.gd")
const Petition = preload("res://src/runtime/VeilcourtPetition.gd")

const UNSTARTED := "unstarted"
const BRIEFED := "briefed"
const TUNING := "tuning"
const VERIFIED := "verified"
const CALIBRATED := "calibrated"
const STAGES := [UNSTARTED, BRIEFED, TUNING, VERIFIED, CALIBRATED]
const INITIAL_PROGRESS := {"stage": UNSTARTED, "offsets": {}}

const BEGIN := "begin_collider_calibration"
const TRANSFER := "transfer_to_collider_relays"
const TUNE := "tune_collider_relay"
const TEST := "test_collider_return_chord"
const RECALL := "recall_from_collider_relays"
const FILE := "file_collider_calibration"
const TRACE_MISMATCH := "collider_calibration_trace_mismatch"
const REPORT_XP := 4800

const TARGET_BEATS := 3
const OFFSETS := [-1, 0, 1]
const ASTERION_RELAY := Vector2i(4, 1)
const STONEBRIAR_RELAY := Vector2i(5, 2)
const VEILCOURT_RELAY := Vector2i(5, 1)
const RELAYS := {
	Procession.ARRIVAL_ID: {"cell": ASTERION_RELAY, "name": "Asterion", "beats": 2},
	Waybill.ARRIVAL_ID: {"cell": STONEBRIAR_RELAY, "name": "Stonebriar", "beats": 3},
	Petition.ARRIVAL_ID: {"cell": VEILCOURT_RELAY, "name": "Veilcourt", "beats": 4}
}

static func circuit_verified(visits: Dictionary) -> bool:
	for id in RELAYS:
		if visits.get(id) != Expedition.VERIFIED:
			return false
	return true

static func relay_at(cell: Vector2i) -> String:
	for id in RELAYS:
		if RELAYS[id]["cell"] == cell:
			return id
	return ""

static func aligned(offsets: Dictionary) -> bool:
	for id in RELAYS:
		if not offsets.has(id) or RELAYS[id]["beats"] + offsets[id] != TARGET_BEATS:
			return false
	return true

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("stage") not in STAGES or not value.get("offsets") is Dictionary:
		return {}
	var stage: String = value["stage"]
	var offsets := {}
	for id in value["offsets"]:
		var offset: Variant = value["offsets"][id]
		if not RELAYS.has(id) or not (offset is int or offset is float):
			return {}
		if offset < OFFSETS.front() or offset > OFFSETS.back() or offset != int(offset):
			return {}
		offsets[id] = int(offset)
	if stage == UNSTARTED and not offsets.is_empty():
		return {}
	if stage in [VERIFIED, CALIBRATED] and not aligned(offsets):
		return {}
	return {"stage": stage, "offsets": offsets}
