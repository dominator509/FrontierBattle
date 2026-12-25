extends VBoxContainer

signal action_requested(action: String, confirmed: bool)

const Writ = preload("res://src/runtime/EkurWaterWrit.gd")
const CAPTIONS := {
	Writ.ENTER: "Enter the Canal Records Office",
	Writ.LEAVE: "Return to the audit desk",
	Writ.READ_RELIEF: "Read the relief roster",
	Writ.READ_FREIGHT: "Read the freight tally",
	Writ.RELIEF: "Authorize relief passage",
	Writ.FREIGHT: "Authorize freight passage",
	Writ.FILE: "File the Water Writ",
	Writ.REENTER: "Take the passage to the Records Office"
}

var _primary := Button.new()
var _alternate := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _actions: Array[String] = []
var _confirmed_action := ""

func _ready() -> void:
	_primary.name = "CampaignWaterWrit"
	_primary.custom_minimum_size.y = 44
	_primary.pressed.connect(_select_action.bind(0))
	add_child(_primary)
	_alternate.name = "CampaignWaterWritAlternate"
	_alternate.custom_minimum_size.y = 44
	_alternate.pressed.connect(_select_action.bind(1))
	add_child(_alternate)
	_warning.name = "CampaignWaterWritWarning"
	_warning.title = "Issue the Water Writ?"
	_warning.ok_button_text = "Authorize passage"
	_warning.cancel_button_text = "Keep reviewing"
	_warning.confirmed.connect(func(): action_requested.emit(_confirmed_action, true))
	add_child(_warning)

func show_actions(actions: Array[String], progress: Dictionary) -> void:
	_actions = actions
	visible = not _actions.is_empty()
	if not visible:
		return
	var action: String = _actions[0]
	_primary.text = "Take the passage to %s" % Writ.DESTINATIONS[progress["route"]] if action == Writ.DEPART else CAPTIONS[action]
	_alternate.visible = _actions.size() > 1
	if _alternate.visible:
		_alternate.text = CAPTIONS[_actions[1]]

func first_action() -> Button:
	return _primary if visible else null

func _select_action(index: int) -> void:
	if not visible or index >= _actions.size():
		return
	var action: String = _actions[index]
	if Writ.GATES.has(action):
		_confirmed_action = action
		_warning.dialog_text = "This authorization is permanent.\nFile the writ past the selected gate\nto open a two-way passage to\n%s." % Writ.DESTINATIONS[action]
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	else:
		action_requested.emit(action, false)
