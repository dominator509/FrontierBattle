# Phase 10 tactical board scaffold. Version: PHASE10_20260521
class_name Phase10TacticalBoard
extends RefCounted

var width: int
var height: int
var blockers := {}
var occupants := {}

func _init(p_width: int = 8, p_height: int = 8) -> void:
	width = p_width
	height = p_height

func _key(coord: Dictionary) -> String:
	return str(int(coord.get("x", 0))) + ":" + str(int(coord.get("y", 0)))

func in_bounds(coord: Dictionary) -> bool:
	var x := int(coord.get("x", -1))
	var y := int(coord.get("y", -1))
	return x >= 0 and y >= 0 and x < width and y < height

func is_blocked(coord: Dictionary) -> bool:
	return blockers.has(_key(coord))

func is_occupied(coord: Dictionary) -> bool:
	return occupants.has(_key(coord))

func can_enter(coord: Dictionary) -> bool:
	return in_bounds(coord) and not is_blocked(coord) and not is_occupied(coord)

func add_blocker(coord: Dictionary) -> void:
	if in_bounds(coord):
		blockers[_key(coord)] = true

func remove_blocker(coord: Dictionary) -> void:
	blockers.erase(_key(coord))

func place_unit(unit_id: String, coord: Dictionary) -> bool:
	if not can_enter(coord):
		return false
	occupants[_key(coord)] = unit_id
	return true

func remove_unit(unit_id: String) -> void:
	for k in occupants.keys():
		if occupants[k] == unit_id:
			occupants.erase(k)
			return

func move_unit(unit_id: String, to_coord: Dictionary) -> bool:
	if not can_enter(to_coord):
		return false
	remove_unit(unit_id)
	occupants[_key(to_coord)] = unit_id
	return true

func neighbors(coord: Dictionary) -> Array:
	var x := int(coord.get("x", 0))
	var y := int(coord.get("y", 0))
	var candidates := [
		{"x": x + 1, "y": y},
		{"x": x - 1, "y": y},
		{"x": x, "y": y + 1},
		{"x": x, "y": y - 1}
	]
	var result := []
	for c in candidates:
		if in_bounds(c) and not is_blocked(c):
			result.append(c)
	return result
