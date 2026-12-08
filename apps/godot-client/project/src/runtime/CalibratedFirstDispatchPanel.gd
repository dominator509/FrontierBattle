extends VBoxContainer

signal action_requested(action: String, confirmed: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Dispatch = preload("res://src/runtime/CalibratedFirstDispatch.gd")
const EchoDispatch = preload("res://src/runtime/CalibratedEchoDispatch.gd")

const CAPTIONS := {
	Dispatch.BEGIN: "Accept the First Dispatch",
	Dispatch.LAUNCH: "Launch the dispatch to Varrak",
	Dispatch.TRANSFER: "Continue the dispatch to Aurelion",
	Dispatch.FILE: "File the dispatch trace",
	EchoDispatch.BEGIN: "Accept the Echo Dispatch",
	EchoDispatch.LAUNCH: "Launch the dispatch to The Veilcourt",
	EchoDispatch.RECORD: "Record the court bearing",
	EchoDispatch.TRANSFER: "Continue the dispatch to Calitha",
	EchoDispatch.FILE: "File the echo dispatch trace"
}
const TRAVEL_WARNINGS := {
	Dispatch.LAUNCH: "Depart for Varrak Crucible to begin the two-leg dispatch. You can recall safely at either return beacon.",
	Dispatch.TRANSFER: "Transfer directly to Aurelion Gate. Record a fresh arrival survey there before returning to the Anchorhouse.",
	EchoDispatch.LAUNCH: "Depart for The Veilcourt. Take a fresh reading at the Reflection Court assessor’s table. You can recall at either return beacon.",
	EchoDispatch.TRANSFER: "Transfer directly to Calitha Light Station. Survey the station before returning to the Anchorhouse."
}

var _control := Button.new()
var _confirm := ConfirmationDialog.new()
var _action := ""
var _pending_action := ""
var _echo := false

func configure_echo() -> void:
	_echo = true

func _ready() -> void:
	var node_name := "CampaignEchoDispatch" if _echo else "CampaignFirstDispatch"
	_control.name = node_name
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_confirm.name = node_name + "Warning"
	_confirm.title = "Confirm dispatch travel"
	_confirm.ok_button_text = "Continue"
	_confirm.cancel_button_text = "Stay here"
	_confirm.confirmed.connect(_confirm_travel)
	_confirm.canceled.connect(func(): _pending_action = "")
	add_child(_confirm)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = campaign.echo_dispatch_action(checkpoint, cell) if _echo else campaign.first_dispatch_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")

func first_action() -> Button:
	return _control if visible else null

func _select_action() -> void:
	if TRAVEL_WARNINGS.has(_action):
		_pending_action = _action
		_confirm.dialog_text = TRAVEL_WARNINGS[_action]
		_confirm.popup_centered()
		_confirm.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)

func _confirm_travel() -> void:
	var action := _pending_action
	_pending_action = ""
	if TRAVEL_WARNINGS.has(action):
		action_requested.emit(action, true)
