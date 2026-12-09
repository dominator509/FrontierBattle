extends RefCounted

const Crafting = preload("res://src/runtime/CampaignCrafting.gd")
const Equipment = preload("res://src/runtime/CampaignEquipment.gd")

const DEPOSIT := "deposit"
const WITHDRAW := "withdraw"
const MATERIALS := {Crafting.CANVAS: "Canvas offcuts", Crafting.CORD: "Binding cord"}

static func read_contents(value: Variant) -> Variant:
	if not value is Dictionary or value.size() > Equipment.ITEMS.size() + MATERIALS.size():
		return null
	var contents := {}
	for item in value:
		var count: Variant = value[item]
		if not (count is int or count is float) or not is_finite(float(count)) or count < 1 or count > 2_147_483_647 or int(count) != count:
			return null
		if Equipment.ITEMS.has(item):
			if count != 1:
				return null
		elif not MATERIALS.has(item):
			return null
		contents[item] = int(count)
	return contents
