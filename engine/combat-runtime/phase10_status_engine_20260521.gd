# Phase 10 status hook scaffold. Version: PHASE10_20260521
class_name Phase10StatusEngine
extends RefCounted

static func apply_status(unit: Dictionary, status: Dictionary) -> Dictionary:
	var statuses: Array = []
	for existing_status in unit.get("statuses", []):
		statuses.append(existing_status)
	statuses.append(status.duplicate(true))
	unit["statuses"] = statuses
	return unit

static func tick_statuses(unit: Dictionary) -> Dictionary:
	var kept: Array = []
	for value in unit.get("statuses", []):
		var s: Dictionary = value
		var duration: int = int(s.get("duration", 0)) - 1
		if duration > 0:
			s["duration"] = duration
			kept.append(s)
	unit["statuses"] = kept
	return unit

static func has_status(unit: Dictionary, status_id: String) -> bool:
	for s in unit.get("statuses", []):
		if str(s.get("status_id", "")) == status_id:
			return true
	return false
