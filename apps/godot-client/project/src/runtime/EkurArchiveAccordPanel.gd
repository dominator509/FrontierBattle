extends VBoxContainer

signal action_requested(action: String, confirm_decision: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const ArchiveAccord = preload("res://src/runtime/EkurArchiveAccord.gd")

var _hearing := Button.new()
var _public_index := Button.new()
var _house_copies := Button.new()
var _confirmation := ConfirmationDialog.new()
var _hearing_action := ""
var _decision := ""

func _ready() -> void:
	_hearing.name = "CampaignAccordHearing"
	_public_index.name = "CampaignAccordPublicIndex"
	_public_index.text = "Publish the public index"
	_house_copies.name = "CampaignAccordHouseCopies"
	_house_copies.text = "Distribute certified household copies"
	for control in [_hearing, _public_index, _house_copies]:
		control.custom_minimum_size.y = 44
		control.hide()
		add_child(control)
	_hearing.pressed.connect(func(): action_requested.emit(_hearing_action, false))
	_public_index.pressed.connect(_confirm.bind(ArchiveAccord.PUBLIC_INDEX))
	_house_copies.pressed.connect(_confirm.bind(ArchiveAccord.HOUSE_COPIES))
	_confirmation.name = "CampaignAccordConfirmation"
	_confirmation.ok_button_text = "Ratify the accord"
	_confirmation.cancel_button_text = "Keep deliberating"
	_confirmation.confirmed.connect(func(): action_requested.emit(_decision, true))
	add_child(_confirmation)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	var actions := Campaign.archive_accord_actions(checkpoint, cell)
	visible = not actions.is_empty()
	_hearing_action = ""
	if ArchiveAccord.HEAR_HOME_ORDER in actions:
		_hearing_action = ArchiveAccord.HEAR_HOME_ORDER
		_hearing.text = "Hear the Home Order petition"
	elif ArchiveAccord.HEAR_HOUSES in actions:
		_hearing_action = ArchiveAccord.HEAR_HOUSES
		_hearing.text = "Hear the household delegates"
	_hearing.visible = not _hearing_action.is_empty()
	_public_index.visible = ArchiveAccord.PUBLIC_INDEX in actions
	_house_copies.visible = ArchiveAccord.HOUSE_COPIES in actions

func first_action() -> Button:
	if visible:
		for control in [_hearing, _public_index, _house_copies]:
			if control.visible:
				return control
	return null

func _confirm(decision: String) -> void:
	_decision = decision
	if decision == ArchiveAccord.PUBLIC_INDEX:
		_confirmation.title = "Publish the public index?"
		_confirmation.dialog_text = "The restored names enter a public index maintained by Home Order auditors. Gain 1 Home Order standing."
	else:
		_confirmation.title = "Distribute certified household copies?"
		_confirmation.dialog_text = "The families and Iltara keep certified copies. Gain 1 Pressure Front standing, and their Cedar Spine patrol will let you pass."
	_confirmation.popup_centered()
	_confirmation.get_cancel_button().grab_focus()
