extends VBoxContainer

signal action_requested(action: String, confirmed: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const SpareArray = preload("res://src/runtime/CalithaSpareArray.gd")

var _control := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignCalithaSpareArray"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_warning.name = "CampaignCalithaSpareArrayWarning"
	_warning.title = "Confront the Array Guard?"
	_warning.dialog_text = SpareArray.WARNING
	_warning.ok_button_text = "Enter"
	_warning.cancel_button_text = "Stay here"
	_warning.confirmed.connect(func(): action_requested.emit(SpareArray.START, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = Campaign.calitha_spare_array_action(checkpoint, cell)
	visible = not _action.is_empty()
	match _action:
		SpareArray.ACCEPT:
			_control.text = "Accept The Spare Array"
		SpareArray.START:
			var status := Campaign.encounter_status(checkpoint, Campaign.ArchiveEncounter.CALITHA_ARRAY_GUARD_ID)
			_control.text = "Retry the Array Guard" if status in ["defeated", "withdrawn"] else "Confront the Array Guard"
		SpareArray.FILE:
			_control.text = "Certify the spare array"

func first_action() -> Button:
	return _control if visible else null

func _select_action() -> void:
	if _action == SpareArray.START:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)
