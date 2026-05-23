# Phase 10 targeting scaffold. Version: PHASE10_20260521
class_name Phase10TargetingModel
extends RefCounted

static func manhattan(a: Dictionary, b: Dictionary) -> int:
	return abs(int(a.get("x", 0)) - int(b.get("x", 0))) + abs(int(a.get("y", 0)) - int(b.get("y", 0)))

static func in_range(a: Dictionary, b: Dictionary, range_value: int) -> bool:
	return manhattan(a, b) <= range_value

static func has_line_of_sight(board, a: Dictionary, b: Dictionary) -> bool:
	# Placeholder: orthogonal line-of-sight only for Phase 10.
	var ax := int(a.get("x", 0)); var ay := int(a.get("y", 0))
	var bx := int(b.get("x", 0)); var by := int(b.get("y", 0))
	if ax != bx and ay != by:
		return false
	if ax == bx:
		var step := 1 if by >= ay else -1
		for y in range(ay + step, by, step):
			if board.is_blocked({"x": ax, "y": y}): return false
	else:
		var step := 1 if bx >= ax else -1
		for x in range(ax + step, bx, step):
			if board.is_blocked({"x": x, "y": ay}): return false
	return true

static func legal_basic_attack(attacker_pos: Dictionary, target_pos: Dictionary, weapon_range: int, board) -> bool:
	return in_range(attacker_pos, target_pos, weapon_range) and has_line_of_sight(board, attacker_pos, target_pos)
