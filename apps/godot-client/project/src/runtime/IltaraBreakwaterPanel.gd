extends VBoxContainer

signal action_requested(action: String, accept_breakwater_risk: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Breakwater = preload("res://src/runtime/IltaraBreakwater.gd")
const Encounter = preload("res://src/combat/EkurArchiveEncounter.gd")
const CAPTIONS := {
	Breakwater.ENTER: "Descend to the breakwater",
	Breakwater.RETURN: "Return to Iltara Harbor Court",
	Breakwater.CONFRONT: "Confront the breakwater sentry",
	Breakwater.SAMPLE: "Sample the relay pulse",
	Breakwater.REPORT: "File the breakwater findings"
}

var _control := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignBreakwater"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_use_breakwater)
	add_child(_control)
	_warning.name = "CampaignBreakwaterWarning"
	_warning.title = "Descend to the breakwater?"
	_warning.dialog_text = Breakwater.WARNING
	_warning.ok_button_text = "Enter"
	_warning.cancel_button_text = "Stay at harbor"
	_warning.confirmed.connect(func(): action_requested.emit(Breakwater.ENTER, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = Campaign.breakwater_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")
	if _action == Breakwater.CONFRONT and Campaign.encounter_status(checkpoint, Encounter.BREAKWATER_ID) in ["defeated", "withdrawn"]:
		_control.text = "Retry the breakwater sentry encounter"

func first_action() -> Button:
	return _control if visible else null

func _use_breakwater() -> void:
	if _action == Breakwater.ENTER:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)
