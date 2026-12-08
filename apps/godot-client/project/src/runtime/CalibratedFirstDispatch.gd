extends RefCounted

const Varrak = preload("res://src/runtime/VarrakFurnaceWatch.gd")
const Aurelion = preload("res://src/runtime/AurelionReturningLight.gd")

const UNSTARTED := "unstarted"
const COMMISSIONED := "commissioned"
const FIRST_LEG := "first_leg"
const SECOND_LEG := "second_leg"
const RETURNED := "returned"
const FILED := "filed"
const STAGES := [UNSTARTED, COMMISSIONED, FIRST_LEG, SECOND_LEG, RETURNED, FILED]
const FIRST_ARRIVAL := Varrak.ARRIVAL_ID
const SECOND_ARRIVAL := Aurelion.ARRIVAL_ID

const BEGIN := "begin_first_dispatch"
const LAUNCH := "launch_first_dispatch"
const TRANSFER := "transfer_first_dispatch"
const FILE := "file_first_dispatch"
const REPORT_XP := 5200

static func active_arrival(stage: String, first := FIRST_ARRIVAL, second := SECOND_ARRIVAL) -> String:
	match stage:
		FIRST_LEG:
			return first
		SECOND_LEG:
			return second
	return ""

static func after_return(stage: String, surveyed: bool) -> String:
	if active_arrival(stage).is_empty():
		return stage
	return RETURNED if stage == SECOND_LEG and surveyed else COMMISSIONED
