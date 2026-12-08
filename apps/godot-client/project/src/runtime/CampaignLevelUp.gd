extends VBoxContainer

signal point_requested(member: String, stat: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const PARTY := Campaign.ArchiveEncounter.PARTY

var _campaign: Campaign
var _checkpoint: Dictionary
var _toggle: Button
var _panel: VBoxContainer
var _members: OptionButton
var _remaining: Label
var _error: Label
var _rows: Dictionary = {}

func _ready() -> void:
	_toggle = Button.new()
	_toggle.name = "CampaignPartyStats"
	_toggle.custom_minimum_size.y = 44
	_toggle.toggle_mode = true
	_toggle.toggled.connect(_toggle_panel)
	add_child(_toggle)
	_panel = VBoxContainer.new()
	_panel.hide()
	add_child(_panel)
	_members = OptionButton.new()
	_members.name = "LevelUpMember"
	_members.custom_minimum_size.y = 44
	_members.item_selected.connect(_refresh_member.unbind(1))
	_panel.add_child(_members)
	_remaining = Label.new()
	_remaining.name = "LevelUpRemaining"
	_panel.add_child(_remaining)

	var grid := GridContainer.new()
	grid.columns = 3
	_panel.add_child(grid)
	for stat: String in Campaign.COMBAT_STATS:
		var caption := Label.new()
		caption.text = Campaign.COMBAT_STATS[stat]
		caption.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		grid.add_child(caption)
		var value := Label.new()
		value.name = "LevelUp_%s_value" % stat
		value.custom_minimum_size.x = 28
		value.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		grid.add_child(value)
		var spend := Button.new()
		spend.name = "LevelUp_%s_spend" % stat
		spend.text = "+1"
		spend.custom_minimum_size = Vector2(44, 44)
		spend.tooltip_text = "Spend one point on %s" % caption.text
		spend.pressed.connect(_spend.bind(stat))
		grid.add_child(spend)
		_rows[stat] = {"value": value, "spend": spend}

	_error = Label.new()
	_error.name = "LevelUpError"
	_error.text = "The point could not be saved. Try again."
	_error.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_error.hide()
	_panel.add_child(_error)

func show_party(campaign: Campaign, checkpoint: Dictionary) -> void:
	_campaign = campaign
	_checkpoint = checkpoint
	visible = checkpoint["progression"]["level"] > 1 and checkpoint["encounter"].get("status") != "active"
	if not visible:
		_toggle.set_pressed_no_signal(false)
		_panel.hide()
		return
	if _members.item_count == 0:
		for member in PARTY:
			_members.add_item(checkpoint[member]["name"])
			_members.set_item_metadata(_members.item_count - 1, member)
	var total := 0
	for member in PARTY:
		total += Campaign.level_points_available(checkpoint, member)
	_toggle.text = "Party stats (%d point%s available)" % [total, "" if total == 1 else "s"] if total > 0 else "Party stats"
	if _panel.visible:
		_refresh_member()

func show_save_error() -> void:
	_error.show()

func _toggle_panel(expanded: bool) -> void:
	_panel.visible = expanded
	if expanded:
		_refresh_member()

func _refresh_member() -> void:
	_error.hide()
	var member: String = _members.get_selected_metadata()
	var available := Campaign.level_points_available(_checkpoint, member)
	_remaining.text = "%d stat point%s available" % [available, "" if available == 1 else "s"]
	var stats := _campaign.party_member_stats(_checkpoint, member)
	for stat in _rows:
		_rows[stat]["value"].text = str(stats.get(stat, "—"))
		_rows[stat]["spend"].disabled = available == 0 or stats.is_empty()

func _spend(stat: String) -> void:
	if not _rows[stat]["spend"].disabled:
		point_requested.emit(_members.get_selected_metadata(), stat)
