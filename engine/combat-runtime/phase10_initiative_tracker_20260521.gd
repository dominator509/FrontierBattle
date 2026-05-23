# Phase 10 initiative scaffold. Version: PHASE10_20260521
class_name Phase10InitiativeTracker
extends RefCounted

var turn_order := []
var cursor := 0

func build_order(units: Dictionary) -> Array:
	turn_order = units.keys()
	turn_order.sort_custom(func(a, b):
		var ua = units[a]
		var ub = units[b]
		var ia := int(ua.get("initiative", 0))
		var ib := int(ub.get("initiative", 0))
		if ia == ib:
			return str(a) < str(b)
		return ia > ib
	)
	cursor = 0
	return turn_order

func current_unit() -> String:
	if turn_order.is_empty(): return ""
	return str(turn_order[cursor % turn_order.size()])

func advance() -> String:
	if turn_order.is_empty(): return ""
	cursor = (cursor + 1) % turn_order.size()
	return current_unit()
