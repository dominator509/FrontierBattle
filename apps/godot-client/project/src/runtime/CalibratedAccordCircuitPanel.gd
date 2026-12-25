extends VBoxContainer

signal action_requested(action: String, confirmed_arrival_id: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Circuit = preload("res://src/runtime/CalibratedAccordCircuit.gd")

var _control := Button.new()
var _confirm := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""
var _destination := ""
var _destination_name := ""
var _confirmed_action := ""
var _confirmed_destination := ""

func _ready() -> void:
	_control.name = "CampaignAccordCircuit"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_confirm.name = "CampaignAccordCircuitWarning"
	_confirm.title = "Confirm circuit travel"
	_confirm.ok_button_text = "Continue"
	_confirm.cancel_button_text = "Stay here"
	_confirm.confirmed.connect(_confirm_travel)
	_confirm.canceled.connect(_clear_confirmation)
	add_child(_confirm)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	var progress: Dictionary = checkpoint["accord_circuit"]
	_action = campaign.accord_circuit_action(checkpoint, cell)
	visible = not _action.is_empty()
	_destination = ""
	_destination_name = ""
	match _action:
		Circuit.BEGIN:
			_control.text = "Accept the Accord Circuit"
		Circuit.LAUNCH, Circuit.TRANSFER:
			var next_leg: int = 0 if _action == Circuit.LAUNCH else progress["leg"] + 1
			_destination = Circuit.ARRIVALS[next_leg]
			_destination_name = campaign.collider_available_arrivals(checkpoint)[_destination]
			_control.text = "Continue to %s" % _destination_name if _action == Circuit.TRANSFER else "Launch the circuit to %s" % _destination_name
		Circuit.RECORD:
			_control.text = "Record the court bearing"
		Circuit.FILE:
			_control.text = "File the Accord Circuit"

func first_action() -> Button:
	return _control if visible else null

func _select_action() -> void:
	if not _destination.is_empty():
		_confirm.dialog_text = "Travel to %s.\nTake a fresh bearing to continue.\nThe beacon can recall the party." % _destination_name
		_confirmed_action = _action
		_confirmed_destination = _destination
		_confirm.popup_centered()
		_confirm.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, "")

func _confirm_travel() -> void:
	var action := _confirmed_action
	var destination := _confirmed_destination
	_clear_confirmation()
	if not destination.is_empty():
		action_requested.emit(action, destination)

func _clear_confirmation() -> void:
	_confirmed_action = ""
	_confirmed_destination = ""
