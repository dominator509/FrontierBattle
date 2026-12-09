extends RefCounted

const CANVAS := "canvas_offcuts"
const CORD := "binding_cord"
const RECIPE_COST := {CANVAS: 2, CORD: 1}
const TRADER_CLASS_ID := "trader_craftsman"
const TRADER_SALVAGE_CREDITS := 1
const INITIAL_PROGRESS := {"canvas_collected": false, "vest_crafted": false, "trader_credit": false}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.size() not in [2, 3]:
		return {}
	if not value.get("canvas_collected") is bool or not value.get("vest_crafted") is bool:
		return {}
	if value.size() == 3 and not value.get("trader_credit") is bool:
		return {}
	return {
		"canvas_collected": value["canvas_collected"],
		"vest_crafted": value["vest_crafted"],
		"trader_credit": value.get("trader_credit", false)
	}

static func earned_materials(permit_earned: bool, canvas_collected: bool, audit_complete: bool) -> Dictionary:
	return {
		CANVAS: int(permit_earned) + (2 if canvas_collected else 0),
		CORD: 2 if audit_complete else 0
	}

static func can_craft(materials: Dictionary) -> bool:
	for material in RECIPE_COST:
		if materials.get(material, 0) < RECIPE_COST[material]:
			return false
	return true
