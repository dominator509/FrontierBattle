extends VBoxContainer

signal action_requested(action: String, offset: int)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Calibration = preload("res://src/runtime/CampaignColliderCalibration.gd")

const CAPTIONS := {
	Calibration.BEGIN: "Begin the Return Chord calibration",
	Calibration.TRANSFER: "Transfer to the calibration relays",
	Calibration.TUNE: "Set relay timing",
	Calibration.TEST: "Test the return chord",
	Calibration.RECALL: "Recall to the home anchor",
	Calibration.FILE: "File the trace and calibrate the Collider"
}
const OFFSET_CAPTIONS := ["Advance by one beat", "Keep this timing", "Delay by one beat"]

var _offset := OptionButton.new()
var _control := Button.new()
var _action := ""

func _ready() -> void:
	_offset.name = "CampaignColliderCalibrationOffset"
	_offset.custom_minimum_size.y = 44
	for caption in OFFSET_CAPTIONS:
		_offset.add_item(caption)
	add_child(_offset)
	_control.name = "CampaignColliderCalibration"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = Campaign.collider_calibration_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")
	_offset.visible = _action == Calibration.TUNE
	if _offset.visible:
		var offsets: Dictionary = checkpoint["collider_calibration"]["offsets"]
		_offset.select(Calibration.OFFSETS.find(offsets.get(Calibration.relay_at(cell), 0)))

func first_action() -> Control:
	if not visible:
		return null
	if _offset.visible:
		return _offset
	return _control

func _select_action() -> void:
	if not _action.is_empty():
		var offset: int = Calibration.OFFSETS[_offset.selected] if _action == Calibration.TUNE else 0
		action_requested.emit(_action, offset)
