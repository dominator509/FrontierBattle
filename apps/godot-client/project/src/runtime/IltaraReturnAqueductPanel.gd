extends VBoxContainer

signal action_requested(action: String, confirm_crossing: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Aqueduct = preload("res://src/runtime/IltaraReturnAqueduct.gd")

const CAPTIONS := {
	Aqueduct.ENTER: "Enter the return aqueduct",
	Aqueduct.LEAVE: "Return to Iltara Harbor Court",
	Aqueduct.READ_GAUGE: "Read the tide gauge",
	Aqueduct.ALIGN_EBB: "Set the coil to Ebb",
	Aqueduct.ALIGN_RISE: "Set the coil to Rise",
	Aqueduct.CROSS: "Cross the aqueduct rift",
	Aqueduct.RETURN: "Use the return anchor",
	Aqueduct.COPY_PLATE: "Copy the survey plate",
	Aqueduct.FILE: "File the aqueduct survey"
}

var _control := Button.new()
var _alternate := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _actions: Array[String] = []

func _ready() -> void:
	_control.name = "CampaignAqueduct"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_use_primary)
	add_child(_control)
	_alternate.name = "CampaignAqueductAlternate"
	_alternate.custom_minimum_size.y = 44
	_alternate.pressed.connect(_use_alternate)
	add_child(_alternate)
	_warning.name = "CampaignAqueductWarning"
	_warning.title = "Cross the aqueduct rift?"
	_warning.dialog_text = Aqueduct.WARNING
	_warning.ok_button_text = "Cross the rift"
	_warning.cancel_button_text = "Stay here"
	_warning.confirmed.connect(func(): action_requested.emit(Aqueduct.CROSS, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_actions = Campaign.aqueduct_actions(checkpoint, cell)
	visible = not _actions.is_empty()
	_control.visible = not _actions.is_empty()
	_control.text = CAPTIONS[_actions[0]] if _control.visible else ""
	_alternate.visible = _actions.size() > 1
	_alternate.text = CAPTIONS[_actions[1]] if _alternate.visible else ""

func first_action() -> Button:
	return _control if visible and _control.visible else null

func _use_primary() -> void:
	if _actions.is_empty():
		return
	if _actions[0] == Aqueduct.CROSS:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	else:
		action_requested.emit(_actions[0], false)

func _use_alternate() -> void:
	if _actions.size() > 1:
		action_requested.emit(_actions[1], false)
