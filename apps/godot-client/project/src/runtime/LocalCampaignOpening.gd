extends RefCounted

const SCHEMA_VERSION := 1
const MAX_SAVE_BYTES := 16_384
const DEFAULT_PATH := "user://frontierbattle-campaign-opening.json"
const ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const CanonMirrorLoader = preload("res://src/runtime/Phase21CanonPackageMirrorLoader.gd")

var _catalog: ProgressionView
var _save_path: String
var _maps: Dictionary = {}

func _init(catalog: ProgressionView, save_path: String = DEFAULT_PATH) -> void:
	_catalog = catalog
	_save_path = save_path
	for map in CanonMirrorLoader.new().load_packaged_dev_seed().get("starting_area_maps", []):
		_maps[map["area_id"]] = map

func resolve_hero(hero: Dictionary) -> Dictionary:
	if not _character_is_valid(hero):
		return {"ok": false, "errors": ["character_invalid"]}
	var selection: Variant = hero.get("origin_selection", {})
	if not selection is Dictionary:
		return {"ok": false, "errors": ["origin_selection_invalid"]}
	return _catalog.preview_species_origin(hero["species_id"], selection)

func start(hero: Dictionary, companion: Dictionary) -> Dictionary:
	if FileAccess.file_exists(_save_path):
		return {"ok": false, "errors": ["campaign_already_exists"]}
	var state := _validate_campaign(hero, companion)
	if not state.get("ok", false):
		return state
	return _write_checkpoint(state)

func move_to(cell: Vector2i) -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var map := _map(state)
	var current := _cell(state["travel"]["cell"])
	var distance := (current - cell).abs()
	if distance.x + distance.y != 1 or not _is_walkable(cell, map):
		return {"ok": false, "errors": ["campaign_move_not_allowed"]}
	state["travel"]["cell"] = {"x": cell.x, "y": cell.y}
	return _write_checkpoint(state)

func meet_mentor() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var mentor := _cell(_map(state).get("spawn_anchors", {}).get("mentor", {}))
	if _cell(state["travel"]["cell"]) != mentor:
		return {"ok": false, "errors": ["mentor_out_of_reach"]}
	if state["travel"]["mentor_met"]:
		return state
	state["travel"]["mentor_met"] = true
	return _write_checkpoint(state)

func mark_safe_return() -> Dictionary:
	var state := load_checkpoint()
	if not state.get("ok", false):
		return state
	var travel: Dictionary = state["travel"]
	var anchor := _cell(_map(state).get("spawn_anchors", {}).get("safe_return", {}))
	if not travel["mentor_met"] or _cell(travel["cell"]) != anchor:
		return {"ok": false, "errors": ["safe_return_not_ready"]}
	if travel["safe_return_marked"]:
		return state
	travel["safe_return_marked"] = true
	return _write_checkpoint(state)

func _write_checkpoint(state: Dictionary) -> Dictionary:
	var save := {
		"schema_version": SCHEMA_VERSION,
		"hero": state["hero"],
		"companion": state["companion"],
		"origin_world_id": state["origin"]["resolved_world_id"],
		"starting_area_id": state["origin"]["resolved_starting_area_id"],
		"travel": state["travel"]
	}
	var temporary_path := _save_path + ".tmp"
	var file := FileAccess.open(temporary_path, FileAccess.WRITE)
	if file == null:
		return {"ok": false, "errors": ["campaign_save_unavailable"]}
	file.store_string(JSON.stringify(save))
	file.flush()
	var write_error := file.get_error()
	file.close()
	if write_error != OK:
		return {"ok": false, "errors": ["campaign_write_failed"]}
	if DirAccess.rename_absolute(temporary_path, _save_path) != OK:
		return {"ok": false, "errors": ["campaign_commit_failed"]}
	return state

func load_checkpoint() -> Dictionary:
	if not FileAccess.file_exists(_save_path):
		return {"ok": false, "errors": ["campaign_missing"]}
	var file := FileAccess.open(_save_path, FileAccess.READ)
	if file == null or file.get_length() > MAX_SAVE_BYTES:
		return {"ok": false, "errors": ["campaign_save_unreadable"]}
	var save: Variant = JSON.parse_string(file.get_as_text())
	if not save is Dictionary or save.get("schema_version") != SCHEMA_VERSION:
		return {"ok": false, "errors": ["campaign_save_version_invalid"]}
	if not save.get("hero") is Dictionary or not save.get("companion") is Dictionary:
		return {"ok": false, "errors": ["campaign_party_invalid"]}
	var state := _validate_campaign(save["hero"], save["companion"])
	if not state.get("ok", false):
		return state
	if save.get("origin_world_id") != state["origin"]["resolved_world_id"] or save.get("starting_area_id") != state["origin"]["resolved_starting_area_id"]:
		return {"ok": false, "errors": ["campaign_origin_changed"]}
	var travel: Variant = save.get("travel", state["travel"])
	if not travel is Dictionary or not travel.get("cell") is Dictionary or not travel.get("mentor_met") is bool:
		return {"ok": false, "errors": ["campaign_travel_invalid"]}
	var safe_return: Variant = travel.get("safe_return_marked", false)
	if not safe_return is bool or (safe_return and not travel["mentor_met"]):
		return {"ok": false, "errors": ["campaign_journal_invalid"]}
	var position := _cell(travel["cell"])
	if not _is_walkable(position, _map(state)):
		return {"ok": false, "errors": ["campaign_cell_invalid"]}
	state["travel"] = {
		"cell": {"x": position.x, "y": position.y},
		"mentor_met": travel["mentor_met"],
		"safe_return_marked": safe_return
	}
	return state

func _validate_campaign(hero: Dictionary, companion: Dictionary) -> Dictionary:
	var origin := resolve_hero(hero)
	if not origin.get("ok", false):
		return {"ok": false, "errors": origin.get("errors", [])}
	if not _character_is_valid(companion):
		return {"ok": false, "errors": ["companion_invalid"]}
	var companion_selection: Variant = companion.get("origin_selection", {})
	if not companion_selection is Dictionary:
		return {"ok": false, "errors": ["companion_invalid"]}
	if companion["species_id"] == "starseed":
		var physical: Variant = companion_selection.get("physical_species_id")
		if not physical is String or physical == "starseed" or _catalog.get_species_spec(physical).is_empty():
			return {"ok": false, "errors": ["companion_physical_species_required"]}
	var map: Dictionary = _maps.get(origin["resolved_starting_area_id"], {})
	var arrival := _cell(map.get("spawn_anchors", {}).get("arrival", {}))
	if not _is_walkable(arrival, map):
		return {"ok": false, "errors": ["campaign_arrival_unavailable"]}
	return {
		"ok": true,
		"hero": _save_character(hero),
		"companion": _save_character(companion),
		"origin": origin,
		"travel": {
			"cell": {"x": arrival.x, "y": arrival.y},
			"mentor_met": false,
			"safe_return_marked": false
		},
		"authority_classification": "local_only",
		"official_rewards_allowed": false
	}

func _map(state: Dictionary) -> Dictionary:
	return _maps.get(state["origin"]["resolved_starting_area_id"], {})

func _cell(value: Dictionary) -> Vector2i:
	var x: Variant = value.get("x")
	var y: Variant = value.get("y")
	if not (x is float or x is int) or not (y is float or y is int):
		return Vector2i(-1, -1)
	if x < 0 or y < 0 or x > 1000 or y > 1000 or int(x) != x or int(y) != y:
		return Vector2i(-1, -1)
	return Vector2i(int(x), int(y))

func _is_walkable(cell: Vector2i, map: Dictionary) -> bool:
	var layout: Dictionary = map.get("map_layout", {})
	if cell.x < 0 or cell.y < 0 or cell.x >= int(layout.get("width", 0)) or cell.y >= int(layout.get("height", 0)):
		return false
	for blocked in layout.get("blocked_cells", []):
		if _cell(blocked) == cell:
			return false
	return true

func _character_is_valid(character: Dictionary) -> bool:
	var name_value: Variant = character.get("name")
	var species_id: Variant = character.get("species_id")
	var class_id: Variant = character.get("class_id")
	if not name_value is String or not species_id is String or not class_id is String:
		return false
	if name_value.length() > 32 or name_value.strip_edges().is_empty():
		return false
	if name_value.contains("\n") or name_value.contains("\r") or name_value.contains("\t"):
		return false
	return not _catalog.get_species_spec(species_id).is_empty() and not _catalog.get_class_spec(class_id).is_empty()

func _save_character(character: Dictionary) -> Dictionary:
	var selection: Dictionary = character.get("origin_selection", {})
	var origin_selection := {}
	for key in ["physical_species_id", "sub_origin_world_id", "lineage_branch"]:
		if selection.get(key) is String:
			origin_selection[key] = selection[key]
	return {
		"name": character["name"].strip_edges(),
		"species_id": character["species_id"],
		"class_id": character["class_id"],
		"origin_selection": origin_selection
	}
