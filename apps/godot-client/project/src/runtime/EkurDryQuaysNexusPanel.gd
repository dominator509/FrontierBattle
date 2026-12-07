extends VBoxContainer

signal action_requested(action: String, accept_hostile_zone: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const DryQuays = preload("res://src/runtime/EkurDryQuays.gd")
const SummitRoute = preload("res://src/runtime/EkurSummitRoute.gd")
const Nexus = preload("res://src/runtime/EkurDryQuaysNexus.gd")
const CAPTIONS := {
	Nexus.RECORD_SIGNAL: "Record the Summit return signal",
	Nexus.ATTUNE: "Attune the Dry Quays nexus",
	Nexus.TO_SUMMIT: "Travel to the Summit temple",
	Nexus.TO_QUAYS: "Return to the Dry Quays nexus"
}

var _instruction := Label.new()
var _control := Button.new()
var _warning := ConfirmationDialog.new()
var _action := ""

func _ready() -> void:
	_instruction.name = "CampaignDryQuaysNexusInstruction"
	_instruction.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	add_child(_instruction)
	_control.name = "CampaignDryQuaysNexus"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_use_nexus)
	add_child(_control)
	_warning.name = "CampaignDryQuaysNexusWarning"
	_warning.title = "Travel to the Summit temple"
	_warning.dialog_text = Nexus.WARNING
	_warning.ok_button_text = "Travel to the Summit"
	_warning.cancel_button_text = "Stay in the Dry Quays"
	_warning.confirmed.connect(func(): action_requested.emit(Nexus.TO_SUMMIT, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	var at_quays: bool = checkpoint["zone"] == DryQuays.ZONE and cell == DryQuays.NEXUS_CELL
	var at_temple: bool = checkpoint["zone"] == SummitRoute.ZONE and cell == SummitRoute.TEMPLE_CELL
	visible = at_quays or at_temple
	if not visible:
		return
	_action = Campaign.dry_quays_nexus_action(checkpoint, cell)
	_control.visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")
	_instruction.visible = _action.is_empty()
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
