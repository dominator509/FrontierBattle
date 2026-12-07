extends VBoxContainer

signal action_requested(action: String, confirm_decision: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Quest = preload("res://src/runtime/AsterionProcession.gd")

const CAPTIONS := {
	Quest.ACCEPT: "Accept the Disputed Procession",
	Quest.ENTER: "Enter the Oracle Precinct",
	Quest.LEAVE: "Return to the Asterion survey post",
	Quest.READ_LEDGER: "Read the stoa ledger",
	Quest.READ_SLATE: "Read the watch slate",
	Quest.REOPEN_PROCESSION: "Reopen the processional lane",
	Quest.USE_WATCH_DETOUR: "Authorize the watch detour",
	Quest.RECORD: "Record the permit at the shrine",
	Quest.REPORT: "Give the permit to the Oracle Keeper"
}
const ROUTE_DETAILS := {
	Quest.REOPEN_PROCESSION: "Post the witness record at the public gate and reopen the lane for the foot procession. The watch detour will stay closed.",
	Quest.USE_WATCH_DETOUR: "Keep the public lane closed during the inquiry. Escort the procession through the watch gate and keep the record in the watch ledger."
}

var _primary := Button.new()
var _alternate := Button.new()
var _warning := ConfirmationDialog.new()
var _actions: Array[String] = []
var _pending_route := ""

func _ready() -> void:
	_primary.name = "CampaignAsterionProcession"
	_primary.custom_minimum_size.y = 44
	_primary.pressed.connect(_select_action.bind(0))
	add_child(_primary)
	_alternate.name = "CampaignAsterionProcessionAlternate"
	_alternate.custom_minimum_size.y = 44
	_alternate.pressed.connect(_select_action.bind(1))
	add_child(_alternate)
	_warning.name = "CampaignAsterionProcessionWarning"
	_warning.title = "Issue the procession permit"
	_warning.cancel_button_text = "Keep reviewing"
	_warning.confirmed.connect(_confirm_route)
	_warning.canceled.connect(func(): _pending_route = "")
	add_child(_warning)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	_actions = campaign.asterion_procession_actions(checkpoint, cell)
	visible = not _actions.is_empty()
	_primary.visible = visible
	_primary.text = CAPTIONS[_actions[0]] if _primary.visible else ""
	_alternate.visible = _actions.size() > 1
	_alternate.text = CAPTIONS[_actions[1]] if _alternate.visible else ""

func first_action() -> Button:
	return _primary if visible and _primary.visible else null

func _select_action(index: int) -> void:
	if index >= _actions.size():
		return
	var action := _actions[index]
	if not Quest.GATES.has(action):
		action_requested.emit(action, false)
		return
	_pending_route = action
	_warning.dialog_text = "%s The permit is binding once issued." % ROUTE_DETAILS[action]
	_warning.ok_button_text = CAPTIONS[action]
	_warning.popup_centered()
	_warning.get_cancel_button().grab_focus()

func _confirm_route() -> void:
	var action := _pending_route
	_pending_route = ""
	if Quest.GATES.has(action):
		action_requested.emit(action, true)
