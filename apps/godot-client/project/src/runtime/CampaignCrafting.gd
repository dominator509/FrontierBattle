extends RefCounted

const CANVAS := "canvas_offcuts"
const CORD := "binding_cord"
const RECIPE_COST := {CANVAS: 2, CORD: 1}
const INITIAL_PROGRESS := {"canvas_collected": false, "vest_crafted": false}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.size() != INITIAL_PROGRESS.size():
		return {}
	for key in INITIAL_PROGRESS:
		if not value.get(key) is bool:
			return {}
	return value.duplicate()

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
