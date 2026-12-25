extends VBoxContainer

signal action_requested(action: String, destination_id: String, accept_danger: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Iltara = preload("res://src/runtime/IltaraHarborCourt.gd")
const Anchorhouse = preload("res://src/runtime/IltaraMeridianAnchorhouse.gd")
const Review = preload("res://src/runtime/EkurConvergenceReview.gd")

const CAPTIONS := {
	Review.BEGIN: "Begin the Act III Convergence review",
	Review.ACKNOWLEDGE: "Review the departure warning",
	Review.CONFIRM_ANCHOR: "Confirm the return point",
	Review.FILE: "File the expedition review"
}

var _route_details := Label.new()
var _routes := OptionButton.new()
var _control := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""
var _selected_index := 0

func _ready() -> void:
	_routes.name = "CampaignConvergenceReviewRoute"
	_routes.custom_minimum_size.y = 44
	_routes.item_selected.connect(_select_route)
	add_child(_routes)
	_route_details.name = "CampaignConvergenceReviewArrival"
	_route_details.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	add_child(_route_details)
	_control.name = "CampaignConvergenceReview"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_warning.name = "CampaignConvergenceReviewWarning"
	_warning.title = "Departure warning"
	_warning.dialog_text = Review.WARNING
	_warning.ok_button_text = "Acknowledge"
	_warning.cancel_button_text = "Keep reviewing"
	_warning.confirmed.connect(func(): action_requested.emit(Review.ACKNOWLEDGE, "", true))
	add_child(_warning)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	var progress: Dictionary = checkpoint["convergence_review"]
	var at_desk: bool = checkpoint["zone"] == Iltara.ZONE and cell == Iltara.REGISTRAR
	var at_overlook: bool = checkpoint["zone"] == Iltara.ZONE and cell == Iltara.OVERLOOK
	var at_anchor: bool = checkpoint["zone"] == Anchorhouse.ZONE and cell == Anchorhouse.HOME_ANCHOR
	visible = (at_desk and Campaign.ekur_act_ii_complete(checkpoint)) or (progress["started"] and not progress["filed"] and (at_overlook or at_anchor))
	if not visible:
		return
	var actions := campaign.convergence_review_actions(checkpoint, cell)
	_action = actions[0] if not actions.is_empty() and actions[0] != Review.SELECT_ROUTE else ""
	_control.visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")
	_routes.visible = Review.SELECT_ROUTE in actions
	_route_details.visible = at_desk and not progress["destination_id"].is_empty()
	if _routes.visible or _route_details.visible:
		var catalog := campaign.convergence_review_routes()
		if _routes.visible:
			_show_routes(catalog, progress["destination_id"])
		if _route_details.visible:
			var route: Dictionary = catalog[progress["destination_id"]]
			_route_details.text = "%s arrival at %s. Return point at the Meridian Anchorhouse." % [route["world_name"], route["arrival_name"]]

func first_action() -> Control:
	if not visible:
		return null
	if _routes.visible and _selected_index == 0:
		return _routes
	return _control if _control.visible else null

func _show_routes(catalog: Dictionary, selected: String) -> void:
	_routes.clear()
	_routes.add_item("Choose an expedition route")
	_routes.set_item_disabled(0, true)
	_selected_index = 0
	for id in catalog:
		var route: Dictionary = catalog[id]
		_routes.add_item("%s (%s)" % [route["world_name"], route["arrival_name"]])
		var index := _routes.item_count - 1
		_routes.set_item_metadata(index, id)
		if id == selected:
			_selected_index = index
	_routes.select(_selected_index)

func _select_route(index: int) -> void:
	if not _routes.visible or index <= 0 or index >= _routes.item_count:
		return
	var id: String = _routes.get_item_metadata(index)
	_routes.select(_selected_index)
	action_requested.emit(Review.SELECT_ROUTE, id, false)

func _select_action() -> void:
	if _action == Review.ACKNOWLEDGE:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, "", false)
