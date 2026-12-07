extends VBoxContainer

signal action_requested(action: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Quest = preload("res://src/runtime/VeilcourtPetition.gd")

const CAPTIONS := {
	Quest.ACCEPT: "Accept the Unheard Petition",
	Quest.ENTER: "Enter the Witness Gallery",
	Quest.LEAVE: "Return to the Veilcourt survey post",
	Quest.CROSS: "Cross the paired veil arch",
	Quest.ESCORT: "Guide the stranded witness",
	Quest.GUIDE_ACROSS: "Hold the veil open for the witness",
	Quest.HEAR: "Record the witness's testimony",
	Quest.FILE: "File the heard petition"
}

var _control := Button.new()
var _action := ""

func _ready() -> void:
	_control.name = "CampaignVeilcourtPetition"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action)
	add_child(_control)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	_action = campaign.veilcourt_petition_action(checkpoint, cell)
	visible = not _action.is_empty()
	_control.text = CAPTIONS.get(_action, "")

func first_action() -> Button:
	return _control if visible else null

func _select_action() -> void:
	if not _action.is_empty():
		action_requested.emit(_action)
