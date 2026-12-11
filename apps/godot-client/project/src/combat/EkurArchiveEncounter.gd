extends RefCounted

const Board = preload("res://src/exported_runtime/phase10_tactical_board_20260521.gd")
const Pathfinder = preload("res://src/exported_runtime/phase10_pathfinder_20260521.gd")
const Targeting = preload("res://src/exported_runtime/phase10_targeting_model_20260521.gd")
const Initiative = preload("res://src/exported_runtime/phase10_initiative_tracker_20260521.gd")
const Resolver = preload("res://src/exported_runtime/phase10_combat_resolver_20260521.gd")
const Wilderness = preload("res://src/runtime/EkurCedarWilderness.gd")

const AREA_ID := "nibiru_ekur_nibiru"
const ID := "tutorial_conflict_nibiru_ekur_nibiru"
const LEGACY_RULES_VERSION := 1
const STARTER_RULES_VERSION := 2
const LEVEL_RULES_VERSION := 3
const EQUIPMENT_RULES_VERSION := 4
const SPECIAL_RULES_VERSION := 5
const ACCURACY_RULES_VERSION := 6
const ACTION_CAPACITY_RULES_VERSION := 7
const SPECIES_HAZARD_RULES_VERSION := 8
const RADIANT_OVERLOAD_RULES_VERSION := 9
const FEAR_PRESSURE_RULES_VERSION := 10
const CLASS_ABILITY_RULES_VERSION := 11
const ENGINEER_REROUTE_RULES_VERSION := 12
const SCOUT_MARK_RULES_VERSION := 13
const GUARD_INTERCEPT_RULES_VERSION := 14
const WARRIOR_GUARD_RULES_VERSION := 15
const MEDIC_REVIVE_RULES_VERSION := 16
const COMMANDER_RALLY_RULES_VERSION := 17
const WITCH_RITUAL_RULES_VERSION := 18
const PSYCHIC_GUARD_RULES_VERSION := 19
const TRAINING_RULES_VERSION := 20
const REST_RULES_VERSION := 21
const CANONICAL_SPECIES_HAZARD_RULES_VERSION := 22
const CANONICAL_PARTY_CLASS_RULES_VERSION := 23
const RULES_VERSION := CANONICAL_PARTY_CLASS_RULES_VERSION
const WARRIOR_CLASS_ID := "warrior"
const WARRIOR_GUARD_BONUS := 1
const BASE_ACTION_COST := 2
const EXTRA_MOVE_COST := 1
const END_TURN := "end_turn"
const BASE_HIT_CHANCE := 90
const HIT_CHANCE_PER_POINT := 2
const XP_AWARD := 180
const TRIAL_ID := "ekur_warden_checkpoint_trial"
const TRIAL_XP_AWARD := 220
const AMBUSH_ID := "ekur_bridge_ambush_anchor"
const AMBUSH_XP_AWARD := 240
const CUSTODIAN_ID := "ekur_gantry_custodian_encounter"
const CUSTODIAN_XP_AWARD := 200
const SEAL_BAILIFF_ID := "ekur_sealhouse_bailiff_encounter"
const QUAY_ID := "ekur_quay_pressure_cell_anchor"
const MARAUDER_ID := "ekur_cedar_marauder_anchor"
const ASH_BOUND_ID := "ekur_ash_bound_house_encounter"
const BREAKWATER_ID := "iltara_breakwater_relay_sentry"
const MERIDIAN_SEALKEEPER_ID := "iltara_meridian_vault_sealkeeper"
const CAUSEWAY_ECHO_ID := "iltara_fractured_causeway_echo"
const RESTORE_GRID := "restore_grid"
const SPECIAL_ATTACK := "special_attack"
const FIELD_AID := "field_aid"
const MEDIC_CLASS_ID := "medic_healer"
const ENGINEER_CLASS_ID := "engineer"
const ENGINEER_RELAY_REACH := 2
const SCOUT_CLASS_ID := "scout"
const PSYCHIC_CLASS_ID := "medium_psychic"
const PSYCHIC_GUARD_BONUS := 1
const WITCH_CLASS_ID := "witch_warlock"
const WITCH_RITUAL_BONUS := 1
const COMMANDER_CLASS_ID := "commander"
const RALLY := "rally"
const RALLY_POWER_BONUS := 2
const MARK_TARGET := "mark_target"
const MARK_REACH := 3
const MARK_POWER_BONUS := 2
const MARK_HIT_BONUS := 10
const SPECIAL_REACH := 2
const STONEBRIAR_TOLL_RAIDER_ID := "stonebriar_quarry_toll_raider"
const CALITHA_ARRAY_GUARD_ID := "calitha_spare_array_guard"
const CLEAR_RUBBLE := "clear_rubble"
const MAX_COMMANDS := 96
const PRACTICE_VEST_DEFENSE := preload("res://src/runtime/CampaignEquipment.gd").PRACTICE_VEST_DEFENSE
const BLOCKERS := [{"x": 2, "y": 2}, {"x": 3, "y": 3}]
const PARTY := ["hero", "companion"]
const OPPONENT := "nibiru_ekur_nibiru_first_conflict_actor"
const TRIAL_OPPONENT := "ekur_ledger_warden_anchor"
const TRIAL_BLOCKERS := [{"x": 2, "y": 2}, {"x": 3, "y": 1}, {"x": 4, "y": 3}]
const AMBUSH_OPPONENT := "ekur_bridge_ambusher"
const CUSTODIAN_OPPONENT := "ekur_gantry_custodian"
const SEAL_BAILIFF := "ekur_sealhouse_bailiff"
const SEALHOUSE_BLOCKERS := [{"x": 0, "y": 0}, {"x": 3, "y": 1}, {"x": 2, "y": 2}, {"x": 5, "y": 3}]
const QUAY_OPPONENT := "ekur_quay_pressure_agent"
const QUAY_BLOCKERS := [{"x": 2, "y": 0}, {"x": 4, "y": 2}]
const MARAUDER_OPPONENT := "ekur_camp_marauder"
const ASH_BOUND_OPPONENT := "ekur_ash_bound_house"
const ASH_BOUND_FEAR_TAG := "fear_pressure"
const ASH_BOUND_FEAR_RANGE := 2
const FEAR_FOCUS_THRESHOLD := 4
const DAZZLED := "dazzled"
const SHAKEN := "shaken"
const BREAKWATER_OPPONENT := "iltara_breakwater_sentry"
const MERIDIAN_SEALKEEPER := "iltara_meridian_sealkeeper"
const CAUSEWAY_ECHO := "iltara_causeway_echo"
const STONEBRIAR_TOLL_RAIDER := "stonebriar_toll_raider"
const TOLL_ROAD_RUBBLE := {"x": 2, "y": 1}
const TOLL_ROAD_BLOCKERS := [TOLL_ROAD_RUBBLE, {"x": 2, "y": 0}, {"x": 2, "y": 2}, {"x": 2, "y": 3}, {"x": 5, "y": 3}]
const CAUSEWAY_BLOCKERS := [{"x": 0, "y": 0}, {"x": 2, "y": 0}, {"x": 3, "y": 2}, {"x": 5, "y": 3}]
const CAUSEWAY_ANCHORS := [{"x": 1, "y": 0}, {"x": 2, "y": 3}]
const MERIDIAN_BLOCKERS := [{"x": 0, "y": 0}, {"x": 2, "y": 0}, {"x": 3, "y": 2}, {"x": 5, "y": 3}]
const MERIDIAN_RELAY := {"x": 2, "y": 1}
const CALITHA_ARRAY_GUARD := "calitha_array_guard"
const CALITHA_ARRAY_SPECIAL_POWER := 4
const CALITHA_OVERLOAD_TAG := "radiant_overload"
const CALITHA_DAZZLE_HIT_PENALTY := 10
const CALITHA_ARRAY_RESISTANCE := 3
const CALITHA_ARRAY_RELAY := {"x": 2, "y": 0}
const CALITHA_ARRAY_BLOCKERS := [{"x": 0, "y": 0}, {"x": 3, "y": 0}, {"x": 3, "y": 2}, {"x": 4, "y": 2}, {"x": 5, "y": 3}]
const GRID_RELAYS := {
	MERIDIAN_SEALKEEPER_ID: MERIDIAN_RELAY,
	CALITHA_ARRAY_GUARD_ID: CALITHA_ARRAY_RELAY
}
const BREAKWATER_BLOCKERS := [{"x": 0, "y": 0}, {"x": 2, "y": 0}, {"x": 3, "y": 3}, {"x": 5, "y": 1}]
const BREAKWATER_TIDE_CELLS := [{"x": 2, "y": 2}, {"x": 4, "y": 2}]
const BREAKWATER_TIDE_DAMAGE := 2
const BREAKWATER_PRESSURE_TAG := "pressure_depth"
const BREAKWATER_PRESSURE_MITIGATION := 1
const ASH_BOUND_BLOCKERS := [
	{"x": 0, "y": 0}, {"x": 2, "y": 0}, {"x": 2, "y": 2},
	{"x": 3, "y": 2}, {"x": 4, "y": 3}, {"x": 5, "y": 0}
]
const MARAUDER_BLOCKERS := [{"x": 1, "y": 0}, {"x": 2, "y": 2}, {"x": 3, "y": 0}, {"x": 3, "y": 2}, {"x": 5, "y": 3}]
const GANTRY_BLOCKERS := [
	{"x": 0, "y": 0}, {"x": 1, "y": 0}, {"x": 3, "y": 2},
	{"x": 4, "y": 2}, {"x": 0, "y": 3}, {"x": 5, "y": 3}
]
const AMBUSH_BLOCKERS := [
	{"x": 0, "y": 0}, {"x": 0, "y": 3}, {"x": 2, "y": 0},
	{"x": 3, "y": 2}, {"x": 4, "y": 3}, {"x": 5, "y": 3}
]

var _board: Board
var _medic_revive := false
var _initiative := Initiative.new()
var _encounter_id: String
var _opponent: String
var _blockers: Array
var _units := {
	"hero": {"unit_id": "hero", "x": 0, "y": 1, "hp": 8, "attack": 4, "defense": 1, "initiative": 3},
	"companion": {"unit_id": "companion", "x": 0, "y": 2, "hp": 7, "attack": 3, "defense": 1, "initiative": 2},
	OPPONENT: {"unit_id": OPPONENT, "x": 3, "y": 1, "hp": 6, "attack": 4, "defense": 1, "initiative": 1}
}
var _status := "active"
var _moved := false
var _command_count := 0
var _tide_surges_next := true
var _hazard_resistance: Dictionary = {}
var _radiant_overload := false
var _fear_pressure := false
var _fear_pulse_ready := false
var _pending_status: Dictionary = {}
var _turn_status := ""
var _grid_restored := false
var _opponent_marked := false
var _rallied: Dictionary = {}
var _guard_interception := false
var _special_attacks := false
var _hit_seed := ""
var _attack_attempts: Dictionary = {}
var _uses_action_capacity := false
var _action_points := 0
var _major_actions_taken := 0
var _remaining_causeway_anchors: Array = []
var _events: Array[Dictionary] = []

func _init(
	encounter_id: String, vest_wearer: String, party_stats: Dictionary = {},
	spawn_bucket := -1, rules_version := EQUIPMENT_RULES_VERSION,
	hazard_resistance: Dictionary = {}, party_classes: Dictionary = {}
) -> void:
	_encounter_id = encounter_id
	_medic_revive = rules_version >= MEDIC_REVIVE_RULES_VERSION
	_guard_interception = rules_version >= GUARD_INTERCEPT_RULES_VERSION
	_special_attacks = rules_version >= SPECIAL_RULES_VERSION
	_uses_action_capacity = rules_version >= ACTION_CAPACITY_RULES_VERSION
	_radiant_overload = rules_version >= RADIANT_OVERLOAD_RULES_VERSION and encounter_id == CALITHA_ARRAY_GUARD_ID
	_fear_pressure = rules_version >= FEAR_PRESSURE_RULES_VERSION and encounter_id == ASH_BOUND_ID
	_fear_pulse_ready = _fear_pressure
	if _radiant_overload or _fear_pressure or (rules_version >= SPECIES_HAZARD_RULES_VERSION and encounter_id == BREAKWATER_ID):
		_hazard_resistance = hazard_resistance.duplicate()
	if rules_version >= ACCURACY_RULES_VERSION:
		_hit_seed = "campaign-combat-v6:%s:%d" % [encounter_id, spawn_bucket]
	_board = Board.new(5 if encounter_id == ID else 6, 4)
	_blockers = BLOCKERS
	_opponent = OPPONENT
	match encounter_id:
		TRIAL_ID:
			_blockers = TRIAL_BLOCKERS
			_opponent = TRIAL_OPPONENT
			_units.erase(OPPONENT)
			_units[_opponent] = {"unit_id": _opponent, "x": 4, "y": 1, "hp": 9, "attack": 4, "defense": 1, "initiative": 1}
		AMBUSH_ID:
			_blockers = AMBUSH_BLOCKERS
			_opponent = AMBUSH_OPPONENT
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 2
			_units["companion"]["x"] = 1
			_units[_opponent] = {"unit_id": _opponent, "x": 4, "y": 1, "hp": 11, "attack": 5, "defense": 1, "initiative": 1}
		CUSTODIAN_ID:
			_blockers = GANTRY_BLOCKERS
			_opponent = CUSTODIAN_OPPONENT
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {
				"unit_id": _opponent, "x": 4, "y": 1, "hp": 10,
				"attack": 4, "defense": 1, "initiative": 1, "reach": 2
			}
		SEAL_BAILIFF_ID:
			_blockers = SEALHOUSE_BLOCKERS
			_opponent = SEAL_BAILIFF
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {
				"unit_id": _opponent, "x": 4, "y": 1, "hp": 13,
				"attack": 4, "defense": 1, "initiative": 1, "reach": 3
			}
		QUAY_ID:
			_blockers = QUAY_BLOCKERS
			_opponent = QUAY_OPPONENT
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {"unit_id": _opponent, "x": 4, "y": 1, "hp": 10, "attack": 4, "defense": 1, "initiative": 1}
		MARAUDER_ID:
			_blockers = MARAUDER_BLOCKERS
			_opponent = MARAUDER_OPPONENT
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {"unit_id": _opponent, "x": 4, "y": 1, "hp": 12, "attack": 5, "defense": 2, "initiative": 1}
		ASH_BOUND_ID:
			_blockers = ASH_BOUND_BLOCKERS
			_opponent = ASH_BOUND_OPPONENT
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {"unit_id": _opponent, "x": 4, "y": 1, "hp": 12, "attack": 5, "defense": 1, "initiative": 1}
		BREAKWATER_ID:
			_blockers = BREAKWATER_BLOCKERS
			_opponent = BREAKWATER_OPPONENT
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {"unit_id": _opponent, "x": 4, "y": 1, "hp": 14, "attack": 6, "defense": 1, "initiative": 1}
		MERIDIAN_SEALKEEPER_ID:
			_blockers = MERIDIAN_BLOCKERS
			_opponent = MERIDIAN_SEALKEEPER
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {"unit_id": _opponent, "x": 4, "y": 1, "hp": 14, "attack": 5, "defense": 1, "initiative": 1}
		CAUSEWAY_ECHO_ID:
			_blockers = CAUSEWAY_BLOCKERS
			_remaining_causeway_anchors = CAUSEWAY_ANCHORS.duplicate(true)
			_opponent = CAUSEWAY_ECHO
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {"unit_id": _opponent, "x": 4, "y": 1, "hp": 16, "attack": 5, "defense": 1, "initiative": 1}
		CALITHA_ARRAY_GUARD_ID:
			_blockers = CALITHA_ARRAY_BLOCKERS
			_opponent = CALITHA_ARRAY_GUARD
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {"unit_id": _opponent, "x": 4, "y": 1, "hp": 18, "attack": 5, "defense": 1, "initiative": 1}
		STONEBRIAR_TOLL_RAIDER_ID:
			_blockers = TOLL_ROAD_BLOCKERS
			_opponent = STONEBRIAR_TOLL_RAIDER
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {"unit_id": _opponent, "x": 4, "y": 1, "hp": 14, "attack": 5, "defense": 1, "initiative": 1}
		Wilderness.GROVE_ID, Wilderness.PATROL_ID:
			var profile := Wilderness.board_profile(encounter_id, spawn_bucket)
			_blockers = profile["blockers"]
			_opponent = profile["opponent"]
			_units.erase(OPPONENT)
			_units["hero"]["x"] = 1
			_units["companion"]["x"] = 1
			_units[_opponent] = {
				"unit_id": _opponent, "x": profile["x"], "y": 1, "hp": profile["hp"],
				"attack": profile["attack"], "defense": 1, "initiative": 1
			}
	for id in PARTY:
		var unit: Dictionary = _units[id]
		var stats: Dictionary = party_stats.get(id, {})
		unit["movement"] = 2
		if rules_version >= CLASS_ABILITY_RULES_VERSION and party_classes.get(id) == MEDIC_CLASS_ID:
			unit["field_aid_ready"] = true
		if rules_version >= ENGINEER_REROUTE_RULES_VERSION and GRID_RELAYS.has(encounter_id) and party_classes.get(id) == ENGINEER_CLASS_ID:
			unit["remote_reroute"] = true
		if rules_version >= PSYCHIC_GUARD_RULES_VERSION and party_classes.get(id) == PSYCHIC_CLASS_ID:
			unit["psychic_guard_bonus"] = PSYCHIC_GUARD_BONUS
		if rules_version >= WITCH_RITUAL_RULES_VERSION and party_classes.get(id) == WITCH_CLASS_ID:
			unit["ritual_bonus"] = WITCH_RITUAL_BONUS
		if rules_version >= COMMANDER_RALLY_RULES_VERSION and party_classes.get(id) == COMMANDER_CLASS_ID:
			unit["rally_ready"] = true
		if rules_version >= SCOUT_MARK_RULES_VERSION and party_classes.get(id) == SCOUT_CLASS_ID:
			unit["scout_mark_ready"] = true
		if _fear_pressure:
			unit["focus"] = stats.get("focus", 0)
		if _uses_action_capacity:
			unit["action_capacity"] = stats.get("action_capacity", BASE_ACTION_COST)
		if not _hit_seed.is_empty():
			unit["accuracy"] = stats.get("accuracy", 0)
			unit["evasion"] = stats.get("evasion", 0)
		if _special_attacks:
			unit["special_power"] = stats.get("special_power", 3)
			unit["resistance"] = stats.get("resistance", 0)
			unit["special_ready"] = unit["special_power"] > 0
		if party_stats.has(id):
			unit["hp"] = stats["health"]
			unit["attack"] = maxi(stats["physical_power"], stats["special_power"])
			unit["defense"] = stats["defense"]
			unit["initiative"] = stats["initiative"]
			unit["movement"] = stats["movement_capacity"]
			unit["guard_bonus"] = 3 if stats["focus"] >= 4 else 2
		if rules_version >= WARRIOR_GUARD_RULES_VERSION and party_classes.get(id) == WARRIOR_CLASS_ID:
			unit["guard_bonus"] = unit.get("guard_bonus", 2) + WARRIOR_GUARD_BONUS
	if _special_attacks:
		var guard := encounter_id == CALITHA_ARRAY_GUARD_ID
		_units[_opponent]["special_power"] = CALITHA_ARRAY_SPECIAL_POWER if guard else 0
		_units[_opponent]["resistance"] = CALITHA_ARRAY_RESISTANCE if guard else 1
		_units[_opponent]["special_ready"] = guard
	if not _hit_seed.is_empty():
		_units[_opponent]["accuracy"] = 0
		_units[_opponent]["evasion"] = 0
	if vest_wearer in PARTY:
		_units[vest_wearer]["defense"] += PRACTICE_VEST_DEFENSE
	for cell in _blockers:
		_board.add_blocker(cell)
	for id in _units:
		var unit: Dictionary = _units[id]
		unit["max_hp"] = unit["hp"]
		unit["guarding"] = false
		_board.place_unit(id, _position(id))
	_initiative.build_order(_units)
	_reset_action_points(_initiative.current_unit())

func snapshot() -> Dictionary:
	var actor := _initiative.current_unit()
	var attack := _forecast(actor, _opponent)
	var state := {
		"id": _encounter_id,
		"opponent": _opponent,
		"status": _status,
		"width": _board.width,
		"height": _board.height,
		"blocked_cells": _blockers.duplicate(true),
		"units": _units.duplicate(true),
		"active_unit": actor,
		"moves": _legal_moves(),
		"strike_damage": attack.get("damage", 0) if _status == "active" else 0,
		"can_finish": _status == "active" and attack.get("defender_hp_after", -1) == 0,
		"events": _events.duplicate(true)
	}
	if _guard_interception:
		state["guard_interception"] = true
	if _uses_action_capacity:
		state["action_budget"] = {
			"remaining": _action_points,
			"major_cost": _major_action_cost(),
			"move_cost": EXTRA_MOVE_COST if _moved else 0
		}
	if not _hit_seed.is_empty():
		state["strike_hit_chance"] = attack.get("hit_chance", 0) if _status == "active" else 0
	if _special_attacks:
		var special := _forecast(actor, _opponent, true) if _status == "active" else {}
		state["special_attack"] = {
			"damage": special.get("damage", 0),
			"can_finish": special.get("defender_hp_after", -1) == 0,
			"ready": _units[actor]["special_ready"]
		}
		if not _hit_seed.is_empty():
			state["special_attack"]["hit_chance"] = special.get("hit_chance", 0)
	if _units[actor].has("field_aid_ready"):
		state["field_aid"] = {"ready": _units[actor]["field_aid_ready"], "targets": _field_aid_targets(actor)}
	if _units[actor].has("rally_ready"):
		state["rally"] = {"ready": _units[actor]["rally_ready"], "target": _rally_target(actor)}
	if not _rallied.is_empty():
		state["rallied"] = _rallied.duplicate()
	if _units[actor].has("scout_mark_ready"):
		state["scout_mark"] = {"ready": _units[actor]["scout_mark_ready"], "can_mark": _can_mark_target(actor)}
	if _opponent_marked and _status == "active":
		state["opponent_marked"] = true
	if _encounter_id == BREAKWATER_ID:
		state["tide"] = {
			"cells": BREAKWATER_TIDE_CELLS.duplicate(true),
			"surges_next": _tide_surges_next,
			"damage": BREAKWATER_TIDE_DAMAGE
		}
		if not _hazard_resistance.is_empty():
			var damage_by_unit := {}
			for unit in _units:
				damage_by_unit[unit] = _breakwater_tide_damage(unit)
			state["tide"]["damage_by_unit"] = damage_by_unit
	if _radiant_overload:
		var dazzled := actor if _turn_status == DAZZLED else ""
		for member in _pending_status:
			if _pending_status[member] == DAZZLED:
				dazzled = member
		state["overload"] = {
			"resistance": _hazard_resistance.duplicate(),
			"target": dazzled, "active": _turn_status == DAZZLED,
			"hit_penalty": CALITHA_DAZZLE_HIT_PENALTY
		}
	if _fear_pressure:
		var protection := {}
		var shaken := {}
		for member in PARTY:
			protection[member] = _fear_protection(member)
			if _pending_status.get(member) == SHAKEN:
				shaken[member] = "pending"
		if _turn_status == SHAKEN:
			shaken[actor] = "active"
		state["fear"] = {
			"ready": _fear_pulse_ready, "range": ASH_BOUND_FEAR_RANGE,
			"protection": protection, "shaken": shaken
		}
		if actor in PARTY:
			state["fear"]["movement"] = _movement_for_turn(actor)
	if GRID_RELAYS.has(_encounter_id):
		var relay: Dictionary = GRID_RELAYS[_encounter_id]
		var can_restore := _can_restore_grid(actor)
		state["grid"] = {"relay": relay.duplicate(), "restored": _grid_restored, "can_restore": can_restore}
		if _units[actor].get("remote_reroute", false):
			state["grid"]["remote_reach"] = ENGINEER_RELAY_REACH
			state["grid"]["remote"] = can_restore and _position(actor) != relay
	if _encounter_id == CAUSEWAY_ECHO_ID:
		state["causeway_anchors"] = {
			"remaining": _remaining_causeway_anchors.duplicate(true),
			"required": CAUSEWAY_ANCHORS.size()
		}
	if _encounter_id == STONEBRIAR_TOLL_RAIDER_ID:
		state["rubble"] = {
			"cell": TOLL_ROAD_RUBBLE.duplicate(), "present": _board.is_blocked(TOLL_ROAD_RUBBLE),
			"can_clear": _can_clear_rubble(actor)
		}
	return state

func apply(command: Dictionary) -> bool:
	if _status != "active":
		return false
	var actor := _initiative.current_unit()
	if command.get("actor") != actor:
		return false
	var action: Variant = command.get("action")
	var cell: Variant = command.get("to")
	match action:
		"move":
			if command.size() != 3 or not cell is Dictionary or cell.size() != 2 or not _legal_moves().has(cell):
				return false
			_events.clear()
			_move(actor, cell)
			if _uses_action_capacity and _moved:
				_action_points -= EXTRA_MOVE_COST
			_moved = true
			if _uses_action_capacity and _action_points == 0:
				_advance()
		"strike", "finish", SPECIAL_ATTACK:
			var special: bool = action == SPECIAL_ATTACK
			var forecast := _forecast(actor, _opponent, special)
			if command.size() != 2 or forecast.is_empty():
				return false
			var lethal: bool = forecast["defender_hp_after"] == 0
			if not special and ((action == "finish") != lethal):
				return false
			_events.clear()
			_attack(actor, _opponent, forecast, special)
			if _units[_opponent]["hp"] == 0:
				_status = "won"
			_resolve_major_action()
		RALLY:
			var target := _rally_target(actor)
			if command.size() != 2 or target.is_empty():
				return false
			_events.clear()
			_units[actor]["rally_ready"] = false
			_rallied[target] = true
			_events.append({"rallied_by": actor, "rallied": target})
			_resolve_major_action()
		MARK_TARGET:
			if command.size() != 2 or not _can_mark_target(actor):
				return false
			_events.clear()
			_units[actor]["scout_mark_ready"] = false
			_opponent_marked = true
			_events.append({"marked_by": actor})
			_resolve_major_action()
		FIELD_AID:
			if command.size() != 3 or not cell is Dictionary or cell.size() != 2:
				return false
			var targets := _field_aid_targets(actor)
			var target := ""
			for member: String in targets:
				if targets[member]["to"] == cell:
					target = member
					break
			if target.is_empty():
				return false
			var healing: int = targets[target]["healing"]
			if _units[target]["hp"] == 0 and not _board.place_unit(target, _position(target)):
				return false
			_events.clear()
			_set_health(target, _units[target]["hp"] + healing)
			_units[actor]["field_aid_ready"] = false
			_events.append({"healer": actor, "healed": target, "healing": healing})
			_resolve_major_action()
		RESTORE_GRID:
			if command.size() != 2 or not _can_restore_grid(actor):
				return false
			_grid_restored = true
			_events.clear()
			var event := {"grid_restored": true}
			if _position(actor) != GRID_RELAYS[_encounter_id]:
				event["remote_reroute_by"] = actor
			_events.append(event)
			_resolve_major_action()
		CLEAR_RUBBLE:
			if command.size() != 2 or not _can_clear_rubble(actor):
				return false
			_blockers = _blockers.duplicate()
			_blockers.erase(TOLL_ROAD_RUBBLE)
			_board.remove_blocker(TOLL_ROAD_RUBBLE)
			_events.clear()
			_events.append({"cleared_rubble_by": actor})
			_resolve_major_action()
		"guard":
			if command.size() != 2 or not _can_use_major_action():
				return false
			_events.clear()
			_units[actor]["guarding"] = true
			_advance()
		END_TURN:
			if command.size() != 2 or not _uses_action_capacity:
				return false
			_events.clear()
			_advance()
		_:
			return false
	_command_count += 1
	if _status == "active" and _command_count >= MAX_COMMANDS:
		_status = "withdrawn"
	return true

func _position(id: String) -> Dictionary:
	return {"x": _units[id]["x"], "y": _units[id]["y"]}

func _legal_moves() -> Array:
	if _status != "active" or (_moved and (not _uses_action_capacity or _action_points < EXTRA_MOVE_COST)):
		return []
	var actor := _initiative.current_unit()
	var start := _position(actor)
	var options := Pathfinder.movement_range(_board, start, _movement_for_turn(actor))
	options.erase(start)
	return options

func _movement_for_turn(actor: String) -> int:
	var movement: int = _units[actor]["movement"]
	return maxi(1, movement - 1) if _turn_status == SHAKEN else movement

func _move(id: String, cell: Dictionary) -> void:
	_board.move_unit(id, cell)
	_units[id]["x"] = int(cell["x"])
	_units[id]["y"] = int(cell["y"])
	if id in PARTY and _remaining_causeway_anchors.has(cell):
		_remaining_causeway_anchors.erase(cell)
		_events.append({"secured_anchor_by": id})

func _major_action_cost() -> int:
	return BASE_ACTION_COST + _major_actions_taken

func _can_use_major_action() -> bool:
	return not _uses_action_capacity or _action_points >= _major_action_cost()

func _resolve_major_action() -> void:
	if _uses_action_capacity:
		_action_points -= _major_action_cost()
		_major_actions_taken += 1
	if _status == "active" and (not _uses_action_capacity or _action_points == 0):
		_advance()

func _reset_action_points(actor: String) -> void:
	if _uses_action_capacity:
		_action_points = _units[actor].get("action_capacity", BASE_ACTION_COST)
		_major_actions_taken = 0

func _opponent_is_shielded() -> bool:
	return GRID_RELAYS.has(_encounter_id) and not _grid_restored

func _can_mark_target(actor: String) -> bool:
	if _status != "active" or not _units[actor].get("scout_mark_ready", false) or not _can_use_major_action():
		return false
	if _opponent_marked or _opponent_is_shielded():
		return false
	return Targeting.legal_basic_attack(_position(actor), _position(_opponent), MARK_REACH, _board)

func _rally_target(actor: String) -> String:
	if _status != "active" or not _units[actor].get("rally_ready", false) or not _can_use_major_action():
		return ""
	for member in PARTY:
		if member != actor and _units[member]["hp"] > 0 and not _rallied.has(member) and Targeting.manhattan(_position(actor), _position(member)) == 1:
			return member
	return ""

func _field_aid_targets(actor: String) -> Dictionary:
	var targets := {}
	if _status != "active" or not _units[actor].get("field_aid_ready", false) or not _can_use_major_action():
		return targets
	var source := _position(actor)
	var power := maxi(1, _units[actor]["special_power"])
	for member in PARTY:
		var unit: Dictionary = _units[member]
		var missing: int = unit["max_hp"] - unit["hp"]
		if missing <= 0 or (unit["hp"] <= 0 and (not _medic_revive or not _board.can_enter(_position(member)))):
			continue
		var cell := _position(member)
		var distance := absi(cell["x"] - source["x"]) + absi(cell["y"] - source["y"])
		if distance <= 1:
			targets[member] = {"to": cell, "healing": mini(power, missing)}
			if unit["hp"] == 0:
				targets[member]["revive"] = true
	return targets

func _can_restore_grid(actor: String) -> bool:
	if _status != "active" or actor not in PARTY or _grid_restored or not _can_use_major_action():
		return false
	var relay: Dictionary = GRID_RELAYS.get(_encounter_id, {})
	if relay.is_empty():
		return false
	var position := _position(actor)
	if position == relay:
		return true
	return _units[actor].get("remote_reroute", false) and Targeting.legal_basic_attack(position, relay, ENGINEER_RELAY_REACH, _board)

func _can_clear_rubble(actor: String) -> bool:
	if _encounter_id != STONEBRIAR_TOLL_RAIDER_ID or _status != "active" or actor not in PARTY or not _can_use_major_action() or not _board.is_blocked(TOLL_ROAD_RUBBLE):
		return false
	var position := _position(actor)
	return absi(position["x"] - TOLL_ROAD_RUBBLE["x"]) + absi(position["y"] - TOLL_ROAD_RUBBLE["y"]) == 1

func _forecast(attacker: String, defender: String, special := false) -> Dictionary:
	if attacker == defender or _units[attacker]["hp"] <= 0 or _units[defender]["hp"] <= 0:
		return {}
	if attacker in PARTY and not _can_use_major_action():
		return {}
	if defender == _opponent and _opponent_is_shielded():
		return {}
	var source: Dictionary = _units[attacker]
	if special and not source.get("special_ready", false):
		return {}
	var reach: int = SPECIAL_REACH if special else source.get("reach", 1)
	if not Targeting.legal_basic_attack(_position(attacker), _position(defender), reach, _board):
		return {}
	var target: Dictionary = _units[defender].duplicate()
	var marked := defender == _opponent and _opponent_marked
	var rallied := defender == _opponent and _rallied.has(attacker)
	if special or marked or rallied:
		source = source.duplicate()
	if special:
		source["attack"] = source["special_power"] + source.get("ritual_bonus", 0)
		target["defense"] = target["resistance"]
		if target["guarding"]:
			target["defense"] += target.get("psychic_guard_bonus", 0)
	elif target["guarding"]:
		target["defense"] += target.get("guard_bonus", 2)
	if marked:
		source["attack"] += MARK_POWER_BONUS
	if rallied:
		source["attack"] += RALLY_POWER_BONUS
	var forecast := Resolver.resolve_basic_attack(source, target)
	if defender == _opponent and not _remaining_causeway_anchors.is_empty() and forecast["defender_hp_after"] == 0:
		if forecast["defender_hp_before"] == 1:
			return {}
		forecast["defender_hp_after"] = 1
		forecast["defender_state"] = "ALIVE"
		forecast["damage"] = forecast["defender_hp_before"] - 1
	if not _hit_seed.is_empty():
		var aim: int = source["accuracy"] - target["evasion"]
		var penalty := CALITHA_DAZZLE_HIT_PENALTY if _turn_status == DAZZLED and attacker == _initiative.current_unit() else 0
		var bonus := MARK_HIT_BONUS if marked else 0
		forecast["hit_chance"] = clampi(BASE_HIT_CHANCE + aim * HIT_CHANCE_PER_POINT + bonus - penalty, 5, 95)
	return forecast

func _set_health(unit: String, hp: int) -> void:
	_units[unit]["hp"] = hp
	if hp == 0:
		_pending_status.erase(unit)
		_rallied.erase(unit)
		_board.remove_unit(unit)

func _attack(attacker: String, defender: String, forecast: Dictionary, special := false) -> void:
	var intended := defender
	if _guard_interception and attacker == _opponent and defender in PARTY:
		for ally in PARTY:
			if ally == defender or not _units[ally]["guarding"] or _units[ally]["hp"] <= 0:
				continue
			if Targeting.manhattan(_position(ally), _position(defender)) != 1:
				continue
			var intercept := _forecast(attacker, ally, special)
			if not intercept.is_empty():
				defender = ally
				forecast = intercept
				_units[ally]["guarding"] = false
				break
	var missed := false
	if not _hit_seed.is_empty():
		# Only resolved attacks advance this actor’s sequence. Moves, previews, and
		# rejected commands cannot change the roll. Replay reconstructs the counters.
		var ordinal: int = _attack_attempts.get(attacker, 0)
		var roll_key := "%s:%s:%d" % [_hit_seed, attacker, ordinal]
		var roll := roll_key.sha256_text().substr(0, 8).hex_to_int() % 100 + 1
		_attack_attempts[attacker] = ordinal + 1
		missed = roll > int(forecast["hit_chance"])
	var damage := 0
	if not missed:
		_set_health(defender, forecast["defender_hp_after"])
		damage = forecast["defender_hp_before"] - forecast["defender_hp_after"]
	var hit := {"attacker": attacker, "defender": defender, "damage": damage}
	if defender != intended:
		hit["intercepted_for"] = intended
	if defender == _opponent and _rallied.has(attacker):
		_rallied.erase(attacker)
		hit["rally_spent"] = true
	if defender == _opponent and _opponent_marked:
		_opponent_marked = false
		hit["mark_spent"] = true
	if missed:
		hit["missed"] = true
	if special:
		_units[attacker]["special_ready"] = false
		hit["special"] = true
		if _radiant_overload and attacker == _opponent and not missed and _units[defender]["hp"] > 0:
			if _hazard_resistance.get(defender, false):
				hit["overload_resisted"] = true
			else:
				_pending_status[defender] = DAZZLED
				hit["dazzled"] = true
	_events.append(hit)

func _breakwater_tide_damage(unit: String) -> int:
	if _hazard_resistance.get(unit, false):
		return BREAKWATER_TIDE_DAMAGE - BREAKWATER_PRESSURE_MITIGATION
	return BREAKWATER_TIDE_DAMAGE

func _advance_breakwater_tide() -> void:
	var surging := _tide_surges_next
	_tide_surges_next = not surging
	if not surging:
		return
	for unit in PARTY + [_opponent]:
		var hp: int = _units[unit]["hp"]
		if hp == 0 or not BREAKWATER_TIDE_CELLS.has(_position(unit)):
			continue
		var damage := mini(hp, _breakwater_tide_damage(unit))
		_set_health(unit, hp - damage)
		var event := {"tide_target": unit, "damage": damage}
		if _hazard_resistance.get(unit, false):
			event["pressure_resisted"] = true
		_events.append(event)
	if _units["hero"]["hp"] == 0 and _units["companion"]["hp"] == 0:
		_status = "defeated"
	elif _units[_opponent]["hp"] == 0:
		_status = "won"

func _fear_protection(member: String) -> String:
	if _hazard_resistance.get(member, false):
		return "species"
	if _units[member]["focus"] >= FEAR_FOCUS_THRESHOLD:
		return "focus"
	return ""

func _release_fear_pulse() -> void:
	var source := _position(_opponent)
	for member in PARTY:
		if _units[member]["hp"] <= 0:
			continue
		var cell := _position(member)
		var distance := absi(cell["x"] - source["x"]) + absi(cell["y"] - source["y"])
		if distance > ASH_BOUND_FEAR_RANGE:
			continue
		_fear_pulse_ready = false
		var protection := _fear_protection(member)
		if protection.is_empty():
			_pending_status[member] = SHAKEN
		_events.append({"fear_target": member, "protection": protection})

func _advance() -> void:
	_moved = false
	_turn_status = ""
	var actor := _initiative.advance()
	while _status == "active":
		if actor == _opponent:
			if _encounter_id == BREAKWATER_ID:
				_advance_breakwater_tide()
				if _status != "active":
					return
			if _fear_pulse_ready:
				_release_fear_pulse()
			_enemy_turn()
		elif _units[actor]["hp"] > 0:
			_units[actor]["guarding"] = false
			_turn_status = _pending_status.get(actor, "")
			_pending_status.erase(actor)
			_reset_action_points(actor)
			return
		actor = _initiative.advance()

func _enemy_turn() -> void:
	if _units[_opponent].get("special_ready", false):
		for ally in PARTY:
			var special := _forecast(_opponent, ally, true)
			if not special.is_empty():
				_attack(_opponent, ally, special, true)
				_check_party_defeated()
				return
	var position := _position(_opponent)
	var best_path: Array = []
	var target := ""
	for ally in PARTY:
		if _units[ally]["hp"] == 0:
			continue
		if not _forecast(_opponent, ally).is_empty():
			target = ally
			best_path.clear()
			break
		var path := Pathfinder.shortest_path(_board, position, _position(ally))
		if not path.is_empty() and (best_path.is_empty() or path.size() < best_path.size()):
			best_path = path
			target = ally
	if target.is_empty():
		return
	if best_path.size() > 2:
		_move(_opponent, best_path[1])
	var forecast := _forecast(_opponent, target)
	if not forecast.is_empty():
		_attack(_opponent, target, forecast)
	_check_party_defeated()

func _check_party_defeated() -> void:
	if _units["hero"]["hp"] == 0 and _units["companion"]["hp"] == 0:
		_status = "defeated"
