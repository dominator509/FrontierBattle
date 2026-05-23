# Phase 10 death/downed state scaffold. Version: PHASE10_20260521
class_name Phase10DeathStateMachine
extends RefCounted

static func state_after_damage(hp_after: int, allow_downed: bool = true) -> String:
	if hp_after > 0:
		return "ALIVE"
	return "DOWNED" if allow_downed else "DEAD"

static func confirm_death(current_state: String) -> String:
	if current_state == "DOWNED":
		return "DEAD"
	return current_state

static func remove_dead(current_state: String) -> String:
	if current_state == "DEAD":
		return "REMOVED"
	return current_state
