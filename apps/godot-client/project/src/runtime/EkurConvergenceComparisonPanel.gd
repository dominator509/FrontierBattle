extends VBoxContainer

signal action_requested(action: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Iltara = preload("res://src/runtime/IltaraHarborCourt.gd")
const Anchorhouse = preload("res://src/runtime/IltaraMeridianAnchorhouse.gd")
const Comparison = preload("res://src/runtime/EkurConvergenceComparison.gd")

const CAPTIONS := {
	Comparison.BEGIN: "Begin the final Convergence comparison",
	Comparison.READ_BASELINE: "Read the harbor nexus baseline",
	Comparison.READ_SURVEY: "Read the Riftwatch field survey",
	Comparison.READ_CALIBRATION: "Read the stamped Anchorhouse trace",
	Comparison.NO_CORRECTION: "Use the baseline for both legs",
	Comparison.RETURN_ONLY: "Correct the return leg only",
	Comparison.BOTH_LEGS: "Correct both legs",
	Comparison.OUTBOUND_ONLY: "Correct the outward leg only",
	Comparison.FILE: "File the final comparison"
}

var _records := Label.new()
var _buttons: Array[Button] = []
var _actions: Array[String] = []

func _ready() -> void:
	_records.name = "CampaignConvergenceComparisonRecords"
	_records.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	add_child(_records)
	for button_name in ["CampaignConvergenceComparison", "CampaignConvergenceComparisonSecond",
			"CampaignConvergenceComparisonThird", "CampaignConvergenceComparisonFourth"]:
		var button := Button.new()
		button.name = button_name
		button.custom_minimum_size.y = 44
		button.pressed.connect(_select_action.bind(_buttons.size()))
		_buttons.append(button)
		add_child(button)

func refresh(checkpoint: Dictionary, cell: Vector2i) -> void:
	var progress: Dictionary = checkpoint["convergence_comparison"]
	var stage: String = progress["stage"]
	var at_clerk := cell == Iltara.REGISTRAR
	visible = checkpoint["meridian_anchorhouse"] == Anchorhouse.FILED and checkpoint["zone"] == Iltara.ZONE and (
		at_clerk or (stage == Comparison.REVIEWING and Comparison.RECORD_BY_CELL.has(cell)))
	if not visible:
		return
	_actions = Campaign.convergence_comparison_actions(checkpoint, cell)
	for index in range(_buttons.size()):
		var button := _buttons[index]
		button.visible = index < _actions.size()
		button.text = CAPTIONS[_actions[index]] if button.visible else ""
	_records.visible = stage in [Comparison.REVIEWING, Comparison.MATCHED]
	if _records.visible:
		_refresh_records(progress["records"])

func first_action() -> Button:
	return _buttons[0] if visible and _buttons[0].visible else null

func _refresh_records(records: Array) -> void:
	var baseline := "The nexus baseline recorded %d beats on each leg." % Comparison.BASELINE_BEATS if Comparison.READ_BASELINE in records else "Nexus baseline unread"
	var survey := "The Riftwatch survey recorded %d beats on the outward leg." % Comparison.SURVEY_OUTBOUND_BEATS if Comparison.READ_SURVEY in records else "Riftwatch survey unread"
	var stamp := "The stamped Anchorhouse trace recorded %d beats outward and %d home." % [Comparison.STAMPED_TRACE.x, Comparison.STAMPED_TRACE.y] if Comparison.READ_CALIBRATION in records else "Anchorhouse trace unread"
	_records.text = "\n".join([baseline, survey, stamp])

func _select_action(index: int) -> void:
	if index < _actions.size():
		action_requested.emit(_actions[index])
