extends RefCounted

const ZONE := "arcturus_calitha_light_station__therapy_wards"
const ENTRY := Vector2i(0, 1)
const SWITCHBOARD := Vector2i(1, 1)
const LIGHT_BATH := Vector2i(1, 0)
const THERAPY_GATE := Vector2i(2, 0)
const THERAPY_CELL := Vector2i(3, 0)
const RECORDS_GATE := Vector2i(2, 2)
const RECORDS_WARD := Vector2i(3, 2)
const ISOLATION_GATE := Vector2i(2, 1)
const MONITOR := Vector2i(5, 1)

const ISOLATED := "isolated"
const THERAPY_FEED := "therapy"
const RECORDS_FEED := "records"
const BALANCED := "balanced"
const INITIAL_PROGRESS := {"feed": ISOLATED, "therapy_read": false, "records_read": false, "commissioned": false}

const ENTER := "enter_calitha_therapy_wards"
const LEAVE := "leave_calitha_therapy_wards"
const POWER_THERAPY := "power_calitha_therapy_cell"
const POWER_RECORDS := "power_calitha_records_ward"
const READ_THERAPY := "log_calitha_therapy_reading"
const READ_RECORDS := "log_calitha_records_reading"
const BALANCE := "balance_calitha_ward_feeds"
const COMMISSION := "recommission_calitha_therapy_wards"
const REPORT_XP := 7800

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 6, "height": 3,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 4, "y": 0}, {"x": 5, "y": 0},
			{"x": 0, "y": 2}, {"x": 4, "y": 2}, {"x": 5, "y": 2}
		]
	},
	"spawn_anchors": {
		"therapy_return": {"x": ENTRY.x, "y": ENTRY.y},
		"therapy_switchboard": {"x": SWITCHBOARD.x, "y": SWITCHBOARD.y},
		"therapy_light_bath": {"x": LIGHT_BATH.x, "y": LIGHT_BATH.y},
		"therapy_cell_gate": {"x": THERAPY_GATE.x, "y": THERAPY_GATE.y},
		"therapy_cell": {"x": THERAPY_CELL.x, "y": THERAPY_CELL.y},
		"therapy_records_gate": {"x": RECORDS_GATE.x, "y": RECORDS_GATE.y},
		"therapy_records_ward": {"x": RECORDS_WARD.x, "y": RECORDS_WARD.y},
		"therapy_isolation_gate": {"x": ISOLATION_GATE.x, "y": ISOLATION_GATE.y},
		"therapy_isolation_monitor": {"x": MONITOR.x, "y": MONITOR.y}
	}
}

static func step_allowed(progress: Dictionary, cell: Vector2i) -> bool:
	var feed: String = progress["feed"]
	match cell:
		THERAPY_GATE, THERAPY_CELL:
			return feed in [THERAPY_FEED, BALANCED]
		RECORDS_GATE, RECORDS_WARD:
			return feed in [RECORDS_FEED, BALANCED]
	return cell.x < ISOLATION_GATE.x or feed == BALANCED

static func actions(progress: Dictionary, cell: Vector2i) -> Array[String]:
	match cell:
		ENTRY:
			return [LEAVE]
		SWITCHBOARD:
			if progress["feed"] == BALANCED:
				return []
			if progress["therapy_read"] and progress["records_read"]:
				return [BALANCE]
			var options: Array[String] = []
			if not progress["therapy_read"] and progress["feed"] != THERAPY_FEED:
				options.append(POWER_THERAPY)
			if not progress["records_read"] and progress["feed"] != RECORDS_FEED:
				options.append(POWER_RECORDS)
			return options
		THERAPY_CELL:
			if step_allowed(progress, cell) and not progress["therapy_read"]:
				return [READ_THERAPY]
		RECORDS_WARD:
			if step_allowed(progress, cell) and not progress["records_read"]:
				return [READ_RECORDS]
		MONITOR:
			if progress["feed"] == BALANCED and not progress["commissioned"]:
				return [COMMISSION]
	return []

static func advance(progress: Dictionary, action: String) -> void:
	match action:
		POWER_THERAPY:
			progress["feed"] = THERAPY_FEED
		POWER_RECORDS:
			progress["feed"] = RECORDS_FEED
		READ_THERAPY:
			progress["therapy_read"] = true
		READ_RECORDS:
			progress["records_read"] = true
		BALANCE:
			progress["feed"] = BALANCED
		COMMISSION:
			progress["commissioned"] = true

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("feed") not in [ISOLATED, THERAPY_FEED, RECORDS_FEED, BALANCED]:
		return {}
	if not value.get("therapy_read") is bool or not value.get("records_read") is bool or not value.get("commissioned") is bool:
		return {}
	var feed: String = value["feed"]
	var therapy_read: bool = value["therapy_read"]
	var records_read: bool = value["records_read"]
	var commissioned: bool = value["commissioned"]
	if feed == ISOLATED and (therapy_read or records_read):
		return {}
	if (feed == BALANCED and not (therapy_read and records_read)) or (commissioned and feed != BALANCED):
		return {}
	return {"feed": feed, "therapy_read": therapy_read, "records_read": records_read, "commissioned": commissioned}
