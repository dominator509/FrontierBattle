extends RefCounted

const Dispatch = preload("res://src/runtime/CalibratedFirstDispatch.gd")
const Petition = preload("res://src/runtime/VeilcourtPetition.gd")
const Calitha = preload("res://src/runtime/CalithaQuietSignal.gd")

const FIRST_ARRIVAL := Petition.ARRIVAL_ID
const SECOND_ARRIVAL := Calitha.ARRIVAL_ID

const BEGIN := "begin_echo_dispatch"
const LAUNCH := "launch_echo_dispatch"
const RECORD := "record_echo_dispatch_reading"
const TRANSFER := "transfer_echo_dispatch"
const FILE := "file_echo_dispatch"
const REPORT_XP := 5400

static func active_arrival(stage: String) -> String:
	return Dispatch.active_arrival(stage, FIRST_ARRIVAL, SECOND_ARRIVAL)
