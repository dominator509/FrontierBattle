extends VBoxContainer

signal action_requested(action: String, accept_departure: bool, confirmed_arrival_id: String)
signal route_requested(arrival_id: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Expedition = preload("res://src/runtime/CampaignColliderExpedition.gd")
const Aurelion = preload("res://src/runtime/AurelionReturningLight.gd")
const Varrak = preload("res://src/runtime/VarrakFurnaceWatch.gd")
const Calitha = preload("res://src/runtime/CalithaQuietSignal.gd")
const Petition = preload("res://src/runtime/VeilcourtPetition.gd")

var _routes := OptionButton.new()
var _control := Button.new()
var _relay := Button.new()
var _warning := ConfirmationDialog.new()
var _action := ""
var _arrival_name := ""
var _selected_arrival_id := ""
var _selected_index := 0
var _confirmed_action := ""
var _confirmed_arrival_id := ""
var _relay_arrival_id := ""
var _relay_arrival_name := ""
var _reflection_open := false

func _ready() -> void:
	_routes.name = "CampaignColliderExpeditionRoute"
	_routes.custom_minimum_size.y = 44
	_routes.tooltip_text = "Approved Collider destinations"
	_routes.item_selected.connect(_select_route)
	add_child(_routes)
	_control.name = "CampaignColliderExpedition"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_relay.name = "CampaignColliderRelay"
	_relay.custom_minimum_size.y = 44
	_relay.pressed.connect(_select_relay)
	add_child(_relay)
	_warning.name = "CampaignColliderDepartureWarning"
	_warning.confirmed.connect(_confirm_travel)
	_warning.canceled.connect(_clear_confirmation)
	add_child(_warning)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = campaign.collider_expedition_action(checkpoint, cell)
	visible = not _action.is_empty()
	if not visible:
		return
	_arrival_name = campaign.collider_destination_map(checkpoint)["display_name"]
	_selected_arrival_id = Campaign.collider_arrival_id(checkpoint)
	_relay_arrival_id = campaign.collider_relay_destination(checkpoint, cell)
	_relay.visible = not _relay_arrival_id.is_empty()
	if _relay.visible:
		_relay_arrival_name = campaign.collider_available_arrivals(checkpoint)[_relay_arrival_id]
		_relay.text = "Relay to %s" % _relay_arrival_name
	_reflection_open = Campaign.astral_route_ready(checkpoint)
	var options := campaign.collider_route_options(checkpoint, cell)
	_routes.visible = not options.is_empty()
	if _routes.visible:
		_show_routes(options, checkpoint["collider_expedition"]["visits"])
	match _action:
		Expedition.DEPART:
			_control.text = "Depart for %s" % _arrival_name
		Expedition.SURVEY:
			_control.text = "Record the arrival survey"
		Expedition.RETURN:
			_control.text = "Return to the Meridian Anchorhouse"

func first_action() -> Button:
	return _control if visible else null

func _show_routes(options: Dictionary, visits: Dictionary) -> void:
	_routes.clear()
	for id in options:
		var caption: String = options[id]
		if visits.get(id) == Expedition.VERIFIED:
			caption += " (round trip verified)"
		if id == Petition.ARRIVAL_ID and _reflection_open:
			caption += " · Reflection Court open"
		_routes.add_item(caption)
		var index := _routes.item_count - 1
		_routes.set_item_metadata(index, id)
		if id == _selected_arrival_id:
			_selected_index = index
	_routes.select(_selected_index)

func _select_route(index: int) -> void:
	if not visible or not _routes.visible or index < 0 or index >= _routes.item_count:
		return
	var id: String = _routes.get_item_metadata(index)
	_routes.select(_selected_index)
	route_requested.emit(id)

func _select_action() -> void:
	if _action == Expedition.DEPART:
		_confirmed_arrival_id = _selected_arrival_id
		_confirmed_action = Expedition.DEPART
		_warning.title = "Confirm Collider departure"
		_warning.ok_button_text = "Depart"
		_warning.cancel_button_text = "Stay at the Anchorhouse"
		_warning.dialog_text = "This route opens at %s. Use the marked return beacon to come home to the Meridian Anchorhouse. You can return before finishing the survey." % _arrival_name
		match _confirmed_arrival_id:
			Aurelion.ARRIVAL_ID:
				_warning.dialog_text += " Aurelion’s light bridge needs a charged prism before you can reach the survey terrace."
			Varrak.ARRIVAL_ID:
				_warning.dialog_text += " At Varrak, use the quench vent before stepping onto the hot furnace grates."
			Calitha.ARRIVAL_ID:
				_warning.dialog_text += " Calitha’s shutters need power. Charge the infirmary reserve before aligning the rangefinder."
			Petition.ARRIVAL_ID:
				if _reflection_open:
					_warning.dialog_text += " The calibrated stair leads to Reflection Court. Use a mirror to return to the waking layer before leaving."
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false, "")

func _select_relay() -> void:
	if not _relay.is_visible_in_tree():
		return
	_confirmed_action = Expedition.RELAY
	_confirmed_arrival_id = _relay_arrival_id
	_warning.title = "Confirm calibrated relay"
	_warning.ok_button_text = "Relay"
	_warning.cancel_button_text = "Stay here"
	_warning.dialog_text = "Travel directly to %s. Use its marked beacon to return to the Meridian Anchorhouse." % _relay_arrival_name
	_warning.popup_centered()
	_warning.get_cancel_button().grab_focus()

func _confirm_travel() -> void:
	var action := _confirmed_action
	var arrival_id := _confirmed_arrival_id
	_clear_confirmation()
	if not action.is_empty():
		action_requested.emit(action, true, arrival_id)

func _clear_confirmation() -> void:
	_confirmed_action = ""
	_confirmed_arrival_id = ""
