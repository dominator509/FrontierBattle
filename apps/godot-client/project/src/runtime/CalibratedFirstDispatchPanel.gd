extends VBoxContainer

signal action_requested(action: String, confirmed: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Dispatch = preload("res://src/runtime/CalibratedFirstDispatch.gd")

const CAPTIONS := {
	Dispatch.BEGIN: "Accept the First Dispatch",
	Dispatch.LAUNCH: "Launch the dispatch to Varrak",
	Dispatch.TRANSFER: "Continue the dispatch to Aurelion",
	Dispatch.FILE: "File the dispatch trace"
}

var _control := Button.new()
var _confirm := ConfirmationDialog.new()
var _action := ""
var _pending_action := ""

func _ready() -> void:
	_control.name = "CampaignFirstDispatch"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_confirm.name = "CampaignFirstDispatchWarning"
	_confirm.title = "Confirm dispatch travel"
	_confirm.ok_button_text = "Continue"
	_confirm.cancel_button_text = "Stay here"
	_confirm.confirmed.connect(_confirm_travel)
	_confirm.canceled.connect(func(): _pending_action = "")
	add_child(_confirm)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = campaign.first_dispatch_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")

func first_action() -> Button:
	return _control if visible else null

func _select_action() -> void:
	if _action in [Dispatch.LAUNCH, Dispatch.TRANSFER]:
		_pending_action = _action
		if _action == Dispatch.LAUNCH:
			_confirm.dialog_text = "Depart for Varrak Crucible to begin the two-leg dispatch. You can recall safely at either return beacon."
		else:
			_confirm.dialog_text = "Transfer directly to Aurelion Gate. Record a fresh arrival survey there before returning to the Anchorhouse."
		_confirm.popup_centered()
		_confirm.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)

func _confirm_travel() -> void:
	var action := _pending_action
	_pending_action = ""
	if action in [Dispatch.LAUNCH, Dispatch.TRANSFER]:
		action_requested.emit(action, true)
