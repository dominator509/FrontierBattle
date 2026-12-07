extends VBoxContainer

signal action_requested(action: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Observatory = preload("res://src/runtime/IltaraUplandObservatory.gd")

const CAPTIONS := {
	Observatory.ENTER: "Follow the ridge path to the observatory",
	Observatory.RETURN: "Return to the upstream survey station",
	Observatory.READ_BAND: "Read the band scope",
	Observatory.READ_RING: "Read the ring scope",
	Observatory.RECORD_ECHO: "Record the echo through the dome lens",
	Observatory.FILE: "File the observatory chart"
}

var _buttons: Array[Button] = []
var _actions: Array[String] = []

func _ready() -> void:
	for action_name in ["CampaignObservatory", "CampaignObservatorySecond", "CampaignObservatoryThird"]:
		var button := Button.new()
		button.name = action_name
		button.custom_minimum_size.y = 44
		button.pressed.connect(_select_action.bind(_buttons.size()))
		_buttons.append(button)
		add_child(button)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_actions = Campaign.observatory_actions(checkpoint, cell)
	visible = not _actions.is_empty()
	for index in range(_buttons.size()):
		var button := _buttons[index]
		button.visible = index < _actions.size()
		button.text = _caption(_actions[index]) if button.visible else ""

func first_action() -> Button:
	return _buttons[0] if visible and _buttons[0].visible else null

func _caption(action: String) -> String:
	if Observatory.PLOTS.has(action):
		var plot: Dictionary = Observatory.PLOTS[action]
		return "Sector %s (%s band, %s ring)" % [plot["name"], plot["band"], plot["ring"]]
	return CAPTIONS[action]

func _select_action(index: int) -> void:
	if index < _actions.size():
		action_requested.emit(_actions[index])
