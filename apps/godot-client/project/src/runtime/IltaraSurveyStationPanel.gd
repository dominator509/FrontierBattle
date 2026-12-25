extends VBoxContainer

signal action_requested(action: String, confirm_route: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Station = preload("res://src/runtime/IltaraSurveyStation.gd")

const CAPTIONS := {
	Station.ENTER: "Take the survey boat upstream",
	Station.RETURN: "Return to the Iltara survey jetty",
	Station.READ_HARBOR: "Record the harbor receiver",
	Station.READ_UPLAND: "Record the upland receiver",
	Station.POWER_BRIDGE: "Lower the service bridge",
	Station.POWER_STAIR: "Raise the maintenance stair",
	Station.COPY_LOG: "Copy the station log",
	Station.FILE: "File the station log"
}
const ROUTE_DETAILS := {
	Station.POWER_BRIDGE: "The last battery charge lowers\nthe bridge and relights the river\nmarkers. The stair stays submerged.",
	Station.POWER_STAIR: "The last battery charge raises\nthe sheltered stair. The bridge\nstays raised and markers stay dark."
}

var _primary := Button.new()
var _alternate := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _actions: Array[String] = []
var _pending_route := ""

func _ready() -> void:
	_primary.name = "CampaignSurveyStation"
	_primary.custom_minimum_size.y = 44
	_primary.pressed.connect(_select_action.bind(0))
	add_child(_primary)
	_alternate.name = "CampaignSurveyStationAlternate"
	_alternate.custom_minimum_size.y = 44
	_alternate.pressed.connect(_select_action.bind(1))
	add_child(_alternate)
	_warning.name = "CampaignSurveyStationWarning"
	_warning.title = "Commit the station battery?"
	_warning.cancel_button_text = "Keep surveying"
	_warning.confirmed.connect(_confirm_route)
	_warning.canceled.connect(func(): _pending_route = "")
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_actions = Campaign.survey_station_actions(checkpoint, cell)
	visible = not _actions.is_empty()
	_primary.visible = not _actions.is_empty()
	_primary.text = CAPTIONS[_actions[0]] if _primary.visible else ""
	_alternate.visible = _actions.size() > 1
	_alternate.text = CAPTIONS[_actions[1]] if _alternate.visible else ""

func first_action() -> Button:
	return _primary if visible and _primary.visible else null

func _select_action(index: int) -> void:
	if index >= _actions.size():
		return
	var action := _actions[index]
	if not Station.PASSAGES.has(action):
		action_requested.emit(action, false)
		return
	_pending_route = action
	_warning.dialog_text = "%s\nThis choice is permanent." % ROUTE_DETAILS[action]
	_warning.ok_button_text = "Lower bridge" if action == Station.POWER_BRIDGE else "Raise stair"
	_warning.popup_centered()
	_warning.get_cancel_button().grab_focus()

func _confirm_route() -> void:
	var action := _pending_route
	_pending_route = ""
	if Station.PASSAGES.has(action):
		action_requested.emit(action, true)
