extends VBoxContainer

signal action_requested(action: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Varrak = preload("res://src/runtime/VarrakFurnaceWatch.gd")

const CAPTIONS := {
	Varrak.ACCEPT: "Accept The Furnace Watch",
	Varrak.VENT: "Open the quench vent",
	Varrak.STABILIZE: "Secure the bypass damper",
	Varrak.FILE: "File the Varrak return trace"
}

var _control := Button.new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignVarrakFurnaceWatch"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = campaign.varrak_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")

func first_action() -> Button:
	return _control if visible else null

func _select_action() -> void:
	if not _action.is_empty():
		action_requested.emit(_action)
