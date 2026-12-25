extends VBoxContainer

signal action_requested(action: String, accept_vault_risk: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const StarEngine = preload("res://src/runtime/EkurStarEngineVault.gd")
const CAPTIONS := {
	StarEngine.ENTER: "Open the star-engine hatch",
	StarEngine.RETURN: "Climb back to the Sink",
	StarEngine.GROUND: "Ground the return conduit",
	StarEngine.TEST_FEED: "Test the auxiliary feed",
	StarEngine.SURVEY: "Record the star-engine survey",
	StarEngine.FILE: "File the star-engine survey"
}

var _control := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignStarEngine"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_use_vault)
	add_child(_control)
	_warning.name = "CampaignStarEngineWarning"
	_warning.title = "Descend to the star-engine?"
	_warning.dialog_text = StarEngine.WARNING
	_warning.ok_button_text = "Descend into vault"
	_warning.cancel_button_text = "Stay in Sink"
	_warning.confirmed.connect(func(): action_requested.emit(StarEngine.ENTER, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = Campaign.star_engine_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")

func first_action() -> Button:
	return _control if visible else null

func _use_vault() -> void:
	if _action == StarEngine.ENTER:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)
