extends VBoxContainer

signal action_requested(action: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Aurelion = preload("res://src/runtime/AurelionReturningLight.gd")

const CAPTIONS := {
	Aurelion.ACCEPT: "Accept The Returning Light",
	Aurelion.CHARGE: "Charge the wayfinding prism",
	Aurelion.LIGHT: "Relight the wayfinding beacon",
	Aurelion.FILE: "File the Aurelion return trace"
}

var _control := Button.new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignAurelionReturningLight"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = campaign.aurelion_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")

func first_action() -> Button:
	return _control if visible else null

func _select_action() -> void:
	if not _action.is_empty():
		action_requested.emit(_action)
