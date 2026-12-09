extends VBoxContainer

signal canvas_requested
signal craft_requested

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Crafting = preload("res://src/runtime/CampaignCrafting.gd")

var _materials: Label
var _supply: Button
var _recipe: Label
var _craft: Button
var _feedback: Label

func _ready() -> void:
	_materials = _label("CampaignMaterialStacks")
	_supply = _button("CampaignCollectCanvas", "Collect spare canvas")
	_supply.pressed.connect(func(): canvas_requested.emit())
	_recipe = _label("CampaignVestRecipe")
	_craft = _button("CampaignCraftVest", "Craft reinforced vest")
	_craft.pressed.connect(func(): craft_requested.emit())
	_feedback = _label("CampaignCraftingFeedback")
	_feedback.hide()

func show_feedback(message: String) -> void:
	_feedback.text = message
	_feedback.show()

func show_supply(campaign: Campaign, checkpoint: Dictionary) -> void:
	_feedback.hide()
	visible = checkpoint["warden"]["trial"].get("returned", false) and checkpoint["encounter"].get("status") != "active"
	if not visible:
		return
	var materials := Campaign.material_counts(checkpoint)
	_materials.text = "Canvas offcuts  %d\nBinding cord  %d" % [materials[Crafting.CANVAS], materials[Crafting.CORD]]
	_supply.visible = campaign.at_canvas_supply(checkpoint) and not checkpoint["crafting"]["canvas_collected"]
	var offer_recipe: bool = campaign.at_bridge_workbench(checkpoint) and not checkpoint["crafting"]["vest_crafted"]
	_recipe.visible = offer_recipe
	_craft.visible = offer_recipe
	if offer_recipe:
		var enough := Crafting.can_craft(materials)
		_craft.disabled = not enough
		var cost := "Requires %d canvas offcuts and %d binding cord." % [Crafting.RECIPE_COST[Crafting.CANVAS], Crafting.RECIPE_COST[Crafting.CORD]]
		if Campaign.has_trader_craftsman(checkpoint):
			cost += " A Trader / Craftsman recovers 1 credit from the offcuts."
		_recipe.text = cost if enough else cost + " Collect, buy, or withdraw supplies at the canal stair."

func _label(id: String) -> Label:
	var label := Label.new()
	label.name = id
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	add_child(label)
	return label

func _button(id: String, text: String) -> Button:
	var button := Button.new()
	button.name = id
	button.text = text
	button.custom_minimum_size.y = 44
	add_child(button)
	return button
