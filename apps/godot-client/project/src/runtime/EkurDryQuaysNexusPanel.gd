extends VBoxContainer

signal action_requested(action: String, accept_hostile_zone: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const DryQuays = preload("res://src/runtime/EkurDryQuays.gd")
const SummitRoute = preload("res://src/runtime/EkurSummitRoute.gd")
const Nexus = preload("res://src/runtime/EkurDryQuaysNexus.gd")
const Iltara = preload("res://src/runtime/IltaraHarborCourt.gd")
const CAPTIONS := {
	Nexus.RECORD_SIGNAL: "Record the Summit return signal",
	Nexus.ATTUNE: "Attune the Dry Quays nexus",
	Nexus.TO_SUMMIT: "Travel to the Summit temple",
	Nexus.TO_QUAYS: "Return to the Dry Quays nexus",
	Nexus.FILE_ILTARA_REGISTER: "File the register with the harbor clerk"
}

var _instruction := Label.new()
var _control := Button.new()
var _iltara := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""

func _ready() -> void:
	_instruction.name = "CampaignDryQuaysNexusInstruction"
	_instruction.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	add_child(_instruction)
	_control.name = "CampaignDryQuaysNexus"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_use_nexus)
	add_child(_control)
	_iltara.name = "CampaignNexusToIltara"
	_iltara.text = "Travel to Iltara Harbor Court"
	_iltara.custom_minimum_size.y = 44
	_iltara.pressed.connect(func(): action_requested.emit(Nexus.TO_ILTARA, false))
	add_child(_iltara)
	_warning.name = "CampaignDryQuaysNexusWarning"
	_warning.title = "Travel to the Summit temple"
	_warning.dialog_text = Nexus.WARNING
	_warning.ok_button_text = "Travel to Summit"
	_warning.cancel_button_text = "Stay in Dry Quays"
	_warning.confirmed.connect(func(): action_requested.emit(Nexus.TO_SUMMIT, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	var at_quays: bool = checkpoint["zone"] == DryQuays.ZONE and cell == DryQuays.NEXUS_CELL
	var at_temple: bool = checkpoint["zone"] == SummitRoute.ZONE and cell == SummitRoute.TEMPLE_CELL
	var in_iltara: bool = checkpoint["zone"] == Iltara.ZONE
	var at_iltara: bool = in_iltara and (cell == Iltara.ARRIVAL or (cell == Iltara.REGISTRAR and not checkpoint["iltara_register_filed"]))
	visible = at_quays or at_temple or at_iltara
	if not visible:
		return
	var actions := Campaign.dry_quays_nexus_actions(checkpoint, cell)
	_action = "" if actions.is_empty() else actions[0]
	_control.visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")
	_iltara.visible = Nexus.TO_ILTARA in actions
	_instruction.visible = actions.is_empty()
	if not checkpoint["sink"]["register_filed"]:
		_instruction.text = "File the flooded register at the Canal Records Office passage register to reopen the nexus."
	elif checkpoint["dry_quays_nexus"] == Nexus.DORMANT:
		_instruction.text = "Record the Celestial Engine’s return signal at the Summit temple."
	elif checkpoint["dry_quays_nexus"] == Nexus.SIGNAL_RECORDED:
		_instruction.text = "The return signal is recorded. Carry it to the Dry Quays to attune the nexus."
	else:
		_instruction.hide()

func first_action() -> Button:
	return _control if visible and _control.visible else null

func _use_nexus() -> void:
	if _action == Nexus.TO_SUMMIT:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)
