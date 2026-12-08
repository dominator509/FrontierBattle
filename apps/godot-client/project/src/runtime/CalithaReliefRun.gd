extends RefCounted

const Circuit = preload("res://src/runtime/CalibratedAccordCircuit.gd")

const AT_DEPOT := "at_depot"
const DELIVERED := "delivered"
const COLLECT := "collect_calitha_reserve_cell"
const DELIVER := "install_calitha_reserve_cell"
const REPORT_XP := 7200

# In transit, the checkpoint records the arrival holding the cell.
static func carrying(progress: String) -> bool:
	return progress in Circuit.ARRIVALS
