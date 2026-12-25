extends VBoxContainer

signal action_requested(action: String, accept_risk: bool)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Encounter = preload("res://src/combat/EkurArchiveEncounter.gd")
const Vault = preload("res://src/runtime/IltaraMeridianVault.gd")

const CAPTIONS := {
	Vault.ENTER: "Open the Meridian Vault hatch",
	Vault.RETURN: "Return to the upland observatory",
	Vault.CONFRONT: "Confront the Meridian Sealkeeper",
	Vault.READ_DISPATCH: "Read the sealed dispatch",
	Vault.FILE: "File the Meridian dispatch"
}

var _control := Button.new()
var _warning := preload("res://src/input/UiConfirmationDialog.gd").new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignMeridianVault"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)
	_warning.name = "CampaignMeridianVaultWarning"
	_warning.title = "Open the Meridian Vault?"
	_warning.dialog_text = Vault.WARNING
	_warning.ok_button_text = "Enter the vault"
	_warning.cancel_button_text = "Stay here"
	_warning.confirmed.connect(func(): action_requested.emit(Vault.ENTER, true))
	add_child(_warning)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = Campaign.meridian_vault_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")
	var status := Campaign.encounter_status(checkpoint, Encounter.MERIDIAN_SEALKEEPER_ID)
	if _action == Vault.CONFRONT and status in ["defeated", "withdrawn"]:
		_control.text = "Retry the Meridian Sealkeeper"

func first_action() -> Button:
	return _control if visible and _control.visible else null

func _select_action() -> void:
	if _action == Vault.ENTER:
		_warning.popup_centered()
		_warning.get_cancel_button().grab_focus()
	elif not _action.is_empty():
		action_requested.emit(_action, false)
