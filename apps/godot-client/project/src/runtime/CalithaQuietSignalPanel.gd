extends VBoxContainer

signal action_requested(action: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Calitha = preload("res://src/runtime/CalithaQuietSignal.gd")
const Relief = preload("res://src/runtime/CalithaReliefRun.gd")
const Therapy = preload("res://src/runtime/CalithaTherapyWards.gd")

const CAPTIONS := {
	Calitha.ACCEPT: "Accept The Quiet Signal",
	Calitha.POWER_WARD: "Send power to the infirmary",
	Calitha.POWER_ARRAY: "Send power to the rangefinder",
	Calitha.CHARGE_RESERVE: "Charge the infirmary reserve",
	Calitha.ALIGN: "Align the rangefinder",
	Calitha.FILE: "File the Calitha return trace",
	Relief.COLLECT: "Collect the infirmary reserve cell",
	Relief.DELIVER: "Install the reserve cell",
	Therapy.ENTER: "Enter the Therapy Wards",
	Therapy.LEAVE: "Return to Calitha Light Station",
	Therapy.POWER_THERAPY: "Power the therapy cell",
	Therapy.POWER_RECORDS: "Power the records ward",
	Therapy.READ_THERAPY: "Log the therapy cell reading",
	Therapy.READ_RECORDS: "Log the records ward reading",
	Therapy.BALANCE: "Balance the ward feeds",
	Therapy.COMMISSION: "Recommission the Therapy Wards"
}

var _control := Button.new()
var _alternate := Button.new()
var _actions: Array[String] = []

func _ready() -> void:
	_control.name = "CampaignCalithaQuietSignal"
	_control.custom_minimum_size.y = 44
	_control.pressed.connect(_select_action.bind(0))
	add_child(_control)
	_alternate.name = "CampaignCalithaAlternate"
	_alternate.custom_minimum_size.y = 44
	_alternate.pressed.connect(_select_action.bind(1))
	add_child(_alternate)

func refresh(campaign: Campaign, checkpoint: Dictionary, cell: Vector2i) -> void:
	_actions = campaign.calitha_actions(checkpoint, cell)
	visible = not _actions.is_empty()
	_control.text = CAPTIONS[_actions[0]] if visible else ""
	_alternate.visible = _actions.size() > 1
	_alternate.text = CAPTIONS[_actions[1]] if _alternate.visible else ""

func first_action() -> Button:
	return _control if visible else null

func _select_action(index: int) -> void:
	if visible and index < _actions.size():
		action_requested.emit(_actions[index])
