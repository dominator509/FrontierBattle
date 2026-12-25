extends VBoxContainer

signal action_requested(action: String, accept_danger: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Waybill = preload("res://src/runtime/StonebriarWaybill.gd")

const CAPTIONS := {
	Waybill.ACCEPT: "Accept the missing waybill quest",
	Waybill.CHALLENGE: "Confront the toll raider",
	Waybill.RECOVER: "Recover the freight waybill",
	Waybill.REPORT: "Return the waybill to the Warden"
}

var _control := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignStonebriarWaybill"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_warning.name = "CampaignStonebriarWaybillWarning"
	_warning.title = "Stonebriar toll raider"
	_warning.dialog_text = Waybill.WARNING
	_warning.ok_button_text = "Confront"
	_warning.cancel_button_text = "Stay here"
	_warning.confirmed.connect(func(): action_requested.emit(Waybill.CHALLENGE, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = Campaign.stonebriar_waybill_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")
	if _action == Waybill.CHALLENGE and not checkpoint["stonebriar_waybill"]["toll_raider"].is_empty():
		_control.text = "Retry the toll raider encounter"

func first_action() -> Button:
	return _control if visible else null

func _select_action() -> void:
	if _action == Waybill.CHALLENGE:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)
