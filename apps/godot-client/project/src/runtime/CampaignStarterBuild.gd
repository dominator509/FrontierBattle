extends VBoxContainer

signal allocation_changed

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const OTHER_STATS := {"action_capacity": "Action capacity"}

var allocation: Dictionary = {}
var complete := false

var _recommended: Dictionary = {}
var _summary: Label
var _adjust: Button
var _editor: VBoxContainer
var _remaining: Label
var _rows: Dictionary = {}

func _ready() -> void:
	_summary = Label.new()
	_summary.name = "StarterStatsSummary"
	_summary.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	add_child(_summary)
	_adjust = _button("Adjust starter stats")
	_adjust.name = "StarterStatsAdjust"
	_adjust.toggle_mode = true
	_adjust.toggled.connect(_set_editor_visible)
	add_child(_adjust)
	_editor = VBoxContainer.new()
	_editor.hide()
	add_child(_editor)
	_remaining = Label.new()
	_remaining.name = "StarterStatsRemaining"
	add_child(_remaining)
	move_child(_remaining, _adjust.get_index())
	_add_rows(Campaign.COMBAT_STATS)
	var heading := Label.new()
	heading.text = "Additional RPG stats"
	_editor.add_child(heading)
	var detail := Label.new()
	detail.text = "Action capacity is reserved for later campaign systems."
	detail.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_editor.add_child(detail)
	_add_rows(OTHER_STATS)
	var reset := _button("Use recommended stats")
	reset.name = "StarterStatsReset"
	reset.pressed.connect(_reset)
	_editor.add_child(reset)

func _add_rows(labels: Dictionary) -> void:
	var grid := GridContainer.new()
	grid.columns = 4
	_editor.add_child(grid)
	for id: String in labels:
		var caption := Label.new()
		caption.text = labels[id]
		caption.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		grid.add_child(caption)
		var value := Label.new()
		value.custom_minimum_size.x = 28
		value.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		grid.add_child(value)
		var decrease := _button("-")
		decrease.name = "StarterStats_%s_decrease" % id
		decrease.tooltip_text = "Remove one point from %s" % caption.text
		decrease.pressed.connect(_step.bind(id, -1))
		grid.add_child(decrease)
		var increase := _button("+")
		increase.name = "StarterStats_%s_increase" % id
		increase.tooltip_text = "Add one point to %s" % caption.text
		increase.pressed.connect(_step.bind(id, 1))
		grid.add_child(increase)
		_rows[id] = {"value": value, "decrease": decrease, "increase": increase}

func set_recommendation(build: Dictionary, restored: Dictionary = {}) -> void:
	_recommended = build.get("allocation", {}) if build.get("valid", false) else {}
	allocation = (restored if not restored.is_empty() else _recommended).duplicate()
	_adjust.set_pressed_no_signal(false)
	_set_editor_visible(false)
	_refresh()

func _refresh() -> void:
	visible = not _recommended.is_empty()
	var build := Campaign.evaluate_starter_allocation(allocation)
	var stats: Dictionary = build["stats"]
	var remaining: int = build["points_remaining"]
	complete = visible and build["valid"] and remaining == 0
	_summary.text = "Health %d · Move %d · Turn priority %d\nPhysical %d · Special %d · Defense %d · Resist %d · Focus %d\nAccuracy %d · Evasion %d" % [
		stats["health"], stats["movement_capacity"], stats["initiative"], stats["physical_power"],
		stats["special_power"], stats["defense"], stats["resistance"], stats["focus"],
		stats["accuracy"], stats["evasion"]
	]
	_remaining.text = "%d of %d starter points available" % [remaining, Campaign.STARTER_POINTS]
	for id: String in _rows:
		var row: Dictionary = _rows[id]
		row["value"].text = str(stats[id])
		row["decrease"].disabled = allocation.get(id, 0) == 0
		row["increase"].disabled = remaining == 0

func _set_editor_visible(expanded: bool) -> void:
	_editor.visible = expanded
	_adjust.text = "Hide starter stats" if expanded else "Adjust starter stats"

func _step(id: String, amount: int) -> void:
	if not is_visible_in_tree() or not _editor.visible:
		return
	var value: int = allocation.get(id, 0) + amount
	var candidate := allocation.duplicate()
	if value == 0:
		candidate.erase(id)
	else:
		candidate[id] = value
	if Campaign.evaluate_starter_allocation(candidate)["valid"]:
		allocation = candidate
		_refresh()
		allocation_changed.emit()

func _reset() -> void:
	allocation = _recommended.duplicate()
	_refresh()
	allocation_changed.emit()

func _button(text: String) -> Button:
	var button := Button.new()
	button.text = text
	button.custom_minimum_size = Vector2(44, 44)
	return button
