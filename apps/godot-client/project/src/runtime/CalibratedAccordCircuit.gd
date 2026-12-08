extends RefCounted

const First = preload("res://src/runtime/CalibratedFirstDispatch.gd")
const Echo = preload("res://src/runtime/CalibratedEchoDispatch.gd")
const Court = preload("res://src/runtime/AstralReflectionCourt.gd")

const ARRIVALS := [First.FIRST_ARRIVAL, First.SECOND_ARRIVAL, Echo.FIRST_ARRIVAL, Echo.SECOND_ARRIVAL]
const ACCORD_BEARINGS := [First.FIRST_ARRIVAL, First.SECOND_ARRIVAL, Court.ZONE, Echo.SECOND_ARRIVAL]

const UNSTARTED := "unstarted"
const COMMISSIONED := "commissioned"
const UNDERWAY := "underway"
const RETURNED := "returned"
const FILED := "filed"
const INITIAL_PROGRESS := {"stage": UNSTARTED, "leg": 0}

const BEGIN := "begin_accord_circuit"
const LAUNCH := "launch_accord_circuit"
const RECORD := "record_accord_circuit_court_bearing"
const TRANSFER := "transfer_accord_circuit"
const FILE := "file_accord_circuit"
const REPORT_XP := 7100

static func uses_court_reading(progress: Dictionary) -> bool:
	return progress["stage"] == UNDERWAY and ARRIVALS[progress["leg"]] == Echo.FIRST_ARRIVAL

static func after_return(progress: Dictionary, surveyed: bool) -> Dictionary:
	if progress["stage"] != UNDERWAY:
		return progress
	if progress["leg"] == ARRIVALS.size() - 1 and surveyed:
		return {"stage": RETURNED, "leg": ARRIVALS.size()}
	return {"stage": COMMISSIONED, "leg": 0}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("stage") is String:
		return {}
	var leg: Variant = value.get("leg")
	if not (leg is int or leg is float) or leg < 0 or leg > ARRIVALS.size() or int(leg) != leg:
		return {}
	var stage: String = value["stage"]
	match stage:
		UNSTARTED, COMMISSIONED:
			if leg != 0:
				return {}
		UNDERWAY:
			if leg >= ARRIVALS.size():
				return {}
		RETURNED, FILED:
			if leg != ARRIVALS.size():
				return {}
		_:
			return {}
	return {"stage": stage, "leg": int(leg)}