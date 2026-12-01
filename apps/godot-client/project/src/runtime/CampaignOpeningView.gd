extends Control

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const OriginView = preload("res://src/runtime/phase21_origin_production_view_20260606.gd")
const ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")

var _catalog: ProgressionView
var _campaign: Campaign
var _origins: OriginView
var _layout: VBoxContainer
var _heading: Label
var _description: Label
var _feedback: Label
var _name_input: LineEdit
var _species_input: OptionButton
var _class_input: OptionButton
var _body_input: OptionButton
var _origin_input: OptionButton
var _back: Button
var _confirm: Button
var _map_grid: GridContainer
var _mentor: Button
var _return: Button
var _briefing: Label
var _tiles: Dictionary = {}
var _origin_map: Dictionary = {}
var _hero: Dictionary = {}
var _checkpoint: Dictionary = {}

func configure(catalog: ProgressionView, save_path: String = Campaign.DEFAULT_PATH) -> void:
	_catalog = catalog
	_campaign = Campaign.new(catalog, save_path)
	_origins = OriginView.new()
	_checkpoint = _campaign.load_checkpoint()

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var background := ColorRect.new()
	background.color = Color("#10161e")
	background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(background)
	var scroll := ScrollContainer.new()
	scroll.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT, Control.PRESET_MODE_MINSIZE, 24)
	add_child(scroll)
	var center := CenterContainer.new()
	center.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	center.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.add_child(center)
	var panel := PanelContainer.new()
	center.add_child(panel)
	var margin := MarginContainer.new()
	for side in ["left", "right", "top", "bottom"]:
		margin.add_theme_constant_override("margin_" + side, 20)
	panel.add_child(margin)
	_layout = VBoxContainer.new()
	_layout.custom_minimum_size.x = 300
	_layout.add_theme_constant_override("separation", 12)
	margin.add_child(_layout)
	_heading = _label("", 25)
	_heading.name = "CampaignHeading"
	_description = _label("", 16)
	_name_input = LineEdit.new()
	_name_input.name = "CampaignCharacterName"
	_name_input.max_length = 32
	_name_input.placeholder_text = "Character name"
	_name_input.custom_minimum_size.y = 44
	_layout.add_child(_name_input)
	_species_input = _selector()
	_species_input.name = "CampaignSpecies"
	_class_input = _selector()
	_body_input = _selector()
	_origin_input = _selector()
	_feedback = _label("", 14)
	_confirm = _button("Continue")
	_confirm.name = "CampaignContinue"
	_confirm.pressed.connect(_advance)
	_back = _button("Back")
	_back.pressed.connect(_back_to_hero)
	_map_grid = GridContainer.new()
	_map_grid.add_theme_constant_override("h_separation", 4)
	_map_grid.add_theme_constant_override("v_separation", 4)
	_map_grid.hide()
	_layout.add_child(_map_grid)
	_mentor = _button("Speak to the mentor")
	_mentor.name = "CampaignMentor"
	_mentor.hide()
	_mentor.pressed.connect(_speak_to_mentor)
	_return = _button("Mark the route back")
	_return.name = "CampaignMarkReturn"
	_return.hide()
	_return.pressed.connect(_mark_route_back)
	_briefing = _label("", 15)
	_briefing.name = "CampaignMentorBriefing"
	_briefing.hide()
	_species_input.item_selected.connect(_refresh_choice.unbind(1))
	_body_input.item_selected.connect(_refresh_choice.unbind(1))
	_origin_input.item_selected.connect(_show_origin.unbind(1))
	_class_input.item_selected.connect(_show_origin.unbind(1))
	_name_input.text_changed.connect(_show_origin.unbind(1))
	if _checkpoint.get("ok", false):
		_show_resume()
	else:
		_show_creation(false)
		if not _checkpoint.get("errors", []).has("campaign_missing"):
			_feedback.text = "The existing campaign could not be read."
			_hide_creation()
			_confirm.hide()

func _exit_tree() -> void:
	if is_instance_valid(_origins):
		_origins.free()

func _label(text: String, size: int) -> Label:
	var label := Label.new()
	label.text = text
	label.add_theme_font_size_override("font_size", size)
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_layout.add_child(label)
	return label

func _selector() -> OptionButton:
	var control := OptionButton.new()
	control.custom_minimum_size.y = 44
	control.fit_to_longest_item = false
	_layout.add_child(control)
	return control

func _button(text: String) -> Button:
	var control := Button.new()
	control.text = text
	control.custom_minimum_size.y = 44
	_layout.add_child(control)
	return control

func _show_creation(companion: bool) -> void:
	_heading.text = "Choose a companion" if companion else "Halls of The Creator"
	_description.text = "Your party will enter " + _campaign.resolve_hero(_hero).get("resolved_starting_area_name", "") + "." if companion else "A voice speaks through the light. Choose the first form you will carry into this world."
	_name_input.text = ""
	_species_input.clear()
	_class_input.clear()
	_body_input.clear()
	_add_choice(_body_input, "Choose a physical species", "")
	for species_id in _catalog.get_available_species_ids():
		var definition: Dictionary = _catalog.get_species_spec(species_id)
		_add_choice(_species_input, definition.get("display_name", species_id), species_id)
		if species_id != "starseed":
			_add_choice(_body_input, definition.get("display_name", species_id), species_id)
	for class_id in _catalog.get_available_class_ids():
		var definition: Dictionary = _catalog.get_class_spec(class_id)
		_add_choice(_class_input, definition.get("display_name", class_id), class_id)
	_back.visible = companion
	_confirm.text = "Enter the origin world" if companion else "Confirm main character"
	_refresh_choice()
	_name_input.grab_focus()

func _refresh_choice() -> void:
	var selected := _choice(_species_input)
	_body_input.visible = selected == "starseed"
	var physical := _choice(_body_input) if _body_input.visible else selected
	_origin_input.clear()
	if _hero.is_empty() and physical == "pleiadian":
		_add_choice(_origin_input, "Choose a Pleiadian origin", "")
		var species: Dictionary = _catalog.get_species_spec(physical)
		for id in species.get("origin_resolver", {}).get("starting_origin_world_ids", []):
			_add_choice(_origin_input, str(id).replace("_", " ").capitalize(), str(id))
	elif _hero.is_empty() and physical == "nephilim":
		_add_choice(_origin_input, "Choose a Nephilim lineage", "")
		_add_choice(_origin_input, "Source aligned", "source_aligned")
		_add_choice(_origin_input, "Fallen", "fallen")
	_origin_input.visible = _origin_input.item_count > 0
	_show_origin()

func _show_origin() -> void:
	var character := _character()
	var name_ok := not str(character["name"]).is_empty()
	if not _hero.is_empty():
		_feedback.text = ""
		_confirm.disabled = not name_ok or (_body_input.visible and _choice(_body_input).is_empty())
		return
	var preview: Dictionary = _campaign.resolve_hero(character)
	_feedback.text = "First destination: " + str(preview.get("resolved_starting_area_name", "")) if preview.get("ok", false) else ""
	_confirm.disabled = not name_ok or not preview.get("ok", false)

func _character() -> Dictionary:
	var species_id := _choice(_species_input)
	var physical := _choice(_body_input) if species_id == "starseed" else species_id
	var selection := {}
	if species_id == "starseed":
		selection["physical_species_id"] = physical
	if physical == "pleiadian":
		selection["sub_origin_world_id"] = _choice(_origin_input)
	elif physical == "nephilim":
		selection["lineage_branch"] = _choice(_origin_input)
	return {
		"name": _name_input.text.strip_edges(),
		"species_id": species_id,
		"class_id": _choice(_class_input),
		"origin_selection": selection
	}

func _advance() -> void:
	if _checkpoint.get("ok", false):
		_arrive(_checkpoint)
		return
	var character := _character()
	if _hero.is_empty():
		if _campaign.resolve_hero(character).get("ok", false):
			_hero = character
			_show_creation(true)
		return
	var state: Dictionary = _campaign.start(_hero, character)
	if state.get("ok", false):
		_checkpoint = state
		_arrive(state)
	else:
		_feedback.text = "The campaign could not be saved. Try again."

func _back_to_hero() -> void:
	var previous := _hero
	_hero = {}
	_show_creation(false)
	_name_input.text = previous.get("name", "")
	_select_choice(_species_input, previous.get("species_id", ""))
	_select_choice(_class_input, previous.get("class_id", ""))
	var selection: Dictionary = previous.get("origin_selection", {})
	_select_choice(_body_input, selection.get("physical_species_id", ""))
	_refresh_choice()
	_select_choice(_origin_input, selection.get("lineage_branch", selection.get("sub_origin_world_id", "")))
	_show_origin()

func _show_resume() -> void:
	_heading.text = "FrontierBattle"
	_description.text = str(_checkpoint["hero"]["name"]) + " · " + str(_checkpoint["origin"]["resolved_starting_area_name"])
	_hide_creation()
	_confirm.text = "Resume campaign"
	_confirm.grab_focus()

func _arrive(state: Dictionary) -> void:
	_hide_creation()
	_confirm.hide()
	var origin: Dictionary = state["origin"]
	var quest: Dictionary = _origins.act_i_content_snapshot(origin["resolved_starting_area_id"])
	_origin_map = _origins.starting_area_snapshot(origin["resolved_starting_area_id"])
	_heading.text = str(origin["resolved_starting_area_name"])
	_description.text = str(quest.get("opening_scene_beat", ""))
	_feedback.text = str(state["hero"]["name"]) + " and " + str(state["companion"]["name"])
	_build_map()
	_refresh_map()

func _build_map() -> void:
	var layout: Dictionary = _origin_map.get("map_layout", {})
	_map_grid.columns = maxi(1, int(layout.get("width", 0)))
	var anchors: Dictionary = _origin_map.get("spawn_anchors", {})
	var marks := {
		"arrival": ["A", "Arrival"],
		"mentor": ["M", "Mentor"],
		"safe_return": ["R", "Safe return"],
		"first_conflict": ["!", "Conflict edge"]
	}
	for y in range(int(layout.get("height", 0))):
		for x in range(int(layout.get("width", 0))):
			var cell := Vector2i(x, y)
			var tile := Button.new()
			tile.name = "CampaignTile%d_%d" % [x, y]
			tile.custom_minimum_size = Vector2(44, 44)
			tile.text = "·"
			tile.tooltip_text = "Move to %d, %d" % [x + 1, y + 1]
			for id in marks:
				if _coordinate(anchors.get(id, {})) == cell:
					tile.text = marks[id][0]
					tile.tooltip_text = marks[id][1]
			for blocked in layout.get("blocked_cells", []):
				if _coordinate(blocked) == cell:
					tile.text = "×"
					tile.tooltip_text = "Blocked"
			tile.set_meta("caption", tile.text)
			tile.pressed.connect(_move_party.bind(cell))
			_tiles[cell] = tile
			_map_grid.add_child(tile)
	_map_grid.show()
	_mentor.show()
	_return.show()

func _refresh_map() -> void:
	var travel: Dictionary = _checkpoint["travel"]
	var cell := _coordinate(travel["cell"])
	var first_choice: Button
	for position in _tiles:
		var tile: Button = _tiles[position]
		var delta: Vector2i = (position - cell).abs()
		tile.text = "●" if position == cell else str(tile.get_meta("caption"))
		tile.disabled = delta.x + delta.y != 1 or tile.text == "×"
		if first_choice == null and not tile.disabled:
			first_choice = tile
	var mentor_cell := _coordinate(_origin_map.get("spawn_anchors", {}).get("mentor", {}))
	var return_cell := _coordinate(_origin_map.get("spawn_anchors", {}).get("safe_return", {}))
	_mentor.disabled = cell != mentor_cell or travel["mentor_met"]
	_return.disabled = cell != return_cell or not travel["mentor_met"] or travel["safe_return_marked"]
	if not _mentor.disabled:
		_mentor.grab_focus()
	elif not _return.disabled:
		_return.grab_focus()
	elif first_choice != null:
		first_choice.grab_focus()
	_briefing.visible = travel["mentor_met"]
	if travel["mentor_met"]:
		if travel["safe_return_marked"]:
			_briefing.text = "The return anchor is marked. Follow the path back to the entry court if you need shelter."
		elif _origin_map.get("area_id") == "nibiru_ekur_nibiru":
			_briefing.text = "The archive seals were changed before dawn. Until we know who issued the order, keep to the court and learn the way back."
		else:
			_briefing.text = "Stay on the marked paths. Learn the route back to safety before you approach the conflict edge."

func _move_party(cell: Vector2i) -> void:
	var result := _campaign.move_to(cell)
	if result.get("ok", false):
		_checkpoint = result
		_refresh_map()
	else:
		_feedback.text = "The party could not move there."

func _speak_to_mentor() -> void:
	var result := _campaign.meet_mentor()
	if result.get("ok", false):
		_checkpoint = result
		_refresh_map()
	else:
		_feedback.text = "The mentor is out of reach."

func _mark_route_back() -> void:
	var result := _campaign.mark_safe_return()
	if result.get("ok", false):
		_checkpoint = result
		_refresh_map()
	else:
		_feedback.text = "Meet the mentor, then find the marked return anchor."

func _coordinate(value: Dictionary) -> Vector2i:
	return Vector2i(int(value.get("x", -1)), int(value.get("y", -1)))

func _hide_creation() -> void:
	for control in [_name_input, _species_input, _class_input, _body_input, _origin_input, _back]:
		control.hide()

func _choice(control: OptionButton) -> String:
	return str(control.get_item_metadata(control.selected)) if control.selected >= 0 else ""

func _add_choice(control: OptionButton, label: String, value: String) -> void:
	control.add_item(label)
	control.set_item_metadata(control.item_count - 1, value)

func _select_choice(control: OptionButton, value: String) -> void:
	for index in range(control.item_count):
		if control.get_item_metadata(index) == value:
			control.select(index)
			return
