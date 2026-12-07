extends VBoxContainer

signal action_requested(action: String, accept_departure: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Expedition = preload("res://src/runtime/CampaignColliderExpedition.gd")

var _control := Button.new()
var _warning := ConfirmationDialog.new()
var _action := ""
var _arrival_name := ""

func _ready() -> void:
	_control.name = "CampaignColliderExpedition"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_warning.name = "CampaignColliderDepartureWarning"
	_warning.title = "Confirm Collider departure"
	_warning.ok_button_text = "Depart"
	_warning.cancel_button_text = "Stay at the Anchorhouse"
	_warning.confirmed.connect(func(): action_requested.emit(Expedition.DEPART, true))
	add_child(_warning)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = campaign.collider_expedition_action(checkpoint, cell)
	visible = not _action.is_empty()
	if not visible:
		return
	_arrival_name = campaign.collider_destination_map(checkpoint)["display_name"]
	match _action:
		Expedition.DEPART:
			_control.text = "Depart for %s" % _arrival_name
		Expedition.SURVEY:
			_control.text = "Record the arrival survey"
		Expedition.RETURN:
			_control.text = "Return to the Meridian Anchorhouse"

func first_action() -> Button:
	return _control if visible else null

func _select_action() -> void:
	if _action == Expedition.DEPART:
		_warning.dialog_text = "This route opens at %s. Use the marked return beacon to come home to the Meridian Anchorhouse. You can return before finishing the survey." % _arrival_name
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)
