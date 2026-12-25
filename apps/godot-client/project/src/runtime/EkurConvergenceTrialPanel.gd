extends VBoxContainer

signal action_requested(action: String, accept_trial: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const ConvergenceTrial = preload("res://src/runtime/EkurConvergenceTrial.gd")
const CAPTIONS := {
	ConvergenceTrial.BIND: "Bind the vault return anchor",
	ConvergenceTrial.ENTER: "Begin the return trial",
	ConvergenceTrial.SYNC: "Synchronize the trial beacon",
	ConvergenceTrial.RECALL: "Recall to the vault hatch",
	ConvergenceTrial.FILE: "File the tested return proof"
}

var _control := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignConvergenceTrial"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_use_trial)
	add_child(_control)
	_warning.name = "CampaignConvergenceTrialWarning"
	_warning.title = "Begin the return trial?"
	_warning.dialog_text = ConvergenceTrial.WARNING
	_warning.ok_button_text = "Enter trial"
	_warning.cancel_button_text = "Stay in vault"
	_warning.confirmed.connect(func(): action_requested.emit(ConvergenceTrial.ENTER, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = Campaign.convergence_trial_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")

func first_action() -> Button:
	return _control if visible else null

func _use_trial() -> void:
	if _action == ConvergenceTrial.ENTER:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)
