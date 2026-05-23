# Phase 10 deterministic combat shared types. Version: PHASE10_20260521
class_name Phase10CombatTypes
extends RefCounted

const GRID_SQUARE := "GRID_SQUARE"

const CMD_PLACE_UNIT := "PLACE_UNIT"
const CMD_MOVE_UNIT := "MOVE_UNIT"
const CMD_BASIC_ATTACK := "BASIC_ATTACK"
const CMD_APPLY_STATUS := "APPLY_STATUS"
const CMD_END_TURN := "END_TURN"
const CMD_DECLARE_RESULT := "DECLARE_RESULT"

const STATE_ALIVE := "ALIVE"
const STATE_DOWNED := "DOWNED"
const STATE_DEAD := "DEAD"
const STATE_REMOVED := "REMOVED"

const VALIDATION_UNVALIDATED_CLIENT_SUMMARY := "UNVALIDATED_CLIENT_SUMMARY"
const VALIDATION_REPLAY_VERIFIED := "REPLAY_VERIFIED"
const VALIDATION_REJECTED := "REJECTED"

static func coord_key(coord: Dictionary) -> String:
	return str(int(coord.get("x", 0))) + ":" + str(int(coord.get("y", 0)))

static func sorted_unit_ids(units: Dictionary) -> Array:
	var ids := units.keys()
	ids.sort()
	return ids
