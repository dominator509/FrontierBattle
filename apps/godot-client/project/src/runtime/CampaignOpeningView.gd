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
	_heading.text = str(origin["resolved_starting_area_name"])
	_description.text = str(quest.get("opening_scene_beat", ""))
	_feedback.text = str(state["hero"]["name"]) + " and " + str(state["companion"]["name"])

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
