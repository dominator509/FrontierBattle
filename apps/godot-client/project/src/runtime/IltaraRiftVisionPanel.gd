extends VBoxContainer

signal action_requested(action: String, accept_vision: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const RiftVision = preload("res://src/runtime/IltaraRiftVision.gd")
const CAPTIONS := {
	RiftVision.ENTER: "Enter the rift vision",
	RiftVision.RETURN: "Wake at the harbor overlook",
	RiftVision.TRACE: "Trace the return signal",
	RiftVision.OBSERVE: "Read the star-engine imprint",
	RiftVision.REPORT: "Report the vision to the harbor clerk"
}

var _control := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignIltaraVision"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_use_vision)
	add_child(_control)
	_warning.name = "CampaignIltaraVisionWarning"
	_warning.title = "Enter the rift vision?"
	_warning.dialog_text = RiftVision.WARNING
	_warning.ok_button_text = "Enter the vision"
	_warning.cancel_button_text = "Stay at overlook"
	_warning.confirmed.connect(func(): action_requested.emit(RiftVision.ENTER, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = Campaign.iltara_vision_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")

func first_action() -> Button:
	return _control if visible else null

func _use_vision() -> void:
	if _action == RiftVision.ENTER:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)
