extends Control
class_name Phase10TacticalCombatView20260527

const Phase21RepoLocalization = preload("res://src/runtime/Phase21RepoLocalization.gd")

const DEFAULT_ENCOUNTER := {
	"match_id": "dev_match_phase10_scene",
	"ruleset_id": "dev_square_grid_v0",
	"width": 4,
	"height": 4,
	"blockers": [{"x": 1, "y": 1}],
	"units": [
		{"unit_id": "alpha_001", "team_id": "team_alpha", "x": 0, "y": 0, "hp": 8, "attack": 4, "defense": 1, "move": 2, "range": 2},
		{"unit_id": "beta_001", "team_id": "team_beta", "x": 2, "y": 0, "hp": 5, "attack": 3, "defense": 1, "move": 2, "range": 1}
	]
}

var encounter: Dictionary = {}
var units: Dictionary = {}
var blockers: Dictionary = {}
var selected_unit_id := ""
var command_log: Array[Dictionary] = []
var last_forecast: Dictionary = {}
var last_result: Dictionary = {}
var _localization := Phase21RepoLocalization.new()

var _layout: VBoxContainer
var _status_label: Label
var _forecast_label: Label
var _board_grid: GridContainer
var _result_label: Label

func _ready() -> void:
	_build_ui()
	load_encounter(DEFAULT_ENCOUNTER)

func load_encounter(next_encounter: Dictionary) -> void:
	_build_ui()
	encounter = next_encounter.duplicate(true)
	units = {}
	blockers = {}
	command_log = []
	last_forecast = {}
	last_result = {}
	selected_unit_id = ""
	for blocker in encounter.get("blockers", []):
		blockers[_coord_key(blocker)] = true
	for unit in encounter.get("units", []):
		var copy: Dictionary = unit.duplicate(true)
		copy["state"] = "ALIVE"
		units[str(copy.get("unit_id", ""))] = copy
	_redraw()

func select_unit(unit_id: String) -> bool:
	if not units.has(unit_id):
		return false
	selected_unit_id = unit_id
	_status_label.text = "%s: %s" % [_localized("phase10.combat.status.selected", "Selected unit"), unit_id]
	_redraw()
	return true

func legal_moves(unit_id: String) -> Array:
	if not units.has(unit_id):
		return []
	var unit: Dictionary = units[unit_id]
	var movement := int(unit.get("move", 0))
	var start := _unit_coord(unit)
	var result := [start]
	var frontier := [start]
	var visited := {_coord_key(start): 0}
	while not frontier.is_empty():
		var current: Dictionary = frontier.pop_front()
		var cost := int(visited[_coord_key(current)])
		if cost >= movement:
			continue
		for next in _neighbors(current):
			var key := _coord_key(next)
			if visited.has(key) or blockers.has(key) or _occupied_by_other(key, unit_id):
				continue
			visited[key] = cost + 1
			frontier.append(next)
			result.append(next)
	result.sort_custom(func(a, b): return _coord_key(a) < _coord_key(b))
	return result

func move_selected_unit(to_coord: Dictionary) -> bool:
	if selected_unit_id == "" or not units.has(selected_unit_id):
		return false
	var legal_keys := {}
	for coord in legal_moves(selected_unit_id):
		legal_keys[_coord_key(coord)] = true
	var target_key := _coord_key(to_coord)
	if not legal_keys.has(target_key):
		return false
	var unit: Dictionary = units[selected_unit_id]
	unit["x"] = int(to_coord.get("x", 0))
	unit["y"] = int(to_coord.get("y", 0))
	command_log.append({"type": "MOVE", "unit_id": selected_unit_id, "to": to_coord.duplicate(true), "sequence": command_log.size()})
	_status_label.text = "%s: %s -> %s" % [_localized("phase10.combat.status.moved", "Unit moved"), selected_unit_id, target_key]
	_redraw()
	return true

func forecast_basic_attack(attacker_id: String, defender_id: String) -> Dictionary:
	if not units.has(attacker_id) or not units.has(defender_id):
		last_forecast = {"legal": false, "reason": "missing_unit"}
		return last_forecast
	var attacker: Dictionary = units[attacker_id]
	var defender: Dictionary = units[defender_id]
	var distance := _manhattan(_unit_coord(attacker), _unit_coord(defender))
	var range_value := int(attacker.get("range", 1))
	if distance > range_value:
		last_forecast = {"legal": false, "reason": "out_of_range", "distance": distance, "range": range_value}
		return last_forecast
	if not _has_line_of_sight(_unit_coord(attacker), _unit_coord(defender)):
		last_forecast = {"legal": false, "reason": "line_of_sight_blocked", "distance": distance, "range": range_value}
		return last_forecast
	var damage: int = max(1, int(attacker.get("attack", 1)) - int(defender.get("defense", 0)))
	var hp_before := int(defender.get("hp", 0))
	last_forecast = {
		"legal": true,
		"attacker_id": attacker_id,
		"defender_id": defender_id,
		"damage": damage,
		"defender_hp_before": hp_before,
		"defender_hp_after": max(0, hp_before - damage),
		"deterministic": true
	}
	_forecast_label.text = "%s: %s -> %s for %d" % [_localized("phase10.combat.forecast.attack", "Attack forecast"), attacker_id, defender_id, damage]
	return last_forecast

func perform_basic_attack(attacker_id: String, defender_id: String) -> Dictionary:
	var forecast := forecast_basic_attack(attacker_id, defender_id)
	if not forecast.get("legal", false):
		return forecast
	var defender: Dictionary = units[defender_id]
	defender["hp"] = int(forecast.get("defender_hp_after", 0))
	if int(defender.get("hp", 0)) <= 0:
		defender["state"] = "DOWNED"
	command_log.append({"type": "BASIC_ATTACK", "attacker_id": attacker_id, "defender_id": defender_id, "sequence": command_log.size()})
	last_result = build_result_summary()
	_result_label.text = "%s: %s" % [_localized("phase10.combat.result", "Combat result"), last_result.get("validation_status", "")]
	_redraw()
	return forecast

func build_result_summary() -> Dictionary:
	var outcomes := []
	var teams_alive := {}
	for unit_id in units.keys():
		var unit: Dictionary = units[unit_id]
		var state := str(unit.get("state", "ALIVE"))
		if state == "ALIVE":
			teams_alive[str(unit.get("team_id", ""))] = true
		outcomes.append({
			"unit_id": unit_id,
			"team_id": unit.get("team_id", ""),
			"final_state": state,
			"hp": int(unit.get("hp", 0))
		})
	outcomes.sort_custom(func(a, b): return str(a.get("unit_id", "")) < str(b.get("unit_id", "")))
	return {
		"schema_version": "phase10_20260521",
		"match_id": encounter.get("match_id", ""),
		"ruleset_id": encounter.get("ruleset_id", ""),
		"command_count": command_log.size(),
		"winner_team_id": teams_alive.keys()[0] if teams_alive.size() == 1 else "",
		"unit_outcomes": outcomes,
		"settlement_required": false,
		"validation_status": "UNVALIDATED_CLIENT_SUMMARY"
	}

func board_snapshot() -> Dictionary:
	return {
		"width": int(encounter.get("width", 0)),
		"height": int(encounter.get("height", 0)),
		"selected_unit_id": selected_unit_id,
		"units": units.duplicate(true),
		"blockers": blockers.keys(),
		"command_count": command_log.size(),
		"last_forecast": last_forecast.duplicate(true),
		"last_result": last_result.duplicate(true)
	}

func _build_ui() -> void:
	if is_instance_valid(_layout):
		return
	anchor_left = 0.0
	anchor_top = 0.0
	anchor_right = 1.0
	anchor_bottom = 1.0
	visible = true
	_layout = VBoxContainer.new()
	_layout.name = "TacticalCombatLayout"
	_layout.add_theme_constant_override("separation", 8)
	add_child(_layout)
	_status_label = Label.new()
	_status_label.name = "StatusLabel"
	_layout.add_child(_status_label)
	_forecast_label = Label.new()
	_forecast_label.name = "ForecastLabel"
	_layout.add_child(_forecast_label)
	_board_grid = GridContainer.new()
	_board_grid.name = "BoardGrid"
	_layout.add_child(_board_grid)
	_result_label = Label.new()
	_result_label.name = "ResultLabel"
	_layout.add_child(_result_label)

func _redraw() -> void:
	_board_grid.columns = int(encounter.get("width", 1))
	for child in _board_grid.get_children():
		child.free()
	var width := int(encounter.get("width", 1))
	var height := int(encounter.get("height", 1))
	for y in range(height):
		for x in range(width):
			var coord := {"x": x, "y": y}
			var key := _coord_key(coord)
			var button := Button.new()
			button.custom_minimum_size = Vector2(56, 44)
			button.text = _tile_text(key)
			button.disabled = blockers.has(key)
			_board_grid.add_child(button)

func _tile_text(key: String) -> String:
	if blockers.has(key):
		return "#"
	for unit_id in units.keys():
		var unit: Dictionary = units[unit_id]
		if _coord_key(_unit_coord(unit)) == key:
			return "*" + unit_id if unit_id == selected_unit_id else unit_id
	return "."

func _localized(key: String, fallback: String = "") -> String:
	return _localization.text(key, fallback)

func _neighbors(coord: Dictionary) -> Array:
	var x := int(coord.get("x", 0))
	var y := int(coord.get("y", 0))
	var candidates := [
		{"x": x + 1, "y": y},
		{"x": x - 1, "y": y},
		{"x": x, "y": y + 1},
		{"x": x, "y": y - 1}
	]
	var output := []
	for candidate in candidates:
		if _in_bounds(candidate):
			output.append(candidate)
	return output

func _in_bounds(coord: Dictionary) -> bool:
	return int(coord.get("x", -1)) >= 0 and int(coord.get("y", -1)) >= 0 and int(coord.get("x", -1)) < int(encounter.get("width", 0)) and int(coord.get("y", -1)) < int(encounter.get("height", 0))

func _occupied_by_other(key: String, unit_id: String) -> bool:
	for other_id in units.keys():
		if other_id == unit_id:
			continue
		if _coord_key(_unit_coord(units[other_id])) == key:
			return true
	return false

func _unit_coord(unit: Dictionary) -> Dictionary:
	return {"x": int(unit.get("x", 0)), "y": int(unit.get("y", 0))}

func _coord_key(coord: Dictionary) -> String:
	return str(int(coord.get("x", 0))) + ":" + str(int(coord.get("y", 0)))

func _manhattan(a: Dictionary, b: Dictionary) -> int:
	return abs(int(a.get("x", 0)) - int(b.get("x", 0))) + abs(int(a.get("y", 0)) - int(b.get("y", 0)))

func _has_line_of_sight(a: Dictionary, b: Dictionary) -> bool:
	var ax := int(a.get("x", 0))
	var ay := int(a.get("y", 0))
	var bx := int(b.get("x", 0))
	var by := int(b.get("y", 0))
	if ax != bx and ay != by:
		return false
	if ax == bx:
		var y_step := 1 if by >= ay else -1
		for y in range(ay + y_step, by, y_step):
			if blockers.has(_coord_key({"x": ax, "y": y})):
				return false
	else:
		var x_step := 1 if bx >= ax else -1
		for x in range(ax + x_step, bx, x_step):
			if blockers.has(_coord_key({"x": x, "y": ay})):
				return false
	return true
