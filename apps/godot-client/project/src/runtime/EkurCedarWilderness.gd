extends RefCounted

const Random = preload("res://src/simulation/DeterministicRandom.gd")
const StateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")

const GROVE_ID := "ekur_wilderness_procedural_anchor"
const PATROL_ID := "ekur_pressure_agent_patrol_anchor"
const GROVE_OPPONENT := "ekur_wilderness_marauder"
const PATROL_OPPONENT := "ekur_cedar_pressure_patroller"
const GROVE_CELL := Vector2i(1, 1)
const PATROL_CELL := Vector2i(5, 1)
const ANCHORS := {
	GROVE_ID: {"cell": GROVE_CELL, "chunk": "nibiru_ekur_nibiru/nibiru_ekur_nibiru__cedar_spine/1/1/0"},
	PATROL_ID: {"cell": PATROL_CELL, "chunk": "nibiru_ekur_nibiru/nibiru_ekur_nibiru__cedar_spine/5/1/0"}
}
const CONFRONT := "confront_cedar_wilderness"
const READY := "ready"
const QUIET := "quiet"
const FRIENDLY := "friendly"
const GENERATION_VERSION := 1
const STEPS_PER_BUCKET := 8
const MAX_TRAVEL_TICKS := 1000000000
const INITIAL_PROGRESS := {"travel_ticks": 0, "encounters": {}}

static func anchor_at(cell: Vector2i) -> String:
	for id in ANCHORS:
		if ANCHORS[id]["cell"] == cell:
			return id
	return ""

static func bucket(travel_ticks: int) -> int:
	@warning_ignore("integer_division")
	return travel_ticks / STEPS_PER_BUCKET

static func board_profile(encounter_id: String, spawn_bucket: int) -> Dictionary:
	var key := StateHasher.stable_hash([GENERATION_VERSION, ANCHORS[encounter_id]["chunk"], encounter_id, spawn_bucket])
	var random := Random.new()
	random.set_seed(key.substr(7, 8).hex_to_int())
	# Leave the main trail open and vary the cover along its flanks.
	var blockers := [
		{"x": random.next_range(2, 4), "y": 0},
		{"x": random.next_range(2, 4), "y": 2},
		{"x": random.next_range(2, 5), "y": 3}
	]
	var patrol := encounter_id == PATROL_ID
	return {
		"blockers": blockers, "x": random.next_range(4, 5),
		"opponent": PATROL_OPPONENT if patrol else GROVE_OPPONENT,
		"hp": random.next_range(10, 12) if patrol else random.next_range(8, 10),
		"attack": 5 if patrol else 4
	}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not _nonnegative_integer(value.get("travel_ticks"), MAX_TRAVEL_TICKS):
		return {}
	var encounters: Variant = value.get("encounters")
	if not encounters is Dictionary:
		return {}
	var travel_ticks := int(value["travel_ticks"])
	var latest_bucket := bucket(travel_ticks)
	var normalized := {}
	for id in encounters:
		var record: Variant = encounters[id]
		if not ANCHORS.has(id) or not record is Dictionary or not _nonnegative_integer(record.get("spawn_bucket"), latest_bucket):
			return {}
		normalized[id] = record.duplicate()
		normalized[id]["spawn_bucket"] = int(record["spawn_bucket"])
	return {"travel_ticks": travel_ticks, "encounters": normalized}

static func _nonnegative_integer(value: Variant, maximum: int) -> bool:
	return (value is int or value is float) and value >= 0 and value <= maximum and int(value) == value
