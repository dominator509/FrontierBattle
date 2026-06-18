# Phase 10 expanded encounter fixture loader. Version: PHASE10_20260527
class_name Phase10EncounterFixtureLoader20260527
extends RefCounted

const SUPPORTED_WIN_CONDITIONS := {
	"eliminate_team": true,
	"survive_rounds": true,
	"reach_extract": true,
}

func load_fixture(fixture: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	var warnings: Array[String] = []
	var blockers := {}
	var occupied := {}
	var teams := {}
	var units_by_id := {}

	if str(fixture.get("schema_version", "")) != "phase10_encounter_fixture_20260527":
		errors.append("unsupported_schema_version")
	if str(fixture.get("match_id", "")) == "":
		errors.append("missing_match_id")
	if str(fixture.get("ruleset_id", "")) == "":
		errors.append("missing_ruleset_id")
	if not _valid_sha256(str(fixture.get("canon_package_hash", ""))):
		errors.append("canon_package_hash_invalid")
	if bool(fixture.get("canonical_authority", false)):
		errors.append("fixture_claims_canonical_authority")
	if bool(fixture.get("settlement_authority", false)):
		errors.append("fixture_claims_settlement_authority")

	var width := int(fixture.get("width", 0))
	var height := int(fixture.get("height", 0))
	if width <= 0 or height <= 0:
		errors.append("invalid_board_dimensions")

	for blocker in fixture.get("blockers", []):
		var blocker_key := _coord_key(blocker)
		if not _in_bounds(blocker, width, height):
			errors.append("blocker_out_of_bounds:" + blocker_key)
		blockers[blocker_key] = true

	for unit_value in fixture.get("units", []):
		var unit: Dictionary = unit_value
		var unit_id := str(unit.get("unit_id", ""))
		var coord_key := _coord_key(unit)
		if unit_id == "":
			errors.append("unit_missing_id")
			continue
		if units_by_id.has(unit_id):
			errors.append("duplicate_unit_id:" + unit_id)
		if not _in_bounds(unit, width, height):
			errors.append("unit_out_of_bounds:" + unit_id)
		if blockers.has(coord_key):
			errors.append("unit_on_blocker:" + unit_id)
		if occupied.has(coord_key):
			errors.append("unit_position_occupied:" + unit_id)
		if str(unit.get("team_id", "")) == "":
			errors.append("unit_missing_team:" + unit_id)
		if int(unit.get("hp", 0)) <= 0:
			errors.append("unit_invalid_hp:" + unit_id)
		if int(unit.get("attack", 0)) <= 0:
			errors.append("unit_invalid_attack:" + unit_id)
		if int(unit.get("range", 0)) <= 0:
			errors.append("unit_invalid_range:" + unit_id)
		occupied[coord_key] = unit_id
		teams[str(unit.get("team_id", ""))] = true
		units_by_id[unit_id] = unit.duplicate(true)

	if units_by_id.is_empty():
		errors.append("no_units")
	if teams.size() < 2:
		warnings.append("single_team_fixture")

	var win_conditions: Array = fixture.get("win_conditions", [])
	if win_conditions.is_empty():
		errors.append("missing_win_conditions")
	for condition_value in win_conditions:
		var condition: Dictionary = condition_value
		var condition_type := str(condition.get("type", ""))
		if not SUPPORTED_WIN_CONDITIONS.has(condition_type):
			errors.append("unsupported_win_condition:" + condition_type)

	return {
		"ok": errors.is_empty(),
		"authority": "encounter_fixture_validation_only",
		"canonical_authority": false,
		"settlement_authority": false,
		"validation_status": "LOCAL_FIXTURE_NOT_CANONICAL",
		"errors": errors,
		"warnings": warnings,
		"blocker_count": blockers.size(),
		"unit_count": units_by_id.size(),
		"team_count": teams.size(),
		"objective_count": win_conditions.size(),
		"risk_flags": fixture.get("risk_flags", []),
	}

func to_view_encounter(fixture: Dictionary) -> Dictionary:
	return {
		"match_id": fixture.get("match_id", ""),
		"ruleset_id": fixture.get("ruleset_id", ""),
		"width": int(fixture.get("width", 0)),
		"height": int(fixture.get("height", 0)),
		"blockers": fixture.get("blockers", []),
		"units": fixture.get("units", []),
		"win_conditions": fixture.get("win_conditions", []),
		"risk_flags": fixture.get("risk_flags", []),
	}

func _in_bounds(coord: Dictionary, width: int, height: int) -> bool:
	var x := int(coord.get("x", -1))
	var y := int(coord.get("y", -1))
	return x >= 0 and y >= 0 and x < width and y < height

func _coord_key(coord: Dictionary) -> String:
	return str(int(coord.get("x", 0))) + ":" + str(int(coord.get("y", 0)))

func _valid_sha256(value: String) -> bool:
	if not value.begins_with("sha256:"):
		return false
	if value.length() != 71:
		return false
	for index in range(7, value.length()):
		var code := value.unicode_at(index)
		var is_digit := code >= 48 and code <= 57
		var is_lower_hex := code >= 97 and code <= 102
		if not (is_digit or is_lower_hex):
			return false
	return true
