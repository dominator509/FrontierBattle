extends SceneTree

var failures: Array[String] = []

func _init() -> void:
	_test_deterministic_clock()
	_test_deterministic_random_is_seeded()
	_test_state_hasher_canonicalizes_state()
	_test_command_log_hashes_deterministic_inputs()
	_test_combat_board_and_result_evidence_pipeline()
	_test_rpg_progression_candidate_requires_validation()
	_test_manifest_verifier_checks_package_hash()
	_test_canon_client_is_not_settlement_authority()
	_test_local_cache_is_not_canonical_authority()
	_test_input_router_sequences_client_intents()
	_test_runtime_context_authority_boundary()

	if failures.is_empty():
		print("Godot phase scaffold tests passed: 11 checks")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _test_deterministic_clock() -> void:
	var clock = load("res://src/simulation/DeterministicClock.gd").new()
	_expect(clock.current_tick() == 0, "clock starts at tick 0")
	_expect(clock.advance() == 1, "clock advances by one by default")
	_expect(clock.advance(4) == 5, "clock advances by explicit positive steps")
	_expect(clock.advance(-3) == 5, "clock ignores negative advancement")
	clock.reset()
	_expect(clock.current_tick() == 0, "clock resets to tick 0")

func _test_deterministic_random_is_seeded() -> void:
	var random_script = load("res://src/simulation/DeterministicRandom.gd")
	var first = random_script.new()
	var second = random_script.new()
	first.set_seed(42)
	second.set_seed(42)
	var first_sequence := [first.next_int(), first.next_int(), first.next_range(1, 6)]
	var second_sequence := [second.next_int(), second.next_int(), second.next_range(1, 6)]
	_expect(first_sequence == second_sequence, "seeded random produces repeatable sequences")
	var bounded_value = first.next_range(3, 5)
	_expect(bounded_value >= 3 and bounded_value <= 5, "seeded random range stays bounded")

func _test_state_hasher_canonicalizes_state() -> void:
	var hasher = load("res://src/simulation/DeterministicStateHasher.gd")
	var left := {"b": 2, "a": {"y": [1, 2], "x": "ok"}}
	var right := {"a": {"x": "ok", "y": [1, 2]}, "b": 2}
	_expect(hasher.stable_hash(left) == hasher.stable_hash(right), "state hasher ignores dictionary insertion order")
	_expect(
		hasher.stable_hash({"items": [1, 2]}) != hasher.stable_hash({"items": [2, 1]}),
		"state hasher preserves array order"
	)

func _test_command_log_hashes_deterministic_inputs() -> void:
	var command_log_script = load("res://src/simulation/DeterministicCommandLog.gd")
	var first = command_log_script.new()
	first.append_command("unit:a", "move", {"to": {"x": 1, "y": 2}}, {"client_timestamp_ms": 100})
	first.append_command("unit:a", "wait", {}, {"client_timestamp_ms": 101})

	var second = command_log_script.new()
	second.append_command("unit:a", "move", {"to": {"y": 2, "x": 1}}, {"client_timestamp_ms": 999})
	second.append_command("unit:a", "wait", {}, {"client_timestamp_ms": 1000})

	var reversed = command_log_script.new()
	reversed.append_command("unit:a", "wait", {}, {"client_timestamp_ms": 1000})
	reversed.append_command("unit:a", "move", {"to": {"x": 1, "y": 2}}, {"client_timestamp_ms": 999})

	_expect(first.fingerprint() == second.fingerprint(), "command log ignores diagnostic-only timestamps")
	_expect(first.fingerprint() != reversed.fingerprint(), "command log preserves submitted command order")
	var invalid: Dictionary = first.append_command("", "move")
	_expect(not invalid.get("accepted", true), "command log rejects missing actor identity")
	_expect(first.snapshot().size() == 2, "invalid command is not appended to deterministic log")

func _test_combat_board_and_result_evidence_pipeline() -> void:
	var tactical_board_script = _load_repo_script("engine/combat-runtime/phase10_tactical_board_20260521.gd")
	var pathfinder = _load_repo_script("engine/combat-runtime/phase10_pathfinder_20260521.gd").new()
	var resolver = _load_repo_script("engine/combat-runtime/phase10_combat_resolver_20260521.gd").new()
	var formatter = _load_repo_script("engine/combat-runtime/phase10_combat_result_formatter_20260521.gd").new()
	var command_log = load("res://src/simulation/DeterministicCommandLog.gd").new()
	var hasher = load("res://src/simulation/DeterministicStateHasher.gd")

	var board = tactical_board_script.new(4, 4)
	board.add_blocker({"x": 1, "y": 0})
	_expect(board.place_unit("unit:a", {"x": 0, "y": 0}), "combat board places first unit")
	_expect(board.place_unit("unit:b", {"x": 2, "y": 1}), "combat board places defender")
	_expect(not board.move_unit("unit:a", {"x": 1, "y": 0}), "combat board rejects blocked movement")

	var movement_range: Array = pathfinder.movement_range(board, {"x": 0, "y": 0}, 2)
	var movement_keys := _coord_keys(movement_range)
	_expect(movement_keys.has("0:0"), "combat movement range includes origin")
	_expect(not movement_keys.has("1:0"), "combat movement range excludes blockers")
	_expect(not movement_keys.has("2:1"), "combat movement range excludes occupied tiles")

	var path: Array = pathfinder.shortest_path(board, {"x": 0, "y": 0}, {"x": 2, "y": 2})
	_expect(path.size() > 0, "combat pathfinder finds a deterministic path")
	_expect(_coord_key(path.front()) == "0:0", "combat path starts at origin")
	_expect(_coord_key(path.back()) == "2:2", "combat path reaches destination")

	var starting_hash: String = hasher.stable_hash({"units": {"unit:a": {"hp": 10}, "unit:b": {"hp": 4}}, "board": {"blockers": movement_keys}})
	command_log.append_command("unit:a", "move", {"to": {"x": 0, "y": 1}}, {"client_timestamp_ms": 100})
	command_log.append_command("unit:a", "basic_attack", {"target": "unit:b"}, {"client_timestamp_ms": 101})
	var attack_result: Dictionary = resolver.resolve_basic_attack(
		{"unit_id": "unit:a", "attack": 5},
		{"unit_id": "unit:b", "defense": 2, "hp": 4},
		{"min_damage": 1}
	)
	var final_hash: String = hasher.stable_hash({"units": {"unit:b": {"hp": attack_result.get("defender_hp_after")}}, "events": [attack_result]})
	var result: Dictionary = formatter.build_result({
		"match_id": "godot-phase-combat-fixture",
		"ruleset_id": "phase10_20260521",
		"canon_package_hash": "sha256:local_fixture",
		"starting_state_hash": starting_hash,
		"command_log_hash": command_log.fingerprint(),
		"final_state_hash": final_hash,
		"winner_team_id": "",
		"unit_outcomes": [attack_result],
		"settlement_required": true,
		"xp_events_pending_validation": [{"character_id": "unit:a", "xp_delta": 25}]
	})
	_expect(attack_result.get("deterministic") == true, "combat resolver marks basic attack deterministic")
	_expect(result.get("schema_version") == "phase10_20260521", "combat result uses Phase 10 schema")
	_expect(str(result.get("command_log_hash", "")).begins_with("sha256:"), "combat result includes command log hash")
	_expect(result.get("validation_status") == "UNVALIDATED_CLIENT_SUMMARY", "combat result remains unvalidated client summary")

func _test_rpg_progression_candidate_requires_validation() -> void:
	var resolver = _load_repo_script("engine/rpg-runtime/phase11_progression_resolver_20260521.gd").new()
	var equipment = _load_repo_script("engine/rpg-runtime/phase11_equipment_slot_model_20260521.gd").new()
	var build_validator = _load_repo_script("engine/rpg-runtime/phase11_build_validator_20260521.gd").new()
	var formatter = _load_repo_script("engine/rpg-runtime/phase11_progression_result_formatter_20260521.gd").new()
	var hasher = load("res://src/simulation/DeterministicStateHasher.gd")

	var character := {
		"character_id": "unit:a",
		"species_id": "human_terran",
		"class_id": "engineer",
		"level": 1,
		"experience": 90,
		"authority_classification": "session_verified",
		"ruleset_version": "phase11_20260521"
	}
	var progression: Dictionary = resolver.build_progression_candidate(
		character,
		25,
		[{"level": 1, "xp": 0}, {"level": 2, "xp": 100}]
	)
	var equipment_result: Dictionary = equipment.validate_equipment_slot({"slot": "primary"}, ["primary", "utility"])
	var build_result: Dictionary = build_validator.validate_build(
		character,
		{"class_id": "engineer", "allowed_skill_trees": ["systems"]},
		{"species_id": "human_terran"},
		[{"slot": "primary"}],
		[{"tree_id": "systems"}]
	)
	var result_hash: String = hasher.stable_hash({"progression": progression, "equipment": equipment_result, "build": build_result})
	var formatted: Dictionary = formatter.format_progression_result({
		"character_id": "unit:a",
		"authority_classification": "session_verified",
		"before_state_hash": hasher.stable_hash(character),
		"after_state_hash_candidate": result_hash,
		"result_hash": result_hash,
		"equipment_legality_summary": equipment_result
	})

	_expect(progression.get("after_level_candidate") == 2, "RPG progression candidate advances level deterministically")
	_expect(progression.get("requires_validation") == true, "RPG progression requires validation for session authority")
	_expect(equipment_result.get("valid") == true, "RPG equipment slot validates allowed slot")
	_expect(build_result.get("legal") == true, "RPG build validator accepts matching class/species rules")
	_expect(formatted.get("authority_classification") == "session_verified", "RPG result preserves validation authority")
	_expect(str(formatted.get("result_hash", "")).begins_with("sha256:"), "RPG result includes candidate hash")

func _test_manifest_verifier_checks_package_hash() -> void:
	var verifier = load("res://src/canon/CanonManifestVerifier.gd").new()
	var manifest: Dictionary = _read_repo_json("content/manifests/dev_seed_manifest_phase06.json")
	var result: Dictionary = verifier.verify_package_manifest(manifest, _repo_root())
	_expect(result.get("ok") == true, "canon manifest verifier accepts fixture package hash")
	_expect(result.get("canonical_authority") == false, "canon manifest verifier is not canonical authority")
	_expect(result.get("actual_package_sha256") == manifest.get("package_sha256"), "canon manifest verifier reports package hash")
	var tampered := manifest.duplicate(true)
	tampered["package_sha256"] = "0".repeat(64)
	var rejected: Dictionary = verifier.verify_package_manifest(tampered, _repo_root())
	_expect(not rejected.get("ok", true), "canon manifest verifier rejects hash mismatch")

func _test_canon_client_is_not_settlement_authority() -> void:
	var client = load("res://src/canon/CanonClient.gd").new()
	_expect(client.verify_manifest_hash("sha256:a", "sha256:a"), "canon client accepts matching hashes")
	_expect(not client.verify_manifest_hash("", "sha256:a"), "canon client rejects empty expected hash")
	_expect(not client.can_settle_canon(), "canon client cannot settle canon")

func _test_local_cache_is_not_canonical_authority() -> void:
	var cache = load("res://src/cache/LocalVerifiedCache.gd").new()
	cache.put_verified("record:dev", "sha256:abc", {"name": "dev"})
	var record: Dictionary = cache.get_record("record:dev")
	_expect(record.get("manifest_hash") == "sha256:abc", "cache stores verified manifest hash")
	_expect(record.get("authority") == "cache_only", "cache record authority stays cache-only")
	_expect(not cache.is_canonical_authority(), "local cache is not canonical authority")

func _test_input_router_sequences_client_intents() -> void:
	var router = load("res://src/input/InputRouter.gd").new()
	var first: Dictionary = router.submit_command("move", {"x": 1, "y": 2})
	var second: Dictionary = router.submit_command("wait", {})
	_expect(first.get("sequence") == 1, "input router starts sequence at one")
	_expect(second.get("sequence") == 2, "input router increments command sequence")
	_expect(first.get("authority") == "client_intent_only", "input router emits client intent only")
	router.free()

func _test_runtime_context_authority_boundary() -> void:
	var context = load("res://src/runtime/RuntimeContext.gd").new()
	_expect(context.protocol_authority == "chain_registry", "runtime protocol authority remains chain registry")
	_expect(context.client_authority == "presentation_and_simulation_only", "runtime client authority is limited")
	_expect(context.manifest_verifier == null, "runtime manifest verifier is wired by bootstrap, not global authority")
	_expect(context.random == null, "runtime random is wired by bootstrap, not global authority")
	_expect(context.command_log == null, "runtime command log is wired by bootstrap, not global authority")
	_expect(not context.is_canonical_authority(), "runtime context is not canonical authority")

func _load_repo_script(relative_path: String) -> Script:
	var full_path := _repo_path(relative_path)
	var script = load(full_path)
	_expect(script != null, "loads repo script: " + relative_path)
	return script

func _read_repo_json(relative_path: String) -> Dictionary:
	var text := FileAccess.get_file_as_string(_repo_path(relative_path))
	var parsed = JSON.parse_string(text)
	if parsed is Dictionary:
		return parsed
	failures.append("reads repo JSON: " + relative_path)
	return {}

func _repo_path(relative_path: String) -> String:
	return _repo_root().path_join(relative_path).simplify_path()

func _repo_root() -> String:
	return ProjectSettings.globalize_path("res://").path_join("../../..").simplify_path()

func _coord_keys(coords: Array) -> Array[String]:
	var keys: Array[String] = []
	for coord in coords:
		keys.append(_coord_key(coord))
	keys.sort()
	return keys

func _coord_key(coord: Dictionary) -> String:
	return str(int(coord.get("x", 0))) + ":" + str(int(coord.get("y", 0)))

func _expect(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)
