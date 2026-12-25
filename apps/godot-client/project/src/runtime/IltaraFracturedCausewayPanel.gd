extends VBoxContainer

signal action_requested(action: String, accept_risk: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Encounter = preload("res://src/combat/EkurArchiveEncounter.gd")
const Causeway = preload("res://src/runtime/IltaraFracturedCauseway.gd")

const CAPTIONS := {
	Causeway.ENTER: "Trail to Fractured Causeway",
	Causeway.LEAVE: "Return to Riftwatch Outpost",
	Causeway.CONFRONT: "Confront the Causeway Echo",
	Causeway.COPY_IMPRINT: "Copy the causeway imprint",
	Causeway.FILE: "File the causeway imprint"
}

var _control := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""
var _confirm_entry := false

func _ready() -> void:
	_control.name = "CampaignCauseway"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_warning.name = "CampaignCausewayWarning"
	_warning.title = "Enter the Fractured Causeway?"
	_warning.dialog_text = Causeway.WARNING
	_warning.ok_button_text = "Enter the causeway"
	_warning.cancel_button_text = "Stay here"
	_warning.confirmed.connect(func(): action_requested.emit(Causeway.ENTER, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = Campaign.fractured_causeway_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")
	var status := Campaign.encounter_status(checkpoint, Encounter.CAUSEWAY_ECHO_ID)
	_confirm_entry = _action == Causeway.ENTER and status != "won"
	if _action == Causeway.CONFRONT and status in ["defeated", "withdrawn"]:
		_control.text = "Retry the Causeway Echo"

func first_action() -> Button:
	return _control if visible and _control.visible else null

func _select_action() -> void:
	if _action.is_empty():
		return
	if _confirm_entry:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	else:
		action_requested.emit(_action, false)
