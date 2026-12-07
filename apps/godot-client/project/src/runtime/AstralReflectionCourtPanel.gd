extends VBoxContainer

signal action_requested(action: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Court = preload("res://src/runtime/AstralReflectionCourt.gd")

const CAPTIONS := {
	Court.ENTER: "Enter the Reflection Court",
	Court.LEAVE: "Return to The Veilcourt",
	Court.READ_ORIGINAL: "Copy the original court seal",
	Court.READ_ECHO: "Copy the echo seal",
	Court.MATCH: "Reconcile the reflected docket",
	Court.FILE: "File the Astral return bearing"
}

var _control := Button.new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignAstralCourt"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = Campaign.astral_court_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")
	if _action == Court.SHIFT:
		var reflected: bool = checkpoint["astral_reflection_court"]["layer"] == Court.REFLECTED
		_control.text = "Return to the waking court" if reflected else "Step into the reflection"

func first_action() -> Button:
	return _control if visible else null

func _select_action() -> void:
	if not _action.is_empty():
		action_requested.emit(_action)
