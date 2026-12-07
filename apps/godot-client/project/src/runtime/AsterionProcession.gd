extends RefCounted

const ARRIVAL_ID := "earth_ancient_greece_asterion_polis"
const ZONE := "asterion_oracle_precinct"
const KEEPER := Vector2i(1, 2)
const ENTRY := Vector2i(0, 2)
const STOA_LEDGER := Vector2i(1, 1)
const WATCH_SLATE := Vector2i(1, 3)
const STEWARD := Vector2i(2, 2)
const PROCESSION_GATE := Vector2i(3, 1)
const WATCH_GATE := Vector2i(3, 3)
const SHRINE_REGISTER := Vector2i(6, 2)

const ACCEPT := "accept_asterion_procession"
const ENTER := "enter_asterion_oracle_precinct"
const LEAVE := "leave_asterion_oracle_precinct"
const READ_LEDGER := "read_asterion_stoa_ledger"
const READ_SLATE := "read_asterion_watch_slate"
const REOPEN_PROCESSION := "reopen_asterion_procession_lane"
const USE_WATCH_DETOUR := "authorize_asterion_watch_detour"
const RECORD := "record_asterion_procession_permit"
const REPORT := "report_asterion_procession"
const REPORT_XP := 2600

const GATES := {REOPEN_PROCESSION: PROCESSION_GATE, USE_WATCH_DETOUR: WATCH_GATE}
const INITIAL_PROGRESS := {
	"accepted": false, "ledger_read": false, "slate_read": false,
	"decision": "", "permit_recorded": false, "reported": false
}
const ARRIVAL_ANCHORS := {"asterion_oracle_keeper": {"x": KEEPER.x, "y": KEEPER.y}}
const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 7, "height": 5,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 2, "y": 4},
			{"x": 3, "y": 0}, {"x": 3, "y": 2}, {"x": 3, "y": 4},
			{"x": 4, "y": 0}, {"x": 5, "y": 4}
		]
	},
	"spawn_anchors": {
		"asterion_precinct_exit": {"x": ENTRY.x, "y": ENTRY.y},
		"asterion_stoa_ledger": {"x": STOA_LEDGER.x, "y": STOA_LEDGER.y},
		"asterion_watch_slate": {"x": WATCH_SLATE.x, "y": WATCH_SLATE.y},
		"asterion_steward": {"x": STEWARD.x, "y": STEWARD.y},
		"asterion_procession_gate": {"x": PROCESSION_GATE.x, "y": PROCESSION_GATE.y},
		"asterion_watch_gate": {"x": WATCH_GATE.x, "y": WATCH_GATE.y},
		"asterion_shrine_register": {"x": SHRINE_REGISTER.x, "y": SHRINE_REGISTER.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("decision") is String:
		return {}
	var progress := INITIAL_PROGRESS.duplicate()
	for key in ["accepted", "ledger_read", "slate_read", "permit_recorded", "reported"]:
		if not value.get(key) is bool:
			return {}
		progress[key] = value[key]
	var decision: String = value["decision"]
	if not decision.is_empty() and (not GATES.has(decision) or not records_read(progress)):
		return {}
	if (progress["permit_recorded"] and decision.is_empty()) or (progress["reported"] and not progress["permit_recorded"]):
		return {}
	progress["decision"] = decision
	if not progress["accepted"] and progress != INITIAL_PROGRESS:
		return {}
	return progress

static func records_read(progress: Dictionary) -> bool:
	return progress["ledger_read"] and progress["slate_read"]

static func precinct_step_allowed(progress: Dictionary, cell: Vector2i) -> bool:
	var divider := PROCESSION_GATE.x
	if cell.x < divider:
		return true
	var decision: String = progress["decision"]
	return GATES.has(decision) and (cell.x > divider or cell == GATES[decision])
