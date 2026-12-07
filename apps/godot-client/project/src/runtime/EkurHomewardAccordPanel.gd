extends VBoxContainer

signal action_requested(action: String, bearing: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Accord = preload("res://src/runtime/EkurHomewardAccord.gd")

const CAPTIONS := {
	Accord.BEGIN: "Begin the Homeward Accord",
	Accord.QUEUE: "Queue the selected bearing",
	Accord.TEST: "Test the return sequence",
	Accord.FILE: "File the Homeward Accord"
}

var _bearings := OptionButton.new()
var _control := Button.new()
var _clear := Button.new()
var _action := ""

func _ready() -> void:
	_bearings.name = "CampaignHomewardBearing"
	_bearings.custom_minimum_size.y = 44
	add_child(_bearings)
	_control.name = "CampaignHomewardAccord"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_clear.name = "CampaignHomewardReset"
	_clear.text = "Clear the sequence"
	_clear.custom_minimum_size.y = 44
	_clear.pressed.connect(func(): action_requested.emit(Accord.CLEAR, ""))
	add_child(_clear)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	var progress: Dictionary = checkpoint["homeward_accord"]
	var actions := Campaign.homeward_accord_actions(checkpoint, cell)
	_action = actions[0] if not actions.is_empty() else ""
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")
	_clear.visible = Accord.CLEAR in actions
	_bearings.visible = _action == Accord.QUEUE
	if _bearings.visible:
		_show_bearings(progress["sequence"])

func first_action() -> Control:
	if not visible:
		return null
	if _bearings.visible:
		return _bearings
	return _control

func _show_bearings(sequence: Array) -> void:
	_bearings.clear()
	for id in Accord.BEARINGS:
		if id in sequence:
			continue
		_bearings.add_item(Accord.BEARINGS[id])
		_bearings.set_item_metadata(_bearings.item_count - 1, id)
	_bearings.select(0)

func _select_action() -> void:
	if not _action.is_empty():
		var bearing: String = _bearings.get_selected_metadata() if _action == Accord.QUEUE else ""
		action_requested.emit(_action, bearing)
