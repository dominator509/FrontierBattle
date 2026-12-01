extends SceneTree

var failures: Array[String] = []
var checks_run := 0

func _init() -> void:
	_test_deterministic_clock()
	_test_deterministic_random_is_seeded()
	_test_state_hasher_canonicalizes_state()
	_test_command_log_hashes_deterministic_inputs()
	_test_combat_board_and_result_evidence_pipeline()
	_test_combat_initiative_targeting_status_death_runtime()
	_test_phase10_tactical_combat_view_scene()
	_test_phase10_expanded_encounter_fixture_scene()
	_test_phase11_progression_view_scene()
	_test_phase12_world_map_view_scene()
	_test_phase21_integrated_gameplay_flow_scene()
	_test_phase21_origin_production_pipeline_scene()
	_test_phase21_canon_package_mirror_loading()
	_test_phase21_indexer_api_adapter_handoff()
	_test_phase21_integrated_gameplay_boot_route_smoke()
	_test_phase14_visual_debug_overlay_scene()
	_test_phase14_production_ui_surfaces_scene()
	_test_phase17_creator_proposal_view_scene()
	_test_phase17_local_mod_loader_runtime()
	_test_phase13_governance_status_runtime()
	_test_rpg_progression_candidate_requires_validation()
	_test_rpg_extended_authority_models()
	_test_phase11_race_class_and_stat_engines()
	_test_local_campaign_opening()
	_test_manifest_verifier_checks_package_hash()
	_test_world_region_and_chunk_runtime_boundaries()
	_test_phase12_chunk_streamer_local_fetch_runtime()
	_test_network_session_replay_desync_boundaries()
	_test_phase15_godot_websocket_transport_adapter()
	_test_phase15_high_risk_session_matrix_fixture()
	_test_phase16_hosting_reconnect_fallback_migration_boundaries()
	_test_phase08_world_sync_cache_repair_boundaries()
	_test_phase09_gui_update_overlay_states()
	_test_phase18_telemetry_runtime_privacy_boundaries()
	_test_phase19_determinism_replay_order_boundaries()
	_test_canon_client_is_not_settlement_authority()
	_test_local_cache_is_not_canonical_authority()
	_test_input_router_sequences_client_intents()
	_test_runtime_context_authority_boundary()
	call_deferred("_finish")

func _finish() -> void:
	_test_campaign_opening_controls()
	if failures.is_empty():
		print("Godot phase scaffold tests passed: %d checks" % checks_run)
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
	var phase10_log_a = _load_repo_script("engine/combat-runtime/phase10_combat_command_log_20260521.gd").new()
	var phase10_log_b = _load_repo_script("engine/combat-runtime/phase10_combat_command_log_20260521.gd").new()
	phase10_log_a.append_command({"type": "MOVE_UNIT", "payload": {"to": {"x": 2, "y": 1}, "actor": "unit:a"}})
	phase10_log_b.append_command({"payload": {"actor": "unit:a", "to": {"y": 1, "x": 2}}, "type": "MOVE_UNIT"})
	_expect(phase10_log_a.command_log_hash() == phase10_log_b.command_log_hash(), "Phase 10 command log hashes canonical command payloads")
	_expect(not phase10_log_a.command_log_hash().contains("placeholder"), "Phase 10 command log hash is not placeholder output")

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

func _test_combat_initiative_targeting_status_death_runtime() -> void:
	var tactical_board_script = _load_repo_script("engine/combat-runtime/phase10_tactical_board_20260521.gd")
	var initiative = _load_repo_script("engine/combat-runtime/phase10_initiative_tracker_20260521.gd").new()
	var targeting = _load_repo_script("engine/combat-runtime/phase10_targeting_model_20260521.gd").new()
	var status_engine = _load_repo_script("engine/combat-runtime/phase10_status_engine_20260521.gd").new()
	var death_state = _load_repo_script("engine/combat-runtime/phase10_death_state_machine_20260521.gd").new()

	var order: Array = initiative.build_order({
		"unit:z": {"initiative": 7},
		"unit:a": {"initiative": 7},
		"unit:b": {"initiative": 3}
	})
	_expect(order == ["unit:a", "unit:z", "unit:b"], "combat initiative breaks ties by unit id deterministically")
	_expect(initiative.current_unit() == "unit:a", "combat initiative starts at deterministic first unit")
	_expect(initiative.advance() == "unit:z", "combat initiative advances deterministically")

	var board = tactical_board_script.new(5, 5)
	board.add_blocker({"x": 0, "y": 1})
	_expect(not targeting.has_line_of_sight(board, {"x": 0, "y": 0}, {"x": 0, "y": 2}), "combat targeting blocks line of sight through blockers")
	_expect(targeting.legal_basic_attack({"x": 0, "y": 0}, {"x": 2, "y": 0}, 2, board), "combat targeting accepts in-range open line attack")
	_expect(not targeting.legal_basic_attack({"x": 0, "y": 0}, {"x": 3, "y": 0}, 2, board), "combat targeting rejects out-of-range attack")

	var unit := {"unit_id": "unit:a", "statuses": []}
	status_engine.apply_status(unit, {"status_id": "burning", "duration": 2})
	_expect(status_engine.has_status(unit, "burning"), "combat status engine applies status")
	status_engine.tick_statuses(unit)
	_expect(status_engine.has_status(unit, "burning"), "combat status engine keeps positive-duration status")
	status_engine.tick_statuses(unit)
	_expect(not status_engine.has_status(unit, "burning"), "combat status engine removes expired status")

	_expect(death_state.state_after_damage(1, true) == "ALIVE", "combat death state keeps positive hp alive")
	_expect(death_state.state_after_damage(0, true) == "DOWNED", "combat death state supports downed state")
	_expect(death_state.confirm_death("DOWNED") == "DEAD", "combat death state confirms downed to dead")
	_expect(death_state.remove_dead("DEAD") == "REMOVED", "combat death state removes dead unit")

func _test_phase10_tactical_combat_view_scene() -> void:
	var view = load("res://src/combat/phase10_tactical_combat_view_20260527.gd").new()
	view.load_encounter({
		"match_id": "phase10-scene-test",
		"ruleset_id": "test_rules",
		"width": 4,
		"height": 3,
		"blockers": [{"x": 1, "y": 1}],
		"units": [
			{"unit_id": "alpha", "team_id": "team_alpha", "x": 0, "y": 0, "hp": 8, "attack": 4, "defense": 1, "move": 2, "range": 2},
			{"unit_id": "beta", "team_id": "team_beta", "x": 2, "y": 0, "hp": 5, "attack": 2, "defense": 1, "move": 2, "range": 1}
		]
	})
	_expect(view.select_unit("alpha"), "phase10 tactical scene selects a unit")
	_expect(view.legal_moves("alpha").size() > 1, "phase10 tactical scene computes legal moves")
	_expect(view.move_selected_unit({"x": 1, "y": 0}), "phase10 tactical scene moves selected unit")
	var forecast: Dictionary = view.forecast_basic_attack("alpha", "beta")
	_expect(forecast.get("legal") == true, "phase10 tactical scene forecasts legal attack")
	_expect(int(forecast.get("damage", 0)) == 3, "phase10 tactical scene forecasts deterministic damage")
	view.perform_basic_attack("alpha", "beta")
	var summary: Dictionary = view.board_snapshot()
	_expect(summary.get("command_count") == 2, "phase10 tactical scene records movement and attack commands")
	_expect(summary.get("last_result", {}).get("validation_status") == "UNVALIDATED_CLIENT_SUMMARY", "phase10 tactical scene result remains unvalidated summary")
	_expect(int(summary.get("units", {}).get("beta", {}).get("hp", -1)) == 2, "phase10 tactical scene applies attack damage")
	view.free()

func _test_phase10_expanded_encounter_fixture_scene() -> void:
	var loader = _load_repo_script("engine/combat-runtime/phase10_encounter_fixture_loader_20260527.gd").new()
	var fixture: Dictionary = _read_repo_json("content/combat-fixtures/dev_encounter_fixture_phase10_20260527.json")
	var loaded: Dictionary = loader.load_fixture(fixture)
	_expect(loaded.get("ok") == true, "phase10 expanded encounter fixture validates")
	_expect(loaded.get("authority") == "encounter_fixture_validation_only", "phase10 encounter fixture remains validation-only")
	_expect(loaded.get("canonical_authority") == false, "phase10 encounter fixture is not canonical authority")
	_expect(loaded.get("settlement_authority") == false, "phase10 encounter fixture is not settlement authority")
	_expect(int(loaded.get("unit_count", 0)) == 4, "phase10 expanded encounter fixture covers multiple units")
	_expect(int(loaded.get("team_count", 0)) == 2, "phase10 expanded encounter fixture covers opposing teams")
	_expect(int(loaded.get("objective_count", 0)) == 2, "phase10 expanded encounter fixture covers objective variants")
	_expect(loaded.get("risk_flags", []).has("validator_required_for_rewards"), "phase10 encounter fixture keeps reward validation flag")

	var view = load("res://src/combat/phase10_tactical_combat_view_20260527.gd").new()
	view.load_encounter(loader.to_view_encounter(fixture))
	_expect(view.select_unit("alpha_scout"), "phase10 expanded encounter scene selects fixture unit")
	var move_keys := _coord_keys(view.legal_moves("alpha_scout"))
	_expect(not move_keys.has("2:1"), "phase10 expanded encounter movement excludes fixture blocker")
	_expect(not move_keys.has("4:1"), "phase10 expanded encounter movement excludes occupied enemy")
	var blocked_forecast: Dictionary = view.forecast_basic_attack("alpha_scout", "raider_rifle")
	_expect(blocked_forecast.get("legal") == false, "phase10 expanded encounter blocks attack through wall")
	_expect(blocked_forecast.get("reason") == "line_of_sight_blocked", "phase10 expanded encounter reports line-of-sight blocker")
	view.free()

	var unsafe := fixture.duplicate(true)
	unsafe["canonical_authority"] = true
	unsafe["units"].append(fixture.get("units", [])[0].duplicate(true))
	var unsafe_loaded: Dictionary = loader.load_fixture(unsafe)
	_expect(not unsafe_loaded.get("ok", true), "phase10 encounter loader rejects unsafe fixture")
	_expect(unsafe_loaded.get("errors", []).has("fixture_claims_canonical_authority"), "phase10 encounter loader rejects canonical fixture claim")
	_expect(unsafe_loaded.get("errors", []).has("duplicate_unit_id:alpha_scout"), "phase10 encounter loader rejects duplicate unit ids")
	var uppercase_hash_fixture := fixture.duplicate(true)
	uppercase_hash_fixture["canon_package_hash"] = "sha256:" + "A".repeat(64)
	var uppercase_hash_loaded: Dictionary = loader.load_fixture(uppercase_hash_fixture)
	_expect(not uppercase_hash_loaded.get("ok", true), "phase10 encounter loader rejects uppercase canon package hashes")
	_expect(uppercase_hash_loaded.get("errors", []).has("canon_package_hash_invalid"), "phase10 encounter loader reports uppercase canon package hash invalid")

func _test_phase11_progression_view_scene() -> void:
	var view = load("res://src/rpg/phase11_progression_view_20260527.gd").new()
	view.load_character({
		"character_id": "alpha",
		"species_id": "human_terran",
		"class_id": "engineer",
		"level": 1,
		"experience": 90,
		"skill_points": 1,
		"learned_skills": ["systems_basics"],
		"authority_classification": "session_verified",
		"ruleset_version": "phase11_20260521",
		"stat_block": {"focus": 2},
		"inventory_refs": [
			{"item_ref": "field_tool", "location": "equipped", "soulbound": false},
			{"item_ref": "stored_badge", "location": "secure_storage", "soulbound": false},
			{"item_ref": "training_mark", "location": "carried", "soulbound": true}
		],
		"quest_state": {"quest_id": "restore_relay", "completed_objectives": []},
		"reputation_tracks": {"settlement": 2}
	})
	var combat_result_hash := "sha256:" + "c".repeat(64)
	var result: Dictionary = view.preview_progression_from_source(combat_result_hash, 25)
	_expect(result.get("schema_version") == "progression_result_phase11_20260521", "phase11 progression scene emits result schema")
	_expect(result.get("source_event_hash") == combat_result_hash, "phase11 progression scene binds source event hash")
	_expect(result.get("authority_classification") == "session_verified", "phase11 progression scene preserves validation authority")
	_expect(int(result.get("level_after_candidate", 0)) == 2, "phase11 progression scene previews level gain")
	_expect(result.get("skill_unlock_candidates", [])[0].get("can_unlock") == true, "phase11 progression scene previews skill unlock")
	_expect(result.get("anti_cheat_flags", []).has("requires_session_validation"), "phase11 progression scene keeps validation flag")
	var review_handoff: Dictionary = view.build_validator_indexer_review_handoff({
		"session_evidence_hash": "sha256:" + "d".repeat(64),
		"command_log_hash": "sha256:" + "e".repeat(64),
		"replay_hash": "sha256:" + "f".repeat(64)
	})
	_expect(review_handoff.get("ok") == true, "phase11 progression scene builds validator/indexer review handoff")
	_expect(review_handoff.get("requires_validator_review") == true, "phase11 progression review requires validator review")
	_expect(review_handoff.get("requires_indexer_review") == true, "phase11 progression review requires indexer review")
	_expect(review_handoff.get("settlement_authority") == false, "phase11 progression review is not settlement authority")
	_expect(review_handoff.get("review_targets", []).has("xp_award_review"), "phase11 progression review targets XP award review")
	var snapshot: Dictionary = view.progression_snapshot()
	_expect(snapshot.get("authority") == "CLIENT_PREVIEW_NOT_CANONICAL", "phase11 progression scene declares non-canonical preview authority")
	_expect(snapshot.get("inventory_summary", {}).get("at_risk", []).has("field_tool"), "phase11 progression scene surfaces inventory risk")
	_expect(snapshot.get("review_handoff", {}).get("authority") == "PROGRESSION_REVIEW_HANDOFF_ONLY", "phase11 progression snapshot exposes review handoff boundary")
	view.free()

func _test_phase12_world_map_view_scene() -> void:
	var view = load("res://src/world/phase12_world_map_view_20260527.gd").new()
	var manifest := {
		"schema_version": "phase12.20260521",
		"manifest_type": "world_region",
		"universe_id": "dev_universe",
		"world_id": "dev_world",
		"region_id": "phase12-scene-region",
		"zones": [
			{"zone_id": "safe_hub", "safety": "safe"},
			{"zone_id": "hardcore_field", "safety": "hardcore"}
		],
		"chunks": [
			{
				"chunk_key": "phase12/safe_hub/0/0",
				"zone_id": "safe_hub",
				"coordinate": {"chunk_x": 0, "chunk_y": 0, "layer": 0},
				"width": 2,
				"height": 2,
				"safety": "safe",
				"content_hash": "sha256:" + "7".repeat(64),
				"tiles": [
					{"x": 0, "y": 0, "terrain": "road", "movement_cost": 1, "blocked": false, "interaction": "travel"},
					{"x": 1, "y": 0, "terrain": "wall", "movement_cost": -1, "blocked": true},
					{"x": 0, "y": 1, "terrain": "plaza", "movement_cost": 1, "blocked": false, "interaction": "poi"},
					{"x": 1, "y": 1, "terrain": "road", "movement_cost": 1, "blocked": false}
				],
				"poi_anchors": [{"poi_id": "hub"}],
				"encounter_anchors": []
			},
			{
				"chunk_key": "phase12/hardcore_field/1/0",
				"zone_id": "hardcore_field",
				"coordinate": {"chunk_x": 1, "chunk_y": 0, "layer": 0},
				"width": 2,
				"height": 2,
				"safety": "hardcore",
				"content_hash": "sha256:" + "8".repeat(64),
				"tiles": [
					{"x": 0, "y": 0, "terrain": "trail", "movement_cost": 1, "blocked": false, "interaction": "encounter"},
					{"x": 1, "y": 0, "terrain": "ruins", "movement_cost": 2, "blocked": false},
					{"x": 0, "y": 1, "terrain": "rocks", "movement_cost": -1, "blocked": true},
					{"x": 1, "y": 1, "terrain": "trail", "movement_cost": 1, "blocked": false}
				],
				"poi_anchors": [],
				"encounter_anchors": [
					{"encounter_id": "hardcore_scout", "anchor_id": "hardcore_scout_a", "zone_id": "hardcore_field", "combat_board_ref": "phase10_hardcore_board", "reward_authority_class": "session_verified"}
				]
			}
		]
	}
	var validation: Dictionary = view.load_region_manifest(manifest)
	_expect(validation.get("ok") == true, "phase12 world map scene validates region manifest")
	_expect(view.loaded_chunk_keys().size() == 2, "phase12 world map scene loads chunk list")
	_expect(view.current_walkable_tiles().size() == 3, "phase12 world map scene filters blocked tiles")
	_expect(view.select_chunk("phase12/hardcore_field/1/0"), "phase12 world map scene selects chunk")
	var travel: Dictionary = view.evaluate_travel_to_zone("hardcore_field")
	_expect(travel.get("warnings", []).has("hardcore_zone_warning_required"), "phase12 world map scene previews hardcore travel warning")
	var anchor: Dictionary = view.select_first_encounter_anchor()
	_expect(anchor.get("reward_authority_class") == "session_verified", "phase12 world map scene keeps encounter rewards validation-bound")
	var asset_check: Dictionary = view.verify_content_addressed_asset_package({
		"package_id": "phase12-hardcore-field",
		"package_hash": "sha256:" + "9".repeat(64),
		"assets": [
			{
				"path": "world/hardcore_field/chunk_1_0.tiles.json",
				"hash": "sha256:" + "a".repeat(64),
				"chunk_key": "phase12/hardcore_field/1/0"
			}
		]
	})
	_expect(asset_check.get("ok") == true, "phase12 world map scene verifies content-addressed asset package shape")
	_expect(asset_check.get("canonical_authority") == false, "phase12 asset package verification is not canonical authority")
	var unsafe_asset_check: Dictionary = view.verify_content_addressed_asset_package({
		"package_id": "unsafe",
		"package_hash": "sha256:" + "b".repeat(64),
		"canonical_authority": true,
		"assets": [{"path": "../unsafe.bin", "hash": "bad", "chunk_key": "missing/chunk"}]
	})
	_expect(not unsafe_asset_check.get("ok", true), "phase12 world map scene rejects unsafe asset package claims")
	_expect(unsafe_asset_check.get("errors", []).has("asset_package_claims_canonical_authority"), "phase12 asset package rejects canonical authority claim")
	_expect(unsafe_asset_check.get("errors", []).has("unsafe_asset_path:../unsafe.bin"), "phase12 asset package rejects unsafe paths")
	var uppercase_asset_check: Dictionary = view.verify_content_addressed_asset_package({
		"package_id": "uppercase",
		"package_hash": "sha256:" + "A".repeat(64),
		"canonical_authority": false,
		"assets": [{"path": "world/hardcore_field/chunk_upper.tiles.json", "hash": "sha256:" + "b".repeat(64), "chunk_key": "phase12/hardcore_field/1/0"}]
	})
	_expect(not uppercase_asset_check.get("ok", true), "phase12 world map scene rejects uppercase package hashes")
	_expect(uppercase_asset_check.get("errors", []).has("invalid_package_hash"), "phase12 asset package reports uppercase package hash invalid")
	var handoff: Dictionary = view.build_combat_session_handoff(anchor)
	_expect(handoff.get("ok") == true, "phase12 world map scene builds combat-session handoff")
	_expect(handoff.get("phase10_result_schema") == "phase10_20260521", "phase12 combat handoff targets Phase 10 result schema")
	_expect(handoff.get("requires_validator_review") == true, "phase12 combat handoff requires validator review")
	_expect(handoff.get("settlement_authority") == false, "phase12 combat handoff is not settlement authority")
	_expect(handoff.get("warnings", []).has("hardcore_zone_warning_required"), "phase12 combat handoff preserves zone warnings")
	_expect(str(handoff.get("handoff_hash", "")).begins_with("sha256:"), "phase12 combat handoff emits deterministic handoff hash")
	var launch: Dictionary = view.launch_combat_session(anchor)
	_expect(launch.get("schema_version") == "phase12.combat_session_launch.v1", "phase12 world map scene launches local combat session preview")
	_expect(launch.get("authority") == "CLIENT_COMBAT_SESSION_LAUNCH_NOT_CANONICAL", "phase12 combat launch remains non-canonical")
	_expect(launch.get("requires_return_anchor") == true, "phase12 combat launch requires return anchor")
	_expect(launch.get("return_anchor_chunk_key") == "phase12/hardcore_field/1/0", "phase12 combat launch binds selected return chunk")
	_expect(launch.get("can_apply_official_rewards") == false, "phase12 combat launch cannot apply official rewards")
	_expect(str(launch.get("launch_hash", "")).begins_with("sha256:"), "phase12 combat launch emits deterministic hash")
	var return_report: Dictionary = view.return_from_combat_session({
		"validation_status": "UNVALIDATED_CLIENT_SUMMARY",
		"combat_result_hash": "sha256:" + "c".repeat(64),
		"canonical_authority": false,
		"settlement_authority": false
	})
	_expect(return_report.get("schema_version") == "phase12.combat_session_return.v1", "phase12 world map scene returns from combat session")
	_expect(return_report.get("authority") == "CLIENT_COMBAT_SESSION_RETURN_NOT_CANONICAL", "phase12 combat return remains non-canonical")
	_expect(return_report.get("requires_validator_review") == true, "phase12 combat return requires validator review")
	_expect(return_report.get("requires_on_chain_settlement_before_rewards") == true, "phase12 combat return preserves settlement-before-rewards boundary")
	_expect(return_report.get("can_apply_progression") == false, "phase12 combat return cannot apply progression")
	_expect(return_report.get("review_targets", []).has("location_return_review"), "phase12 combat return includes location return review")
	_expect(str(return_report.get("return_hash", "")).begins_with("sha256:"), "phase12 combat return emits deterministic hash")
	var unsafe_launch: Dictionary = view.launch_combat_session(anchor)
	_expect(unsafe_launch.get("ok", true), "phase12 combat relaunch creates a fresh local preview")
	var unsafe_return: Dictionary = view.return_from_combat_session({
		"validation_status": "VALIDATED_CANONICAL",
		"combat_result_hash": "bad",
		"canonical_authority": true,
		"settlement_authority": true
	})
	_expect(not unsafe_return.get("ok", true), "phase12 combat return rejects unsafe authority claims")
	_expect(unsafe_return.get("errors", []).has("combat_result_hash_invalid"), "phase12 combat return rejects invalid result hash")
	_expect(unsafe_return.get("errors", []).has("combat_result_claims_canonical_authority"), "phase12 combat return rejects canonical result claim")
	view.launch_combat_session(anchor)
	var uppercase_return: Dictionary = view.return_from_combat_session({
		"validation_status": "UNVALIDATED_CLIENT_SUMMARY",
		"combat_result_hash": "sha256:" + "C".repeat(64),
		"canonical_authority": false,
		"settlement_authority": false
	})
	_expect(not uppercase_return.get("ok", true), "phase12 combat return rejects uppercase combat result hashes")
	_expect(uppercase_return.get("errors", []).has("combat_result_hash_invalid"), "phase12 combat return reports uppercase result hash invalid")
	var memory_budget: Dictionary = view.estimate_streaming_memory_budget({"budget_bytes": 2048})
	_expect(memory_budget.get("ok") == true, "phase12 world map scene estimates chunk memory budget")
	_expect(int(memory_budget.get("loaded_chunk_count", 0)) == 2, "phase12 memory budget counts loaded chunks")
	var snapshot: Dictionary = view.world_snapshot()
	_expect(snapshot.get("authority") == "CLIENT_CACHE_NOT_CANONICAL", "phase12 world map scene declares non-canonical cache authority")
	_expect(snapshot.get("minimap_summaries", []).size() == 2, "phase12 world map scene projects minimap summaries")
	_expect(snapshot.get("combat_session_lifecycle", {}).get("schema_version") == "phase12.combat_session_lifecycle.v1", "phase12 world snapshot includes combat session lifecycle")
	_expect(snapshot.get("combat_session_lifecycle", {}).get("has_return_evidence") == true, "phase12 world snapshot preserves combat return evidence")
	_expect(str(snapshot.get("combat_session_lifecycle", {}).get("lifecycle_hash", "")).begins_with("sha256:"), "phase12 combat lifecycle emits deterministic hash")
	var minimap_render: Dictionary = snapshot.get("minimap_render", {})
	_expect(minimap_render.get("schema_version") == "phase12.minimap_render.v1", "phase12 world map scene emits minimap render schema")
	_expect(minimap_render.get("authority") == "CLIENT_MINIMAP_RENDER_NOT_CANONICAL", "phase12 minimap render is not canonical")
	_expect(minimap_render.get("canonical_authority") == false, "phase12 minimap render blocks canonical authority")
	_expect(minimap_render.get("settlement_authority") == false, "phase12 minimap render blocks settlement authority")
	_expect(int(minimap_render.get("cell_count", 0)) == 2, "phase12 minimap render has one cell per loaded chunk")
	_expect(minimap_render.get("selected_chunk_key") == "phase12/hardcore_field/1/0", "phase12 minimap render tracks selected chunk")
	_expect(str(minimap_render.get("minimap_render_hash", "")).begins_with("sha256:"), "phase12 minimap render emits deterministic hash")
	_expect(minimap_render.get("visual_rule") == "native_color_token_plus_text_symbol", "phase12 minimap render uses native symbol plus color tokens")
	_expect(minimap_render.get("accessibility_rule") == "symbol_and_tooltip_not_color_only", "phase12 minimap render avoids color-only semantics")
	_expect(minimap_render.get("semantic_rule") == "legend_plus_selected_state_plus_tooltips", "phase12 minimap render emits semantic legend rule")
	_expect(str(minimap_render.get("legend_hash", "")).begins_with("sha256:"), "phase12 minimap render emits deterministic legend hash")
	_expect(minimap_render.get("legend", []).size() >= 6, "phase12 minimap render exposes a complete native legend")
	_expect(minimap_render.get("bounds", {}).get("width") == 2, "phase12 minimap render exposes grid bounds")
	_expect(str(minimap_render.get("selected_cell_label", "")).contains("selected minimap chunk"), "phase12 minimap render labels selected chunk")
	_expect(minimap_render.get("safety_counts", {}).get("safe") == 1, "phase12 minimap render counts safe chunks")
	_expect(minimap_render.get("safety_counts", {}).get("hardcore") == 1, "phase12 minimap render counts hardcore chunks")
	_expect(minimap_render.get("cells", [])[1].get("symbol") == "!", "phase12 minimap render marks encounter chunks")
	_expect(str(minimap_render.get("cells", [])[1].get("semantic_label", "")).contains("encounter anchors"), "phase12 minimap render cells expose semantic labels")
	_expect(view.find_child("MinimapGrid", true, false) != null, "phase12 world map scene renders minimap grid control")
	_expect(view.find_child("MinimapLegendLabel", true, false) != null, "phase12 world map scene renders minimap legend control")
	_expect(view.find_child("MinimapCell_1_0", true, false) != null, "phase12 world map scene renders selected minimap cell")
	var minimap_crash_hook = _load_repo_script("engine/telemetry-runtime/phase18_crash_hook_smoke_20260606.gd").new()
	var minimap_sensitive_key := "auth" + "_token"
	var minimap_context := {"app_version": "phase21-minimap-test"}
	minimap_context[minimap_sensitive_key] = "fixture_token_should_not_escape"
	var minimap_telemetry: Dictionary = minimap_crash_hook.build_minimap_render_payload(minimap_render, minimap_context)
	_expect(minimap_telemetry.get("schema_version") == "phase18.minimap_render_telemetry.v1", "phase18 minimap telemetry emits minimap render schema")
	_expect(minimap_telemetry.get("authority") == "local_minimap_render_telemetry_not_deployed", "phase18 minimap telemetry stays local-only")
	_expect(minimap_telemetry.get("canonical_authority") == false, "phase18 minimap telemetry cannot become canonical authority")
	_expect(minimap_telemetry.get("settlement_authority") == false, "phase18 minimap telemetry cannot settle location")
	_expect(minimap_telemetry.get("can_reveal_hidden_content") == false, "phase18 minimap telemetry cannot reveal hidden content")
	_expect(minimap_telemetry.get("can_upload_to_production") == false, "phase18 minimap telemetry cannot upload without deployed privacy approval")
	_expect(minimap_telemetry.get("telemetry_report", {}).get("classification") == "phase12_minimap_render", "phase18 minimap telemetry classifies Phase 12 minimap render")
	_expect(minimap_telemetry.get("telemetry_report", {}).get("context", {}).get(minimap_sensitive_key) == "[REDACTED_SECRET]", "phase18 minimap telemetry redacts sensitive context keys")
	_expect(minimap_telemetry.get("minimap_render", {}).get("source_minimap_render_hash") == minimap_render.get("minimap_render_hash"), "phase18 minimap telemetry binds source render hash")
	_expect(minimap_telemetry.get("minimap_render", {}).get("source_legend_hash") == minimap_render.get("legend_hash"), "phase18 minimap telemetry binds source legend hash")
	_expect(str(minimap_telemetry.get("minimap_render_telemetry_hash", "")).begins_with("sha256:"), "phase18 minimap telemetry emits deterministic hash")
	_expect(minimap_telemetry.get("warnings", []).has("minimap_render_telemetry_is_local_diagnostic_only"), "phase18 minimap telemetry preserves local diagnostic warning")
	_expect(snapshot.get("verified_asset_packages", {}).has("phase12-hardcore-field"), "phase12 world map scene records verified local asset package")
	view.free()

func _test_phase21_integrated_gameplay_flow_scene() -> void:
	var view = load("res://src/runtime/phase21_gameplay_flow_view_20260605.gd").new()
	var first: Dictionary = view.run_default_flow()
	var second: Dictionary = view.run_default_flow()
	_expect(first.get("schema_version") == "phase21.gameplay_flow.v1", "phase21 gameplay flow uses versioned schema")
	_expect(first.get("authority") == "CLIENT_RUNTIME_FLOW_PREVIEW_NOT_CANONICAL", "phase21 gameplay flow preserves client non-canonical authority")
	_expect(first.get("canonical_authority") == false, "phase21 gameplay flow is not canonical authority")
	_expect(first.get("settlement_authority") == false, "phase21 gameplay flow is not settlement authority")
	_expect(first.get("combat_started") == true, "phase21 gameplay flow starts integrated combat scene")
	_expect(first.get("combat_result", {}).get("validation_status") == "UNVALIDATED_CLIENT_SUMMARY", "phase21 gameplay flow keeps combat result unvalidated")
	_expect(str(first.get("command_order_hash", "")).begins_with("sha256:"), "phase21 gameplay flow creates command order evidence hash")
	_expect(str(first.get("combat_result_hash", "")).begins_with("sha256:"), "phase21 gameplay flow creates combat result hash")
	_expect(str(first.get("progression_result_hash", "")).begins_with("sha256:"), "phase21 gameplay flow creates progression candidate hash")
	_expect(first.get("review_handoff", {}).get("requires_validator_review") == true, "phase21 gameplay flow requires validator review")
	_expect(first.get("review_handoff", {}).get("client_can_apply_official_progression") == false, "phase21 gameplay flow blocks client-applied official progression")
	_expect(first.get("world_handoff", {}).get("requires_validator_review") == true, "phase21 gameplay flow carries world combat handoff")
	_expect(first.get("settlement_recommendation", {}).get("recommendation") == "settlement_candidate", "phase21 gameplay flow creates settlement candidate recommendation")
	_expect(first.get("settlement_recommendation", {}).get("canonical_change") == false, "phase21 gameplay settlement recommendation is not canonical change")
	var indexer_readiness: Dictionary = first.get("indexer_readiness_handoff", {})
	_expect(indexer_readiness.get("schema_version") == "phase21.client_indexer_readiness_handoff.v1", "phase21 gameplay flow carries client indexer readiness handoff")
	_expect(indexer_readiness.get("authority") == "CLIENT_INDEXER_API_ADAPTER_NOT_CANONICAL", "phase21 indexer readiness remains non-canonical")
	_expect(indexer_readiness.get("canonical_authority") == false, "phase21 indexer readiness cannot claim canonical authority")
	_expect(indexer_readiness.get("settlement_authority") == false, "phase21 indexer readiness cannot settle")
	_expect(indexer_readiness.get("all_required_endpoints_prepared") == true, "phase21 indexer readiness prepares required client read endpoints")
	_expect(indexer_readiness.get("all_responses_non_canonical") == true, "phase21 indexer readiness validates non-canonical mirror responses")
	_expect(indexer_readiness.get("http_responses_non_canonical") == true, "phase21 indexer readiness validates decoded HTTP response authority")
	_expect(int(indexer_readiness.get("request_count", 0)) == 8, "phase21 indexer readiness covers canon settlement economy title and governance reads")
	_expect(str(indexer_readiness.get("http_response_validation_hash", "")).begins_with("sha256:"), "phase21 indexer readiness emits HTTP validation hash")
	_expect(str(indexer_readiness.get("handoff_hash", "")).begins_with("sha256:"), "phase21 indexer readiness emits deterministic handoff hash")
	var production_navigation: Dictionary = first.get("production_navigation", {})
	_expect(production_navigation.get("schema_version") == "phase21.production_navigation_smoke.v1", "phase21 gameplay flow exposes production navigation schema")
	_expect(production_navigation.get("authority") == "CLIENT_NAVIGATION_PREVIEW_NOT_CANONICAL", "phase21 gameplay navigation remains non-canonical")
	_expect(production_navigation.get("canonical_authority") == false, "phase21 gameplay navigation cannot claim canonical authority")
	_expect(production_navigation.get("settlement_authority") == false, "phase21 gameplay navigation cannot settle")
	_expect(production_navigation.get("route_order", []).has("world"), "phase21 gameplay navigation includes world route")
	_expect(production_navigation.get("route_order", []).has("combat"), "phase21 gameplay navigation includes combat route")
	_expect(production_navigation.get("route_order", []).has("progression"), "phase21 gameplay navigation includes progression route")
	_expect(production_navigation.get("route_order", []).has("settlement"), "phase21 gameplay navigation includes settlement route")
	_expect(production_navigation.get("route_order", []).has("variants"), "phase21 gameplay navigation includes variant route")
	_expect(production_navigation.get("route_order", []).has("creator"), "phase21 gameplay navigation includes creator route")
	_expect(production_navigation.get("route_order", []).has("telemetry"), "phase21 gameplay navigation includes telemetry route")
	_expect(production_navigation.get("named_controls", []).has("WorldNavButton"), "phase21 gameplay navigation exposes world button")
	_expect(production_navigation.get("named_controls", []).has("SettlementNavButton"), "phase21 gameplay navigation exposes settlement button")
	_expect(production_navigation.get("named_controls", []).has("CreatorNavButton"), "phase21 gameplay navigation exposes creator button")
	_expect(production_navigation.get("named_controls", []).has("TelemetryNavButton"), "phase21 gameplay navigation exposes telemetry button")
	_expect(int(production_navigation.get("min_touch_target_px", 0)) >= 44, "phase21 gameplay navigation keeps touch targets viable")
	_expect(str(production_navigation.get("navigation_hash", "")).begins_with("sha256:"), "phase21 gameplay navigation emits deterministic hash")
	var production_scene_state: Dictionary = first.get("production_scene_state", {})
	_expect(production_scene_state.get("schema_version") == "phase21.production_scene_state.v1", "phase21 gameplay flow exposes production scene state schema")
	_expect(production_scene_state.get("authority") == "CLIENT_PRODUCTION_SCENE_STATE_NOT_CANONICAL", "phase21 production scene state remains non-canonical")
	_expect(production_scene_state.get("canonical_authority") == false, "phase21 production scene state cannot claim canonical authority")
	_expect(production_scene_state.get("settlement_authority") == false, "phase21 production scene state cannot settle")
	_expect(production_scene_state.get("scrollable_layout") == true, "phase21 production scene state declares scrollable production layout")
	_expect(int(production_scene_state.get("section_count", 0)) == 7, "phase21 production scene state covers seven gameplay sections")
	_expect(production_scene_state.get("section_labels", []).has("WorldSectionLabel"), "phase21 production scene state exposes world section label")
	_expect(production_scene_state.get("section_labels", []).has("SettlementSectionLabel"), "phase21 production scene state exposes settlement section label")
	_expect(production_scene_state.get("section_labels", []).has("CreatorSectionLabel"), "phase21 production scene state exposes creator section label")
	_expect(production_scene_state.get("section_labels", []).has("TelemetrySectionLabel"), "phase21 production scene state exposes telemetry section label")
	_expect(production_scene_state.get("section_actions", []).has("CombatSectionActionButton"), "phase21 production scene state exposes combat action")
	_expect(production_scene_state.get("section_actions", []).has("VariantsSectionActionButton"), "phase21 production scene state exposes variant action")
	_expect(production_scene_state.get("section_actions", []).has("CreatorSectionActionButton"), "phase21 production scene state exposes creator action")
	_expect(production_scene_state.get("section_actions", []).has("TelemetrySectionActionButton"), "phase21 production scene state exposes telemetry action")
	_expect(production_scene_state.get("all_non_authoritative") == true, "phase21 production scene state keeps all sections non-authoritative")
	_expect(str(production_scene_state.get("scene_hash", "")).begins_with("sha256:"), "phase21 production scene state emits deterministic scene hash")
	var world_section := {}
	var combat_section := {}
	for section in production_scene_state.get("sections", []):
		if section.get("section_id") == "world":
			world_section = section
		elif section.get("section_id") == "combat":
			combat_section = section
	for section in production_scene_state.get("sections", []):
		_expect(section.get("requires_review_for_canonical_effect") == true, "phase21 production section requires review for canonical effect")
		_expect(section.get("client_can_apply_canonical_result") == false, "phase21 production section blocks client canonical application")
		_expect(str(section.get("section_hash", "")).begins_with("sha256:"), "phase21 production section emits deterministic hash")
	_expect(world_section.get("summary", {}).get("origin_preview_species_id") == "human_terran", "phase21 world section exposes origin preview species")
	_expect(world_section.get("summary", {}).get("origin_starting_area_id") == "earth_ancient_greece_asterion_polis", "phase21 world section exposes resolved starting area")
	_expect(world_section.get("summary", {}).get("act_i_seed_complete_preview") == true, "phase21 world section exposes completed Act I seed preview")
	_expect(world_section.get("summary", {}).get("convergence_preview_state") == "eligible", "phase21 world section exposes eligible convergence preview")
	_expect(world_section.get("summary", {}).get("destination_preview_accepted") == true, "phase21 world section exposes accepted destination preview")
	_expect(str(world_section.get("summary", {}).get("world_section_origin_hash", "")).begins_with("sha256:"), "phase21 world section emits deterministic origin summary hash")
	_expect(int(combat_section.get("summary", {}).get("board_width", 0)) == 4, "phase21 combat section exposes board width")
	_expect(int(combat_section.get("summary", {}).get("board_height", 0)) == 3, "phase21 combat section exposes board height")
	_expect(int(combat_section.get("summary", {}).get("unit_count", 0)) == 2, "phase21 combat section exposes unit count")
	_expect(int(combat_section.get("summary", {}).get("blocker_count", 0)) == 1, "phase21 combat section exposes blocker count")
	_expect(combat_section.get("summary", {}).get("selected_unit_id") == "alpha", "phase21 combat section exposes selected unit")
	_expect(combat_section.get("summary", {}).get("forecast_legal") == true, "phase21 combat section exposes legal attack forecast")
	_expect(int(combat_section.get("summary", {}).get("defeated_unit_count", 0)) == 0, "phase21 combat section exposes defeated unit count")
	_expect(str(combat_section.get("summary", {}).get("combat_review_hash", "")).begins_with("sha256:"), "phase21 combat section emits deterministic combat review hash")
	var progression_section := {}
	var settlement_section := {}
	var variants_section := {}
	var creator_section := {}
	var telemetry_section := {}
	for section in production_scene_state.get("sections", []):
		if section.get("section_id") == "progression":
			progression_section = section
		elif section.get("section_id") == "settlement":
			settlement_section = section
		elif section.get("section_id") == "variants":
			variants_section = section
		elif section.get("section_id") == "creator":
			creator_section = section
		elif section.get("section_id") == "telemetry":
			telemetry_section = section
	_expect(progression_section.get("summary", {}).get("level_gain_candidate") == true, "phase21 progression section exposes level gain candidate")
	_expect(int(progression_section.get("summary", {}).get("quest_completed_objective_count", 0)) == 1, "phase21 progression section exposes quest objective completion count")
	_expect(int(progression_section.get("summary", {}).get("reputation_settlement_after", 0)) == 10, "phase21 progression section exposes settlement reputation after candidate")
	_expect(progression_section.get("summary", {}).get("skill_unlock_candidate") == true, "phase21 progression section exposes skill unlock candidate")
	_expect(int(progression_section.get("summary", {}).get("review_target_count", 0)) >= 5, "phase21 progression section exposes review target count")
	_expect(str(progression_section.get("summary", {}).get("progression_review_hash", "")).begins_with("sha256:"), "phase21 progression section emits deterministic review hash")
	_expect(settlement_section.get("summary", {}).get("recommendation") == "settlement_candidate", "phase21 settlement section exposes settlement candidate recommendation")
	_expect(int(settlement_section.get("summary", {}).get("indexer_request_count", 0)) == 8, "phase21 settlement section exposes indexer request count")
	_expect(settlement_section.get("summary", {}).get("http_response_validation_ok") == true, "phase21 settlement section exposes passing http response validation")
	_expect(settlement_section.get("summary", {}).get("high_risk_blocks_entry") == true, "phase21 settlement section exposes blocked high risk entry without confirmations")
	_expect(int(settlement_section.get("summary", {}).get("high_risk_missing_confirmation_count", 0)) >= 1, "phase21 settlement section exposes missing confirmation count")
	_expect(str(settlement_section.get("summary", {}).get("title_id", "")).begins_with("0x"), "phase21 settlement section exposes title id for read review")
	_expect(str(settlement_section.get("summary", {}).get("settlement_review_hash", "")).begins_with("sha256:"), "phase21 settlement section emits deterministic settlement review hash")
	_expect(int(variants_section.get("summary", {}).get("review_required_case_count", 0)) == 4, "phase21 variants section exposes review-required case count")
	_expect(int(variants_section.get("summary", {}).get("title_variant_case_count", 0)) == 2, "phase21 variants section exposes title-variant coverage count")
	_expect(variants_section.get("summary", {}).get("storage_variant_present") == true, "phase21 variants section exposes storage variant presence")
	_expect(variants_section.get("summary", {}).get("all_on_chain_confirmation_required") == true, "phase21 variants section preserves on-chain confirmation requirement")
	_expect(str(variants_section.get("summary", {}).get("variant_review_hash", "")).begins_with("sha256:"), "phase21 variants section emits deterministic review hash")
	_expect(int(creator_section.get("summary", {}).get("asset_kind_count", 0)) == 3, "phase21 creator section exposes asset kind coverage count")
	_expect(creator_section.get("summary", {}).get("governance_handoff_ready") == true, "phase21 creator section exposes governance handoff readiness")
	_expect(creator_section.get("summary", {}).get("live_submission_blocked") == true, "phase21 creator section preserves live governance submission boundary")
	_expect(int(creator_section.get("summary", {}).get("external_requirement_count", 0)) >= 1, "phase21 creator section exposes external requirement count")
	_expect(str(creator_section.get("summary", {}).get("creator_review_hash", "")).begins_with("sha256:"), "phase21 creator section emits deterministic creator review hash")
	_expect(telemetry_section.get("summary", {}).get("symbol_coverage_ready") == true, "phase21 telemetry section exposes symbol coverage readiness")
	_expect(int(telemetry_section.get("summary", {}).get("completed_privacy_request_count", 0)) == 1, "phase21 telemetry section exposes completed privacy request count")
	_expect(telemetry_section.get("summary", {}).get("live_mutation_blocked") == true, "phase21 telemetry section preserves live mutation boundary")
	_expect(telemetry_section.get("summary", {}).get("retention_job_configured") == true, "phase21 telemetry section exposes retention job configuration")
	_expect(int(telemetry_section.get("summary", {}).get("telemetry_external_requirement_count", 0)) >= 1, "phase21 telemetry section exposes external requirement count")
	_expect(str(telemetry_section.get("summary", {}).get("telemetry_review_hash", "")).begins_with("sha256:"), "phase21 telemetry section emits deterministic telemetry review hash")
	var production_handoffs: Dictionary = first.get("production_scene_handoffs", {})
	_expect(production_handoffs.get("schema_version") == "phase21.production_scene_handoff_matrix.v1", "phase21 production handoff matrix uses versioned schema")
	_expect(production_handoffs.get("authority") == "CLIENT_PRODUCTION_SCENE_HANDOFFS_NOT_CANONICAL", "phase21 production handoff matrix remains non-canonical")
	_expect(production_handoffs.get("canonical_authority") == false, "phase21 production handoff matrix cannot claim canonical authority")
	_expect(production_handoffs.get("settlement_authority") == false, "phase21 production handoff matrix cannot settle")
	_expect(int(production_handoffs.get("handoff_count", 0)) == 5, "phase21 production handoff matrix covers five scene handoffs")
	_expect(production_handoffs.get("handoff_ids", []).has("world_to_combat"), "phase21 production handoff matrix covers world to combat")
	_expect(production_handoffs.get("handoff_ids", []).has("combat_to_progression"), "phase21 production handoff matrix covers combat to progression")
	_expect(production_handoffs.get("handoff_ids", []).has("progression_to_settlement"), "phase21 production handoff matrix covers progression to settlement")
	_expect(production_handoffs.get("handoff_ids", []).has("editor_to_governance_review"), "phase21 production handoff matrix covers editor to governance review")
	_expect(production_handoffs.get("handoff_ids", []).has("telemetry_admin_to_privacy_ops_review"), "phase21 production handoff matrix covers telemetry admin to privacy ops review")
	_expect(production_handoffs.get("all_review_bound") == true, "phase21 production handoff matrix keeps handoffs review-bound")
	_expect(production_handoffs.get("all_non_authoritative") == true, "phase21 production handoff matrix keeps handoffs non-authoritative")
	_expect(production_handoffs.get("missing_hashes", []).is_empty(), "phase21 production handoff matrix has no missing source or target hashes")
	_expect(production_handoffs.get("external_requirements", []).has("on_chain_settlement_confirmation"), "phase21 production handoff matrix records on-chain settlement requirement")
	_expect(production_handoffs.get("external_requirements", []).has("governance_transaction_submission"), "phase21 production handoff matrix records governance submission requirement")
	_expect(production_handoffs.get("external_requirements", []).has("deployed_telemetry_store"), "phase21 production handoff matrix records deployed telemetry store requirement")
	_expect(str(production_handoffs.get("handoff_matrix_hash", "")).begins_with("sha256:"), "phase21 production handoff matrix emits deterministic hash")
	var editor_workflow: Dictionary = production_handoffs.get("editor_authoring_workflow", {})
	_expect(editor_workflow.get("schema_version") == "phase17.editor_authoring_workflow.v1", "phase21 production handoff matrix embeds Phase 17 authoring workflow")
	_expect(editor_workflow.get("authority") == "CLIENT_EDITOR_AUTHORING_WORKFLOW_NOT_CANONICAL", "phase21 production editor handoff remains non-canonical")
	_expect(editor_workflow.get("workflow_stage") == "submitted", "phase21 production editor handoff stages submitted review")
	_expect(int(editor_workflow.get("module_count", 0)) == 2, "phase21 production editor handoff packages map and quest modules")
	_expect(editor_workflow.get("creator_code_execution_allowed") == false, "phase21 production editor handoff blocks creator code execution")
	_expect(editor_workflow.get("governance_transaction_submission_allowed") == false, "phase21 production editor handoff blocks governance transaction submission")
	for handoff in production_handoffs.get("handoffs", []):
		_expect(handoff.get("requires_review_for_canonical_effect") == true, "phase21 production scene handoff requires review")
		_expect(handoff.get("client_can_apply_canonical_result") == false, "phase21 production scene handoff blocks client canonical application")
		_expect(handoff.get("official_rewards_allowed") == false, "phase21 production scene handoff blocks official rewards")
		_expect(handoff.get("canonical_authority") == false, "phase21 production scene handoff cannot claim canon")
		_expect(handoff.get("settlement_authority") == false, "phase21 production scene handoff cannot settle")
		_expect(str(handoff.get("source_hash", "")).begins_with("sha256:"), "phase21 production scene handoff emits source hash")
		_expect(str(handoff.get("target_hash", "")).begins_with("sha256:"), "phase21 production scene handoff emits target hash")
		_expect(str(handoff.get("handoff_hash", "")).begins_with("sha256:"), "phase21 production scene handoff emits deterministic handoff hash")
	var production_workflow: Dictionary = first.get("production_workflow", {})
	_expect(production_workflow.get("schema_version") == "phase21.production_workflow_matrix.v1", "phase21 production workflow uses versioned schema")
	_expect(production_workflow.get("authority") == "CLIENT_PRODUCTION_WORKFLOW_NOT_CANONICAL", "phase21 production workflow remains non-canonical")
	_expect(production_workflow.get("canonical_authority") == false, "phase21 production workflow cannot claim canonical authority")
	_expect(production_workflow.get("settlement_authority") == false, "phase21 production workflow cannot settle")
	_expect(int(production_workflow.get("case_count", 0)) == 7, "phase21 production workflow covers seven routed section actions")
	_expect(production_workflow.get("invalid_navigation_rejected") == true, "phase21 production workflow rejects invalid canonical admin navigation")
	_expect(production_workflow.get("all_actions_review_bound") == true, "phase21 production workflow keeps actions review-bound")
	_expect(production_workflow.get("all_non_authoritative") == true, "phase21 production workflow keeps actions non-authoritative")
	_expect(int(production_workflow.get("workflow_log_count", 0)) >= 11, "phase21 production workflow records navigation and action log events")
	_expect(str(production_workflow.get("workflow_log_hash", "")).begins_with("sha256:"), "phase21 production workflow emits log hash")
	_expect(str(production_workflow.get("workflow_hash", "")).begins_with("sha256:"), "phase21 production workflow emits deterministic workflow hash")
	for workflow_case in production_workflow.get("cases", []):
		_expect(workflow_case.get("navigation", {}).get("accepted") == true, "phase21 production workflow accepts known route navigation")
		_expect(workflow_case.get("action", {}).get("accepted") == true, "phase21 production workflow accepts known section action")
		_expect(workflow_case.get("action", {}).get("client_can_apply_canonical_result") == false, "phase21 production workflow action blocks client canonical application")
		_expect(str(workflow_case.get("workflow_step_hash", "")).begins_with("sha256:"), "phase21 production workflow emits step hash")
	var stateful_nav: Dictionary = view.navigate_to_production_section("settlement")
	_expect(stateful_nav.get("accepted") == true, "phase21 production navigation accepts settlement section")
	_expect(stateful_nav.get("active_section") == "settlement", "phase21 production navigation updates active settlement section")
	var stateful_action: Dictionary = view.trigger_production_section_action("variants")
	_expect(stateful_action.get("accepted") == true, "phase21 production action accepts variants section")
	_expect(stateful_action.get("requires_review_for_canonical_effect") == true, "phase21 production action stays review-bound")
	_expect(stateful_action.get("settlement_authority") == false, "phase21 production action cannot settle")
	var invalid_nav: Dictionary = view.navigate_to_production_section("canonical_admin")
	_expect(invalid_nav.get("accepted") == false, "phase21 production navigation rejects invalid section")
	var runtime_fixture_matrix: Dictionary = view.build_runtime_fixture_matrix()
	_expect(runtime_fixture_matrix.get("schema_version") == "phase21.runtime_fixture_matrix.v1", "phase21 runtime fixture matrix uses versioned schema")
	_expect(runtime_fixture_matrix.get("authority") == "CLIENT_RUNTIME_FIXTURE_MATRIX_NOT_CANONICAL", "phase21 runtime fixture matrix remains non-canonical")
	_expect(runtime_fixture_matrix.get("canonical_authority") == false, "phase21 runtime fixture matrix cannot claim canonical authority")
	_expect(runtime_fixture_matrix.get("settlement_authority") == false, "phase21 runtime fixture matrix cannot settle")
	_expect(int(runtime_fixture_matrix.get("case_count", 0)) == 4, "phase21 runtime fixture matrix covers four flow variants")
	_expect(runtime_fixture_matrix.get("session_types", []).has("lootable_arena"), "phase21 runtime fixture matrix covers lootable session")
	_expect(runtime_fixture_matrix.get("session_types", []).has("hostile_zone_pvp"), "phase21 runtime fixture matrix covers hostile PvP session")
	_expect(runtime_fixture_matrix.get("session_types", []).has("bounty_pursuit"), "phase21 runtime fixture matrix covers bounty session")
	_expect(runtime_fixture_matrix.get("session_types", []).has("hardcore_zone"), "phase21 runtime fixture matrix covers hardcore session")
	_expect(runtime_fixture_matrix.get("all_review_bound") == true, "phase21 runtime fixture matrix keeps all variants review-bound")
	_expect(runtime_fixture_matrix.get("all_non_authoritative") == true, "phase21 runtime fixture matrix keeps all variants non-authoritative")
	_expect(runtime_fixture_matrix.get("has_level_gain_case") == true, "phase21 runtime fixture matrix includes level-gain progression")
	_expect(runtime_fixture_matrix.get("has_no_level_gain_case") == true, "phase21 runtime fixture matrix includes non-level progression")
	_expect(str(runtime_fixture_matrix.get("matrix_hash", "")).begins_with("sha256:"), "phase21 runtime fixture matrix emits deterministic hash")
	var fixture_ids: Array[String] = []
	var blocked_fixture_count := 0
	for fixture_case in runtime_fixture_matrix.get("cases", []):
		fixture_ids.append(str(fixture_case.get("fixture_id", "")))
		_expect(fixture_case.get("combat_started") == true, "phase21 runtime fixture starts combat")
		_expect(int(fixture_case.get("command_count", 0)) == 2, "phase21 runtime fixture records move and attack")
		_expect(str(fixture_case.get("combat_result_hash", "")).begins_with("sha256:"), "phase21 runtime fixture emits combat hash")
		_expect(str(fixture_case.get("progression_result_hash", "")).begins_with("sha256:"), "phase21 runtime fixture emits progression hash")
		_expect(str(fixture_case.get("world_handoff_hash", "")).begins_with("sha256:"), "phase21 runtime fixture emits world handoff hash")
		_expect(fixture_case.get("settlement_candidate_only") == true, "phase21 runtime fixture only recommends settlement candidates")
		_expect(fixture_case.get("requires_validator_review") == true, "phase21 runtime fixture requires validator review")
		_expect(fixture_case.get("requires_indexer_review") == true, "phase21 runtime fixture requires indexer review")
		_expect(fixture_case.get("requires_on_chain_confirmation") == true, "phase21 runtime fixture requires on-chain confirmation")
		_expect(fixture_case.get("client_can_apply") == false, "phase21 runtime fixture blocks client application")
		_expect(str(fixture_case.get("fixture_hash", "")).begins_with("sha256:"), "phase21 runtime fixture emits deterministic case hash")
		if fixture_case.get("high_risk_blocks_entry") == true:
			blocked_fixture_count += 1
	_expect(fixture_ids.has("frontier_level_gain_lootable"), "phase21 runtime fixture matrix includes lootable level-gain fixture")
	_expect(fixture_ids.has("hostile_zone_progression_hold"), "phase21 runtime fixture matrix includes hostile progression-hold fixture")
	_expect(fixture_ids.has("bounty_review_level_gain"), "phase21 runtime fixture matrix includes bounty review fixture")
	_expect(fixture_ids.has("hardcore_death_review_hold"), "phase21 runtime fixture matrix includes hardcore review fixture")
	_expect(blocked_fixture_count >= 2, "phase21 runtime fixture matrix keeps incomplete high-risk confirmations blocked")
	var transport_status: Dictionary = first.get("transport_status", {})
	_expect(transport_status.get("schema_version") == "phase21.godot_transport_status.v1", "phase21 gameplay flow exposes Godot transport status schema")
	_expect(transport_status.get("authority") == "CLIENT_TRANSPORT_STATUS_PREVIEW_NOT_DEPLOYED_RELAY", "phase21 transport status remains local and non-deployed")
	_expect(transport_status.get("canonical_authority") == false, "phase21 transport status cannot claim canonical authority")
	_expect(transport_status.get("settlement_authority") == false, "phase21 transport status cannot settle")
	_expect(transport_status.get("matrix_id") == "phase15_transport_simulation_matrix_20260606", "phase21 transport status binds the Phase 15 transport matrix")
	_expect(int(transport_status.get("case_count", 0)) == 4, "phase21 transport status covers the expanded transport simulation matrix")
	_expect(transport_status.get("all_capabilities_present") == true, "phase21 transport status covers latency loss reconnect desync repair and replay")
	_expect(transport_status.get("capabilities", {}).get("latency_simulation") == true, "phase21 transport status covers latency simulation")
	_expect(transport_status.get("capabilities", {}).get("packet_loss_simulation") == true, "phase21 transport status covers packet loss simulation")
	_expect(transport_status.get("capabilities", {}).get("reconnect_simulation") == true, "phase21 transport status covers reconnect simulation")
	_expect(transport_status.get("capabilities", {}).get("desync_repair_simulation") == true, "phase21 transport status covers desync repair simulation")
	_expect(transport_status.get("capabilities", {}).get("replay_enforcement") == true, "phase21 transport status covers replay enforcement")
	_expect(transport_status.get("missing_capabilities", []).is_empty(), "phase21 transport status has no missing local capabilities")
	_expect(transport_status.get("all_cases_non_canonical") == true, "phase21 transport status keeps cases non-authoritative")
	_expect(transport_status.get("client_can_settle_canon") == false, "phase21 transport status cannot settle canon")
	_expect(int(transport_status.get("total_dropped_packets", 0)) == 5, "phase21 transport status summarizes packet loss across all transport cases")
	_expect(int(transport_status.get("quarantine_case_count", 0)) == 2, "phase21 transport status surfaces quarantine case count")
	_expect(transport_status.get("named_controls", []).has("TransportStatusLabel"), "phase21 transport status exposes named status label")
	_expect(transport_status.get("named_controls", []).has("TransportReviewButton"), "phase21 transport status exposes named review button")
	_expect(str(transport_status.get("transport_status_hash", "")).begins_with("sha256:"), "phase21 transport status emits deterministic hash")
	for transport_case in transport_status.get("cases", []):
		_expect(transport_case.get("client_can_settle") == false, "phase21 transport case blocks client settlement")
		_expect(str(transport_case.get("case_hash", "")).begins_with("sha256:"), "phase21 transport case emits deterministic hash")
	var variant_matrix: Dictionary = first.get("settlement_variant_handoffs", {})
	_expect(variant_matrix.get("schema_version") == "phase21.settlement_variant_handoff_matrix.v1", "phase21 settlement variants use versioned matrix schema")
	_expect(variant_matrix.get("authority") == "CLIENT_SETTLEMENT_VARIANT_HANDOFF_NOT_CANONICAL", "phase21 settlement variants remain client handoffs only")
	_expect(variant_matrix.get("canonical_authority") == false, "phase21 settlement variants cannot claim canonical authority")
	_expect(variant_matrix.get("settlement_authority") == false, "phase21 settlement variants cannot settle")
	_expect(int(variant_matrix.get("case_count", 0)) == 4, "phase21 settlement variants cover four remaining runtime categories")
	_expect(variant_matrix.get("variant_ids", []).has("corpse_ghost"), "phase21 settlement variants cover corpse and ghost handoff")
	_expect(variant_matrix.get("variant_ids", []).has("land_storage"), "phase21 settlement variants cover land and storage handoff")
	_expect(variant_matrix.get("variant_ids", []).has("shop_title"), "phase21 settlement variants cover shop and title handoff")
	_expect(variant_matrix.get("variant_ids", []).has("vehicle_title"), "phase21 settlement variants cover vehicle title handoff")
	_expect(variant_matrix.get("all_review_required") == true, "phase21 settlement variants all require validator and indexer review")
	_expect(variant_matrix.get("all_non_authoritative") == true, "phase21 settlement variants keep client non-authoritative")
	_expect(str(variant_matrix.get("matrix_hash", "")).begins_with("sha256:"), "phase21 settlement variants emit deterministic matrix hash")
	for variant in variant_matrix.get("cases", []):
		_expect(variant.get("settlement_candidate_only") == true, "phase21 settlement variant is settlement-candidate only")
		_expect(variant.get("client_can_apply") == false, "phase21 settlement variant blocks client application")
		_expect(variant.get("requires_on_chain_confirmation") == true, "phase21 settlement variant requires on-chain confirmation")
		_expect(str(variant.get("handoff_hash", "")).begins_with("sha256:"), "phase21 settlement variant emits deterministic handoff hash")
	_expect(first.get("flow_hash") == second.get("flow_hash"), "phase21 gameplay flow hash is deterministic across repeated runs")
	_expect(first.get("ui_accessibility", {}).get("authority_warning_visible") == true, "phase21 gameplay flow exposes authority warning for UI")
	_expect(first.get("ui_accessibility", {}).get("named_label_count") >= 3, "phase21 gameplay flow has named UI labels")
	_expect(first.get("ui_accessibility", {}).get("localization_keys", []).has("phase21.gameplay_flow.title"), "phase21 gameplay flow exposes localization keys")
	_expect(first.get("ui_accessibility", {}).get("localization_keys", []).has("phase21.gameplay_flow.confirm_high_risk"), "phase21 gameplay flow exposes high-risk confirmation localization key")
	_expect(first.get("ui_accessibility", {}).get("localization_keys", []).has("phase21.gameplay_flow.nav.settlement"), "phase21 gameplay flow exposes settlement navigation localization key")
	_expect(first.get("ui_accessibility", {}).get("localization_keys", []).has("phase21.gameplay_flow.nav.creator"), "phase21 gameplay flow exposes creator navigation localization key")
	_expect(first.get("ui_accessibility", {}).get("localization_keys", []).has("phase21.gameplay_flow.nav.telemetry"), "phase21 gameplay flow exposes telemetry navigation localization key")
	_expect(first.get("ui_accessibility", {}).get("localization_keys", []).has("phase21.gameplay_flow.section.world"), "phase21 gameplay flow exposes production section localization key")
	_expect(first.get("ui_accessibility", {}).get("localization_keys", []).has("phase21.gameplay_flow.action.package_settlement_candidate"), "phase21 gameplay flow exposes settlement action localization key")
	_expect(first.get("ui_accessibility", {}).get("localization_keys", []).has("phase21.gameplay_flow.action.review_creator_pipeline"), "phase21 gameplay flow exposes creator action localization key")
	_expect(first.get("ui_accessibility", {}).get("localization_keys", []).has("phase21.gameplay_flow.action.review_telemetry_admin"), "phase21 gameplay flow exposes telemetry action localization key")
	_expect(first.get("ui_accessibility", {}).get("localization_keys", []).has("phase21.gameplay_flow.transport.status"), "phase21 gameplay flow exposes transport status localization key")
	_expect(first.get("ui_accessibility", {}).get("theme_family") == "frontier-tactical-production", "phase21 gameplay UI applies production theme family")
	_expect(first.get("ui_accessibility", {}).get("theme_applied_to_controls") == true, "phase21 gameplay UI applies manifest theme to scene controls")
	_expect(first.get("ui_accessibility", {}).get("focus_chain_ok") == true, "phase21 gameplay UI exposes a valid focus chain")
	_expect(first.get("ui_accessibility", {}).get("focus_chain", []).has("SettlementSectionActionButton"), "phase21 gameplay UI focus chain reaches settlement action")
	_expect(first.get("ui_accessibility", {}).get("focus_chain", []).has("CreatorSectionActionButton"), "phase21 gameplay UI focus chain reaches creator action")
	_expect(first.get("ui_accessibility", {}).get("focus_chain", []).has("TelemetrySectionActionButton"), "phase21 gameplay UI focus chain reaches telemetry action")
	var creator_portal: Dictionary = first.get("creator_operator_portal", {})
	_expect(creator_portal.get("schema_version") == "phase21.creator_operator_portal.v1", "phase21 gameplay flow exposes creator operator portal schema")
	_expect(creator_portal.get("authority") == "CLIENT_CREATOR_OPERATOR_PORTAL_NOT_CANONICAL", "phase21 creator operator portal remains non-canonical")
	_expect(creator_portal.get("canonical_authority") == false, "phase21 creator operator portal cannot claim canonical authority")
	_expect(creator_portal.get("settlement_authority") == false, "phase21 creator operator portal cannot settle")
	_expect(creator_portal.get("activation_authority") == false, "phase21 creator operator portal cannot activate content")
	_expect(creator_portal.get("workflow_stage") == "submitted", "phase21 creator operator portal stages submitted review")
	_expect(int(creator_portal.get("module_count", 0)) == 2, "phase21 creator operator portal reports authored module count")
	_expect(creator_portal.get("asset_import_fixture_id") == "phase17_creator_asset_import_fixture_20260608", "phase21 creator operator portal binds the phase17 asset import fixture")
	_expect(int(creator_portal.get("asset_import_asset_count", 0)) == 3, "phase21 creator operator portal reports asset import fixture count")
	_expect(creator_portal.get("asset_import_asset_kinds", []).has("svg"), "phase21 creator operator portal includes svg asset import kind")
	_expect(creator_portal.get("asset_import_asset_kinds", []).has("json"), "phase21 creator operator portal includes json asset import kind")
	_expect(creator_portal.get("asset_import_asset_kinds", []).has("text"), "phase21 creator operator portal includes text asset import kind")
	_expect(creator_portal.get("asset_import_clean_room_required") == true, "phase21 creator operator portal preserves clean room requirement")
	_expect(creator_portal.get("asset_import_license_required") == true, "phase21 creator operator portal preserves license requirement")
	_expect(creator_portal.get("creator_asset_cas_ready") == true, "phase21 creator operator portal exposes local cas readiness")
	_expect(creator_portal.get("creator_submission_bundle_ready") == true, "phase21 creator operator portal exposes submission bundle readiness")
	_expect(creator_portal.get("creator_governance_handoff_ready") == true, "phase21 creator operator portal exposes governance handoff readiness")
	_expect(creator_portal.get("creator_manifest_signing_prerequisites_ready") == true, "phase21 creator operator portal exposes manifest signing prerequisites")
	_expect(creator_portal.get("creator_manifest_signing_requires_external_key_paths") == true, "phase21 creator operator portal preserves external key path requirement")
	_expect(creator_portal.get("creator_manifest_signing_production_key_custody_required") == true, "phase21 creator operator portal preserves production key custody boundary")
	_expect(creator_portal.get("production_storage_upload_allowed") == false, "phase21 creator operator portal blocks production storage upload")
	_expect(creator_portal.get("executable_content_allowed") == false, "phase21 creator operator portal blocks executable content")
	_expect(creator_portal.get("proposal_preview_ready") == true, "phase21 creator operator portal exposes proposal preview readiness")
	_expect(creator_portal.get("creator_code_execution_allowed") == false, "phase21 creator operator portal blocks creator code execution")
	_expect(creator_portal.get("governance_transaction_submission_allowed") == false, "phase21 creator operator portal blocks live governance submission")
	_expect(creator_portal.get("official_rewards_allowed") == false, "phase21 creator operator portal blocks official rewards")
	_expect(creator_portal.get("external_requirements", []).has("moderation_legal_ip_review_required"), "phase21 creator operator portal records moderation and legal review requirement")
	_expect(creator_portal.get("checks", []).has("creator_manifest_signing_preview_bound"), "phase21 creator operator portal records manifest signing preview binding")
	_expect(creator_portal.get("warnings", []).has("creator_manifest_signing_requires_external_key_custody"), "phase21 creator operator portal preserves external signing custody warning")
	_expect(str(creator_portal.get("creator_portal_hash", "")).begins_with("sha256:"), "phase21 creator operator portal emits deterministic hash")
	var telemetry_dashboard: Dictionary = first.get("telemetry_admin_dashboard", {})
	_expect(telemetry_dashboard.get("schema_version") == "phase18.telemetry.admin_dashboard_view.v1", "phase21 gameplay flow exposes telemetry admin dashboard schema")
	_expect(telemetry_dashboard.get("authority") == "non_canonical_telemetry_admin_dashboard", "phase21 telemetry admin dashboard remains non-canonical")
	_expect(telemetry_dashboard.get("canonical_authority") == false, "phase21 telemetry admin dashboard cannot claim canonical authority")
	_expect(telemetry_dashboard.get("settlement_authority") == false, "phase21 telemetry admin dashboard cannot settle")
	_expect(telemetry_dashboard.get("production_telemetry_authority") == false, "phase21 telemetry admin dashboard cannot claim production telemetry authority")
	_expect(telemetry_dashboard.get("status") == "ready_for_local_admin_review", "phase21 telemetry admin dashboard is ready for local admin review")
	_expect(int(telemetry_dashboard.get("visible_group_count", 0)) == 1, "phase21 telemetry admin dashboard filters fixture groups by role and filter")
	_expect(int(telemetry_dashboard.get("hidden_group_count", 0)) == 1, "phase21 telemetry admin dashboard reports hidden crash groups")
	_expect(int(telemetry_dashboard.get("symbol_coverage", {}).get("uploaded_artifact_count", 0)) == 1, "phase21 telemetry admin dashboard counts uploaded symbol artifacts")
	_expect(int(telemetry_dashboard.get("symbol_coverage", {}).get("invalid_uploaded_symbol_hash_count", -1)) == 0, "phase21 telemetry admin dashboard rejects malformed uploaded symbol hashes")
	_expect(telemetry_dashboard.get("checks", []).has("admin_dashboard_symbol_artifact_hashes_strict"), "phase21 telemetry admin dashboard validates strict symbol artifact hashes")
	_expect(telemetry_dashboard.get("symbol_coverage", {}).get("missing_versions", []).is_empty(), "phase21 telemetry admin dashboard clears symbol coverage for visible groups")
	_expect(int(telemetry_dashboard.get("privacy_request_queue", {}).get("ready_count", 0)) == 1, "phase21 telemetry admin dashboard counts ready privacy requests")
	_expect(int(telemetry_dashboard.get("privacy_request_queue", {}).get("completed_count", 0)) == 1, "phase21 telemetry admin dashboard counts completed privacy requests")
	_expect(telemetry_dashboard.get("raw_messages_visible") == false, "phase21 telemetry admin dashboard hides raw messages")
	_expect(telemetry_dashboard.get("attachment_metadata_visible") == true, "phase21 telemetry admin dashboard keeps attachment metadata role-gated")
	_expect(str(telemetry_dashboard.get("dashboard_hash", "")).begins_with("sha256:"), "phase21 telemetry admin dashboard emits deterministic hash")
	var telemetry_ops: Dictionary = first.get("telemetry_operations_portal", {})
	_expect(telemetry_ops.get("schema_version") == "phase21.telemetry_operations_portal.v1", "phase21 gameplay flow exposes telemetry operations portal schema")
	_expect(telemetry_ops.get("authority") == "CLIENT_TELEMETRY_OPERATIONS_PORTAL_NOT_CANONICAL", "phase21 telemetry operations portal remains non-canonical")
	_expect(telemetry_ops.get("canonical_authority") == false, "phase21 telemetry operations portal cannot claim canonical authority")
	_expect(telemetry_ops.get("settlement_authority") == false, "phase21 telemetry operations portal cannot settle")
	_expect(telemetry_ops.get("production_telemetry_authority") == false, "phase21 telemetry operations portal cannot claim production telemetry authority")
	_expect(telemetry_ops.get("status") == "ready_for_local_telemetry_ops_review", "phase21 telemetry operations portal is ready for local review")
	_expect(telemetry_ops.get("request_type") == "export", "phase21 telemetry operations portal reports privacy export request type")
	_expect(int(telemetry_ops.get("matched_report_count", 0)) == 2, "phase21 telemetry operations portal counts matched privacy reports")
	_expect(int(telemetry_ops.get("export_entry_count", 0)) == 2, "phase21 telemetry operations portal counts local export entries")
	_expect(int(telemetry_ops.get("retention_raw_purge_candidate_count", 0)) == 1, "phase21 telemetry operations portal counts retention raw purge candidates")
	_expect(int(telemetry_ops.get("retention_group_expired_count", 0)) == 1, "phase21 telemetry operations portal counts expired grouped summaries")
	_expect(telemetry_ops.get("live_deletion_allowed") == false, "phase21 telemetry operations portal blocks live deletion")
	_expect(telemetry_ops.get("live_export_allowed") == false, "phase21 telemetry operations portal blocks live export")
	_expect(telemetry_ops.get("external_requirements", []).has("live_retention_job_execution_log"), "phase21 telemetry operations portal preserves live retention execution boundary")
	_expect(str(telemetry_ops.get("telemetry_operations_hash", "")).begins_with("sha256:"), "phase21 telemetry operations portal emits deterministic hash")
	var accessibility_matrix: Dictionary = first.get("accessibility_surface_matrix", {})
	_expect(accessibility_matrix.get("schema_version") == "phase21.accessibility_surface_matrix.v1", "phase21 accessibility matrix uses versioned schema")
	_expect(accessibility_matrix.get("authority") == "LOCAL_ACCESSIBILITY_SURFACE_MATRIX_NOT_CERTIFICATION", "phase21 accessibility matrix remains local evidence")
	_expect(accessibility_matrix.get("canonical_authority") == false, "phase21 accessibility matrix cannot claim canonical authority")
	_expect(accessibility_matrix.get("settlement_authority") == false, "phase21 accessibility matrix cannot settle")
	_expect(int(accessibility_matrix.get("surface_count", 0)) == 8, "phase21 accessibility matrix covers eight Godot UI surfaces")
	_expect(int(accessibility_matrix.get("control_count", 0)) >= 37, "phase21 accessibility matrix covers named controls across surfaces")
	_expect(accessibility_matrix.get("all_screen_reader_labels_ok") == true, "phase21 accessibility matrix verifies screen-reader labels")
	_expect(accessibility_matrix.get("all_controller_navigation_ok") == true, "phase21 accessibility matrix verifies controller navigation")
	_expect(accessibility_matrix.get("all_semantic_roles_ok") == true, "phase21 accessibility matrix verifies semantic roles")
	_expect(accessibility_matrix.get("all_non_authoritative") == true, "phase21 accessibility matrix preserves non-authority boundary")
	_expect(accessibility_matrix.get("certification_status") == "external_platform_accessibility_certification_required", "phase21 accessibility matrix keeps platform certification external")
	_expect(str(accessibility_matrix.get("matrix_hash", "")).begins_with("sha256:"), "phase21 accessibility matrix emits deterministic hash")
	var accessibility_surface_ids: Array[String] = []
	for surface in accessibility_matrix.get("surfaces", []):
		accessibility_surface_ids.append(str(surface.get("surface_id", "")))
		_expect(surface.get("screen_reader", {}).get("all_labels_non_empty") == true, "phase21 accessibility surface has non-empty screen-reader labels")
		_expect(surface.get("controller_navigation", {}).get("controller_navigation_ok") == true, "phase21 accessibility surface has controller navigation evidence")
		_expect(surface.get("semantic_roles_ok") == true, "phase21 accessibility surface has semantic roles")
		_expect(surface.get("canonical_authority") == false, "phase21 accessibility surface cannot claim canonical authority")
		_expect(surface.get("settlement_authority") == false, "phase21 accessibility surface cannot settle")
		_expect(str(surface.get("surface_hash", "")).begins_with("sha256:"), "phase21 accessibility surface emits deterministic hash")
	_expect(accessibility_surface_ids.has("phase09_gui_update_overlay"), "phase21 accessibility matrix covers Phase 09 GUI")
	_expect(accessibility_surface_ids.has("phase10_tactical_combat"), "phase21 accessibility matrix covers Phase 10 combat")
	_expect(accessibility_surface_ids.has("phase11_rpg_progression"), "phase21 accessibility matrix covers Phase 11 RPG")
	_expect(accessibility_surface_ids.has("phase12_world_map"), "phase21 accessibility matrix covers Phase 12 world")
	_expect(accessibility_surface_ids.has("phase14_visual_overlay"), "phase21 accessibility matrix covers Phase 14 visual")
	_expect(accessibility_surface_ids.has("phase17_creator_proposal"), "phase21 accessibility matrix covers Phase 17 creator")
	_expect(accessibility_surface_ids.has("phase21_gameplay_flow"), "phase21 accessibility matrix covers Phase 21 gameplay")
	_expect(accessibility_surface_ids.has("phase21_origin_production"), "phase21 accessibility matrix covers Phase 21 origin")
	var localization_catalog: Dictionary = first.get("localization_catalog", {})
	_expect(localization_catalog.get("schema_version") == "phase21.gameplay_flow.localization_catalog.v1", "phase21 gameplay flow exposes localization catalog schema")
	_expect(localization_catalog.get("authority") == "CLIENT_LOCALIZATION_CATALOG_NOT_CANONICAL", "phase21 localization catalog remains client-side and non-canonical")
	_expect(localization_catalog.get("locale") == "en_US", "phase21 localization catalog records locale")
	_expect(localization_catalog.get("all_required_keys_present") == true, "phase21 localization catalog covers every required scene key")
	_expect(localization_catalog.get("all_display_text_non_empty") == true, "phase21 localization catalog rejects empty display text")
	_expect(int(localization_catalog.get("required_key_count", 0)) >= 35, "phase21 localization catalog covers base, transport, and high-risk keys")
	_expect(localization_catalog.get("missing_keys", []).is_empty(), "phase21 localization catalog has no missing keys")
	_expect(localization_catalog.get("empty_keys", []).is_empty(), "phase21 localization catalog has no empty keys")
	_expect(str(localization_catalog.get("catalog_hash", "")).begins_with("sha256:"), "phase21 localization catalog emits deterministic hash")
	var localized_display_text: Array[String] = []
	for display_pair in localization_catalog.get("display_pairs", []):
		localized_display_text.append(str(display_pair.get("text", "")))
	_expect(localized_display_text.has("Frontier battle run"), "phase21 localization catalog includes title display text")
	_expect(localized_display_text.has("Settlement"), "phase21 localization catalog includes settlement navigation display text")
	_expect(localized_display_text.has("Package candidate"), "phase21 localization catalog includes settlement action display text")
	var production_content: Dictionary = first.get("production_content_manifest", {})
	_expect(production_content.get("schema_version") == "phase21.production_content_manifest_check.v1", "phase21 production content manifest uses versioned check schema")
	_expect(production_content.get("authority") == "CLIENT_PRODUCTION_CONTENT_MANIFEST_CHECK_NOT_CANONICAL", "phase21 production content manifest check remains non-canonical")
	_expect(production_content.get("canonical_authority") == false, "phase21 production content manifest cannot claim canonical authority")
	_expect(production_content.get("settlement_authority") == false, "phase21 production content manifest cannot settle")
	_expect(production_content.get("ok") == true, "phase21 production content manifest passes local validation")
	_expect(production_content.get("manifest_schema") == "phase21.gameplay_scene_content.v1", "phase21 production content manifest uses gameplay scene schema")
	_expect(production_content.get("manifest_id") == "phase21_integrated_gameplay_scene_content_20260605", "phase21 production content manifest exposes manifest id")
	_expect(production_content.get("asset_exists") == true, "phase21 production content manifest asset exists")
	_expect(production_content.get("asset_path") == "res://assets/phase21_frontier_panel.svg", "phase21 production content manifest references frontier panel asset")
	_expect(production_content.get("theme_family") == "frontier-tactical-production", "phase21 production content manifest exposes production theme family")
	_expect(production_content.get("theme_applied_to_controls") == true, "phase21 production content manifest is applied to live scene controls")
	_expect(int(production_content.get("applied_theme_control_count", 0)) >= 21, "phase21 production content manifest styles the integrated control set")
	_expect(production_content.get("focus_chain_ok") == true, "phase21 production content manifest wires focus navigation")
	_expect(production_content.get("focus_chain", []).has("WorldNavButton"), "phase21 production content manifest focus chain includes world navigation")
	_expect(production_content.get("focus_chain", []).has("VariantsSectionActionButton"), "phase21 production content manifest focus chain includes variant action")
	_expect(production_content.get("focus_chain", []).has("CreatorSectionActionButton"), "phase21 production content manifest focus chain includes creator action")
	_expect(production_content.get("focus_links", {}).get("schema_version") == "phase21.production_focus_link_report.v1", "phase21 production content manifest emits focus link report")
	_expect(production_content.get("focus_links_ok") == true, "phase21 production content manifest focus links resolve")
	_expect(int(production_content.get("focus_links", {}).get("link_count", 0)) >= 12, "phase21 production content manifest checks focus links for interactive controls")
	_expect(production_content.get("focus_links", {}).get("failed_links", []).is_empty(), "phase21 production content manifest has no failed focus links")
	_expect(str(production_content.get("focus_links", {}).get("focus_link_hash", "")).begins_with("sha256:"), "phase21 production content manifest emits deterministic focus link hash")
	_expect(production_content.get("action_bindings", {}).get("schema_version") == "phase21.production_control_action_bindings.v1", "phase21 production content manifest emits control action binding report")
	_expect(production_content.get("action_bindings_ok") == true, "phase21 production content manifest connects control actions")
	_expect(int(production_content.get("action_bindings", {}).get("binding_count", 0)) == 17, "phase21 production content manifest binds navigation action, transport, high-risk, creator, and telemetry controls")
	_expect(production_content.get("action_bindings", {}).get("failed_bindings", []).is_empty(), "phase21 production content manifest has no failed action bindings")
	_expect(str(production_content.get("action_bindings", {}).get("binding_hash", "")).begins_with("sha256:"), "phase21 production content manifest emits deterministic action binding hash")
	_expect(production_content.get("control_state", {}).get("schema_version") == "phase21.production_control_state.v1", "phase21 production content manifest emits control state report")
	_expect(production_content.get("control_state_ok") == true, "phase21 production content manifest reports ready control state")
	_expect(int(production_content.get("control_state", {}).get("active_nav_count", 0)) == 1, "phase21 production control state has exactly one active navigation target")
	_expect(production_content.get("control_state", {}).get("all_nav_ready") == true, "phase21 production control state marks navigation ready")
	_expect(production_content.get("control_state", {}).get("all_actions_ready") == true, "phase21 production control state marks section actions ready")
	_expect(production_content.get("control_state", {}).get("all_high_risk_ready") == true, "phase21 production control state marks high-risk controls ready")
	_expect(production_content.get("control_state", {}).get("transport_ready") == true, "phase21 production control state marks transport review ready")
	_expect(str(production_content.get("control_state", {}).get("state_hash", "")).begins_with("sha256:"), "phase21 production control state emits deterministic hash")
	_expect(production_content.get("trusted_record", {}).get("schema_version") == "phase21.production_manifest_trusted_record_check.v1", "phase21 production content manifest emits trusted-record report")
	_expect(production_content.get("trusted_record_ok") == true, "phase21 production content manifest trusted-record fixture verifies locally")
	_expect(production_content.get("trusted_record", {}).get("trust_root_id") == "local_non_production_test_root", "phase21 production content manifest uses local non-production trust root")
	_expect(production_content.get("trusted_record", {}).get("canonical_authority") == false, "phase21 production content trusted-record cannot claim canon authority")
	_expect(production_content.get("trusted_record", {}).get("settlement_authority") == false, "phase21 production content trusted-record cannot settle")
	_expect(production_content.get("trusted_record", {}).get("computed_payload_hash") == production_content.get("trusted_record", {}).get("signed_payload_hash"), "phase21 production content trusted-record payload hash matches")
	_expect(production_content.get("trusted_record", {}).get("checks", []).has("trusted_record_bundle_entry_matched"), "phase21 production content trusted-record matches the local trust bundle")
	_expect(str(production_content.get("trusted_record_hash", "")).begins_with("sha256:"), "phase21 production content trusted-record emits deterministic hash")
	_expect(str(production_content.get("manifest_application_hash", "")).begins_with("sha256:"), "phase21 production content manifest emits application hash")
	_expect(int(production_content.get("required_section_count", 0)) == 7, "phase21 production content manifest covers gameplay sections")
	_expect(int(production_content.get("required_control_count", 0)) >= 16, "phase21 production content manifest covers key controls")
	_expect(production_content.get("accessibility", {}).get("color_only_indicators_allowed") == false, "phase21 production content manifest rejects color-only indicators")
	_expect(int(production_content.get("accessibility", {}).get("minimum_touch_target_px", 0)) >= 44, "phase21 production content manifest keeps touch target minimum")
	_expect(production_content.get("contrast", {}).get("schema_version") == "phase21.production_scene_contrast_report.v1", "phase21 production content manifest emits contrast report")
	_expect(production_content.get("contrast", {}).get("all_required_contrast_ok") == true, "phase21 production content manifest passes required contrast checks")
	_expect(float(production_content.get("contrast", {}).get("minimum_contrast_ratio", 0.0)) >= 4.5, "phase21 production content manifest enforces minimum contrast ratio")
	_expect(int(production_content.get("contrast", {}).get("check_count", 0)) >= 5, "phase21 production content manifest checks production theme contrast pairs")
	_expect(production_content.get("contrast", {}).get("failed_checks", []).is_empty(), "phase21 production content manifest has no failed contrast checks")
	_expect(str(production_content.get("contrast", {}).get("contrast_hash", "")).begins_with("sha256:"), "phase21 production content manifest emits deterministic contrast hash")
	_expect(production_content.get("high_contrast", {}).get("schema_version") == "phase21.production_scene_high_contrast_report.v1", "phase21 production content manifest emits high-contrast report")
	_expect(production_content.get("high_contrast", {}).get("all_required_contrast_ok") == true, "phase21 production content manifest passes high-contrast checks")
	_expect(production_content.get("high_contrast", {}).get("style_tokens", {}).get("high_contrast_mode") == true, "phase21 production content manifest marks high-contrast mode")
	_expect(str(production_content.get("high_contrast", {}).get("style_tokens", {}).get("theme_family", "")).ends_with("-high-contrast"), "phase21 production content manifest exposes high-contrast theme family")
	_expect(production_content.get("high_contrast", {}).get("failed_checks", []).is_empty(), "phase21 production content manifest has no failed high-contrast checks")
	_expect(str(production_content.get("high_contrast", {}).get("high_contrast_hash", "")).begins_with("sha256:"), "phase21 production content manifest emits deterministic high-contrast hash")
	_expect(production_content.get("errors", []).is_empty(), "phase21 production content manifest has no local validation errors")
	_expect(str(production_content.get("manifest_hash", "")).begins_with("sha256:"), "phase21 production content manifest emits deterministic hash")
	var settlement_nav_button: Button = view.find_child("SettlementNavButton", true, false)
	_expect(settlement_nav_button != null, "phase21 production scene exposes settlement nav button node")
	settlement_nav_button.emit_signal("pressed")
	_expect(view.active_production_section == "settlement", "phase21 production nav button signal updates active section")
	_expect(settlement_nav_button.button_pressed == true, "phase21 production nav button signal marks settlement active")
	var world_nav_button: Button = view.find_child("WorldNavButton", true, false)
	_expect(world_nav_button != null and world_nav_button.button_pressed == false, "phase21 production nav button signal clears previous active section")
	_expect(str(settlement_nav_button.tooltip_text).contains("cannot mutate canon"), "phase21 production nav button tooltip preserves authority boundary")
	var variants_action_button: Button = view.find_child("VariantsSectionActionButton", true, false)
	_expect(variants_action_button != null, "phase21 production scene exposes variants action button node")
	_expect(variants_action_button.disabled == false, "phase21 production section action button remains enabled for local preview")
	_expect(str(variants_action_button.tooltip_text).contains("validator"), "phase21 production section action button tooltip preserves review boundary")
	var creator_nav_button: Button = view.find_child("CreatorNavButton", true, false)
	var creator_action_button: Button = view.find_child("CreatorSectionActionButton", true, false)
	_expect(creator_nav_button != null, "phase21 production scene exposes creator nav button node")
	_expect(creator_action_button != null, "phase21 production scene exposes creator action button node")
	_expect(str(creator_action_button.tooltip_text).contains("validator"), "phase21 creator action button tooltip preserves review boundary")
	var telemetry_nav_button: Button = view.find_child("TelemetryNavButton", true, false)
	var telemetry_action_button: Button = view.find_child("TelemetrySectionActionButton", true, false)
	_expect(telemetry_nav_button != null, "phase21 production scene exposes telemetry nav button node")
	_expect(telemetry_action_button != null, "phase21 production scene exposes telemetry action button node")
	_expect(str(telemetry_action_button.tooltip_text).contains("validator"), "phase21 telemetry action button tooltip preserves review boundary")
	var transport_label: Label = view.find_child("TransportStatusLabel", true, false)
	var transport_button: Button = view.find_child("TransportReviewButton", true, false)
	_expect(transport_label != null, "phase21 production scene exposes transport status label node")
	_expect(transport_button != null, "phase21 production scene exposes transport review button node")
	_expect(transport_button.disabled == false, "phase21 transport review button remains enabled for local evidence preview")
	_expect(str(transport_button.tooltip_text).contains("validator replay"), "phase21 transport review tooltip preserves validator replay boundary")
	var tampered_manifest: Dictionary = _read_repo_json("apps/godot-client/project/assets/phase21_gameplay_scene_manifest_20260605.json").duplicate(true)
	tampered_manifest["trusted_record"]["signature"] = "tampered-signature"
	var tampered_trusted_report: Dictionary = view._production_manifest_trusted_record_report(tampered_manifest)
	_expect(tampered_trusted_report.get("ok") == false, "phase21 production content manifest rejects trusted-record drift from the local trust bundle")
	_expect(tampered_trusted_report.get("errors", []).has("production_scene_manifest_trusted_record_bundle_entry_mismatch"), "phase21 production content manifest reports bundle-entry mismatch for trusted-record drift")
	var signal_log_start: int = view.production_action_log.size()
	variants_action_button.emit_signal("pressed")
	_expect(view.production_action_log.size() >= signal_log_start + 2, "phase21 production action button signal records navigation and action")
	_expect(view.production_action_log[view.production_action_log.size() - 1].get("event") == "section_action", "phase21 production action button signal records action event")
	_expect(view.production_action_log[view.production_action_log.size() - 1].get("section_id") == "variants", "phase21 production action button signal targets variants section")
	transport_button.emit_signal("pressed")
	_expect(view.production_action_log[view.production_action_log.size() - 1].get("event") == "transport_review", "phase21 transport review button signal records transport review event")
	_expect(view.production_action_log[view.production_action_log.size() - 1].get("accepted") == true, "phase21 transport review button packages local transport evidence")
	_expect(view.production_action_log[view.production_action_log.size() - 1].get("settlement_authority") == false, "phase21 transport review button cannot settle")
	var high_risk_confirm_button: Button = view.find_child("HighRiskConfirmButton", true, false)
	var high_risk_cancel_button: Button = view.find_child("HighRiskCancelButton", true, false)
	_expect(high_risk_confirm_button != null, "phase21 production scene exposes high-risk confirm button node")
	_expect(high_risk_cancel_button != null, "phase21 production scene exposes high-risk cancel button node")
	high_risk_confirm_button.emit_signal("pressed")
	_expect(view.production_action_log[view.production_action_log.size() - 1].get("event") == "high_risk_confirm", "phase21 high-risk confirm button signal records confirm event")
	_expect(view.production_action_log[view.production_action_log.size() - 1].get("accepted") == true, "phase21 high-risk confirm button signal confirms required warnings")
	high_risk_cancel_button.emit_signal("pressed")
	_expect(view.production_action_log[view.production_action_log.size() - 1].get("event") == "high_risk_cancel", "phase21 high-risk cancel button signal records cancel event")
	_expect(view.production_action_log[view.production_action_log.size() - 1].get("entry_allowed") == false, "phase21 high-risk cancel button signal blocks entry")
	var high_risk_confirmation: Dictionary = first.get("high_risk_confirmation", {})
	_expect(high_risk_confirmation.get("schema_version") == "phase21.high_risk_confirmation.v1", "phase21 gameplay flow exposes high-risk confirmation schema")
	_expect(high_risk_confirmation.get("session_type") == "lootable_arena", "phase21 gameplay flow defaults high-risk UX to lootable arena")
	_expect(high_risk_confirmation.get("requires_confirmation") == true, "phase21 gameplay high-risk UX requires confirmation")
	_expect(high_risk_confirmation.get("blocks_entry") == true, "phase21 gameplay high-risk UX blocks entry before confirmation")
	_expect(high_risk_confirmation.get("settlement_allowed") == false, "phase21 gameplay high-risk UX cannot allow settlement")
	_expect(high_risk_confirmation.get("required_confirmations", []).has("lootable_match"), "phase21 gameplay high-risk UX requires lootable confirmation")
	_expect(high_risk_confirmation.get("required_confirmations", []).has("at_risk_inventory"), "phase21 gameplay high-risk UX requires inventory confirmation")
	_expect(high_risk_confirmation.get("missing_confirmations", []).has("at_risk_inventory"), "phase21 gameplay high-risk UX exposes missing confirmation")
	_expect(high_risk_confirmation.get("named_controls", []).has("HighRiskConfirmButton"), "phase21 gameplay high-risk UX exposes named confirm button")
	_expect(high_risk_confirmation.get("named_controls", []).has("HighRiskCancelButton"), "phase21 gameplay high-risk UX exposes named cancel button")
	_expect(high_risk_confirmation.get("accessibility", {}).get("color_only_indicators_allowed") == false, "phase21 gameplay high-risk UX rejects color-only warnings")
	_expect(int(high_risk_confirmation.get("accessibility", {}).get("min_touch_target_px", 0)) >= 44, "phase21 gameplay high-risk UX keeps touch target minimum")
	_expect(str(high_risk_confirmation.get("confirmation_hash", "")).begins_with("sha256:"), "phase21 gameplay high-risk UX emits deterministic hash")
	var confirmed_lootable: Dictionary = view.build_high_risk_confirmation_flow("lootable_arena", ["lootable_match", "at_risk_inventory"])
	_expect(confirmed_lootable.get("blocks_entry") == false, "phase21 gameplay high-risk UX unblocks entry preview after confirmations")
	_expect(confirmed_lootable.get("entry_allowed_after_confirmation") == true, "phase21 gameplay high-risk UX records confirmed entry preview")
	_expect(confirmed_lootable.get("settlement_authority") == false, "phase21 gameplay confirmed high-risk UX still cannot settle")
	var confirmation_matrix: Dictionary = view.build_high_risk_confirmation_matrix()
	_expect(confirmation_matrix.get("schema_version") == "phase21.high_risk_confirmation_matrix.v1", "phase21 high-risk confirmation matrix uses versioned schema")
	_expect(int(confirmation_matrix.get("case_count", 0)) == 4, "phase21 high-risk confirmation matrix covers four high-risk session types")
	_expect(confirmation_matrix.get("all_blocked_before_confirmation") == true, "phase21 high-risk confirmation matrix blocks all high-risk sessions before confirmation")
	_expect(confirmation_matrix.get("all_allowed_after_confirmation") == true, "phase21 high-risk confirmation matrix allows entry previews after required confirmations")
	_expect(str(confirmation_matrix.get("matrix_hash", "")).begins_with("sha256:"), "phase21 high-risk confirmation matrix emits deterministic hash")
	var platform_profiles: Array = first.get("platform_smoke", {}).get("profiles", [])
	_expect(first.get("platform_smoke", {}).get("schema_version") == "phase21.platform_smoke.v1", "phase21 gameplay platform smoke uses versioned schema")
	_expect(int(first.get("platform_smoke", {}).get("profile_count", 0)) == 4, "phase21 gameplay platform smoke covers four platform profiles")
	_expect(first.get("platform_smoke", {}).get("all_profiles_ok") == true, "phase21 gameplay platform smoke passes every profile")
	_expect(first.get("platform_smoke", {}).get("all_input_modes_ok") == true, "phase21 gameplay platform smoke validates input modes")
	_expect(first.get("platform_smoke", {}).get("all_safe_areas_ok") == true, "phase21 gameplay platform smoke validates safe areas")
	_expect(str(first.get("platform_smoke", {}).get("platform_hash", "")).begins_with("sha256:"), "phase21 gameplay platform smoke emits deterministic hash")
	_expect(platform_profiles.size() == 4, "phase21 gameplay flow covers portrait mobile landscape mobile desktop web smoke profiles")
	var platform_names: Array[String] = []
	for profile in platform_profiles:
		platform_names.append(str(profile.get("profile", "")))
		_expect(profile.get("min_touch_target_ok") == true, "phase21 gameplay flow viewport profile keeps minimum touch target viable")
		_expect(profile.get("flow_summary_available") == true, "phase21 gameplay flow viewport smoke has flow summary")
		_expect(profile.get("safe_area_ok") == true, "phase21 gameplay flow viewport profile respects safe area")
		_expect(profile.get("input_modality_ok") == true, "phase21 gameplay flow viewport profile validates input modality")
		_expect(str(profile.get("profile_hash", "")).begins_with("sha256:"), "phase21 gameplay flow viewport profile emits deterministic hash")
	_expect(platform_names.has("mobile_portrait"), "phase21 gameplay platform smoke includes mobile portrait")
	_expect(platform_names.has("mobile_landscape"), "phase21 gameplay platform smoke includes mobile landscape")
	_expect(platform_names.has("desktop"), "phase21 gameplay platform smoke includes desktop")
	_expect(platform_names.has("web"), "phase21 gameplay platform smoke includes web")
	var layout_smoke: Dictionary = first.get("rendered_layout_smoke", {})
	_expect(layout_smoke.get("schema_version") == "phase21.rendered_layout_smoke.v1", "phase21 rendered layout smoke uses versioned schema")
	_expect(layout_smoke.get("authority") == "LOCAL_RENDERED_LAYOUT_SMOKE_NOT_CANONICAL", "phase21 rendered layout smoke is not canonical")
	_expect(layout_smoke.get("canonical_authority") == false, "phase21 rendered layout smoke cannot claim canonical authority")
	_expect(layout_smoke.get("settlement_authority") == false, "phase21 rendered layout smoke cannot settle")
	_expect(int(layout_smoke.get("profile_count", 0)) == 4, "phase21 rendered layout smoke covers portrait mobile landscape mobile desktop web profiles")
	_expect(layout_smoke.get("all_profiles_ok") == true, "phase21 rendered layout smoke passes every profile")
	_expect(layout_smoke.get("all_safe_areas_ok") == true, "phase21 rendered layout smoke passes safe-area checks")
	_expect(layout_smoke.get("all_compact_profiles_scroll") == true, "phase21 rendered layout smoke scrolls compact landscape profile")
	_expect(int(layout_smoke.get("text_scale_profile_count", 0)) == 4, "phase21 rendered layout smoke covers scaled text profiles")
	_expect(layout_smoke.get("all_text_scale_profiles_ok") == true, "phase21 rendered layout smoke passes scaled text profiles")
	_expect(str(layout_smoke.get("text_scale_hash", "")).begins_with("sha256:"), "phase21 rendered layout smoke emits scaled text hash")
	_expect(str(layout_smoke.get("layout_hash", "")).begins_with("sha256:"), "phase21 rendered layout smoke emits deterministic hash")
	var rendered_profile_names: Array[String] = []
	for rendered_profile in layout_smoke.get("profiles", []):
		rendered_profile_names.append(str(rendered_profile.get("profile", "")))
		_expect(rendered_profile.get("no_overlap") == true, "phase21 rendered layout smoke has no overlapping controls")
		_expect(rendered_profile.get("all_text_fits") == true, "phase21 rendered layout smoke fits text in controls")
		_expect(rendered_profile.get("all_touch_targets_ok") == true, "phase21 rendered layout smoke keeps touch targets viable")
		_expect(rendered_profile.get("all_within_viewport") == true, "phase21 rendered layout smoke keeps controls in viewport")
		_expect(rendered_profile.get("safe_area_ok") == true, "phase21 rendered layout smoke keeps controls inside safe area")
		_expect(rendered_profile.get("scrollable_layout") == true, "phase21 rendered layout smoke models scrollable production surface")
		_expect(int(rendered_profile.get("scroll_content_height", 0)) > int(rendered_profile.get("height", 0)), "phase21 rendered layout smoke records scroll content beyond viewport")
		_expect(int(rendered_profile.get("control_count", 0)) >= 20, "phase21 rendered layout smoke covers key integrated and production-section controls")
		var rendered_names: Array[String] = []
		var scroll_names: Array[String] = []
		for control in rendered_profile.get("controls", []):
			rendered_names.append(str(control.get("control_name", "")))
			if control.get("scroll_content") == true:
				scroll_names.append(str(control.get("control_name", "")))
		_expect(rendered_names.has("WorldNavButton"), "phase21 rendered layout smoke includes world navigation button")
		_expect(rendered_names.has("SettlementNavButton"), "phase21 rendered layout smoke includes settlement navigation button")
		_expect(rendered_names.has("VariantNavButton"), "phase21 rendered layout smoke includes variant navigation button")
		_expect(rendered_names.has("CreatorNavButton"), "phase21 rendered layout smoke includes creator navigation button")
		_expect(rendered_names.has("TelemetryNavButton"), "phase21 rendered layout smoke includes telemetry navigation button")
		_expect(rendered_names.has("WorldSectionActionButton"), "phase21 rendered layout smoke includes world section action button")
		_expect(rendered_names.has("SettlementSectionActionButton"), "phase21 rendered layout smoke includes settlement section action button")
		_expect(scroll_names.has("VariantsSectionActionButton"), "phase21 rendered layout smoke treats variant section action as scroll content")
		_expect(scroll_names.has("CreatorSectionActionButton"), "phase21 rendered layout smoke treats creator section action as scroll content")
		_expect(scroll_names.has("TelemetrySectionActionButton"), "phase21 rendered layout smoke treats telemetry section action as scroll content")
		_expect(rendered_names.has("HighRiskConfirmButton"), "phase21 rendered layout smoke includes high-risk confirm button")
		_expect(rendered_names.has("HighRiskCancelButton"), "phase21 rendered layout smoke includes high-risk cancel button")
		_expect(rendered_names.has("TransportStatusLabel"), "phase21 rendered layout smoke includes transport status label")
		_expect(rendered_names.has("TransportReviewButton"), "phase21 rendered layout smoke includes transport review button")
	for scaled_profile in layout_smoke.get("text_scale_profiles", []):
		_expect(float(scaled_profile.get("text_scale", 0.0)) >= 1.3, "phase21 rendered layout smoke scales accessibility text")
		_expect(scaled_profile.get("all_text_fits") == true, "phase21 rendered layout smoke fits scaled text")
		_expect(scaled_profile.get("all_touch_targets_ok") == true, "phase21 rendered layout smoke keeps scaled text touch targets viable")
		_expect(scaled_profile.get("scrollable_layout") == true, "phase21 rendered layout smoke keeps scaled text surfaces scrollable")
		_expect(str(scaled_profile.get("profile", "")).ends_with("_text_scale_130"), "phase21 rendered layout smoke names scaled text profiles")
	_expect(rendered_profile_names.has("mobile_landscape"), "phase21 rendered layout smoke includes mobile landscape")
	var negative_report: Dictionary = view.build_negative_flow_validation_report()
	_expect(negative_report.get("schema_version") == "phase21.gameplay_flow.negative_validation.v1", "phase21 negative gameplay validation uses versioned schema")
	_expect(negative_report.get("authority") == "CLIENT_NEGATIVE_FLOW_VALIDATION_NOT_CANONICAL", "phase21 negative gameplay validation is non-canonical")
	_expect(negative_report.get("canonical_authority") == false, "phase21 negative gameplay validation cannot claim canonical authority")
	_expect(negative_report.get("settlement_authority") == false, "phase21 negative gameplay validation cannot settle")
	_expect(negative_report.get("all_rejected") == true, "phase21 negative gameplay validation rejects all tamper cases")
	_expect(int(negative_report.get("rejected_count", 0)) == 4, "phase21 negative gameplay validation covers four rejection cases")
	_expect(negative_report.get("command_reordered", {}).get("accepted") == false, "phase21 negative gameplay validation rejects reordered commands")
	_expect(negative_report.get("command_reordered", {}).get("reason") == "command_order_mismatch", "phase21 negative gameplay validation identifies command order mismatch")
	_expect(negative_report.get("progression_tampered", {}).get("accepted") == false, "phase21 negative gameplay validation rejects tampered progression")
	_expect(negative_report.get("progression_tampered", {}).get("reason") == "progression_result_hash_mismatch", "phase21 negative gameplay validation identifies progression hash mismatch")
	_expect(negative_report.get("unsafe_settlement_request", {}).get("accepted") == false, "phase21 negative gameplay validation rejects unsafe settlement request")
	_expect(negative_report.get("unsafe_settlement_request", {}).get("reason") == "client_requested_canonical_settlement", "phase21 negative gameplay validation identifies unsafe settlement authority request")
	_expect(negative_report.get("world_handoff_mismatch", {}).get("accepted") == false, "phase21 negative gameplay validation rejects world handoff mismatch")
	_expect(negative_report.get("world_handoff_mismatch", {}).get("reason") == "world_handoff_hash_mismatch", "phase21 negative gameplay validation identifies world handoff mismatch")
	_expect(str(negative_report.get("report_hash", "")).begins_with("sha256:"), "phase21 negative gameplay validation emits deterministic report hash")
	view.free()

func _test_phase21_origin_production_pipeline_scene() -> void:
	var view = load("res://src/runtime/phase21_gameplay_flow_view_20260605.gd").new()
	var creation: Dictionary = view.origin_creation_snapshot()
	_expect(creation.get("schema_version") == "phase21.origin_character_creation_ui.v1", "phase21 origin creation UI uses versioned schema")
	_expect(creation.get("client_authority") == "ORIGIN_PREVIEW_NOT_CANONICAL", "phase21 origin creation UI is preview-only")
	_expect(creation.get("canonical_authority") == false, "phase21 origin creation UI cannot claim canon authority")
	_expect(creation.get("settlement_authority") == false, "phase21 origin creation UI cannot settle")
	_expect(creation.get("main_character_first") == true, "phase21 origin creation enforces main-character-first flow")
	_expect(creation.get("all_required_controls_present") == true, "phase21 origin creation exposes required Halls controls")
	_expect(creation.get("required_controls", []).has("HallsPrologueLabel"), "phase21 origin creation exposes Halls prologue label")
	_expect(creation.get("required_controls", []).has("MainSpeciesSelector"), "phase21 origin creation exposes species selector")
	_expect(int(creation.get("playable_species_count", 0)) >= 18, "phase21 origin creation loads all playable species")
	_expect(str(creation.get("origin_creation_hash", "")).begins_with("sha256:"), "phase21 origin creation emits deterministic hash")

	var human: Dictionary = view.resolve_origin_for_species("human_terran")
	_expect(human.get("ok") == true, "phase21 origin resolver resolves Human/Terran")
	_expect(human.get("resolved_world_id") == "earth_ancient_greece", "phase21 origin resolver sends Human/Terran to Ancient Greece")
	_expect(human.get("resolved_starting_area_id") == "earth_ancient_greece_asterion_polis", "phase21 origin resolver sends Human/Terran to Asterion Polis")
	_expect(human.get("can_apply_official_origin_locally") == false, "phase21 origin resolver cannot apply official origin locally")
	var pleiadian_missing: Dictionary = view.resolve_origin_for_species("pleiadian")
	_expect(pleiadian_missing.get("ok") == false, "phase21 origin resolver requires Pleiadian sub-origin")
	_expect(pleiadian_missing.get("errors", []).has("pleiadian_sub_origin_required"), "phase21 origin resolver reports missing Pleiadian sub-origin")
	var pleiadian_temmer: Dictionary = view.resolve_origin_for_species("pleiadian", {"sub_origin_world_id": "pleiades_temmer"})
	_expect(pleiadian_temmer.get("ok") == true, "phase21 origin resolver accepts Pleiadian Temmer sub-origin")
	_expect(pleiadian_temmer.get("resolved_starting_area_id") == "pleiades_temmer_temmer_vale", "phase21 origin resolver resolves Temmer Vale")
	var nephilim_missing: Dictionary = view.resolve_origin_for_species("nephilim")
	_expect(nephilim_missing.get("ok") == false, "phase21 origin resolver requires Nephilim branch")
	_expect(nephilim_missing.get("errors", []).has("nephilim_lineage_branch_required"), "phase21 origin resolver reports missing Nephilim branch")
	var fallen: Dictionary = view.resolve_origin_for_species("nephilim", {"lineage_branch": "fallen"})
	_expect(fallen.get("resolved_world_id") == "omega_ultimus", "phase21 origin resolver sends fallen Nephilim to Omega Ultimus")
	var starseed_missing: Dictionary = view.resolve_origin_for_species("starseed")
	_expect(starseed_missing.get("ok") == false, "phase21 origin resolver blocks Starseed without physical species")
	_expect(starseed_missing.get("errors", []).has("physical_species_required_for_starseed_overlay"), "phase21 origin resolver reports Starseed overlay rule")
	var starseed_human: Dictionary = view.resolve_origin_for_species("starseed", {"physical_species_id": "human_terran"})
	_expect(starseed_human.get("ok") == true, "phase21 origin resolver accepts Starseed overlay with physical species")
	_expect(starseed_human.get("resolved_world_id") == "earth_ancient_greece", "phase21 Starseed overlay does not override physical species world")

	var pipeline: Dictionary = view.origin_production_pipeline_snapshot()
	_expect(pipeline.get("schema_version") == "phase21.full_origin_pipeline.v1", "phase21 origin pipeline uses versioned schema")
	_expect(pipeline.get("client_authority") == "ORIGIN_TO_EXPORT_PIPELINE_PREVIEW_NOT_CANONICAL", "phase21 origin pipeline stays preview-only")
	_expect(pipeline.get("canonical_authority") == false, "phase21 origin pipeline cannot claim canonical authority")
	_expect(pipeline.get("settlement_authority") == false, "phase21 origin pipeline cannot settle")
	_expect(pipeline.get("all_origin_content_ok") == true, "phase21 origin pipeline validates all origin content")
	_expect(int(pipeline.get("starting_area_count", 0)) >= 17, "phase21 origin pipeline covers all starts plus Halls")
	_expect(int(pipeline.get("act_i_quest_count", 0)) >= 16, "phase21 origin pipeline covers Act I for all world starts")
	_expect(int(pipeline.get("act_i_progression_preview_count", 0)) >= 16, "phase21 origin pipeline covers Act I progression previews for all world starts")
	_expect(int(pipeline.get("act_i_progression_hashes", []).size()) >= 16, "phase21 origin pipeline emits Act I progression hashes")
	_expect(int(pipeline.get("local_law_count", 0)) >= 16, "phase21 origin pipeline covers local law for all world starts")
	_expect(int(pipeline.get("convergence_variant_count", 0)) >= 16, "phase21 origin pipeline covers Convergence variants")
	_expect(int(pipeline.get("parallax_destination_preview_count", 0)) >= 16, "phase21 origin pipeline covers Parallax Collider destination previews")
	_expect(int(pipeline.get("parallax_destination_hashes", []).size()) >= 16, "phase21 origin pipeline emits Parallax Collider destination hashes")
	_expect(int(pipeline.get("origin_start_renderer_count", 0)) >= 16, "phase21 origin pipeline covers reusable start renderers")
	_expect(int(pipeline.get("origin_start_renderer_hashes", []).size()) >= 16, "phase21 origin pipeline emits start renderer hashes")
	_expect(int(pipeline.get("origin_start_presentation_count", 0)) >= 16, "phase21 origin pipeline covers start presentation profiles")
	_expect(int(pipeline.get("origin_start_presentation_hashes", []).size()) >= 16, "phase21 origin pipeline emits start presentation hashes")
	_expect(int(pipeline.get("origin_encounter_chain_count", 0)) >= 16, "phase21 origin pipeline covers multi-stage encounter chains")
	_expect(int(pipeline.get("origin_encounter_chain_hashes", []).size()) >= 16, "phase21 origin pipeline emits encounter chain hashes")
	_expect(int(pipeline.get("species_resolution_count", 0)) >= 20, "phase21 origin pipeline covers branch and overlay species resolutions")
	_expect(pipeline.get("export_plumbing_only") == true, "phase21 origin pipeline marks export evidence as plumbing-only")
	_expect(pipeline.get("signed_platform_approval_external") == true, "phase21 origin pipeline keeps signing and platform approval external")
	_expect(str(pipeline.get("origin_pipeline_hash", "")).begins_with("sha256:"), "phase21 origin pipeline emits deterministic hash")

	var halls_area: Dictionary = view.starting_area_snapshot("halls_first_hall")
	_expect(halls_area.get("ok") == true, "phase21 origin starting area renders The First Hall")
	_expect(halls_area.get("rendered_by_reusable_scene") == true, "phase21 origin starting areas use reusable scene path")
	_expect(halls_area.get("spawn_anchors", {}).has("arrival"), "phase21 origin starting area has arrival anchor")
	_expect(halls_area.get("spawn_anchors", {}).has("mentor"), "phase21 origin starting area has mentor anchor")
	_expect(halls_area.get("spawn_anchors", {}).has("safe_return"), "phase21 origin starting area has safe return anchor")
	_expect(halls_area.get("spawn_anchors", {}).has("first_conflict"), "phase21 origin starting area has first conflict anchor")
	var asterion_quest: Dictionary = view.act_i_content_snapshot("earth_ancient_greece_asterion_polis")
	_expect(asterion_quest.get("ok") == true, "phase21 origin Act I content exists for Asterion Polis")
	_expect(asterion_quest.get("completion_flags", []).has("first_origin_arc_seed_complete"), "phase21 origin Act I carries completion milestone")
	_expect(asterion_quest.get("can_apply_rewards_locally") == false, "phase21 origin Act I cannot apply rewards locally")
	_expect(str(asterion_quest.get("quest_state_hash", "")).begins_with("sha256:"), "phase21 origin Act I emits deterministic quest hash")
	var partial_act_i_progression: Dictionary = view.act_i_progression_preview("earth_ancient_greece_asterion_polis", ["arrival_briefing", "mentor_contact"])
	_expect(partial_act_i_progression.get("schema_version") == "phase21.act_i_origin_progression_preview.v1", "phase21 origin Act I progression preview uses versioned schema")
	_expect(partial_act_i_progression.get("client_authority") == "ACT_I_ORIGIN_PROGRESSION_PREVIEW_NOT_CANONICAL", "phase21 origin Act I progression preview is non-canonical")
	_expect(partial_act_i_progression.get("canonical_authority") == false, "phase21 origin Act I progression preview cannot claim canon")
	_expect(partial_act_i_progression.get("settlement_authority") == false, "phase21 origin Act I progression preview cannot settle")
	_expect(partial_act_i_progression.get("all_required_objectives_complete_preview") == false, "phase21 origin Act I progression preview keeps partial objectives incomplete")
	_expect(partial_act_i_progression.get("missing_required_objectives", []).has("explore_origin_poi"), "phase21 origin Act I progression preview reports missing exploration")
	_expect(partial_act_i_progression.get("missing_required_objectives", []).has("resolve_first_conflict"), "phase21 origin Act I progression preview reports missing conflict")
	_expect(partial_act_i_progression.get("can_apply_xp_locally") == false, "phase21 origin Act I progression preview cannot apply XP")
	_expect(partial_act_i_progression.get("can_unlock_convergence_locally") == false, "phase21 origin Act I progression preview cannot unlock Convergence")
	var complete_act_i_progression: Dictionary = view.act_i_progression_preview("earth_ancient_greece_asterion_polis", ["arrival_briefing", "mentor_contact", "explore_origin_poi", "resolve_first_conflict"])
	_expect(complete_act_i_progression.get("all_required_objectives_complete_preview") == true, "phase21 origin Act I progression preview completes all required objectives")
	_expect(complete_act_i_progression.get("completion_flags_preview", []).has("first_origin_arc_seed_complete"), "phase21 origin Act I progression preview carries seed completion flag")
	_expect(complete_act_i_progression.get("first_origin_arc_seed_complete_preview") == true, "phase21 origin Act I progression preview marks first origin seed complete")
	_expect(complete_act_i_progression.get("convergence_gate_candidate") == true, "phase21 origin Act I progression preview marks Convergence gate candidate")
	_expect(complete_act_i_progression.get("validator_review_required_for_official_completion") == true, "phase21 origin Act I progression preview requires validator review")
	_expect(complete_act_i_progression.get("indexer_review_required_for_official_completion") == true, "phase21 origin Act I progression preview requires indexer review")
	_expect(complete_act_i_progression.get("can_apply_rewards_locally") == false, "phase21 origin Act I progression preview cannot apply rewards")
	_expect(complete_act_i_progression.get("can_apply_reputation_locally") == false, "phase21 origin Act I progression preview cannot apply reputation")
	_expect(complete_act_i_progression.get("can_apply_world_state_locally") == false, "phase21 origin Act I progression preview cannot apply world state")
	_expect(str(complete_act_i_progression.get("act_i_progression_hash", "")).begins_with("sha256:"), "phase21 origin Act I progression preview emits deterministic hash")
	var asterion_law: Dictionary = view.local_law_warning_snapshot("earth_ancient_greece_asterion_polis")
	_expect(asterion_law.get("ok") == true, "phase21 origin local law exists for Asterion Polis")
	_expect(asterion_law.get("protected_npc_warning_triggers") == true, "phase21 origin local law triggers protected NPC warnings")
	_expect(asterion_law.get("restricted_zone_warning_triggers") == true, "phase21 origin local law triggers restricted-zone warnings")
	_expect(asterion_law.get("high_risk_confirmation_required") == true, "phase21 origin local law integrates high-risk confirmation")
	_expect(asterion_law.get("reputation_changes_preview_only") == true, "phase21 origin local law keeps reputation preview-only")
	_expect(str(asterion_law.get("local_law_hash", "")).begins_with("sha256:"), "phase21 origin local law emits deterministic hash")
	var partial_renderer: Dictionary = view.origin_start_renderer_snapshot("earth_ancient_greece_asterion_polis", ["acknowledge_arrival", "speak_to_mentor"])
	_expect(partial_renderer.get("schema_version") == "phase21.origin_start_renderer.v1", "phase21 origin start renderer uses versioned schema")
	_expect(partial_renderer.get("client_authority") == "ORIGIN_START_RENDERER_PREVIEW_NOT_CANONICAL", "phase21 origin start renderer is preview-only")
	_expect(partial_renderer.get("canonical_authority") == false, "phase21 origin start renderer cannot claim canonical authority")
	_expect(partial_renderer.get("settlement_authority") == false, "phase21 origin start renderer cannot settle")
	_expect(partial_renderer.get("ok") == true, "phase21 origin start renderer loads Asterion start")
	_expect(partial_renderer.get("rendered_by_reusable_scene") == true, "phase21 origin start renderer uses reusable scene")
	_expect(partial_renderer.get("all_renderer_controls_present") == true, "phase21 origin start renderer exposes renderer controls")
	_expect(partial_renderer.get("rendered_controls", []).has("OriginStartMapGrid"), "phase21 origin start renderer exposes map grid")
	_expect(partial_renderer.get("rendered_controls", []).has("OriginStartConflictButton"), "phase21 origin start renderer exposes conflict control")
	_expect(partial_renderer.get("completed_step_ids", []).has("arrival_briefing"), "phase21 origin start renderer completes arrival action")
	_expect(partial_renderer.get("completed_step_ids", []).has("mentor_contact"), "phase21 origin start renderer completes mentor action")
	_expect(partial_renderer.get("pending_step_ids", []).has("resolve_first_conflict"), "phase21 origin start renderer keeps missing conflict pending")
	_expect(partial_renderer.get("encounter_resolved_preview") == false, "phase21 origin start renderer does not resolve encounter early")
	_expect(partial_renderer.get("can_apply_rewards_locally") == false, "phase21 origin start renderer cannot apply rewards locally")
	_expect(partial_renderer.get("can_apply_reputation_locally") == false, "phase21 origin start renderer cannot apply reputation locally")
	_expect(partial_renderer.get("can_apply_world_state_locally") == false, "phase21 origin start renderer cannot apply world state locally")
	var complete_renderer: Dictionary = view.origin_start_renderer_snapshot("earth_ancient_greece_asterion_polis", ["acknowledge_arrival", "speak_to_mentor", "inspect_safe_return", "resolve_tutorial_conflict", "guard", "basic_attack", "nonlethal_finish", "confirm_safe_return_anchor", "enter_restricted_zone"])
	_expect(complete_renderer.get("all_steps_complete_preview") == true, "phase21 origin start renderer completes tutorial preview")
	_expect(complete_renderer.get("encounter_ready") == true, "phase21 origin start renderer marks encounter ready")
	_expect(complete_renderer.get("encounter_resolved_preview") == true, "phase21 origin start renderer resolves scripted first conflict preview")
	_expect(complete_renderer.get("encounter_completion_state") == "tutorial_conflict_resolved_preview", "phase21 origin start renderer reports tutorial completion state")
	_expect(complete_renderer.get("warning_actions_previewed", []).has("enter_restricted_zone"), "phase21 origin start renderer previews local-law warning actions")
	_expect(complete_renderer.get("high_risk_confirmation_required") == true, "phase21 origin start renderer preserves high-risk confirmation")
	_expect(complete_renderer.get("requires_validator_review_for_official_completion") == true, "phase21 origin start renderer requires validator review for official completion")
	_expect(str(complete_renderer.get("origin_start_renderer_hash", "")).begins_with("sha256:"), "phase21 origin start renderer emits deterministic hash")
	var presentation: Dictionary = view.origin_start_presentation_snapshot("earth_ancient_greece_asterion_polis")
	_expect(presentation.get("schema_version") == "phase21.origin_start_presentation.v1", "phase21 origin presentation uses versioned schema")
	_expect(presentation.get("client_authority") == "ORIGIN_START_PRESENTATION_PREVIEW_NOT_CANONICAL", "phase21 origin presentation is preview-only")
	_expect(presentation.get("canonical_authority") == false, "phase21 origin presentation cannot claim canonical authority")
	_expect(presentation.get("settlement_authority") == false, "phase21 origin presentation cannot settle")
	_expect(presentation.get("ok") == true, "phase21 origin presentation loads Asterion profile")
	_expect(presentation.get("renderer_controls_present") == true, "phase21 origin presentation binds renderer controls")
	_expect(presentation.get("all_audio_cues_native") == true, "phase21 origin presentation uses native audio cue metadata")
	_expect(int(presentation.get("encounter_variant_count", 0)) >= 3, "phase21 origin presentation exposes encounter variants")
	_expect(int(presentation.get("audio_cue_count", 0)) >= 3, "phase21 origin presentation exposes audio cues")
	_expect(presentation.get("visual_composition", {}).get("tile_styles", []).size() >= 6, "phase21 origin presentation exposes tile styling")
	_expect(presentation.get("layout_profile", {}).get("focus_order", []).has("OriginStartConflictButton"), "phase21 origin presentation preserves conflict focus")
	_expect(presentation.get("production_review", {}).get("external_art_approval_required") == false, "phase21 origin presentation does not invent external art approval")
	_expect(presentation.get("can_apply_rewards_locally") == false, "phase21 origin presentation cannot apply rewards")
	_expect(presentation.get("can_apply_reputation_locally") == false, "phase21 origin presentation cannot apply reputation")
	_expect(presentation.get("can_apply_world_state_locally") == false, "phase21 origin presentation cannot apply world state")
	_expect(str(presentation.get("origin_start_presentation_hash", "")).begins_with("sha256:"), "phase21 origin presentation emits deterministic hash")
	var partial_encounter_chain: Dictionary = view.origin_encounter_chain_snapshot("earth_ancient_greece_asterion_polis", ["acknowledge_arrival", "speak_to_mentor"])
	_expect(partial_encounter_chain.get("schema_version") == "phase21.origin_encounter_chain.v1", "phase21 origin encounter chain uses versioned schema")
	_expect(partial_encounter_chain.get("client_authority") == "ORIGIN_ENCOUNTER_CHAIN_PREVIEW_NOT_CANONICAL", "phase21 origin encounter chain is preview-only")
	_expect(partial_encounter_chain.get("canonical_authority") == false, "phase21 origin encounter chain cannot claim canonical authority")
	_expect(partial_encounter_chain.get("settlement_authority") == false, "phase21 origin encounter chain cannot settle")
	_expect(partial_encounter_chain.get("reward_authority") == false, "phase21 origin encounter chain cannot grant rewards")
	_expect(partial_encounter_chain.get("ok") == true, "phase21 origin encounter chain loads Asterion chain")
	_expect(int(partial_encounter_chain.get("stage_count", 0)) >= 5, "phase21 origin encounter chain has multi-stage structure")
	_expect(int(partial_encounter_chain.get("completed_stage_count", 0)) == 2, "phase21 origin encounter chain tracks partial completion")
	_expect(int(partial_encounter_chain.get("beyond_first_conflict_stage_count", 0)) >= 1, "phase21 origin encounter chain includes post-conflict aftermath")
	_expect(int(partial_encounter_chain.get("high_risk_stage_count", 0)) >= 1, "phase21 origin encounter chain includes high-risk conflict stage")
	_expect(partial_encounter_chain.get("nonlethal_resolution_present") == true, "phase21 origin encounter chain includes nonlethal resolution")
	_expect(partial_encounter_chain.get("can_apply_rewards_locally") == false, "phase21 origin encounter chain cannot apply rewards")
	_expect(partial_encounter_chain.get("can_apply_reputation_locally") == false, "phase21 origin encounter chain cannot apply reputation")
	_expect(partial_encounter_chain.get("can_apply_world_state_locally") == false, "phase21 origin encounter chain cannot apply world state")
	var complete_encounter_chain: Dictionary = view.origin_encounter_chain_snapshot("earth_ancient_greece_asterion_polis", ["acknowledge_arrival", "speak_to_mentor", "inspect_safe_return", "resolve_tutorial_conflict", "guard", "basic_attack", "nonlethal_finish", "confirm_safe_return_anchor"])
	_expect(int(complete_encounter_chain.get("completed_stage_count", 0)) == int(complete_encounter_chain.get("stage_count", 0)), "phase21 origin encounter chain completes all scripted stages")
	_expect(complete_encounter_chain.get("validator_review_required_for_official_resolution") == true, "phase21 origin encounter chain requires validator review")
	_expect(complete_encounter_chain.get("indexer_review_required_for_official_resolution") == true, "phase21 origin encounter chain requires indexer review")
	_expect(complete_encounter_chain.get("stage_hashes", []).size() == complete_encounter_chain.get("stage_count"), "phase21 origin encounter chain emits one hash per stage")
	_expect(str(complete_encounter_chain.get("origin_encounter_chain_hash", "")).begins_with("sha256:"), "phase21 origin encounter chain emits deterministic hash")
	var locked_convergence: Dictionary = view.convergence_equation_snapshot("earth_ancient_greece")
	_expect(locked_convergence.get("collider_unlock_preview_state") == "locked", "phase21 Convergence Equation stays locked without gates")
	_expect(locked_convergence.get("missing_requirements", []).has("first_origin_world_main_arc_complete"), "phase21 Convergence Equation requires first origin arc")
	_expect(locked_convergence.get("missing_requirements", []).has("party_level_20"), "phase21 Convergence Equation requires level 20")
	var locked_destination: Dictionary = view.parallax_collider_destination_preview("earth_ancient_greece", "orbus_media")
	_expect(locked_destination.get("schema_version") == "phase21.parallax_collider_destination_preview.v1", "phase21 Parallax Collider destination preview uses versioned schema")
	_expect(locked_destination.get("client_authority") == "PARALLAX_COLLIDER_DESTINATION_PREVIEW_NOT_CANONICAL", "phase21 Parallax Collider destination preview is non-canonical")
	_expect(locked_destination.get("canonical_authority") == false, "phase21 Parallax Collider destination preview cannot claim canon")
	_expect(locked_destination.get("settlement_authority") == false, "phase21 Parallax Collider destination preview cannot settle")
	_expect(locked_destination.get("travel_authority") == false, "phase21 Parallax Collider destination preview cannot apply travel")
	_expect(locked_destination.get("destination_preview_accepted") == false, "phase21 Parallax Collider destination preview rejects locked collider")
	_expect(locked_destination.get("missing_requirements", []).has("convergence_eligible_or_unlocked"), "phase21 Parallax Collider destination preview requires eligible Convergence")
	var eligible_convergence: Dictionary = view.convergence_equation_snapshot("earth_ancient_greece", {"party_level": 20, "completion_flags": ["first_origin_world_main_arc_complete"], "danger_warning_acknowledged": true, "return_anchor_confirmed": true})
	_expect(eligible_convergence.get("collider_unlock_preview_state") == "eligible", "phase21 Convergence Equation becomes eligible after gates")
	_expect(eligible_convergence.get("can_apply_travel_unlock_locally") == false, "phase21 Convergence Equation cannot unlock travel locally")
	_expect(eligible_convergence.get("validator_review_required") == true, "phase21 Convergence Equation requires validator review")
	_expect(str(eligible_convergence.get("convergence_equation_hash", "")).begins_with("sha256:"), "phase21 Convergence Equation emits deterministic hash")
	var invalid_destination: Dictionary = view.parallax_collider_destination_preview("earth_ancient_greece", "alpha_primus", {"party_level": 20, "completion_flags": ["first_origin_world_main_arc_complete"], "danger_warning_acknowledged": true, "return_anchor_confirmed": true})
	_expect(invalid_destination.get("destination_preview_accepted") == false, "phase21 Parallax Collider destination preview rejects non-approved destination")
	_expect(invalid_destination.get("missing_requirements", []).has("destination_not_approved_for_origin:alpha_primus"), "phase21 Parallax Collider destination preview reports non-approved destination")
	var accepted_destination: Dictionary = view.parallax_collider_destination_preview("earth_ancient_greece", "orbus_media", {"party_level": 20, "completion_flags": ["first_origin_world_main_arc_complete"], "danger_warning_acknowledged": true, "return_anchor_confirmed": true})
	_expect(accepted_destination.get("destination_preview_accepted") == true, "phase21 Parallax Collider destination preview accepts approved destination after gates")
	_expect(accepted_destination.get("destination_starting_area_id") == "orbus_media_stonebriar_freehold", "phase21 Parallax Collider destination preview resolves destination start")
	_expect(accepted_destination.get("return_anchor_confirmed") == true, "phase21 Parallax Collider destination preview records return anchor confirmation")
	_expect(accepted_destination.get("danger_warning_acknowledged") == true, "phase21 Parallax Collider destination preview records danger acknowledgement")
	_expect(accepted_destination.get("validator_review_required") == true, "phase21 Parallax Collider destination preview requires validator review")
	_expect(accepted_destination.get("indexer_review_required") == true, "phase21 Parallax Collider destination preview requires indexer review")
	_expect(accepted_destination.get("on_chain_confirmation_required") == true, "phase21 Parallax Collider destination preview requires on-chain confirmation")
	_expect(accepted_destination.get("can_apply_travel_locally") == false, "phase21 Parallax Collider destination preview cannot apply travel locally")
	_expect(accepted_destination.get("can_apply_world_state_locally") == false, "phase21 Parallax Collider destination preview cannot apply world state locally")
	_expect(accepted_destination.get("can_settle_destination_locally") == false, "phase21 Parallax Collider destination preview cannot settle destination locally")
	_expect(str(accepted_destination.get("destination_handoff_hash", "")).begins_with("sha256:"), "phase21 Parallax Collider destination preview emits handoff hash")
	_expect(str(accepted_destination.get("parallax_destination_hash", "")).begins_with("sha256:"), "phase21 Parallax Collider destination preview emits deterministic hash")

	var default_flow: Dictionary = view.run_default_flow()
	_expect(default_flow.get("origin_production_pipeline", {}).get("all_origin_content_ok") == true, "phase21 default flow carries origin production pipeline")
	_expect(str(default_flow.get("origin_production_pipeline", {}).get("origin_pipeline_hash", "")).begins_with("sha256:"), "phase21 default flow carries origin pipeline hash")
	view.free()

func _test_phase21_canon_package_mirror_loading() -> void:
	var loader = load("res://src/runtime/Phase21CanonPackageMirrorLoader.gd").new()
	var mirrors := [
		{
			"mirror_id": "repo_dev_seed_package",
			"kind": "local_file",
			"repo_path": "content/canon-packages/dev/dev_seed_universe_package.json",
			"canonical_authority": false,
			"settlement_authority": false
		},
		{
			"mirror_id": "production_http_cdn_pending",
			"kind": "https",
			"uri": "https://example.invalid/frontierbattle/dev_seed_universe_package.json",
			"canonical_authority": false,
			"settlement_authority": false
		}
	]
	var snapshot: Dictionary = loader.mirror_loading_snapshot("content/manifests/dev_seed_manifest_phase06.json", mirrors)
	_expect(snapshot.get("schema_version") == "phase21.canon_package_mirror_loading.v1", "phase21 canon mirror loader emits schema version")
	_expect(snapshot.get("status") == "passed", "phase21 canon mirror loader verifies local package mirror")
	_expect(snapshot.get("canonical_authority") == false, "phase21 canon mirror loader has no canonical authority")
	_expect(snapshot.get("settlement_authority") == false, "phase21 canon mirror loader has no settlement authority")
	_expect(int(snapshot.get("verified_local_mirror_count", 0)) == 1, "phase21 canon mirror loader records verified local mirror")
	_expect(int(snapshot.get("planned_external_mirror_count", 0)) == 1, "phase21 canon mirror loader records planned external mirror")
	_expect(snapshot.get("checks", []).has("canon_package_loaded_from_verified_local_mirror"), "phase21 canon mirror loader loads verified local package")
	_expect(snapshot.get("checks", []).has("loaded_canon_package_species_present"), "phase21 canon mirror loader validates loaded species")
	_expect(snapshot.get("warnings", []).has("deployed_http_ipfs_arweave_cdn_mirrors_require_external_endpoint_evidence"), "phase21 canon mirror loader preserves deployed mirror boundary")
	_expect(str(snapshot.get("mirror_loading_hash", "")).begins_with("sha256:"), "phase21 canon mirror loader emits deterministic hash")
	var resource_snapshot: Dictionary = loader.mirror_loading_snapshot_from_resource(
		"res://assets/canon/dev_seed_manifest_phase06.json",
		[
			{
				"mirror_id": "packaged_dev_seed_package",
				"kind": "project_resource",
				"resource_path": "res://assets/canon/dev_seed_universe_package.json",
				"canonical_authority": false,
				"settlement_authority": false
			}
		]
	)
	_expect(resource_snapshot.get("status") == "passed", "phase21 canon mirror loader verifies packaged project resource")
	_expect(int(resource_snapshot.get("verified_project_resource_mirror_count", 0)) == 1, "phase21 canon mirror loader records packaged resource mirror")
	_expect(resource_snapshot.get("checks", []).has("project_resource_mirror_hash_verified:packaged_dev_seed_package"), "phase21 canon mirror loader hashes packaged resource mirror")
	_expect(resource_snapshot.get("release_approval_authority") == false, "phase21 packaged canon mirror does not claim release approval")
	var unsafe_mirrors := [
		{
			"mirror_id": "unsafe_authority_mirror",
			"kind": "local_file",
			"repo_path": "content/canon-packages/dev/dev_seed_universe_package.json",
			"canonical_authority": true,
			"settlement_authority": true
		}
	]
	var blocked: Dictionary = loader.mirror_loading_snapshot("content/manifests/dev_seed_manifest_phase06.json", unsafe_mirrors)
	_expect(blocked.get("status") == "blocked", "phase21 canon mirror loader blocks authority-claiming mirrors")
	_expect(blocked.get("blockers", []).has("mirror_claims_canonical_authority:unsafe_authority_mirror"), "phase21 canon mirror loader reports canonical authority blocker")
	_expect(blocked.get("blockers", []).has("mirror_claims_settlement_authority:unsafe_authority_mirror"), "phase21 canon mirror loader reports settlement authority blocker")

func _test_phase21_indexer_api_adapter_handoff() -> void:
	var adapter = load("res://src/adapters/Phase21IndexerApiAdapter.gd").new()
	adapter.configure({"base_url": "https://operator:secret@indexer.example.invalid"})
	var handoff: Dictionary = adapter.build_phase21_client_readiness_handoff({
		"chain_id": 84532,
		"zone_id": "frontier_pass",
		"account": "0x1111111111111111111111111111111111111111",
		"title_id": "0x" + "7".repeat(64)
	})
	_expect(handoff.get("schema_version") == "phase21.client_indexer_readiness_handoff.v1", "phase21 indexer adapter emits versioned handoff")
	_expect(handoff.get("authority") == "CLIENT_INDEXER_API_ADAPTER_NOT_CANONICAL", "phase21 indexer adapter stays non-canonical")
	_expect(handoff.get("canonical_authority") == false, "phase21 indexer adapter cannot claim canonical authority")
	_expect(handoff.get("settlement_authority") == false, "phase21 indexer adapter cannot settle")
	_expect(handoff.get("base_url_redacted") == "https://<redacted>@indexer.example.invalid", "phase21 indexer adapter redacts credentialed endpoint")
	_expect(int(handoff.get("request_count", 0)) == 8, "phase21 indexer adapter prepares required read requests")
	_expect(handoff.get("checks", []).has("phase13_governance_sync_request_prepared"), "phase21 indexer adapter prepares governance sync requests")
	_expect(handoff.get("checks", []).has("phase13_governance_proposal_request_prepared"), "phase21 indexer adapter prepares governance proposal requests")
	_expect(handoff.get("checks", []).has("phase13_governance_votes_request_prepared"), "phase21 indexer adapter prepares governance votes requests")
	_expect(handoff.get("checks", []).has("governance_sync_non_canonical_authority_valid"), "phase21 indexer adapter validates governance sync authority")
	_expect(handoff.get("checks", []).has("governance_proposal_non_canonical_authority_valid"), "phase21 indexer adapter validates governance proposal authority")
	_expect(handoff.get("checks", []).has("governance_votes_non_canonical_authority_valid"), "phase21 indexer adapter validates governance votes authority")
	_expect(handoff.get("all_required_endpoints_prepared") == true, "phase21 indexer adapter marks read endpoints prepared")
	_expect(handoff.get("all_responses_non_canonical") == true, "phase21 indexer adapter validates mirror authority")
	_expect(handoff.get("client_can_apply_canonical_changes") == false, "phase21 indexer adapter blocks client canonical application")
	_expect(handoff.get("requires_deployed_indexer_for_production") == true, "phase21 indexer adapter preserves deployed-indexer evidence boundary")
	_expect(str(handoff.get("handoff_hash", "")).begins_with("sha256:"), "phase21 indexer adapter emits deterministic hash")
	var credentialed_plan: Dictionary = handoff.get("http_request_plan", {})
	_expect(credentialed_plan.get("schema_version") == "phase21.client_indexer_http_request_batch.v1", "phase21 indexer adapter emits HTTP request plan schema")
	_expect(credentialed_plan.get("status") == "blocked", "phase21 indexer adapter blocks credentialed executable URLs")
	_expect(credentialed_plan.get("canonical_authority") == false, "phase21 indexer HTTP request plan cannot claim canonical authority")
	_expect(credentialed_plan.get("settlement_authority") == false, "phase21 indexer HTTP request plan cannot settle")
	_expect(int(credentialed_plan.get("request_count", 0)) == 8, "phase21 indexer HTTP request plan covers required reads")
	_expect(int(credentialed_plan.get("executable_request_count", 0)) == 0, "phase21 indexer HTTP request plan with credentialed URL exposes no executable requests")
	_expect(credentialed_plan.get("blockers", []).has("phase08_verified_canon_sync_http_request_credentialed_base_url_blocked"), "phase21 indexer HTTP request plan reports credential blocker")
	var local_adapter = load("res://src/adapters/Phase21IndexerApiAdapter.gd").new()
	local_adapter.configure({"base_url": "http://127.0.0.1:8788"})
	var local_handoff: Dictionary = local_adapter.build_phase21_client_readiness_handoff({
		"chain_id": 84532,
		"zone_id": "frontier_pass",
		"account": "0x1111111111111111111111111111111111111111",
		"title_id": "0x" + "7".repeat(64)
	})
	var local_plan: Dictionary = local_handoff.get("http_request_plan", {})
	_expect(local_plan.get("status") == "ready", "phase21 indexer HTTP request plan is executable for local endpoint")
	_expect(local_plan.get("all_requests_safe_for_execution") == true, "phase21 indexer HTTP request plan marks local requests safe")
	_expect(int(local_plan.get("executable_request_count", 0)) == 8, "phase21 indexer HTTP request plan exposes all local endpoint requests")
	_expect(local_plan.get("checks", []).has("phase21_indexer_http_request_batch_ready"), "phase21 indexer HTTP request plan emits ready check")
	_expect(str(local_plan.get("request_batch_hash", "")).begins_with("sha256:"), "phase21 indexer HTTP request plan emits deterministic hash")
	for planned_request in local_plan.get("requests", []):
		_expect(planned_request.get("method") == "POST", "phase21 indexer HTTP request plan uses POST")
		_expect(str(planned_request.get("url", "")).begins_with("http://127.0.0.1:8788/"), "phase21 indexer HTTP request plan builds executable local URL")
		_expect(planned_request.get("headers", []).has("Content-Type: application/json"), "phase21 indexer HTTP request plan includes JSON content header")
		_expect(str(planned_request.get("body_hash", "")).begins_with("sha256:"), "phase21 indexer HTTP request plan hashes request body")
	var http_client = load("res://src/adapters/Phase21IndexerHttpClient.gd").new()
	http_client.configure({"base_url": "http://127.0.0.1:8788"})
	var execution_plan: Dictionary = http_client.build_read_execution_plan({
		"chain_id": 84532,
		"zone_id": "frontier_pass",
		"account": "0x1111111111111111111111111111111111111111",
		"title_id": "0x" + "7".repeat(64)
	})
	_expect(execution_plan.get("schema_version") == "phase21.client_indexer_http_execution_plan.v1", "phase21 indexer HTTP client emits execution plan")
	_expect(execution_plan.get("ready_for_http_request_execution") == true, "phase21 indexer HTTP client marks local execution plan ready")
	_expect(int(execution_plan.get("executable_request_count", 0)) == 8, "phase21 indexer HTTP client covers eight executable reads")
	_expect(str(execution_plan.get("execution_plan_hash", "")).begins_with("sha256:"), "phase21 indexer HTTP client emits execution plan hash")
	var execution_result: Dictionary = http_client.complete_with_http_results(
		execution_plan,
		http_client.adapter.build_simulated_http_results({
			"chain_id": 84532,
			"account": "0x1111111111111111111111111111111111111111",
			"title_id": "0x" + "7".repeat(64)
		})
	)
	_expect(execution_result.get("schema_version") == "phase21.client_indexer_http_execution_result.v1", "phase21 indexer HTTP client emits execution result")
	_expect(execution_result.get("all_http_responses_ok") == true, "phase21 indexer HTTP client validates completed HTTP responses")
	_expect(execution_result.get("all_responses_non_canonical") == true, "phase21 indexer HTTP client preserves non-canonical response boundary")
	_expect(execution_result.get("client_can_apply_canonical_changes") == false, "phase21 indexer HTTP client cannot apply canonical changes")
	_expect(str(execution_result.get("execution_result_hash", "")).begins_with("sha256:"), "phase21 indexer HTTP client emits execution result hash")
	var blocked_http_client = load("res://src/adapters/Phase21IndexerHttpClient.gd").new()
	blocked_http_client.configure({"base_url": "https://operator:secret@indexer.example.invalid"})
	var blocked_execution_plan: Dictionary = blocked_http_client.build_read_execution_plan({})
	_expect(blocked_execution_plan.get("ready_for_http_request_execution") == false, "phase21 indexer HTTP client blocks credentialed execution plan")
	_expect(blocked_execution_plan.get("blockers", []).has("phase08_verified_canon_sync_http_request_credentialed_base_url_blocked"), "phase21 indexer HTTP client reports credentialed execution blocker")
	http_client.free()
	blocked_http_client.free()
	var http_validation: Dictionary = adapter.validate_http_response_batch(
		handoff.get("requests", []),
		adapter.build_simulated_http_results({
			"chain_id": 84532,
			"account": "0x1111111111111111111111111111111111111111",
			"title_id": "0x" + "7".repeat(64)
		})
	)
	_expect(http_validation.get("schema_version") == "phase21.client_indexer_http_response_batch.v1", "phase21 indexer adapter validates HTTP response batches")
	_expect(http_validation.get("all_http_responses_ok") == true, "phase21 indexer adapter accepts complete HTTP 200 JSON responses")
	_expect(http_validation.get("all_responses_non_canonical") == true, "phase21 indexer adapter verifies HTTP response authority")
	_expect(http_validation.get("client_can_apply_canonical_changes") == false, "phase21 indexer HTTP validation cannot apply canonical changes")
	_expect(str(http_validation.get("response_batch_hash", "")).begins_with("sha256:"), "phase21 indexer HTTP validation emits deterministic hash")
	var unsafe_http: Dictionary = adapter.build_simulated_http_results()
	unsafe_http["phase21_settlement_sync"] = {
		"status_code": 200,
		"body_text": "{\"authority\":\"canonical_chain\",\"canonicalAuthority\":true}"
	}
	var unsafe_http_validation: Dictionary = adapter.validate_http_response_batch(handoff.get("requests", []), unsafe_http)
	_expect(unsafe_http_validation.get("all_http_responses_ok") == false, "phase21 indexer adapter rejects unsafe HTTP authority")
	_expect(unsafe_http_validation.get("blockers", []).has("settlement_sync_claims_canonical_authority"), "phase21 indexer adapter reports unsafe HTTP canonical authority")
	var malformed_http: Dictionary = adapter.build_simulated_http_results()
	malformed_http["phase21_title_get"] = {"status_code": 503, "body_text": "[]"}
	var malformed_validation: Dictionary = adapter.validate_http_response_batch(handoff.get("requests", []), malformed_http)
	_expect(malformed_validation.get("blockers", []).has("phase21_title_get_http_status_not_200:503"), "phase21 indexer adapter reports HTTP status blockers")
	_expect(malformed_validation.get("blockers", []).has("phase21_title_get_http_body_not_json_object"), "phase21 indexer adapter reports malformed JSON blockers")
	var transport_failed_http: Dictionary = adapter.build_simulated_http_results()
	transport_failed_http["phase21_economy_balance"]["result"] = HTTPRequest.RESULT_CANT_CONNECT
	var transport_failed_validation: Dictionary = adapter.validate_http_response_batch(handoff.get("requests", []), transport_failed_http)
	_expect(transport_failed_validation.get("all_http_responses_ok") == false, "phase21 indexer adapter rejects failed HTTP transport results")
	var transport_blocker_found := false
	for blocker in transport_failed_validation.get("blockers", []):
		if str(blocker).begins_with("phase21_economy_balance_http_transport_not_success:"):
			transport_blocker_found = true
	_expect(transport_blocker_found, "phase21 indexer adapter reports transport result blockers")
	var unsafe_validation: Dictionary = adapter.validate_indexer_responses({
		"canon_sync": {"authority": "canonical_chain", "canonicalAuthority": true}
	})
	_expect(unsafe_validation.get("all_responses_non_canonical") == false, "phase21 indexer adapter rejects unsafe response authority")
	_expect(unsafe_validation.get("blockers", []).has("canon_sync_claims_canonical_authority"), "phase21 indexer adapter reports canonical authority claims")
	_expect(unsafe_validation.get("blockers", []).has("settlement_sync_response_missing"), "phase21 indexer adapter reports missing required endpoints")
	var unsafe_governance_validation: Dictionary = adapter.validate_indexer_responses({
		"canon_sync": {"authority": "non_canonical_indexer_api", "canonicalAuthority": false},
		"settlement_sync": {"authority": "non_canonical_settlement_indexer_api", "canonicalAuthority": false},
		"economy_balance": {"authority": "non_canonical_settlement_indexer_api", "canonicalAuthority": false},
		"title_get": {"authority": "non_canonical_title_indexer_api", "canonicalAuthority": false},
		"titles_by_owner": {"authority": "non_canonical_title_indexer_api", "canonicalAuthority": false},
		"governance_sync": {"authority": "non_canonical_governance_indexer_api", "canonicalAuthority": false, "activationAuthority": true},
		"governance_proposal": {"authority": "non_canonical_governance_indexer_api", "canonicalAuthority": false, "activationAuthority": false},
		"governance_votes": {"authority": "non_canonical_governance_indexer_api", "canonicalAuthority": false, "activationAuthority": false}
	})
	_expect(unsafe_governance_validation.get("all_responses_non_canonical") == false, "phase21 indexer adapter rejects governance activation authority")
	_expect(unsafe_governance_validation.get("blockers", []).has("governance_sync_claims_activation_authority"), "phase21 indexer adapter reports governance activation authority claims")

func _test_phase21_integrated_gameplay_boot_route_smoke() -> void:
	var bootstrap = load("res://src/bootstrap/Main.gd").new()
	bootstrap.name = "Main"
	bootstrap._ready()
	var smoke: Dictionary = bootstrap.phase21_boot_route_smoke_snapshot()
	_expect(smoke.get("schema_version") == "phase21.boot_route_export_smoke.v1", "phase21 boot route smoke uses versioned schema")
	_expect(smoke.get("authority") == "LOCAL_BOOT_ROUTE_EXPORT_SMOKE_NOT_CANONICAL", "phase21 boot route smoke is non-canonical")
	_expect(smoke.get("canonical_authority") == false, "phase21 boot route smoke cannot claim canonical authority")
	_expect(smoke.get("settlement_authority") == false, "phase21 boot route smoke cannot settle")
	_expect(smoke.get("ok") == true, "phase21 boot route smoke passes local route checks")
	_expect(smoke.get("main_scene") == "res://scenes/bootstrap.tscn", "phase21 boot route smoke points at bootstrap main scene")
	_expect(smoke.get("integrated_flow_node") == "Phase21GameplayFlowView", "phase21 boot route smoke mounts integrated flow node")
	_expect(smoke.get("integrated_flow_resource") == "res://src/runtime/phase21_gameplay_flow_view_20260605.gd", "phase21 boot route smoke exposes integrated flow resource")
	_expect(smoke.get("export_filter_all_resources") == true, "phase21 boot route smoke detects all-resources export packaging")
	_expect(smoke.get("main_scene_wired") == true, "phase21 boot route smoke detects project main scene route")
	_expect(smoke.get("mobile_desktop_web_layout_ok") == true, "phase21 boot route smoke carries rendered layout pass")
	_expect(smoke.get("scrollable_layout_profiles_ok") == true, "phase21 boot route smoke carries scrollable layout export pass")
	_expect(smoke.get("platform_safe_areas_ok") == true, "phase21 boot route smoke carries platform safe-area pass")
	_expect(smoke.get("platform_input_modes_ok") == true, "phase21 boot route smoke carries platform input-mode pass")
	_expect(smoke.get("production_content_manifest_ok") == true, "phase21 boot route smoke carries production content manifest pass")
	_expect(smoke.get("production_content_asset_exists") == true, "phase21 boot route smoke carries production content asset proof")
	_expect(smoke.get("packaged_canon_mirror_export_ready") == true, "phase21 boot route smoke carries packaged canon mirror readiness")
	_expect(smoke.get("packaged_canon_mirror_status") == "passed", "phase21 boot route smoke verifies packaged canon mirror")
	_expect(smoke.get("packaged_canon_mirror_non_canonical") == true, "phase21 boot route smoke keeps packaged canon mirror non-canonical")
	_expect(smoke.get("packaged_canon_mirror_non_settlement") == true, "phase21 boot route smoke keeps packaged canon mirror non-settlement")
	_expect(int(smoke.get("packaged_canon_verified_resource_count", 0)) == 1, "phase21 boot route smoke carries verified packaged canon resource count")
	_expect(smoke.get("indexer_readiness_handoff_non_canonical") == true, "phase21 boot route smoke carries non-canonical indexer handoff proof")
	_expect(smoke.get("indexer_http_responses_non_canonical") == true, "phase21 boot route smoke carries non-canonical HTTP response proof")
	_expect(int(smoke.get("indexer_readiness_handoff_endpoint_count", 0)) == 8, "phase21 boot route smoke carries required indexer endpoint count")
	_expect(int(smoke.get("production_navigation_route_count", 0)) == 7, "phase21 boot route smoke carries production navigation routes")
	_expect(int(smoke.get("production_scene_section_count", 0)) == 7, "phase21 boot route smoke carries production scene sections")
	_expect(int(smoke.get("settlement_variant_case_count", 0)) == 4, "phase21 boot route smoke carries settlement variant handoffs")
	_expect(int(smoke.get("platform_profile_count", 0)) == 4, "phase21 boot route smoke carries portrait landscape desktop web platform matrix")
	_expect(str(smoke.get("flow_hash", "")).begins_with("sha256:"), "phase21 boot route smoke emits flow hash")
	_expect(str(smoke.get("production_navigation_hash", "")).begins_with("sha256:"), "phase21 boot route smoke emits production navigation hash")
	_expect(str(smoke.get("production_scene_hash", "")).begins_with("sha256:"), "phase21 boot route smoke emits production scene hash")
	_expect(str(smoke.get("production_content_manifest_hash", "")).begins_with("sha256:"), "phase21 boot route smoke emits production content manifest hash")
	_expect(str(smoke.get("packaged_canon_mirror_hash", "")).begins_with("sha256:"), "phase21 boot route smoke emits packaged canon mirror hash")
	_expect(str(smoke.get("indexer_readiness_handoff_hash", "")).begins_with("sha256:"), "phase21 boot route smoke emits indexer handoff hash")
	_expect(str(smoke.get("indexer_http_response_validation_hash", "")).begins_with("sha256:"), "phase21 boot route smoke emits indexer HTTP validation hash")
	_expect(smoke.get("production_content_asset_path") == "res://assets/phase21_frontier_panel.svg", "phase21 boot route smoke carries production content asset path")
	_expect(smoke.get("packaged_canon_manifest_path") == "res://assets/canon/dev_seed_manifest_phase06.json", "phase21 boot route smoke carries packaged canon manifest path")
	_expect(smoke.get("packaged_canon_package_path") == "res://assets/canon/dev_seed_universe_package.json", "phase21 boot route smoke carries packaged canon package path")
	_expect(str(smoke.get("settlement_variant_matrix_hash", "")).begins_with("sha256:"), "phase21 boot route smoke emits settlement variant matrix hash")
	_expect(str(smoke.get("layout_hash", "")).begins_with("sha256:"), "phase21 boot route smoke emits layout hash")
	_expect(str(smoke.get("platform_hash", "")).begins_with("sha256:"), "phase21 boot route smoke emits platform hash")
	_expect(smoke.get("checks", []).has("phase21_integrated_flow_mounted"), "phase21 boot route smoke checks integrated flow mount")
	_expect(smoke.get("checks", []).has("phase21_production_navigation_export_ready"), "phase21 boot route smoke checks production navigation export readiness")
	_expect(smoke.get("checks", []).has("phase21_production_scene_sections_export_ready"), "phase21 boot route smoke checks production scene section export readiness")
	_expect(smoke.get("checks", []).has("phase21_settlement_variant_handoffs_export_ready"), "phase21 boot route smoke checks settlement variant export readiness")
	_expect(smoke.get("checks", []).has("phase21_scrollable_mobile_desktop_web_layout_export_ready"), "phase21 boot route smoke checks scrollable platform layout readiness")
	_expect(smoke.get("checks", []).has("phase21_platform_safe_area_input_matrix_export_ready"), "phase21 boot route smoke checks platform safe-area input matrix")
	_expect(smoke.get("checks", []).has("phase21_production_content_manifest_export_ready"), "phase21 boot route smoke checks production content manifest export readiness")
	_expect(smoke.get("checks", []).has("phase21_packaged_canon_mirror_export_ready"), "phase21 boot route smoke checks packaged canon mirror export readiness")
	_expect(smoke.get("checks", []).has("phase21_indexer_readiness_handoff_export_ready"), "phase21 boot route smoke checks indexer handoff export readiness")
	_expect(smoke.get("blockers", []).is_empty(), "phase21 boot route smoke has no local blockers")
	bootstrap.free()

func _test_phase14_visual_debug_overlay_scene() -> void:
	var view = load("res://src/visual/phase14_visual_debug_overlay_20260521.gd").new()
	var manifest := _read_repo_json("content/visual-fixtures/dev_visual_style_manifest_phase14_20260521.json")
	var summary: Dictionary = view.load_visual_manifest(manifest)
	_expect(summary.get("ok") == true, "phase14 visual overlay validates dev visual manifest")
	_expect(summary.get("presentation_only") == true, "phase14 visual overlay preserves presentation-only boundary")
	_expect(summary.get("canonical_authority") == false, "phase14 visual overlay is not canonical authority")
	_expect(int(summary.get("warning_state_count", 0)) >= 10, "phase14 visual overlay exposes warning state coverage")
	_expect(summary.get("missing_warning_states", []).is_empty(), "phase14 visual overlay has no missing required warning states")
	_expect(summary.get("accessibility", {}).get("color_only_indicators_allowed") == false, "phase14 visual overlay rejects color-only risk semantics")
	_expect(int(summary.get("reviewable_asset_pack_count", 0)) == 2, "phase14 visual overlay recognizes local reviewable asset packs")
	var uppercase_visual_manifest := manifest.duplicate(true)
	var uppercase_asset_packs: Array = uppercase_visual_manifest.get("asset_packs", []).duplicate(true)
	var uppercase_pack: Dictionary = uppercase_asset_packs[0].duplicate(true)
	uppercase_pack["content_hash"] = "sha256:" + "A".repeat(64)
	uppercase_asset_packs[0] = uppercase_pack
	uppercase_visual_manifest["asset_packs"] = uppercase_asset_packs
	var uppercase_visual_summary: Dictionary = view.load_visual_manifest(uppercase_visual_manifest)
	_expect(not uppercase_visual_summary.get("ok", true), "phase14 visual overlay rejects uppercase asset-pack hashes")
	_expect(
		uppercase_visual_summary.get("errors", []).has("phase14_visual_asset_pack_hash_invalid:" + str(uppercase_pack.get("pack_id", "unknown"))),
		"phase14 visual overlay reports uppercase asset-pack hash invalid",
	)
	var theme_report: Dictionary = view.build_theme_resource_report(manifest)
	_expect(theme_report.get("schema_version") == "phase14.godot_theme_resource_report.v1", "phase14 visual overlay emits theme resource report schema")
	_expect(theme_report.get("ok") == true, "phase14 visual overlay builds local theme resource evidence")
	_expect(theme_report.get("authority") == "LOCAL_THEME_RESOURCE_EVIDENCE_NOT_FINAL_ART", "phase14 visual overlay keeps theme evidence non-final")
	_expect(theme_report.get("canonical_authority") == false, "phase14 visual overlay theme report cannot become canonical")
	_expect(theme_report.get("final_art_approval") == false, "phase14 visual overlay theme report does not claim final art approval")
	_expect(str(theme_report.get("theme_resource_hash", "")).begins_with("sha256:"), "phase14 visual overlay hashes theme resource report")
	var unsafe_manifest: Dictionary = manifest.duplicate(true)
	unsafe_manifest["asset_packs"] = [{"pack_id": "unsafe_placeholder_pack", "status": "placeholder", "content_hash": "sha256:" + "1".repeat(64)}]
	var unsafe_theme: Dictionary = view.build_theme_resource_report(unsafe_manifest)
	_expect(unsafe_theme.get("ok") == false, "phase14 visual overlay blocks placeholder asset theme readiness")
	_expect(unsafe_theme.get("blockers", []).has("theme_asset_pack_not_reviewable:unsafe_placeholder_pack"), "phase14 visual overlay reports placeholder asset blocker")
	var warning: Dictionary = view.build_warning_payload("hardcore_zone", ["field_tool"], "phase14-test-ruleset")
	_expect(warning.get("requires_confirmation") == true, "phase14 visual overlay marks hardcore warning as confirmation-required")
	_expect(warning.get("display_rule") == "icon_plus_label_plus_text_not_color_only", "phase14 visual overlay uses accessible warning display rule")
	var missing_trusted_record_manifest := manifest.duplicate(true)
	missing_trusted_record_manifest.erase("trusted_record")
	var missing_trusted_record_summary: Dictionary = view.load_visual_manifest(missing_trusted_record_manifest)
	var missing_trusted_record_report: Dictionary = missing_trusted_record_summary.get("trusted_record", {})
	_expect(missing_trusted_record_summary.get("ok") == true, "phase14 visual overlay tolerates missing trusted_record as non-blocking local evidence")
	_expect(
		missing_trusted_record_report.get("warnings", []).has("trusted_record_missing_or_non_dict"),
		"phase14 visual overlay reports missing trusted_record warning",
	)
	var manifest_with_non_dict_trusted_record: Dictionary = manifest.duplicate(true)
	manifest_with_non_dict_trusted_record["trusted_record"] = "bad"
	var non_dict_trusted_record_summary: Dictionary = view.load_visual_manifest(manifest_with_non_dict_trusted_record)
	var non_dict_trusted_record_report: Dictionary = non_dict_trusted_record_summary.get("trusted_record", {})
	_expect(non_dict_trusted_record_summary.get("ok") == true, "phase14 visual overlay tolerates non-dict trusted_record as non-blocking local evidence")
	_expect(
		non_dict_trusted_record_report.get("warnings", []).has("trusted_record_missing_or_non_dict"),
		"phase14 visual overlay reports non-dict trusted_record warning",
	)
	var manifest_with_camel_case_trusted_record: Dictionary = manifest.duplicate(true)
	manifest_with_camel_case_trusted_record.erase("trusted_record")
	manifest_with_camel_case_trusted_record["trustedRecord"] = manifest.get("trusted_record")
	var camel_case_trusted_record_summary: Dictionary = view.load_visual_manifest(manifest_with_camel_case_trusted_record)
	_expect(
		camel_case_trusted_record_summary.get("ok") == true,
		"phase14 visual overlay accepts trustedRecord alias for trusted-record data",
	)
	_expect(camel_case_trusted_record_summary.get("trusted_record", {}).get("ok") == true, "phase14 visual overlay validates trustedRecord alias payload")
	var visual_manifest_verifier = _load_repo_script("engine/visual-runtime/phase14_visual_manifest_verifier_20260521.gd").new()
	var verified_visual_manifest: Dictionary = visual_manifest_verifier.verify_manifest(manifest)
	_expect(verified_visual_manifest.get("ok") == true, "phase14 visual manifest verifier accepts valid visual manifest fixture")
	var uppercase_verified_visual_manifest: Dictionary = visual_manifest_verifier.verify_manifest(uppercase_visual_manifest)
	_expect(not uppercase_verified_visual_manifest.get("ok", true), "phase14 visual manifest verifier rejects uppercase asset-pack hashes")
	_expect(
		uppercase_verified_visual_manifest.get("errors", []).has("phase14_visual_asset_pack_hash_invalid:" + str(uppercase_pack.get("pack_id", "unknown"))),
		"phase14 visual manifest verifier reports uppercase asset-pack hash invalid",
	)
	var non_dict_visual_manifest := manifest.duplicate(true)
	non_dict_visual_manifest["trusted_record"] = 17
	var malformed_visual_manifest_report: Dictionary = visual_manifest_verifier.verify_manifest(non_dict_visual_manifest)
	_expect(
		malformed_visual_manifest_report.get("ok") == true,
		"phase14 visual manifest verifier tolerates malformed trusted_record without crashing",
	)
	_expect(
		malformed_visual_manifest_report.get("trusted_record", {}).get("warnings", []).has("trusted_record_missing_or_non_dict"),
		"phase14 visual manifest verifier reports malformed trusted_record warning",
	)
	var camel_case_visual_manifest := manifest.duplicate(true)
	camel_case_visual_manifest.erase("trusted_record")
	camel_case_visual_manifest["trustedRecord"] = manifest.get("trusted_record")
	var alias_visual_manifest_report: Dictionary = visual_manifest_verifier.verify_manifest(camel_case_visual_manifest)
	_expect(alias_visual_manifest_report.get("ok") == true, "phase14 visual manifest verifier accepts trustedRecord alias")
	_expect(alias_visual_manifest_report.get("trusted_record", {}).get("ok") == true, "phase14 visual manifest verifier validates trustedRecord alias payload")
	var snapshot: Dictionary = view.visual_snapshot()
	_expect(snapshot.get("authority") == "PRESENTATION_ONLY_NOT_CANONICAL", "phase14 visual overlay declares non-canonical authority")
	_expect(snapshot.get("theme_resource_report", {}).get("ok") == true, "phase14 visual overlay snapshot carries ready theme resource report")
	view.free()

func _test_phase14_production_ui_surfaces_scene() -> void:
	var view = load("res://src/visual/phase14_production_ui_surfaces_20260606.gd").new()
	_expect(view != null, "phase14 production UI surfaces scene script loads")
	if view == null:
		return
	view._ready()
	var report: Dictionary = view.build_surface_scene_report()
	_expect(report.get("schema_version") == "phase14.production_ui_surfaces.v1", "phase14 production UI surfaces emit schema")
	_expect(report.get("authority") == "PHASE14_PRESENTATION_SURFACES_NOT_CANONICAL", "phase14 production UI surfaces preserve authority")
	_expect(report.get("ok") == true, "phase14 production UI surfaces pass local scene checks")
	_expect(report.get("canonical_authority") == false, "phase14 production UI surfaces cannot be canonical")
	_expect(report.get("settlement_authority") == false, "phase14 production UI surfaces cannot settle")
	_expect(report.get("final_art_approval") == false, "phase14 production UI surfaces do not claim final art")
	_expect(int(report.get("surface_count", 0)) == 6, "phase14 production UI surfaces cover six required surfaces")
	_expect(str(report.get("surface_scene_hash", "")).begins_with("sha256:"), "phase14 production UI surfaces emit deterministic hash")
	_expect(report.get("localization_snapshot", {}).get("ok") == true, "phase14 production UI surfaces cover localization keys")
	_expect(report.get("localization_snapshot", {}).get("missing_required_keys", []).is_empty(), "phase14 production UI surfaces have no missing localization keys")
	var surface_ids: Array[String] = []
	for surface in report.get("surfaces", []):
		surface_ids.append(str(surface.get("surface_id", "")))
		_expect(surface.get("uses_icon_label_text") == true, "phase14 production UI surface uses icon label text rule")
		_expect(surface.get("color_only_indicators_allowed") == false, "phase14 production UI surface rejects color-only risk")
		_expect(surface.get("missing_controls", []).is_empty(), "phase14 production UI surface has no missing controls")
	_expect(surface_ids.has("warning_modal"), "phase14 production UI surfaces include warning modal")
	_expect(surface_ids.has("tactical_hud"), "phase14 production UI surfaces include tactical HUD")
	_expect(surface_ids.has("map_overlay"), "phase14 production UI surfaces include map overlay")
	_expect(surface_ids.has("character_sheet"), "phase14 production UI surfaces include character sheet")
	_expect(surface_ids.has("inventory_risk_panel"), "phase14 production UI surfaces include inventory risk panel")
	_expect(surface_ids.has("minimap_legend_panel"), "phase14 production UI surfaces include minimap legend panel")
	var minimap_surface: Dictionary = {}
	for surface in report.get("surfaces", []):
		if surface.get("surface_id") == "minimap_legend_panel":
			minimap_surface = surface
	_expect(minimap_surface.get("localization_keys", []).has("phase14.production_surface.minimap_legend.title"), "phase14 minimap legend surface exposes title localization key")
	_expect(view.find_child("MinimapLegendTitle", true, false).text == "Minimap legend", "phase14 minimap legend title resolves localized text")
	var accessibility: Dictionary = view.accessibility_snapshot()
	_expect(accessibility.get("schema_version") == "phase14.production_surface_accessibility.v1", "phase14 production UI surfaces emit accessibility schema")
	_expect(accessibility.get("ok") == true, "phase14 production UI surfaces pass local accessibility metadata checks")
	_expect(accessibility.get("canonical_authority") == false, "phase14 production UI accessibility cannot be canonical")
	_expect(accessibility.get("settlement_authority") == false, "phase14 production UI accessibility cannot settle")
	_expect(accessibility.get("platform_certification") == false, "phase14 production UI accessibility does not claim platform certification")
	_expect(int(accessibility.get("surface_count", 0)) == 6, "phase14 production UI accessibility covers six surfaces")
	_expect(int(accessibility.get("control_count", 0)) >= 24, "phase14 production UI accessibility covers required controls")
	_expect(accessibility.get("screen_reader_strategy") == "labels_roles_focus_order_not_color_only", "phase14 production UI accessibility records screen-reader strategy")
	_expect(accessibility.get("scaled_text_policy") == "autowrap_word_smart_labels", "phase14 production UI accessibility records scaled text policy")
	_expect(accessibility.get("high_contrast_policy") == "semantic_tokens_plus_text", "phase14 production UI accessibility records high contrast policy")
	_expect(accessibility.get("missing_accessibility_metadata", []).is_empty(), "phase14 production UI accessibility has no missing metadata")
	_expect(accessibility.get("controller_focus_order", []).has("minimap_legend_panel:MinimapLegendTitle"), "phase14 production UI accessibility includes minimap title focus target")
	_expect(accessibility.get("controller_focus_order", []).has("minimap_legend_panel:MinimapSymbolLabel"), "phase14 production UI accessibility includes minimap symbol focus target")
	_expect(accessibility.get("controller_focus_order", []).has("minimap_legend_panel:MinimapSelectedLabel"), "phase14 production UI accessibility includes minimap selected focus target")
	_expect(accessibility.get("controller_focus_order", []).has("minimap_legend_panel:MinimapTooltipLabel"), "phase14 production UI accessibility includes minimap tooltip focus target")
	_expect(str(accessibility.get("accessibility_hash", "")).begins_with("sha256:"), "phase14 production UI accessibility emits deterministic hash")
	var warning: Dictionary = view.warning_modal_payload("hardcore_zone", ["permadeath_review", "corpse_escrow"])
	_expect(warning.get("requires_confirmation") == true, "phase14 production warning modal confirms hardcore risk")
	_expect(warning.get("display_rule") == "icon_plus_label_plus_text_not_color_only", "phase14 production warning modal uses accessible display rule")
	_expect(str(warning.get("warning_payload_hash", "")).begins_with("sha256:"), "phase14 production warning modal emits deterministic hash")
	var minimap_render := {
		"schema_version": "phase12.minimap_render.v1",
		"minimap_render_hash": "sha256:" + "a".repeat(64),
		"legend_hash": "sha256:" + "b".repeat(64),
		"selected_cell_label": "Aurelion Gate arrival plaza",
		"legend": [
			{"symbol": "@", "label": "arrival"},
			{"symbol": "!", "label": "first conflict"}
		]
	}
	var minimap_legend: Dictionary = view.minimap_legend_payload(minimap_render)
	_expect(minimap_legend.get("schema_version") == "phase14.minimap_legend_payload.v1", "phase14 minimap legend payload emits schema")
	_expect(minimap_legend.get("source_minimap_render_hash") == minimap_render.get("minimap_render_hash"), "phase14 minimap legend payload binds minimap render hash")
	_expect(minimap_legend.get("source_legend_hash") == minimap_render.get("legend_hash"), "phase14 minimap legend payload binds legend hash")
	_expect(minimap_legend.get("display_rule") == "symbol_label_tooltip_not_color_only", "phase14 minimap legend payload uses symbol label tooltip rule")
	_expect(minimap_legend.get("hidden_content_omitted") == true, "phase14 minimap legend payload omits hidden content")
	_expect(minimap_legend.get("canonical_authority") == false, "phase14 minimap legend payload cannot be canonical")
	_expect(minimap_legend.get("settlement_authority") == false, "phase14 minimap legend payload cannot settle")
	_expect(minimap_legend.get("final_art_approval") == false, "phase14 minimap legend payload does not claim final art")
	_expect(str(minimap_legend.get("minimap_legend_payload_hash", "")).begins_with("sha256:"), "phase14 minimap legend payload emits deterministic hash")
	var visual_crash_hook = _load_repo_script("engine/telemetry-runtime/phase18_crash_hook_smoke_20260606.gd").new()
	var visual_sensitive_key := "private" + "_key"
	var visual_context := {"app_version": "phase21-visual-surface-test"}
	visual_context[visual_sensitive_key] = "fixture_visual_secret_should_not_escape"
	var visual_telemetry: Dictionary = visual_crash_hook.build_visual_surface_payload(minimap_legend, visual_context)
	_expect(visual_telemetry.get("schema_version") == "phase18.visual_surface_telemetry.v1", "phase18 visual surface telemetry emits schema")
	_expect(visual_telemetry.get("authority") == "local_visual_surface_telemetry_not_deployed", "phase18 visual surface telemetry stays local-only")
	_expect(visual_telemetry.get("canonical_authority") == false, "phase18 visual surface telemetry cannot become canonical authority")
	_expect(visual_telemetry.get("settlement_authority") == false, "phase18 visual surface telemetry cannot settle")
	_expect(visual_telemetry.get("can_approve_final_art") == false, "phase18 visual surface telemetry cannot approve final art")
	_expect(visual_telemetry.get("can_reveal_hidden_content") == false, "phase18 visual surface telemetry cannot reveal hidden content")
	_expect(visual_telemetry.get("can_upload_to_production") == false, "phase18 visual surface telemetry cannot upload without deployed privacy approval")
	_expect(visual_telemetry.get("telemetry_report", {}).get("classification") == "phase14_visual_surface", "phase18 visual surface telemetry classifies Phase 14 visual surface")
	_expect(visual_telemetry.get("telemetry_report", {}).get("context", {}).get(visual_sensitive_key) == "[REDACTED_SECRET]", "phase18 visual surface telemetry redacts sensitive context keys")
	_expect(visual_telemetry.get("visual_surface", {}).get("source_visual_surface_hash") == minimap_legend.get("minimap_legend_payload_hash"), "phase18 visual surface telemetry binds source surface hash")
	_expect(visual_telemetry.get("visual_surface", {}).get("source_minimap_render_hash") == minimap_render.get("minimap_render_hash"), "phase18 visual surface telemetry binds minimap render hash")
	_expect(visual_telemetry.get("visual_surface", {}).get("display_rule") == "symbol_label_tooltip_not_color_only", "phase18 visual surface telemetry preserves display rule")
	_expect(str(visual_telemetry.get("visual_surface_telemetry_hash", "")).begins_with("sha256:"), "phase18 visual surface telemetry emits deterministic hash")
	_expect(visual_telemetry.get("warnings", []).has("phase14_visual_surface_is_presentation_evidence_not_final_art"), "phase18 visual surface telemetry preserves final-art boundary")
	var snapshot: Dictionary = view.surface_snapshot()
	_expect(snapshot.get("scene_report", {}).get("ok") == true, "phase14 production UI snapshot carries scene report")
	_expect(str(snapshot.get("snapshot_hash", "")).begins_with("sha256:"), "phase14 production UI snapshot emits hash")
	view.free()

func _test_phase17_creator_proposal_view_scene() -> void:
	var view_script = load("res://src/editor/phase17_creator_proposal_view_20260527.gd")
	_expect(view_script != null, "phase17 creator proposal scene script loads")
	if view_script == null:
		return
	var view = view_script.new()
	var local_readiness: Dictionary = view.load_content_pack(view.DEFAULT_CONTENT_PACK, view.DEFAULT_VALIDATION_REPORT)
	_expect(local_readiness.get("can_submit_proposal") == false, "phase17 creator proposal scene keeps local content from submission")
	_expect(local_readiness.get("authority") == "CLIENT_EDITOR_NOT_CANONICAL", "phase17 creator proposal scene marks local editor authority")
	_expect(local_readiness.get("warnings", []).has("creator_pack_status_not_submitted:local"), "phase17 creator proposal scene warns on local pack status")
	_expect(local_readiness.get("warnings", []).has("creator_proposer_wallet_not_connected"), "phase17 creator proposal scene warns before wallet connection")
	var malformed_local_pack: Dictionary = view.DEFAULT_CONTENT_PACK.duplicate(true)
	malformed_local_pack["manifest_hash"] = "sha256:" + "A".repeat(64)
	malformed_local_pack["asset_manifest_hash"] = "sha256:not-a-real-hash"
	malformed_local_pack["content_modules"][0]["content_hash"] = "sha256:" + "B".repeat(64)
	var malformed_readiness: Dictionary = view.load_content_pack(malformed_local_pack, view.DEFAULT_VALIDATION_REPORT)
	_expect(malformed_readiness.get("blockers", []).has("creator_manifest_hash_invalid"), "phase17 creator proposal scene rejects uppercase manifest hash")
	_expect(malformed_readiness.get("blockers", []).has("creator_asset_manifest_hash_invalid"), "phase17 creator proposal scene rejects malformed asset manifest hash")
	_expect(malformed_readiness.get("blockers", []).has("creator_module_shape_invalid:dev-private-test-map"), "phase17 creator proposal scene rejects uppercase module content hash")
	var pack := {
		"schema_version": "phase17_20260521",
		"content_pack_id": "dev-submitted-pack",
		"content_pack_version": "0.1.0",
		"creator_id": "creator_alpha",
		"content_mode": "submitted_proposal",
		"required_capabilities": ["local_mod_loader", "content_validator", "proposal_packager"],
		"canon_status": "submitted",
		"declares_no_canonical_effect": true,
		"manifest_hash": "sha256:" + "1".repeat(64),
		"asset_manifest_hash": "sha256:" + "2".repeat(64),
		"content_modules": [
			{"module_type": "map", "module_id": "frontier-test-map", "content_hash": "sha256:" + "3".repeat(64)},
			{"module_type": "quest", "module_id": "frontier-test-quest", "content_hash": "sha256:" + "4".repeat(64)}
		],
		"validation_requirements": [
			"schema_validation",
			"asset_reference_validation",
			"canon_boundary_validation",
			"governance_review_before_activation"
		],
		"warnings": [
			"LOCAL / NON-CANONICAL CONTENT",
			"No official XP, loot, ownership, bounty, hardcore, governance, or economy settlement will occur."
		],
		"activation_status": "not_submitted"
	}
	var report := {
		"schema_version": "phase17_20260521",
		"content_pack_id": "dev-submitted-pack",
		"content_hash": "sha256:" + "5".repeat(64),
		"asset_package_hash": "sha256:" + "6".repeat(64),
		"can_submit_proposal": true,
		"canonical_activation_allowed": false,
		"findings": [],
		"validation_report_hash": "sha256:" + "7".repeat(64)
	}
	var readiness: Dictionary = view.load_content_pack(pack, report)
	_expect(readiness.get("status") == "blocked", "phase17 creator proposal scene blocks submitted pack without proposer wallet")
	_expect(readiness.get("blockers", []).has("creator_proposer_wallet_required_for_submission"), "phase17 creator proposal scene requires proposer wallet")
	readiness = view.set_proposer_wallet("0x1111111111111111111111111111111111111111")
	_expect(readiness.get("status") == "ready_for_proposal_review", "phase17 creator proposal scene reaches proposal review readiness")
	_expect(readiness.get("can_submit_proposal") == true, "phase17 creator proposal scene allows proposal submission preview")
	_expect(readiness.get("canonical_activation_allowed") == false, "phase17 creator proposal scene blocks canonical activation")
	_expect(readiness.get("settlement_authority") == false, "phase17 creator proposal scene never becomes settlement authority")
	_expect(readiness.get("checks", []).has("creator_canon_boundary_declared"), "phase17 creator proposal scene verifies canon boundary warning")
	_expect(readiness.get("checks", []).has("creator_proposer_wallet_valid"), "phase17 creator proposal scene validates proposer wallet")
	var proposal: Dictionary = view.build_proposal_preview("region_expansion", {"world_id": "dev_world", "region_id": "frontier_test"})
	_expect(proposal.get("schema_version") == "phase13.20260521", "phase17 creator proposal scene emits Phase 13 proposal preview")
	_expect(proposal.get("status") == "packaged", "phase17 creator proposal scene packages ready proposal")
	_expect(proposal.get("proposer_wallet") == "0x1111111111111111111111111111111111111111", "phase17 creator proposal scene uses connected proposer wallet")
	_expect(proposal.get("authority") == "PROPOSAL_PREVIEW_NOT_CANONICAL", "phase17 creator proposal scene keeps proposal non-canonical")
	_expect(proposal.get("canonical_activation_allowed") == false, "phase17 creator proposal scene keeps preview from activation")
	var snapshot: Dictionary = view.creator_snapshot()
	_expect(snapshot.get("authority") == "CLIENT_EDITOR_NOT_CANONICAL", "phase17 creator proposal scene declares editor authority boundary")
	var accessibility: Dictionary = snapshot.get("ui_accessibility", {})
	_expect(accessibility.get("schema_version") == "phase17.creator_accessibility_snapshot.v1", "phase17 creator proposal scene exposes accessibility snapshot schema")
	_expect(accessibility.get("controller_navigation_ok") == true, "phase17 creator proposal scene exposes controller navigation coverage")
	_expect(accessibility.get("named_controls", []).has("BuildProposalPreviewButton"), "phase17 creator proposal scene includes proposal preview button in accessibility snapshot")
	_expect(accessibility.get("focus_order", []).has("RefreshReadinessButton"), "phase17 creator proposal scene exposes focus order for review button")
	var localization_catalog: Dictionary = snapshot.get("localization_catalog", {})
	_expect(localization_catalog.get("schema_version") == "phase17.creator_localization_catalog.v1", "phase17 creator proposal scene exposes localization catalog schema")
	_expect(localization_catalog.get("all_required_keys_present") == true, "phase17 creator proposal scene localization catalog covers required keys")
	_expect(localization_catalog.get("all_display_text_non_empty") == true, "phase17 creator proposal scene localization catalog rejects empty keys")
	_expect(str(localization_catalog.get("catalog_hash", "")).begins_with("sha256:"), "phase17 creator proposal scene localization catalog emits deterministic hash")
	var start_button: Button = view.find_child("StartAuthoringButton", true, false)
	var refresh_button: Button = view.find_child("RefreshReadinessButton", true, false)
	var build_button: Button = view.find_child("BuildProposalPreviewButton", true, false)
	_expect(start_button != null, "phase17 creator proposal scene exposes start authoring button")
	_expect(refresh_button != null, "phase17 creator proposal scene exposes refresh readiness button")
	_expect(build_button != null, "phase17 creator proposal scene exposes build proposal button")
	build_button.emit_signal("pressed")
	_expect(view.proposal_preview.get("authority") == "PROPOSAL_PREVIEW_NOT_CANONICAL", "phase17 creator proposal scene build proposal button keeps preview non-canonical")
	var workflow: Dictionary = view.start_authoring_project("frontier-authoring-pack", "Frontier Authoring Pack", "creator_beta")
	_expect(workflow.get("schema_version") == "phase17.editor_authoring_workflow.v1", "phase17 editor authoring workflow emits schema")
	_expect(workflow.get("authority") == "CLIENT_EDITOR_AUTHORING_WORKFLOW_NOT_CANONICAL", "phase17 editor authoring workflow is non-canonical")
	_expect(workflow.get("workflow_stage") == "draft", "phase17 editor authoring workflow starts in draft")
	_expect(workflow.get("canonical_authority") == false, "phase17 editor authoring workflow cannot claim canon")
	_expect(workflow.get("settlement_authority") == false, "phase17 editor authoring workflow cannot settle")
	workflow = view.add_authoring_module("map", "frontier-authoring-map", "sha256:" + "8".repeat(64), {
		"travel_warnings": ["hostile_zone_warning_required"]
	})
	workflow = view.add_authoring_module("quest", "frontier-authoring-quest", "sha256:" + "9".repeat(64), {
		"script": "run_untrusted_code()",
		"settlement_authority": true
	})
	_expect(int(workflow.get("module_count", 0)) == 2, "phase17 editor authoring workflow tracks drafted modules")
	_expect(workflow.get("module_types", []).has("map"), "phase17 editor authoring workflow tracks map module")
	_expect(workflow.get("module_types", []).has("quest"), "phase17 editor authoring workflow tracks quest module")
	_expect(workflow.get("blockers", []).has("authoring_module_forbidden_key:frontier-authoring-quest:script"), "phase17 editor authoring workflow blocks script modules")
	_expect(workflow.get("blockers", []).has("authoring_module_forbidden_key:frontier-authoring-quest:settlement_authority"), "phase17 editor authoring workflow blocks settlement authority modules")
	_expect(str(workflow.get("authoring_workflow_hash", "")).begins_with("sha256:"), "phase17 editor authoring workflow emits deterministic hash")
	workflow = view.start_authoring_project("frontier-ready-pack", "Frontier Ready Pack", "creator_gamma")
	workflow = view.add_authoring_module("map", "frontier-ready-map", "sha256:" + "a".repeat(64), {})
	workflow = view.add_authoring_module("dialogue", "frontier-ready-dialogue", "sha256:" + "b".repeat(64), {})
	workflow = view.mark_authoring_submitted("0x2222222222222222222222222222222222222222")
	_expect(workflow.get("workflow_stage") == "submitted", "phase17 editor authoring workflow reaches submitted stage")
	_expect(workflow.get("can_package_for_proposal_review") == true, "phase17 editor authoring workflow packages review-ready content")
	_expect(workflow.get("official_rewards_allowed") == false, "phase17 editor authoring workflow blocks official rewards")
	_expect(workflow.get("creator_code_execution_allowed") == false, "phase17 editor authoring workflow blocks creator code execution")
	_expect(workflow.get("governance_transaction_submission_allowed") == false, "phase17 editor authoring workflow blocks live governance submission")
	var authoring_proposal: Dictionary = view.build_proposal_preview("questline", {"world_id": "dev_world", "questline_id": "frontier_ready"})
	var workflow_snapshot: Dictionary = view.creator_snapshot().get("authoring_workflow", {})
	_expect(authoring_proposal.get("status") == "packaged", "phase17 editor authoring workflow builds packaged proposal preview")
	_expect(workflow_snapshot.get("proposal_preview", {}).get("authority") == "PROPOSAL_PREVIEW_NOT_CANONICAL", "phase17 editor authoring workflow carries proposal preview authority")
	_expect(str(workflow_snapshot.get("authoring_workflow_hash", "")).begins_with("sha256:"), "phase17 creator snapshot carries authoring workflow hash")
	view.free()

func _test_phase17_local_mod_loader_runtime() -> void:
	var loader = _load_repo_script("engine/mod-runtime/phase17_local_mod_loader_20260521.gd").new()
	var registry = _load_repo_script("engine/mod-runtime/phase17_content_pack_registry_20260521.gd").new()
	var pack: Dictionary = _read_repo_json("content/mod-fixtures/dev_editor_content_pack_phase17_20260521.json")
	var loaded: Dictionary = loader.load_local_pack(pack)
	_expect(loaded.get("ok") == true, "phase17 local mod loader accepts fixture pack")
	_expect(loaded.get("authority") == "local_mod_loader_evidence_only", "phase17 local mod loader remains evidence-only")
	_expect(loaded.get("canonical_authority") == false, "phase17 local mod loader is not canonical authority")
	_expect(loaded.get("official_progression_allowed") == false, "phase17 local mod loader blocks official progression")
	_expect(loaded.get("settlement_allowed") == false, "phase17 local mod loader blocks settlement")
	_expect(loaded.get("governance_activation_allowed") == false, "phase17 local mod loader blocks governance activation")
	_expect(loaded.get("creator_code_execution_allowed") == false, "phase17 local mod loader blocks creator code execution")
	_expect(loaded.get("proposal_export_allowed") == true, "phase17 local mod loader allows proposal export evidence")
	_expect(loaded.get("loadable_modules", []).size() == 2, "phase17 local mod loader loads data-only modules")
	_expect(loaded.get("blocked_modules", []).is_empty(), "phase17 local mod loader has no blocked fixture modules")
	registry.register_pack(pack.get("content_pack_id", ""), {
		"canon_status": pack.get("canon_status", ""),
		"module_count": loaded.get("loadable_modules", []).size(),
	})
	_expect(registry.get_pack_status(pack.get("content_pack_id", "")) == "local", "phase17 content pack registry tracks local status")
	_expect(not registry.is_canonical_active(pack.get("content_pack_id", "")), "phase17 content pack registry keeps local pack non-canonical")
	var unsafe_pack := pack.duplicate(true)
	unsafe_pack["canon_status"] = "active"
	unsafe_pack["content_modules"].append({
		"module_type": "map",
		"module_id": "unsafe-scripted-map",
		"content_hash": "sha256:" + "b".repeat(64),
		"script": "run_untrusted_code()",
		"settlement_authority": true
	})
	var unsafe_loaded: Dictionary = loader.load_local_pack(unsafe_pack)
	_expect(not unsafe_loaded.get("ok", true), "phase17 local mod loader rejects unsafe pack")
	_expect(unsafe_loaded.get("blockers", []).has("local_pack_canon_boundary_invalid"), "phase17 local mod loader blocks active canon claim")
	_expect(unsafe_loaded.get("blocked_modules", []).size() == 1, "phase17 local mod loader blocks creator-code module")
	var blocked: Dictionary = unsafe_loaded.get("blocked_modules", [])[0]
	_expect(blocked.get("blockers", []).has("forbidden_creator_code_or_authority_key:script"), "phase17 local mod loader blocks script key")
	_expect(blocked.get("blockers", []).has("forbidden_creator_code_or_authority_key:settlement_authority"), "phase17 local mod loader blocks settlement authority key")
	var malformed_pack := pack.duplicate(true)
	malformed_pack["manifest_hash"] = "sha256:" + "A".repeat(64)
	malformed_pack["asset_manifest_hash"] = "sha256:not-a-real-hash"
	malformed_pack["content_modules"][0]["content_hash"] = "sha256:" + "B".repeat(64)
	var malformed_loaded: Dictionary = loader.load_local_pack(malformed_pack)
	_expect(not malformed_loaded.get("ok", true), "phase17 local mod loader rejects malformed hash-shaped pack")
	_expect(malformed_loaded.get("blockers", []).has("local_pack_manifest_hash_invalid"), "phase17 local mod loader rejects uppercase manifest hash")
	_expect(malformed_loaded.get("blockers", []).has("local_pack_asset_manifest_hash_invalid"), "phase17 local mod loader rejects malformed asset manifest hash")
	_expect(malformed_loaded.get("blocked_modules", []).size() == 1, "phase17 local mod loader blocks uppercase content-hash module")
	_expect(malformed_loaded.get("blocked_modules", [])[0].get("blockers", []).has("module_content_hash_invalid"), "phase17 local mod loader rejects uppercase module content hash")

func _test_phase13_governance_status_runtime() -> void:
	var governance_status = _load_repo_script("engine/governance-runtime/phase13_governance_status_model_20260521.gd")
	var policy: Dictionary = governance_status.runtime_policy_snapshot()
	_expect(policy.get("schema_version") == "phase13.governance_runtime_policy.v1", "phase13 governance runtime exposes policy snapshot")
	_expect(policy.get("client_can_activate_proposal") == false, "phase13 governance runtime blocks client activation")
	_expect(policy.get("canonical_authority") == false, "phase13 governance runtime is not canonical authority")
	_expect(policy.get("activation_authority") == false, "phase13 governance runtime is not activation authority")
	_expect(governance_status.is_pre_activation_status("APPROVED"), "phase13 governance runtime normalizes approved as pre-activation")
	_expect(governance_status.is_canonical_runtime_status("active"), "phase13 governance runtime recognizes active lifecycle display status")
	var proposal := {
		"proposalId": "0x" + "1".repeat(64),
		"status": "APPROVED",
		"previousStatus": "PROPOSED",
		"yesVotes": "9",
		"noVotes": "2",
		"voteCount": 2,
		"canonicalAuthority": false,
		"activationAuthority": false
	}
	var interpreted: Dictionary = governance_status.interpret_proposal_mirror(proposal)
	_expect(interpreted.get("schema_version") == "phase13.governance_runtime_status.v1", "phase13 governance runtime interprets proposal mirror snapshots")
	_expect(interpreted.get("ready_for_display") == true, "phase13 governance runtime accepts safe mirror snapshot")
	_expect(interpreted.get("status") == "approved", "phase13 governance runtime normalizes proposal status")
	_expect(interpreted.get("pre_activation") == true, "phase13 governance runtime keeps approved as pre-activation")
	_expect(interpreted.get("canonical_lifecycle_status") == false, "phase13 governance runtime does not treat approved as active canon")
	_expect(str(interpreted.get("status_summary_key", "")).contains("|proposed|approved|9|2|2"), "phase13 governance runtime emits deterministic status summary key")
	var unsafe := proposal.duplicate(true)
	unsafe["canonicalAuthority"] = true
	var unsafe_interpreted: Dictionary = governance_status.interpret_proposal_mirror(unsafe)
	_expect(unsafe_interpreted.get("ready_for_display") == false, "phase13 governance runtime rejects authority-claiming mirror snapshot")
	_expect(unsafe_interpreted.get("blockers", []).has("proposal_claims_canonical_authority"), "phase13 governance runtime reports canonical authority claim")
	var diff := {
		"schemaVersion": "phase13.governance_indexer_diff.v1",
		"authority": "non_canonical_governance_indexer_mirror",
		"canonicalAuthority": false,
		"activationAuthority": false,
		"changedProposals": [proposal],
		"changedVotes": []
	}
	var diff_view: Dictionary = governance_status.interpret_indexer_diff(diff)
	_expect(diff_view.get("schema_version") == "phase13.governance_runtime_indexer_diff_view.v1", "phase13 governance runtime interprets indexer diffs")
	_expect(diff_view.get("ready_for_display") == true, "phase13 governance runtime accepts safe indexer diff")
	_expect(diff_view.get("proposal_count") == 1, "phase13 governance runtime exposes proposal count")
	_expect(diff_view.get("checks", []).has("governance_indexer_diff_display_ready"), "phase13 governance runtime reports display-ready diff")
	_expect(diff_view.get("activation_authority") == false, "phase13 governance runtime keeps diff view from activation authority")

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
	var species_trait_model = _load_repo_script("engine/rpg-runtime/phase11_species_trait_model_20260521.gd").new()
	var unknown_species_slot_result: Dictionary = species_trait_model.check_equipment_slot(
		{"equipment_compatibility": {"allowed_slots": ["primary"]}},
		"helmet"
	)
	var unknown_species_slot_errors: Array = unknown_species_slot_result.get("errors", [])
	var result_hash: String = hasher.stable_hash({"progression": progression, "equipment": equipment_result, "build": build_result})
	var formatted: Dictionary = formatter.format_progression_result({
		"character_id": "unit:a",
		"authority_classification": "session_verified",
		"source_event_hash": "sha256:" + "4".repeat(64),
		"before_state_hash": hasher.stable_hash(character),
		"after_state_hash_candidate": result_hash,
		"result_hash": result_hash,
		"equipment_legality_summary": equipment_result
	})

	_expect(progression.get("after_level_candidate") == 2, "RPG progression candidate advances level deterministically")
	_expect(progression.get("requires_validation") == true, "RPG progression requires validation for session authority")
	_expect(equipment_result.get("valid") == true, "RPG equipment slot validates allowed slot")
	_expect(build_result.get("legal") == true, "RPG build validator accepts matching class/species rules")
	_expect(unknown_species_slot_errors.size() == 1 and unknown_species_slot_errors.has("equipment_slot_unknown:helmet"), "RPG species equipment validator reports unknown slot once")
	_expect(formatted.get("authority_classification") == "session_verified", "RPG result preserves validation authority")
	_expect(str(formatted.get("result_hash", "")).begins_with("sha256:"), "RPG result includes candidate hash")
	var review_handoff = _load_repo_script("engine/rpg-runtime/phase11_progression_review_handoff_20260521.gd").build_review_handoff(
		formatted,
		{
			"session_evidence_hash": "sha256:" + "1".repeat(64),
			"command_log_hash": "sha256:" + "2".repeat(64),
			"replay_hash": "sha256:" + "3".repeat(64)
		}
	)
	_expect(review_handoff.get("ok") == true, "RPG review handoff accepts valid session-verified progression")
	_expect(review_handoff.get("requires_validator_review") == true, "RPG review handoff requires validator review")
	_expect(review_handoff.get("requires_indexer_review") == true, "RPG review handoff requires indexer review")
	_expect(review_handoff.get("client_can_apply_official_progression") == false, "RPG review handoff blocks client official progression")
	var uppercase_progression := formatted.duplicate(true)
	uppercase_progression["source_event_hash"] = "sha256:" + "A".repeat(64)
	var uppercase_review = _load_repo_script("engine/rpg-runtime/phase11_progression_review_handoff_20260521.gd").build_review_handoff(
		uppercase_progression,
		{
			"session_evidence_hash": "sha256:" + "1".repeat(64),
			"command_log_hash": "sha256:" + "2".repeat(64),
			"replay_hash": "sha256:" + "3".repeat(64)
		}
	)
	_expect(not uppercase_review.get("ok", true), "RPG review handoff rejects uppercase progression hashes")
	_expect(uppercase_review.get("errors", []).has("invalid_hash:source_event_hash"), "RPG review handoff reports uppercase source hash as invalid")
	var unsafe_review = _load_repo_script("engine/rpg-runtime/phase11_progression_review_handoff_20260521.gd").build_review_handoff(
		{"schema_version": "progression_result_phase11_20260521", "authority_classification": "local_only", "source_event_hash": "bad"},
		{"settlement_requested_by_client": true}
	)
	_expect(not unsafe_review.get("ok", true), "RPG review handoff rejects unsafe progression review")
	_expect(unsafe_review.get("errors", []).has("local_only_progression_not_reviewable"), "RPG review handoff rejects local-only progression")
	_expect(unsafe_review.get("errors", []).has("client_requested_settlement_forbidden"), "RPG review handoff rejects client settlement request")
	var fallback_formatted: Dictionary = formatter.format_progression_result({
		"character_id": "unit:a",
		"authority_classification": "session_verified",
		"before_state_hash": hasher.stable_hash(character),
		"after_state_hash_candidate": result_hash,
		"equipment_legality_summary": equipment_result
	})
	_expect(str(fallback_formatted.get("result_hash", "")).begins_with("sha256:"), "RPG result formatter derives fallback result hash")
	_expect(not str(fallback_formatted.get("result_hash", "")).contains("placeholder"), "RPG result formatter fallback hash is not placeholder output")

func _test_rpg_extended_authority_models() -> void:
	var xp_curve = _load_repo_script("engine/rpg-runtime/phase11_xp_level_curve_20260521.gd").new()
	var inventory = _load_repo_script("engine/rpg-runtime/phase11_inventory_model_20260521.gd").new()
	var skill_tree = _load_repo_script("engine/rpg-runtime/phase11_skill_tree_model_20260521.gd").new()
	var quest_model = _load_repo_script("engine/rpg-runtime/phase11_quest_progress_model_20260521.gd").new()
	var reputation = _load_repo_script("engine/rpg-runtime/phase11_reputation_model_20260521.gd").new()
	var stat_block = _load_repo_script("engine/rpg-runtime/phase11_stat_block_20260521.gd").new()
	var save_model = _load_repo_script("engine/rpg-runtime/phase11_progression_save_model_20260521.gd").new()
	var hasher = load("res://src/simulation/DeterministicStateHasher.gd")

	var xp_candidate: Dictionary = xp_curve.make_xp_candidate(350, 50)
	_expect(xp_candidate.get("level_before") == 1, "RPG XP curve computes before level")
	_expect(xp_candidate.get("level_after_candidate") == 2, "RPG XP curve computes candidate level gain")
	_expect(str(xp_candidate.get("authority_note", "")).contains("not canonical"), "RPG XP candidate declares non-canonical authority")

	var inventory_summary: Dictionary = inventory.summarize_inventory_risk([
		{"item_ref": "field_tool", "location": "carried"},
		{"item_ref": "vault_relic", "location": "secure_storage"},
		{"item_ref": "bound_badge", "location": "equipped", "soulbound": true}
	])
	_expect(inventory_summary.get("at_risk", []).has("field_tool"), "RPG inventory marks carried item at risk")
	_expect(inventory_summary.get("safe", []).has("vault_relic"), "RPG inventory keeps secure storage safe")
	_expect(inventory_summary.get("not_transferable", []).has("bound_badge"), "RPG inventory marks soulbound item non-transferable")

	var unlock_result: Dictionary = skill_tree.can_unlock_skill(
		{"skill_id": "repair_2", "level_required": 2, "skill_point_cost": 1, "prerequisites": ["repair_1"]},
		{"level": 3, "skill_points": 1, "learned_skills": ["repair_1"]}
	)
	_expect(unlock_result.get("can_unlock") == true, "RPG skill tree accepts met prerequisites")
	var blocked_unlock: Dictionary = skill_tree.can_unlock_skill(
		{"skill_id": "repair_3", "level_required": 2, "skill_point_cost": 1, "prerequisites": ["repair_2"]},
		{"level": 3, "skill_points": 1, "learned_skills": ["repair_1"]}
	)
	_expect(blocked_unlock.get("prerequisites_ok") == false, "RPG skill tree blocks missing prerequisites")

	var quest_state: Dictionary = quest_model.mark_objective_complete({"completed_objectives": []}, "restore_beacon")
	quest_state = quest_model.mark_objective_complete(quest_state, "restore_beacon")
	_expect(quest_state.get("completed_objectives", []).size() == 1, "RPG quest progress is idempotent")
	_expect(quest_model.quest_requires_validation({"world_changing": true}), "RPG world-changing quest requires validation")

	var reputation_tracks: Dictionary = reputation.apply_reputation_delta({"frontier_union": 4}, "frontier_union", 8)
	_expect(reputation_tracks.get("frontier_union") == 12, "RPG reputation applies deterministic delta")
	_expect(
		reputation.classify_reputation_authority("frontier_union", 1, ["frontier_union"]) == "session_verified",
		"RPG canonical faction reputation requires session verification"
	)
	_expect(
		reputation.classify_reputation_authority("local_club", 1, ["frontier_union"]) == "local_only",
		"RPG small local reputation remains local only"
	)

	var stat_a: Dictionary = stat_block.apply_delta({"health": 10, "initiative": 1}, {"health": 2, "initiative": 3})
	var stat_b: Dictionary = stat_block.apply_delta({"initiative": 1, "health": 10}, {"initiative": 3, "health": 2})
	_expect(stat_block.stable_stat_string(stat_a) == stat_block.stable_stat_string(stat_b), "RPG stat block is stable across dictionary order")
	var save_summary: Dictionary = save_model.build_save_summary(
		{"character_id": "unit:a", "authority_classification": "session_verified"},
		hasher.stable_hash(stat_a),
		false
	)
	_expect(save_summary.get("save_classification") == "session_verified", "RPG save model preserves session-verified authority")
	var chain_summary: Dictionary = save_model.build_save_summary(
		{"character_id": "unit:a", "authority_classification": "session_verified"},
		hasher.stable_hash(stat_a),
		true
	)
	_expect(chain_summary.get("save_classification") == "canonical_checkpoint", "RPG save model separates chain checkpoint authority")

func _test_phase11_race_class_and_stat_engines() -> void:
	var canon_package := _read_repo_json("content/canon-packages/dev/dev_seed_universe_package.json")
	var species_manifest := _read_repo_json("content/rpg-fixtures/phase11_species_readiness_manifest_20260608.json")
	var class_manifest := _read_repo_json("content/rpg-fixtures/phase11_class_archetype_readiness_manifest_20261113.json")
	var species_model = _load_repo_script("engine/rpg-runtime/phase11_species_trait_model_20260521.gd").new()
	var class_model = _load_repo_script("engine/rpg-runtime/phase11_class_archetype_model_20260521.gd").new()
	var stat_model = _load_repo_script("engine/rpg-runtime/phase11_stat_block_20260521.gd").new()
	var species_catalog: Dictionary = species_model.load_catalog_from_package(canon_package, species_manifest)
	var class_catalog: Dictionary = class_model.load_catalog_from_package(canon_package, class_manifest)
	_expect(species_catalog.get("valid") == true, "Phase 11 race manifest loads against the dev canon package: " + str(species_catalog.get("errors", [])))
	_expect(species_catalog.get("species_ids", []).size() == 18, "Phase 11 race catalog covers all 18 canon species")
	_expect(species_catalog.get("client_preview_only") == true and species_catalog.get("official_rewards_allowed") == false, "Phase 11 race catalog remains a preview without reward authority")
	_expect(class_catalog.get("valid") == true, "Phase 11 class readiness manifest loads against the dev canon package")
	_expect(class_catalog.get("class_ids", []).size() == 8, "Phase 11 class catalog covers all eight starter archetypes")
	_expect(class_catalog.get("specifications_complete") == true, "Phase 11 starter class specs contain every required field")
	_expect(class_catalog.get("canonical_authority") == false, "Phase 11 class catalog remains non-canonical")

	for species_id_value in species_catalog.get("species_ids", []):
		var species_id := String(species_id_value)
		var species_definition: Dictionary = species_model.get_species_definition(species_catalog, species_id)
		var balance_report: Dictionary = species_definition.get("balance_report", {})
		var origin_selection: Dictionary = {}
		if species_id == "pleiadian":
			origin_selection["sub_origin_world_id"] = "pleiades_temmer"
		elif species_id == "nephilim":
			origin_selection["lineage_branch"] = "fallen"
		elif species_id == "starseed":
			origin_selection["physical_species_id"] = "human_terran"
		var origin_result: Dictionary = species_model.resolve_starting_origin(species_catalog, species_id, origin_selection)
		_expect(
			bool(species_definition.get("playable", false))
			and not species_definition.get("trait_ids", []).is_empty()
			and not species_definition.get("drawback_ids", []).is_empty()
			and bool(species_definition.get("stat_tendencies_profiled", false))
			and bool(balance_report.get("totals_match", false))
			and balance_report.get("canonical_authority") == false
			and balance_report.get("requires_balance_review") == true
			and bool(origin_result.get("ok", false))
			and not String(origin_result.get("resolved_starting_area_id", "")).is_empty()
			and origin_result.get("official_rewards_allowed") == false,
			"Phase 11 race profile, tendency, and origin are ready: " + species_id
		)

	var pleiadian_missing_sub_origin: Dictionary = species_model.resolve_starting_origin(species_catalog, "pleiadian")
	_expect(
		not pleiadian_missing_sub_origin.get("ok", true)
		and pleiadian_missing_sub_origin.get("selection_required") == true
		and pleiadian_missing_sub_origin.get("errors", []).has("pleiadian_sub_origin_required"),
		"Pleiadian origin resolution requires an allowed sub-origin choice"
	)
	var nephilim_source_aligned: Dictionary = species_model.resolve_starting_origin(species_catalog, "nephilim", {"lineage_branch": "source_aligned"})
	var nephilim_original: Dictionary = species_model.resolve_starting_origin(species_catalog, "nephilim", {"lineage_branch": "original"})
	_expect(
		nephilim_source_aligned.get("ok") == true
		and nephilim_source_aligned.get("resolved_world_id") == "alpha_primus"
		and nephilim_original.get("ok") == true
		and nephilim_original.get("resolved_world_id") == "alpha_primus",
		"Source-aligned and original Nephilim lineages resolve to Alpha Primus"
	)
	var human_definition: Dictionary = species_model.get_species_definition(species_catalog, "human_terran")
	var human_origin_context: Dictionary = species_model.resolve_starting_origin(species_catalog, "human_terran")
	_expect(
		human_origin_context.get("main_character_first") == true
		and not String(human_origin_context.get("prologue_hub_id", "")).is_empty()
		and not String(human_origin_context.get("prologue_starting_area_id", "")).is_empty()
		and human_origin_context.get("party_initial_world_id") == human_origin_context.get("resolved_world_id"),
		"Main-character-first origin resolution supplies the prologue Halls context and party start"
	)
	var starseed_definition: Dictionary = species_model.get_species_definition(species_catalog, "starseed")
	var inherited_slot: Dictionary = species_model.check_equipment_slot(starseed_definition, "body", human_definition)
	_expect(inherited_slot.get("allowed") == true, "Starseed equipment compatibility inherits its physical species")
	var missing_physical_slot: Dictionary = species_model.check_equipment_slot(starseed_definition, "body")
	_expect(missing_physical_slot.get("errors", []).has("physical_species_required_for_starseed_overlay"), "Starseed equipment checks require a physical species")
	var grey_definition: Dictionary = species_model.get_species_definition(species_catalog, "grey_alien")
	var restricted_grey_gear: Dictionary = species_model.check_equipment_tag(grey_definition, "heavy_plate")
	_expect(restricted_grey_gear.get("errors", []).has("equipment_tag_restricted:heavy_plate"), "Race equipment tags enforce restricted gear")
	var native_environment: Dictionary = species_model.check_environment_tag(human_definition, "urban")
	var vulnerable_environment: Dictionary = species_model.check_environment_tag(human_definition, "vacuum")
	_expect(native_environment.get("native_environment") == true, "Race environment profiles recognize native environments")
	_expect(vulnerable_environment.get("compatible") == false, "Race environment profiles flag known hazards")
	var faction_context_tags: Array[String] = ["frontier_union"]
	var law_context_tags: Array[String] = ["protected_zone"]
	var faction_law_preview: Dictionary = species_model.preview_faction_law_implications(human_definition, faction_context_tags, law_context_tags)
	_expect(
		faction_law_preview.get("classified") == false
		and faction_law_preview.get("review_required") == true
		and faction_law_preview.get("effects_applied") == false
		and faction_law_preview.get("official_rewards_allowed") == false,
		"Unprofiled race faction/law data remains review-only"
	)

	var engineer: Dictionary = class_model.get_class_definition(class_catalog, "engineer")
	_expect(class_model.class_allows_skill_tree(engineer, "systems"), "Engineer class permits its declared Systems tree")
	_expect(not class_model.class_allows_skill_tree(engineer, "ritual"), "Engineer class rejects an undeclared Ritual tree")
	_expect(class_model.class_allows_equipment(engineer, "primary"), "Engineer class permits its declared primary equipment slot")
	_expect(not class_model.class_allows_equipment(engineer, "helmet"), "Engineer class rejects an unknown equipment slot")
	var empty_tree_class: Dictionary = engineer.duplicate(true)
	empty_tree_class["allowed_skill_trees"] = []
	empty_tree_class["skill_tree_restrictions_declared"] = true
	var skill_model = _load_repo_script("engine/rpg-runtime/phase11_skill_tree_model_20260521.gd").new()
	var denied_empty_tree_skill: Dictionary = skill_model.can_unlock_skill(
		{"skill_id": "empty-tree-skill", "tree_id": "systems", "level_required": 1, "skill_point_cost": 1},
		{"level": 2, "skill_points": 1, "class_id": "engineer", "class_definition": empty_tree_class}
	)
	_expect(not denied_empty_tree_skill.get("can_unlock", true) and denied_empty_tree_skill.get("errors", []).has("skill_tree_not_allowed:systems"), "Declared empty class skill-tree permissions deny all trees")

	var base_stats := {
		"health": 20,
		"action_capacity": 2,
		"movement_capacity": 5,
		"physical_power": 7,
		"special_power": 8,
		"defense": 20,
		"resistance": 18,
		"accuracy": 30,
		"evasion": 15,
		"initiative": 9,
		"focus": 12
	}
	var limited_gear_class: Dictionary = engineer.duplicate(true)
	limited_gear_class["allowed_equipment_tags"] = ["engineer_tool"]
	limited_gear_class["equipment_tag_permissions_declared"] = true
	var build_validator_model = _load_repo_script("engine/rpg-runtime/phase11_build_validator_20260521.gd").new()
	var denied_class_gear: Dictionary = build_validator_model.validate_build(
		{"species_id": "human_terran", "class_id": "engineer", "level": 2, "stat_block": base_stats},
		limited_gear_class,
		human_definition,
		[{"slot": "primary", "equipment_tags": ["restricted_class_gear"]}],
		[],
		true
	)
	_expect(denied_class_gear.get("errors", []).has("class_equipment_tag_not_allowed:restricted_class_gear"), "Build validation enforces declared class equipment-tag restrictions")
	var derived_preview: Dictionary = stat_model.derive_preview_stats(base_stats, {"evasion": 15})
	var derived_stats: Dictionary = derived_preview.get("derived_stats", {})
	_expect(derived_preview.get("valid") == true, "Phase 11 derived stat preview accepts a complete stat block")
	_expect(
		int(derived_stats.get("max_hp", 0)) == 20
		and int(derived_stats.get("movement_points", 0)) == 5
		and int(derived_stats.get("hit_chance_percent", 0)) == 65
		and int(derived_stats.get("critical_chance_percent", 0)) == 12
		and int(derived_stats.get("damage_reduction_percent", 0)) == 20
		and int(derived_stats.get("status_resistance_percent", 0)) == 18
		and int(derived_stats.get("turn_priority", 0)) == 9,
		"Phase 11 derived stat formulas return the documented preview fields"
	)
	_expect(derived_preview.get("formula_status") == "PROVISIONAL_PREVIEW", "Phase 11 stat formulas remain provisional")
	_expect(derived_preview.get("official_rewards_allowed") == false, "Phase 11 derived stat preview cannot grant official rewards")
	var tendency_allocation: Dictionary = stat_model.suggest_point_allocation({"health": 10}, {"health": 2, "focus": 1}, 5)
	_expect(
		tendency_allocation.get("valid") == true
		and tendency_allocation.get("allocation", {}).get("health") == 3
		and tendency_allocation.get("allocation", {}).get("focus") == 2
		and tendency_allocation.get("points_remaining") == 0,
		"Stat tendency point suggestions allocate the full budget deterministically"
	)
	_expect(not stat_model.allocate_points({"health": 10}, {"health": 6}, 5).get("valid", true), "Stat point allocation rejects an exceeded budget")

	var progression_view = load("res://src/rpg/phase11_progression_view_20260527.gd").new()
	progression_view.load_character({
		"character_id": "phase11-spec-preview",
		"species_id": "human_terran",
		"class_id": "engineer",
		"level": 2,
		"skill_points": 1,
		"learned_skills": ["systems_basics"],
		"stat_block": base_stats,
		"available_stat_points": 5,
		"authority_classification": "local_only",
		"ruleset_version": "phase11_20260521"
	})
	var combined_allocation: Dictionary = progression_view.preview_build_stat_allocation("engineer", "human_terran", {"health": 10}, 5)
	_expect(combined_allocation.get("valid") == true, "Progression view combines class and race stat tendencies")
	_expect(progression_view.get_available_species_ids().size() == 18, "Progression view exposes all playable species")
	_expect(progression_view.get_available_class_ids().size() == 8, "Progression view exposes all starter classes")
	_expect(
		progression_view.last_character_spec_preview.get("species_catalog_valid") == true
		and progression_view.last_character_spec_preview.get("class_catalog_valid") == true,
		"Progression view initializes both character spec catalogs: " + str(progression_view._catalog_load_errors)
	)
	var starseed_build: Dictionary = progression_view.preview_character_build({
		"character_id": "phase11-starseed-spec-preview",
		"species_id": "starseed",
		"physical_species_id": "human_terran",
		"class_id": "engineer",
		"level": 2,
		"stat_block": base_stats,
		"authority_classification": "local_only"
	}, [{"slot": "body", "equipment_tags": ["humanoid_armor"]}], [])
	_expect(starseed_build.get("legal") == true, "Starseed build preview accepts inherited physical-species equipment")
	var canonicalized_starseed_build: Dictionary = progression_view.preview_character_build({
		"character_id": "phase11-starseed-spec-preview-case",
		"species_id": "StarSeed",
		"physical_species_id": "human_terran",
		"class_id": "engineer",
		"level": 2,
		"stat_block": base_stats,
		"authority_classification": "local_only"
	}, [{"slot": "body", "equipment_tags": ["humanoid_armor"]}], [])
	_expect(canonicalized_starseed_build.get("legal") == true, "Build previews canonicalize species ids before resolving physical overlays")
	var build_preview: Dictionary = progression_view.preview_character_build({
		"character_id": "phase11-spec-preview",
		"species_id": "human_terran",
		"class_id": "engineer",
		"level": 2,
		"stat_block": base_stats,
		"authority_classification": "local_only"
	}, [], [{"tree_id": "systems"}])
	_expect(build_preview.get("legal") == true, "Phase 11 build validator accepts a complete compatible race/class build")
	var normalized_class_build: Dictionary = progression_view.preview_character_build({
		"character_id": "phase11-spec-preview-class-case",
		"species_id": "human_terran",
		"class_id": "Engineer",
		"level": 2,
		"stat_block": base_stats,
		"authority_classification": "local_only"
	}, [], [{"tree_id": "systems"}])
	_expect(normalized_class_build.get("legal") == true, "Build previews compare class ids using the catalog's normalized identifier")
	progression_view.free()

func _test_campaign_opening_controls() -> void:
	var progression = load("res://src/rpg/phase11_progression_view_20260527.gd").new()
	progression._ready()
	var path := "user://campaign-controls-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var view_script := preload("res://src/runtime/CampaignOpeningView.gd")
	var view := view_script.new()
	view.configure(progression, path)
	root.add_child(view)
	var name_input := view.find_child("CampaignCharacterName", true, false) as LineEdit
	var species := view.find_child("CampaignSpecies", true, false) as OptionButton
	var confirm := view.find_child("CampaignContinue", true, false) as Button
	var heading := view.find_child("CampaignHeading", true, false) as Label
	_expect(heading.text == "Halls of The Creator" and confirm.disabled, "A fresh campaign opens in the Halls and requires a name")
	for index in range(species.item_count):
		if species.get_item_metadata(index) == "anunnaki":
			species.select(index)
			species.item_selected.emit(index)
			break
	name_input.text = "Iri"
	name_input.text_changed.emit(name_input.text)
	_expect(not confirm.disabled, "Valid main character enables confirmation")
	confirm.pressed.emit()
	_expect(heading.text == "Choose a companion" and not FileAccess.file_exists(path), "Confirming the main character opens party formation")
	name_input.text = "Tess"
	name_input.text_changed.emit(name_input.text)
	confirm.pressed.emit()
	_expect(heading.text == "Ekur-Nibiru" and FileAccess.file_exists(path), "Beginning the journey saves the party and opens its starting area")
	var mentor_tile := view.find_child("CampaignTile1_2", true, false) as Button
	var blocked_tile := view.find_child("CampaignTile2_2", true, false) as Button
	var mentor := view.find_child("CampaignMentor", true, false) as Button
	var briefing := view.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(mentor.disabled and not mentor_tile.disabled, "The party must walk to the mentor before speaking")
	mentor_tile.pressed.emit()
	_expect(not mentor.disabled and blocked_tile.disabled, "Origin movement reaches the mentor and cannot enter blocked cells")
	mentor.pressed.emit()
	_expect(briefing.visible and briefing.text.contains("archive seals"), "Speaking to the mentor reveals the Ekur-Nibiru briefing")
	var mark_route := view.find_child("CampaignMarkReturn", true, false) as Button
	_expect(mark_route.disabled, "The party must reach the return anchor to mark it")
	for step in ["CampaignTile0_2", "CampaignTile0_3", "CampaignTile0_4"]:
		var tile := view.find_child(step, true, false) as Button
		_expect(not tile.disabled, "The route back contains walkable adjacent steps")
		tile.pressed.emit()
	_expect(not mark_route.disabled, "The mentor briefing and return position unlock the route marker")
	mark_route.pressed.emit()
	_expect(briefing.text.contains("return anchor is marked"), "Marking the return path updates the briefing")
	view.free()
	var resumed := view_script.new()
	resumed.configure(progression, path)
	root.add_child(resumed)
	var resume_button := resumed.find_child("CampaignContinue", true, false) as Button
	_expect(resume_button.text == "Resume campaign", "A previously committed party offers resume")
	resume_button.pressed.emit()
	var resumed_heading := resumed.find_child("CampaignHeading", true, false) as Label
	_expect(resumed_heading.text == "Ekur-Nibiru", "Resume returns to the first origin")
	var resumed_return_tile := resumed.find_child("CampaignTile0_4", true, false) as Button
	var resumed_briefing := resumed.find_child("CampaignMentorBriefing", true, false) as Label
	_expect(resumed_return_tile.text == "●" and resumed_briefing.text.contains("return anchor is marked"), "Resume restores the party position and marked route")
	resumed.free()
	DirAccess.remove_absolute(path)
	progression.free()

func _test_local_campaign_opening() -> void:
	var progression = load("res://src/rpg/phase11_progression_view_20260527.gd").new()
	progression._ready()
	var path := "user://campaign-opening-test-%s-%s.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	var campaign_script := preload("res://src/runtime/LocalCampaignOpening.gd")
	var campaign := campaign_script.new(progression, path)
	_expect(campaign.load_checkpoint().get("errors", []).has("campaign_missing"), "Fresh campaign slot is empty")
	var hero := {
		"name": "Iri",
		"species_id": "anunnaki",
		"class_id": "engineer",
		"origin_selection": {}
	}
	var companion := {
		"name": "Tess",
		"species_id": "human_terran",
		"class_id": "scout"
	}
	var missing_body := hero.duplicate(true)
	missing_body["species_id"] = "starseed"
	_expect(not campaign.start(missing_body, companion).get("ok", true), "Starseed must choose a physical species before creating the campaign")
	_expect(not FileAccess.file_exists(path), "Rejected creation leaves the campaign slot empty")
	var started := campaign.start(hero, companion)
	_expect(started.get("ok", false), "Campaign starts after both characters are valid")
	_expect(started.get("origin", {}).get("resolved_starting_area_id") == "nibiru_ekur_nibiru", "The main character sets the mixed party's first origin")
	_expect(started.get("authority_classification") == "local_only" and started.get("official_rewards_allowed") == false, "Opening save records private campaign progress")
	_expect(campaign.start(companion, hero).get("errors", []).has("campaign_already_exists"), "Starting again preserves the existing campaign")
	var resumed := campaign_script.new(progression, path).load_checkpoint()
	_expect(resumed == started, "A new campaign instance resumes the committed party and origin")
	_expect(not campaign.move_to(Vector2i(5, 2)).get("ok", true), "Campaign movement cannot jump across the map")
	_expect(not campaign.meet_mentor().get("ok", true), "Mentor contact requires the mentor tile")
	_expect(not campaign.mark_safe_return().get("ok", true), "Return anchor requires the briefing and a visit")
	_expect(campaign.move_to(Vector2i(1, 2)).get("ok", false), "Campaign accepts a single walkable step")
	_expect(not campaign.move_to(Vector2i(2, 2)).get("ok", true), "Campaign rejects a blocked tile")
	_expect(campaign.meet_mentor().get("ok", false), "Campaign persists mentor contact from the correct tile")
	var file := FileAccess.open(path, FileAccess.WRITE)
	if file != null:
		file.store_string(JSON.stringify({"schema_version": 1, "hero": hero, "companion": companion, "origin_world_id": "earth"}))
		file.close()
		_expect(campaign.load_checkpoint().get("errors", []).has("campaign_origin_changed"), "Resume rejects a checkpoint with an altered origin")
		DirAccess.remove_absolute(path)
	else:
		_expect(false, "Campaign test can exercise altered checkpoint handling")
	progression.free()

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
	var uppercase := manifest.duplicate(true)
	uppercase["package_sha256"] = str(manifest.get("package_sha256", "")).to_upper()
	var uppercase_rejected: Dictionary = verifier.verify_package_manifest(uppercase, _repo_root())
	_expect(not uppercase_rejected.get("ok", true), "canon manifest verifier rejects uppercase package hashes")
	_expect(uppercase_rejected.get("errors", []).has("invalid_package_sha256"), "canon manifest verifier reports uppercase package hash invalid")

func _test_world_region_and_chunk_runtime_boundaries() -> void:
	var loader = _load_repo_script("engine/world-runtime/phase12_region_manifest_loader_20260521.gd").new()
	var tile_model = _load_repo_script("engine/world-runtime/phase12_tile_metadata_model_20260521.gd").new()
	var collision_grid = _load_repo_script("engine/world-runtime/phase12_collision_grid_20260521.gd").new()
	var route_resolver = _load_repo_script("engine/world-runtime/phase12_travel_route_resolver_20260521.gd").new()
	var event_dispatcher = _load_repo_script("engine/world-runtime/phase12_map_event_dispatcher_20260521.gd").new()
	var encounter_model = _load_repo_script("engine/world-runtime/phase12_encounter_anchor_model_20260521.gd").new()
	var region: Dictionary = _read_repo_json("content/world-fixtures/dev_region_manifest_phase12_20260521.json")
	var chunk: Dictionary = _read_repo_json("content/world-fixtures/dev_chunk_phase12_20260521.json")

	var parsed: Dictionary = loader.parse_manifest(region)
	_expect(parsed.get("ok") == true, "world region manifest parses in Godot")
	var zone_ids: Array[String] = loader.list_zone_ids(region)
	_expect(zone_ids.has("dev_town_safe"), "world region exposes safe zone")
	_expect(zone_ids.has("dev_frontier_hostile"), "world region exposes hostile zone")
	_expect(region.get("authority_class") == "canon_manifest_required", "world region requires canon manifest authority")

	var wall_tile: Dictionary = tile_model.normalize_tile(chunk.get("tiles", [])[1])
	_expect(wall_tile.get("blocked") == true, "world tile metadata preserves blocked wall")
	_expect(not tile_model.is_walkable(wall_tile), "world tile metadata rejects blocked movement")
	collision_grid.build_from_tiles(chunk.get("tiles", []))
	_expect(collision_grid.is_blocked(1, 0), "world collision grid marks blocked tile")
	_expect(not collision_grid.is_blocked(0, 0), "world collision grid leaves open tile passable")

	var route: Dictionary = region.get("travel_routes", [])[0]
	var route_result: Dictionary = route_resolver.evaluate_route(route)
	var warnings: Array = route_result.get("warnings", [])
	_expect(warnings.has("hostile_zone_warning_required"), "world route requires hostile zone warning")
	_expect(warnings.has("inventory_at_risk_warning_required"), "world route requires inventory warning")

	var event_result: Dictionary = event_dispatcher.emit_map_event(chunk.get("event_anchors", [])[0])
	_expect(event_result.get("canonical_authority") == false, "world map event is not canonical authority")
	var anchor_errors: Array[String] = encounter_model.validate_anchor(chunk.get("encounter_anchors", [])[0])
	_expect(anchor_errors.is_empty(), "world encounter anchor fixture validates")
	var unsafe_anchor: Dictionary = chunk.get("encounter_anchors", [])[0].duplicate(true)
	unsafe_anchor["reward_authority_class"] = "client_authoritative"
	_expect(not encounter_model.validate_anchor(unsafe_anchor).is_empty(), "world encounter anchor rejects client reward authority")

func _test_phase12_chunk_streamer_local_fetch_runtime() -> void:
	var streamer = _load_repo_script("engine/world-runtime/phase12_chunk_streamer_20260521.gd").new()
	var chunk: Dictionary = _read_repo_json("content/world-fixtures/dev_chunk_phase12_20260521.json")
	var chunk_key := str(chunk.get("chunk_key", ""))
	var file_fetch: Dictionary = streamer.fetch_chunk_from_file(_repo_path("content/world-fixtures/dev_chunk_phase12_20260521.json"), chunk_key)
	_expect(file_fetch.get("schema_version") == "phase12.chunk_stream_fetch.v1", "phase12 chunk streamer emits fetch report schema")
	_expect(file_fetch.get("ok") == true, "phase12 chunk streamer fetches local chunk file")
	_expect(file_fetch.get("source") == "local_file", "phase12 chunk streamer reports local file source")
	_expect(file_fetch.get("canonical_authority") == false, "phase12 chunk streamer file fetch is not canonical authority")
	_expect(streamer.is_loaded(chunk_key), "phase12 chunk streamer caches fetched chunk")
	var neighbor_key := "phase12/local_neighbor/1/0/0"
	var origin := chunk.duplicate(true)
	origin["chunk_key"] = "phase12/local_origin/0/0/0"
	origin["neighbor_chunks"] = [neighbor_key]
	origin["content_hash"] = "sha256:" + "1".repeat(64)
	var neighbor := chunk.duplicate(true)
	neighbor["chunk_key"] = neighbor_key
	neighbor["neighbor_chunks"] = []
	neighbor["content_hash"] = "sha256:" + "2".repeat(64)
	var catalog := {
		origin.get("chunk_key"): origin,
		neighbor_key: neighbor
	}
	var ring: Dictionary = streamer.stream_neighbor_ring(str(origin.get("chunk_key")), catalog)
	_expect(ring.get("schema_version") == "phase12.chunk_stream_neighbor_ring.v1", "phase12 chunk streamer emits neighbor-ring schema")
	_expect(ring.get("ok") == true, "phase12 chunk streamer loads neighbor ring from catalog")
	_expect(ring.get("checks", []).has("phase12_neighbor_ring_streamed"), "phase12 chunk streamer reports neighbor ring check")
	_expect(ring.get("checks", []).has("phase12_chunk_streamer_preserves_non_canonical_boundary"), "phase12 chunk streamer reports non-canonical boundary check")
	_expect(ring.get("loaded_chunk_keys", []).has(neighbor_key), "phase12 chunk streamer loads neighbor chunk")
	var unsafe := chunk.duplicate(true)
	unsafe["canonical_authority"] = true
	var unsafe_validation: Dictionary = streamer.validate_chunk(chunk_key, unsafe)
	_expect(not unsafe_validation.get("ok", true), "phase12 chunk streamer rejects canonical authority claims")
	_expect(unsafe_validation.get("errors", []).has("chunk_claims_canonical_authority"), "phase12 chunk streamer reports canonical authority blocker")
	var uppercase_chunk := chunk.duplicate(true)
	uppercase_chunk["content_hash"] = "sha256:" + "D".repeat(64)
	var uppercase_chunk_validation: Dictionary = streamer.validate_chunk(chunk_key, uppercase_chunk)
	_expect(not uppercase_chunk_validation.get("ok", true), "phase12 chunk streamer rejects uppercase content hashes")
	_expect(uppercase_chunk_validation.get("errors", []).has("chunk_content_hash_invalid"), "phase12 chunk streamer reports uppercase content hash invalid")
	var snapshot: Dictionary = streamer.streaming_snapshot()
	_expect(snapshot.get("schema_version") == "phase12.chunk_stream_snapshot.v1", "phase12 chunk streamer emits cache snapshot")
	_expect(snapshot.get("authority") == "CLIENT_CHUNK_STREAMER_NOT_CANONICAL", "phase12 chunk streamer declares non-canonical authority")
	_expect(int(snapshot.get("loaded_chunk_count", 0)) >= 3, "phase12 chunk streamer snapshot counts loaded local chunks")
	_expect(snapshot.get("settlement_authority") == false, "phase12 chunk streamer has no settlement authority")
	var stress_streamer = _load_repo_script("engine/world-runtime/phase12_chunk_streamer_20260521.gd").new()
	var stress_snapshot: Dictionary = stress_streamer.streaming_stress_snapshot(str(origin.get("chunk_key")), catalog, {
		"max_loaded_chunks": 4,
		"max_estimated_bytes": 32_000,
		"max_minimap_cells": 4,
		"max_new_chunks": 4
	})
	_expect(stress_snapshot.get("schema_version") == "phase12.chunk_stream_stress_snapshot.v1", "phase12 chunk streamer emits stress snapshot schema")
	_expect(stress_snapshot.get("ok") == true, "phase12 chunk streamer stress snapshot fits local budget")
	_expect(stress_snapshot.get("authority") == "CLIENT_CHUNK_STREAMER_NOT_CANONICAL", "phase12 chunk streamer stress snapshot is non-canonical")
	_expect(stress_snapshot.get("canonical_authority") == false, "phase12 chunk streamer stress snapshot blocks canonical authority")
	_expect(stress_snapshot.get("settlement_authority") == false, "phase12 chunk streamer stress snapshot blocks settlement authority")
	_expect(int(stress_snapshot.get("loaded_chunk_count", 0)) == 2, "phase12 chunk streamer stress snapshot counts origin plus neighbor")
	_expect(int(stress_snapshot.get("minimap_cell_count", 0)) == int(stress_snapshot.get("loaded_chunk_count", 0)), "phase12 chunk streamer stress snapshot projects one minimap cell per chunk")
	_expect(str(stress_snapshot.get("stress_hash", "")).begins_with("sha256:"), "phase12 chunk streamer stress snapshot emits deterministic hash")
	_expect(stress_snapshot.get("procedural_preview_authority") == "local_preview_only_requires_canon_approval", "phase12 chunk streamer stress snapshot keeps procedural previews approval-bound")
	_expect(stress_snapshot.get("checks", []).has("phase12_streaming_stress_preserves_non_canonical_boundary"), "phase12 chunk streamer stress snapshot reports authority boundary")
	var over_budget_snapshot: Dictionary = stress_streamer.streaming_stress_snapshot(str(origin.get("chunk_key")), catalog, {
		"max_loaded_chunks": 1,
		"max_estimated_bytes": 128,
		"max_minimap_cells": 1,
		"max_new_chunks": 4
	})
	_expect(over_budget_snapshot.get("ok") == false, "phase12 chunk streamer stress snapshot blocks over-budget profiles")
	_expect(over_budget_snapshot.get("blockers", []).has("stress_loaded_chunk_budget_exceeded"), "phase12 chunk streamer stress snapshot reports chunk budget blocker")
	_expect(over_budget_snapshot.get("blockers", []).has("stress_memory_budget_exceeded"), "phase12 chunk streamer stress snapshot reports memory budget blocker")
	_expect(over_budget_snapshot.get("blockers", []).has("stress_minimap_cell_budget_exceeded"), "phase12 chunk streamer stress snapshot reports minimap budget blocker")
	var crash_hook = _load_repo_script("engine/telemetry-runtime/phase18_crash_hook_smoke_20260606.gd").new()
	var sensitive_context_key := "private" + "_key"
	var telemetry_context := {
		"app_version": "phase21-test",
		"recent_log_buffer": ["chunk stress path C:/Users/domin/secret", "no credential markers"]
	}
	telemetry_context[sensitive_context_key] = "fixture_sensitive_value_should_not_escape"
	var telemetry: Dictionary = crash_hook.build_chunk_streaming_stress_payload(over_budget_snapshot, telemetry_context)
	_expect(telemetry.get("schema_version") == "phase18.chunk_streaming_stress_telemetry.v1", "phase18 telemetry emits chunk streaming stress schema")
	_expect(telemetry.get("authority") == "local_chunk_streaming_stress_telemetry_not_deployed", "phase18 chunk stress telemetry stays local-only")
	_expect(telemetry.get("canonical_authority") == false, "phase18 chunk stress telemetry cannot become canonical authority")
	_expect(telemetry.get("settlement_authority") == false, "phase18 chunk stress telemetry cannot settle location")
	_expect(telemetry.get("can_apply_rewards") == false, "phase18 chunk stress telemetry cannot apply rewards")
	_expect(telemetry.get("can_upload_to_production") == false, "phase18 chunk stress telemetry cannot upload without deployed privacy approval")
	_expect(telemetry.get("telemetry_report", {}).get("classification") == "phase12_chunk_streaming_stress", "phase18 chunk stress telemetry classifies Phase 12 stress")
	_expect(telemetry.get("telemetry_report", {}).get("severity") == "warning", "phase18 chunk stress telemetry warns when blockers exist")
	_expect(telemetry.get("telemetry_report", {}).get("context", {}).get(sensitive_context_key) == "[REDACTED_SECRET]", "phase18 chunk stress telemetry redacts sensitive context keys")
	_expect(telemetry.get("chunk_streaming_stress", {}).get("blockers", []).has("stress_memory_budget_exceeded"), "phase18 chunk stress telemetry carries stress blockers")
	_expect(telemetry.get("chunk_streaming_stress", {}).get("source_stress_hash") == over_budget_snapshot.get("stress_hash"), "phase18 chunk stress telemetry binds source stress hash")
	_expect(str(telemetry.get("chunk_streaming_stress_telemetry_hash", "")).begins_with("sha256:"), "phase18 chunk stress telemetry emits deterministic hash")
	_expect(telemetry.get("warnings", []).has("production_telemetry_upload_requires_deployed_privacy_approval"), "phase18 chunk stress telemetry preserves production upload boundary")

func _test_network_session_replay_desync_boundaries() -> void:
	var relay = _load_repo_script("engine/network-runtime/phase15_command_relay_client_20260521.gd").new()
	var desync_detector = _load_repo_script("engine/network-runtime/phase15_desync_detector_20260521.gd").new()
	var replay_model = _load_repo_script("engine/network-runtime/phase15_replay_submission_model_20260521.gd").new()
	var session_state = _load_repo_script("engine/network-runtime/phase15_session_state_20260521.gd").new()
	var risk_gate = _load_repo_script("engine/network-runtime/phase15_network_risk_gate_20260521.gd").new()
	var settlement = _load_repo_script("engine/network-runtime/phase15_settlement_pipeline_client_20260521.gd").new()
	var session: Dictionary = _read_repo_json("content/network-fixtures/dev_network_session_phase15_20260521.json")
	var command: Dictionary = _read_repo_json("content/network-fixtures/dev_network_command_phase15_20260521.json")
	var match_result: Dictionary = _read_repo_json("content/network-fixtures/dev_network_match_result_phase15_20260521.json")

	var required_warnings: Array[String] = risk_gate.required_warnings(session.get("session_type", ""))
	_expect(required_warnings.has("lootable_match"), "network risk gate requires lootable warning")
	_expect(required_warnings.has("at_risk_inventory"), "network risk gate requires inventory warning")
	_expect(risk_gate.is_confirmation_required(session.get("session_type", "")), "network risk gate requires confirmation")
	_expect(session.get("non_canonical") == true, "network session fixture remains non-canonical")
	_expect(session.get("settlement_requires_validation") == true, "network session requires settlement validation")

	session_state.session_id = session.get("session_id", "")
	session_state.session_type = session.get("session_type", "")
	_expect(session_state.advance_cursor(command.get("sequence", 0)), "network session cursor accepts next command")
	_expect(not session_state.advance_cursor(command.get("sequence", 0)), "network session cursor rejects duplicate command")
	var relay_result: Dictionary = relay.submit_command(command)
	_expect(relay_result.get("accepted") == true, "network relay accepts complete command evidence")
	_expect(relay_result.get("authority") == "relay_evidence_only", "network relay remains evidence-only")
	_expect(not relay.submit_command({"session_id": session.get("session_id", "")}).get("accepted", true), "network relay rejects missing sequence")

	var synced: Dictionary = desync_detector.compare_hashes(match_result.get("replay_hash", ""), match_result.get("replay_hash", ""))
	var desynced: Dictionary = desync_detector.compare_hashes(match_result.get("replay_hash", ""), "sha256:different")
	_expect(not synced.get("desynced", true), "network desync detector accepts matching hashes")
	_expect(desynced.get("desynced") == true, "network desync detector flags divergent hashes")
	_expect(desynced.get("settlement_allowed") == false, "network desync blocks settlement")

	var replay_submission: Dictionary = replay_model.build_submission(
		session.get("session_id", ""),
		match_result.get("replay_hash", ""),
		match_result.get("command_log_hash", "")
	)
	_expect(replay_submission.get("evidence_only") == true, "network replay submission is evidence-only")
	_expect(str(replay_submission.get("replay_hash", "")).begins_with("sha256:"), "network replay submission carries replay hash")
	var quarantine: Dictionary = settlement.recommend_settlement({"valid": true, "suspicious": true})
	_expect(quarantine.get("recommendation") == "quarantine_review", "network settlement suspicious result is quarantined")
	_expect(quarantine.get("canonical_change") == false, "network settlement client cannot make canonical change")

func _test_phase15_godot_websocket_transport_adapter() -> void:
	var TransportAdapter = _load_repo_script("engine/network-runtime/phase15_websocket_transport_adapter_20260608.gd")
	var adapter = TransportAdapter.new()
	var command: Dictionary = _read_repo_json("content/network-fixtures/dev_network_command_phase15_20260521.json")
	var configured: Dictionary = adapter.configure("wss://user:secret@relay.frontierbattle.invalid/session?token=secret", command.get("session_id", ""))
	_expect(configured.get("schema_version") == "phase15.godot_websocket_transport_adapter.v1", "phase15 Godot websocket adapter emits schema")
	_expect(configured.get("authority") == "GODOT_WEBSOCKET_TRANSPORT_ADAPTER_NOT_DEPLOYED_RELAY", "phase15 Godot websocket adapter has no deployed relay authority")
	_expect(configured.get("configured") == true, "phase15 Godot websocket adapter accepts websocket endpoint and session")
	_expect(configured.get("canonical_authority") == false, "phase15 Godot websocket adapter cannot become canonical authority")
	_expect(configured.get("settlement_authority") == false, "phase15 Godot websocket adapter cannot settle")
	_expect(str(configured.get("endpoint_redacted", "")).find("secret") == -1, "phase15 Godot websocket adapter redacts endpoint secrets")
	var connect_packet: Dictionary = adapter.build_connect_packet()
	_expect(connect_packet.get("client_can_settle") == false, "phase15 Godot websocket connect packet cannot settle")
	_expect(connect_packet.get("requested_capabilities", []).has("reconnect_resume_cursor"), "phase15 Godot websocket connect packet requests reconnect cursor")
	var prepared: Dictionary = adapter.build_command_frame(command)
	_expect(prepared.get("accepted") == true, "phase15 Godot websocket adapter prepares signed command frame")
	_expect(prepared.get("settlement_authority") == false, "phase15 Godot websocket prepared frame has no settlement authority")
	_expect(int(prepared.get("frame_byte_length", 0)) > 0, "phase15 Godot websocket prepared frame serializes bytes")
	_expect(str(prepared.get("frame_json", "")).find("phase15.godot_websocket_command_frame.v1") >= 0, "phase15 Godot websocket prepared frame carries command-frame schema")
	var blocked_session: Dictionary = command.duplicate(true)
	blocked_session["session_id"] = "other_session"
	_expect(adapter.build_command_frame(blocked_session).get("blockers", []).has("command_session_mismatch"), "phase15 Godot websocket adapter blocks mismatched session")
	var blocked_signature: Dictionary = command.duplicate(true)
	blocked_signature.erase("command_signature")
	_expect(adapter.build_command_frame(blocked_signature).get("blockers", []).has("command_signature_required"), "phase15 Godot websocket adapter requires command signature")
	var ack: Dictionary = adapter.apply_relay_ack({"session_id": command.get("session_id", ""), "sequence": command.get("sequence", 0), "accepted": true})
	_expect(ack.get("relay_evidence_only") == true, "phase15 Godot websocket relay ack is evidence-only")
	_expect(ack.get("requires_validator_replay") == true, "phase15 Godot websocket relay ack still requires validator replay")
	var snapshot: Dictionary = adapter.transport_snapshot()
	_expect(snapshot.get("transport_kind") == "godot_websocket_peer", "phase15 Godot websocket adapter snapshot names WebSocketPeer transport")
	_expect(snapshot.get("production_blockers", []).has("deployed_relay_endpoint_required_for_production"), "phase15 Godot websocket adapter preserves deployed relay blocker")
	_expect(snapshot.get("prepared_frame_count") == 1, "phase15 Godot websocket adapter counts prepared frames")

func _test_phase15_high_risk_session_matrix_fixture() -> void:
	var risk_gate = _load_repo_script("engine/network-runtime/phase15_network_risk_gate_20260521.gd").new()
	var session_state = _load_repo_script("engine/network-runtime/phase15_session_state_20260521.gd").new()
	var settlement = _load_repo_script("engine/network-runtime/phase15_settlement_pipeline_client_20260521.gd").new()
	var matrix: Dictionary = _read_repo_json("content/network-fixtures/dev_high_risk_session_matrix_phase15_20260601.json")
	var risk_policy: Dictionary = matrix.get("risk_policy", {})
	var sessions: Array = matrix.get("sessions", [])
	var co_op: Dictionary = {}
	var lootable: Dictionary = {}

	for entry in sessions:
		if entry is Dictionary:
			if entry.get("session_type", "") == "co_op_pve":
				co_op = entry
			if entry.get("session_type", "") == "lootable_arena":
				lootable = entry

	_expect(matrix.get("canonical_authority") == false, "phase15 high-risk matrix is not canonical authority")
	_expect(matrix.get("settlement_authority") == false, "phase15 high-risk matrix is not settlement authority")
	_expect(not co_op.is_empty(), "phase15 matrix includes co-op PvE fixture")
	_expect(not lootable.is_empty(), "phase15 matrix includes lootable PvP fixture")
	_expect(co_op.get("settlement_targets", []).has("xp_progression_settlement"), "co-op fixture targets XP settlement review")
	_expect(co_op.get("settlement_targets", []).has("pve_loot_settlement"), "co-op fixture targets PvE loot settlement review")
	_expect(int(co_op.get("recent_pair_events", -1)) == 0, "co-op fixture starts from clean pair-event graph")

	var required_warnings: Array[String] = risk_gate.required_warnings(lootable.get("session_type", ""))
	_expect(required_warnings.has("lootable_match"), "lootable matrix requires lootable warning")
	_expect(required_warnings.has("at_risk_inventory"), "lootable matrix requires inventory warning")
	_expect(risk_gate.is_confirmation_required(lootable.get("session_type", "")), "lootable matrix requires confirmation")
	_expect(int(lootable.get("reward_attempt_value", 0)) > int(risk_policy.get("high_value_reward_threshold", 0)), "lootable matrix covers high-value reward attempts")
	_expect(int(lootable.get("recent_pair_events", 0)) >= int(risk_policy.get("repeated_pair_event_threshold", 0)), "lootable matrix covers repeated pair events")

	var participants: Array = lootable.get("participants", [])
	_expect(participants.size() == 2, "lootable matrix covers two PvP participants")
	if participants.size() == 2:
		_expect(participants[0].get("device_id", "") == participants[1].get("device_id", ""), "lootable matrix covers shared-device risk")
		_expect(participants[0].get("active_session_ids", []).size() > 1, "lootable matrix covers active-session graph conflict")

	var commands: Array = lootable.get("commands", [])
	_expect(commands.size() == 3, "lootable matrix covers multiple command-risk cases")
	session_state.session_id = lootable.get("session_id", "")
	session_state.session_type = lootable.get("session_type", "")
	_expect(session_state.advance_cursor(int(commands[0].get("sequence", 0))), "lootable matrix cursor accepts first command")
	_expect(session_state.advance_cursor(int(commands[1].get("sequence", 0))), "lootable matrix cursor accepts next command")
	_expect(not session_state.advance_cursor(int(commands[1].get("sequence", 0))), "lootable matrix cursor rejects duplicate command")
	_expect(not commands[1].get("risk_confirmations", []).has("at_risk_inventory"), "lootable matrix includes missing confirmation case")
	_expect(int(commands[2].get("distance_moved", 0)) > 3, "lootable matrix includes impossible movement case")

	var quarantine: Dictionary = settlement.recommend_settlement({"valid": true, "suspicious": true})
	_expect(quarantine.get("recommendation") == "quarantine_review", "lootable matrix suspicious result is quarantined")
	_expect(quarantine.get("canonical_change") == false, "lootable matrix settlement client remains non-canonical")

func _test_phase16_hosting_reconnect_fallback_migration_boundaries() -> void:
	var host_manifest_model = _load_repo_script("engine/hosting-runtime/phase16_host_manifest_model_20260521.gd").new()
	var host_trust = _load_repo_script("engine/hosting-runtime/phase16_host_trust_policy_20260521.gd").new()
	var discovery = _load_repo_script("engine/hosting-runtime/phase16_host_discovery_client_20260521.gd").new()
	var relay_fallback = _load_repo_script("engine/hosting-runtime/phase16_relay_fallback_model_20260521.gd").new()
	var host_migration = _load_repo_script("engine/hosting-runtime/phase16_host_migration_model_20260521.gd").new()
	var hosting_adapter = _load_repo_script("engine/hosting-runtime/phase16_hosting_session_adapter_20260521.gd").new()
	var trusted_manifest := {
		"host_id": "host:trusted",
		"host_public_key": "dev_public_key",
		"build_hash": "sha256:" + "1".repeat(64),
		"protocol_version": "phase16_20260521",
		"trust_tier": "trusted_for_high_risk_with_review",
		"supported_session_types": ["lootable_pvp", "co_op_pve"],
		"supported_risk_tiers": ["high_review_required", "standard"],
		"migration_support": true,
		"relay_fallback_support": true,
		"canonical_authority": false
	}
	var canonical_claim_manifest := trusted_manifest.duplicate(true)
	canonical_claim_manifest["host_id"] = "host:bad"
	canonical_claim_manifest["canonical_authority"] = true

	var model = host_manifest_model.from_dict(trusted_manifest)
	_expect(model.is_valid_boundary(), "hosting manifest accepts non-canonical trusted host boundary")
	_expect(host_trust.can_host_session(trusted_manifest, "lootable_pvp", "high_review_required"), "hosting trust policy allows reviewed high-risk host")
	_expect(not host_trust.can_host_session(canonical_claim_manifest, "lootable_pvp", "high_review_required"), "hosting trust policy rejects canonical authority claims")
	discovery.ingest_host_manifest(canonical_claim_manifest)
	discovery.ingest_host_manifest(trusted_manifest)
	_expect(discovery.find_hosts_for_session("lootable_pvp", "high_review_required").size() == 1, "hosting discovery filters canonical-claiming hosts")

	var low_risk_fallback: Dictionary = relay_fallback.get_failure_state("sha256:" + "2".repeat(64), false)
	var high_risk_fallback: Dictionary = relay_fallback.get_failure_state("sha256:" + "3".repeat(64), true)
	_expect(low_risk_fallback.get("state") == "recoverable_pause", "relay fallback pauses recoverable low-risk sessions")
	_expect(high_risk_fallback.get("state") == "review_required", "relay fallback requires review for high-risk sessions")
	_expect(high_risk_fallback.get("settle_automatically") == false, "relay fallback never settles automatically")

	var migration: Dictionary = host_migration.build_migration_request(
		"session:frontier",
		"host:old",
		"host:trusted",
		"sha256:" + "4".repeat(64)
	)
	_expect(migration.get("requires_client_ack") == true, "host migration requires client acknowledgement")
	_expect(migration.get("preserve_replay_evidence") == true, "host migration preserves replay evidence")

	var hosting_plan: Dictionary = hosting_adapter.build_hosting_session_plan(
		{
			"session_id": "session:frontier",
			"session_type": "lootable_pvp",
			"risk_tier": "high_review_required",
			"ruleset_hash": "sha256:" + "5".repeat(64),
			"manifest_hash": "sha256:" + "6".repeat(64),
			"canonical_authority": false,
			"client_can_settle_canon": false
		},
		[canonical_claim_manifest, trusted_manifest],
		{
			"host_id": "host:old",
			"checkpoint_hash": "sha256:" + "7".repeat(64),
			"command_log_hash": "sha256:" + "8".repeat(64),
			"replay_hash": "sha256:" + "9".repeat(64),
			"evidence_only": true,
			"settlement_requires_validation": true
		}
	)
	_expect(hosting_plan.get("schema_version") == "phase16.hosting_session_adapter.v1", "phase16 hosting adapter emits versioned schema")
	_expect(hosting_plan.get("status") == "ready_for_validator_review", "phase16 hosting adapter selects reviewed host")
	_expect(hosting_plan.get("authority") == "HOSTING_SESSION_ADAPTER_LOCAL_EVIDENCE_NOT_DEPLOYED_HOSTING", "phase16 hosting adapter is local evidence only")
	_expect(hosting_plan.get("canonical_authority") == false, "phase16 hosting adapter cannot claim canon")
	_expect(hosting_plan.get("settlement_authority") == false, "phase16 hosting adapter cannot settle")
	_expect(hosting_plan.get("selected_host", {}).get("host_id") == "host:trusted", "phase16 hosting adapter chooses eligible host")
	_expect(hosting_plan.get("rejected_hosts", []).size() == 1, "phase16 hosting adapter rejects unsafe host")
	_expect(hosting_plan.get("fallback", {}).get("state") == "review_required", "phase16 hosting adapter requires review fallback for high risk")
	_expect(hosting_plan.get("migration", {}).get("preserve_replay_evidence") == true, "phase16 hosting adapter preserves migration replay evidence")
	_expect(hosting_plan.get("relay_evidence", {}).get("validator_replay_required") == true, "phase16 hosting adapter requires validator replay")
	_expect(str(hosting_plan.get("hosting_plan_hash", "")).begins_with("sha256:"), "phase16 hosting adapter emits deterministic plan hash")

	var unsafe_plan: Dictionary = hosting_adapter.build_hosting_session_plan(
		{
			"session_id": "session:unsafe",
			"session_type": "lootable_pvp",
			"risk_tier": "high_review_required",
			"ruleset_hash": "sha256:" + "a".repeat(64),
			"manifest_hash": "sha256:" + "b".repeat(64),
			"client_can_settle_canon": true
		},
		[canonical_claim_manifest],
		{
			"host_id": "host:old",
			"checkpoint_hash": "sha256:" + "c".repeat(64),
			"evidence_only": true,
			"settlement_requires_validation": true
		}
	)
	_expect(unsafe_plan.get("status") == "blocked", "phase16 hosting adapter blocks unsafe hosting plan")
	var uppercase_hash_plan: Dictionary = hosting_adapter.build_hosting_session_plan(
		{
			"session_id": "session:uppercase-hash",
			"session_type": "lootable_pvp",
			"risk_tier": "high_review_required",
			"ruleset_hash": "sha256:" + "A".repeat(64),
			"manifest_hash": "sha256:" + "b".repeat(64),
			"client_can_settle_canon": false
		},
		[trusted_manifest],
		{
			"host_id": "host:old",
			"checkpoint_hash": "sha256:" + "c".repeat(64),
			"evidence_only": true,
			"settlement_requires_validation": true
		}
	)
	_expect(uppercase_hash_plan.get("status") == "blocked", "phase16 hosting adapter blocks uppercase request hashes")
	_expect(uppercase_hash_plan.get("blockers", []).has("ruleset_hash_invalid"), "phase16 hosting adapter rejects uppercase ruleset hash")
	_expect(unsafe_plan.get("blockers", []).has("client_settlement_authority_claimed"), "phase16 hosting adapter blocks client settlement claims")
	_expect(unsafe_plan.get("blockers", []).has("no_eligible_host"), "phase16 hosting adapter blocks when no host is eligible")

func _test_phase08_world_sync_cache_repair_boundaries() -> void:
	var sync_client = _load_repo_script("engine/canon-runtime/phase08_world_sync_client_20260521.gd").new()
	var repair_service = _load_repo_script("engine/local-cache/phase08_cache_repair_service_20260521.gd").new()
	var request: Dictionary = sync_client.build_sync_request(84532, "dev_frontier_hostile")
	_expect(request.get("chainId") == 84532, "world sync request carries target chain id")
	_expect(request.get("requestedZoneId") == "dev_frontier_hostile", "world sync request carries requested zone")
	sync_client.apply_sync_response({
		"ok": true,
		"staleClient": true,
		"diff": {"toVersion": "phase08-dev-2", "repairRequired": true},
		"warnings": ["manual_review_required"]
	})
	_expect(sync_client.repair_required, "world sync marks repair required from indexer diff")
	_expect(not sync_client.can_enter_canonical_gameplay(), "world sync blocks canonical gameplay during repair")
	_expect(sync_client.last_warnings.has("Client is stale; block high-risk gameplay until updated."), "world sync preserves stale client warning")
	repair_service.mark_cache_suspect("reorg_detected")
	_expect(repair_service.cache_marked_suspect, "cache repair service marks suspect cache")
	_expect(repair_service.plan_full_rebuild().has("Verify content package hashes."), "cache repair plan verifies package hashes")
	var repaired: Dictionary = repair_service.complete_repair("phase08-dev-2")
	_expect(repaired.get("repaired") == true, "cache repair service reports repair completion")
	_expect(not repair_service.cache_marked_suspect, "cache repair clears suspect flag after completion")

func _test_phase09_gui_update_overlay_states() -> void:
	var manifest := _read_repo_json("content/gui-manifests/dev_gui_manifest_phase09_20260521.json")
	var loader = _load_repo_script("engine/gui-runtime/phase09_gui_manifest_loader_20260521.gd").new()
	var verifier = _load_repo_script("engine/gui-runtime/phase09_gui_manifest_verifier_20260521.gd").new()
	var capability_detector = _load_repo_script("engine/gui-runtime/phase09_platform_capability_detector_20260521.gd").new()
	var warning_model = _load_repo_script("engine/gui-runtime/phase09_gui_warning_model_20260521.gd").new()
	var update_service = _load_repo_script("engine/gui-runtime/phase09_gui_update_service_20260521.gd").new()
	update_service.configure_dependencies(verifier, capability_detector, warning_model)
	var loaded: Dictionary = loader.load_manifest_from_json_text(JSON.stringify(manifest))
	_expect(loaded.get("ok") == true, "phase09 GUI manifest loader parses fixture JSON")
	_expect(loader.select_screen(loaded.get("manifest", {}), "sync_status_overlay").get("layout_kind") == "overlay", "phase09 GUI manifest loader selects screens")
	var mismatch: Dictionary = verifier.verify_manifest(manifest, "sha256:" + "0".repeat(64))
	var actual_manifest_hash := str(mismatch.get("actual_manifest_hash", ""))
	_expect(actual_manifest_hash.begins_with("sha256:"), "phase09 GUI manifest verifier computes actual hash")
	_expect(mismatch.get("ok") == false, "phase09 GUI manifest verifier rejects hash mismatch")
	var uppercase_expected_hash := "sha256:" + actual_manifest_hash.substr(7).to_upper()
	var uppercase_expected: Dictionary = verifier.verify_manifest(manifest, uppercase_expected_hash)
	_expect(uppercase_expected.get("ok") == false, "phase09 GUI manifest verifier rejects uppercase expected hashes")
	_expect(uppercase_expected.get("errors", []).has("Invalid expected GUI manifest hash"), "phase09 GUI manifest verifier reports uppercase expected hash invalid")
	var verified: Dictionary = verifier.verify_manifest(manifest, actual_manifest_hash)
	_expect(verified.get("ok") == true, "phase09 GUI manifest verifier accepts matching hash")
	_expect(verified.get("errors", []).is_empty(), "phase09 GUI manifest verifier has no errors for matching hash")
	var trusted_manifest := manifest.duplicate(true)
	var trusted_verified: Dictionary = verifier.verify_manifest(trusted_manifest)
	_expect(trusted_verified.get("ok") == true, "phase09 GUI manifest verifier accepts local trusted-record fixture")
	_expect(trusted_verified.get("trusted_record", {}).get("ok") == true, "phase09 GUI manifest verifier reports trusted-record pass")
	var uppercase_payload_manifest := trusted_manifest.duplicate(true)
	var uppercase_payload_record: Dictionary = uppercase_payload_manifest.get("trusted_record", {}).duplicate(true)
	uppercase_payload_record["signed_payload_hash"] = "sha256:" + str(uppercase_payload_record.get("signed_payload_hash", "")).substr(7).to_upper()
	uppercase_payload_manifest["trusted_record"] = uppercase_payload_record
	var uppercase_payload_rejected: Dictionary = verifier.verify_manifest(uppercase_payload_manifest)
	_expect(uppercase_payload_rejected.get("ok") == false, "phase09 GUI manifest verifier rejects uppercase trusted-record payload hashes")
	_expect(uppercase_payload_rejected.get("errors", []).has("trusted_record_payload_hash_mismatch"), "phase09 GUI manifest verifier reports uppercase trusted-record payload hash mismatch")
	var tampered_trusted_manifest := trusted_manifest.duplicate(true)
	tampered_trusted_manifest["trusted_record"]["signature"] = Marshalls.raw_to_base64("tampered-local-signature".to_utf8_buffer())
	var trusted_rejected: Dictionary = verifier.verify_manifest(tampered_trusted_manifest)
	_expect(trusted_rejected.get("ok") == false, "phase09 GUI manifest verifier rejects tampered trusted-record payload hash")
	_expect(trusted_rejected.get("errors", []).has("trusted_record_bundle_entry_mismatch"), "phase09 GUI manifest verifier rejects trusted-record drift from the local trust bundle")
	var alias_trusted_manifest := trusted_manifest.duplicate(true)
	alias_trusted_manifest.erase("trusted_record")
	alias_trusted_manifest["trustedRecord"] = trusted_manifest.get("trusted_record")
	var trusted_alias_verified: Dictionary = verifier.verify_manifest(alias_trusted_manifest)
	_expect(trusted_alias_verified.get("ok") == true, "phase09 GUI manifest verifier accepts trustedRecord alias")
	_expect(trusted_alias_verified.get("trusted_record", {}).get("ok") == true, "phase09 GUI manifest verifier validates trustedRecord alias payload")
	var malformed_gui_manifest := trusted_manifest.duplicate(true)
	malformed_gui_manifest["trusted_record"] = []
	var malformed_gui_verified: Dictionary = verifier.verify_manifest(malformed_gui_manifest)
	_expect(
		malformed_gui_verified.get("ok") == true,
		"phase09 GUI manifest verifier tolerates malformed trusted_record without crashing",
	)
	_expect(
		malformed_gui_verified.get("trusted_record", {}).get("warnings", []).has("trusted_record_missing_or_non_dict"),
		"phase09 GUI manifest verifier reports malformed trusted_record warning",
	)
	_expect(capability_detector.has_required_capabilities(manifest.get("required_capabilities", []), capability_detector.detect_capabilities()).get("ok") == true, "phase09 platform capability detector covers required fixture capabilities")
	var desktop_snapshot: Dictionary = capability_detector.platform_capability_snapshot("desktop")
	_expect(desktop_snapshot.get("schema_version") == "phase09.platform_capability_snapshot.v1", "phase09 platform detector emits snapshot schema")
	_expect(desktop_snapshot.get("authority") == "CLIENT_PLATFORM_CAPABILITY_DETECTION_NOT_CERTIFICATION", "phase09 platform detector is not certification authority")
	_expect(desktop_snapshot.get("capabilities", []).has("keyboard_mouse"), "phase09 platform detector exposes desktop keyboard capability")
	_expect(desktop_snapshot.get("certification_authority") == false, "phase09 platform detector does not certify platforms")
	var web_report: Dictionary = capability_detector.manifest_support_report(manifest, "web")
	_expect(web_report.get("schema_version") == "phase09.platform_manifest_support.v1", "phase09 platform detector emits manifest support schema")
	_expect(web_report.get("ok") == true, "phase09 platform detector accepts web fixture support")
	_expect(web_report.get("checks", []).has("phase09_manifest_platform_supported"), "phase09 platform detector reports platform support")
	_expect(web_report.get("checks", []).has("phase09_platform_capability_detection_preserves_non_canonical_boundary"), "phase09 platform detector reports non-canonical boundary")
	var unsafe_manifest := manifest.duplicate(true)
	unsafe_manifest["canonical_authority"] = true
	var unsafe_report: Dictionary = capability_detector.manifest_support_report(unsafe_manifest, "android")
	_expect(unsafe_report.get("ok") == false, "phase09 platform detector rejects authority-claiming manifest")
	_expect(unsafe_report.get("blockers", []).has("manifest_claims_canonical_authority"), "phase09 platform detector reports canonical authority blocker")
	var warning_state: Dictionary = warning_model.build_warning_state("HOSTILE_ZONE_ENTRY", manifest)
	_expect(warning_state.get("requires_confirmation") == true, "phase09 warning model preserves high consequence confirmation")
	var update_decision: Dictionary = update_service.evaluate_gui_update(manifest, {"expected_gui_manifest_hash": actual_manifest_hash})
	_expect(update_decision.get("decision") == "apply_gui_manifest", "phase09 GUI update service applies verified supported manifest")
	var overlay = load("res://src/gui/phase09_gui_update_overlay_20260521.gd").new()
	overlay.show_warning({
		"state_family": "MINIMUM_CLIENT_VERSION_UNSUPPORTED",
		"title": "Update required",
		"body": "Install the current client before entering canon gameplay.",
		"primary_action": "Update",
		"secondary_action": "Quit"
	})
	var summary: Dictionary = overlay.status_summary()
	_expect(summary.get("visible") == true, "phase09 overlay becomes visible for blocking warning")
	_expect(summary.get("state_family") == "MINIMUM_CLIENT_VERSION_UNSUPPORTED", "phase09 overlay records state family")
	_expect(summary.get("high_risk_gameplay_blocked") == true, "phase09 overlay blocks high-risk gameplay for update-required state")
	_expect(summary.get("primary_action") == "Update", "phase09 overlay exposes primary action")
	overlay.apply_sync_status({
		"ok": true,
		"staleClient": false,
		"diff": {"repairRequired": false},
		"warnings": ["offline_limited_mode"]
	})
	var offline_summary: Dictionary = overlay.status_summary()
	_expect(offline_summary.get("offline_limited_mode") == true, "phase09 overlay enters offline limited mode")
	_expect(overlay.can_enter_high_risk_gameplay() == false, "phase09 overlay blocks high-risk gameplay while offline")
	overlay.apply_sync_status({"ok": true, "staleClient": false, "diff": {"repairRequired": false}, "warnings": []})
	_expect(overlay.status_summary().get("visible") == false, "phase09 overlay clears after healthy sync")
	_expect(overlay.can_enter_high_risk_gameplay(), "phase09 overlay allows high-risk gameplay after healthy sync")
	overlay.free()

func _test_phase18_telemetry_runtime_privacy_boundaries() -> void:
	var redactor = _load_repo_script("engine/telemetry-runtime/phase18_telemetry_redactor_20260521.gd").new()
	var queue = _load_repo_script("engine/telemetry-runtime/phase18_telemetry_queue_20260521.gd").new()
	var crash_hook = _load_repo_script("engine/telemetry-runtime/phase18_crash_hook_smoke_20260606.gd").new()
	var sensitive_header_key := "author" + "ization:"
	var sensitive_token_key := "private" + "_key"
	var sensitive_api_key := "x-api" + "-key:"
	var sensitive_auth_scheme := "Bea" + "rer"
	var report := {
		"message": sensitive_header_key + " " + sensitive_auth_scheme + " abc123",
		sensitive_token_key: "do-not-commit",
		"breadcrumbs": ["safe", sensitive_api_key + " abc"],
		"classification": "NETWORK_DESYNC"
	}
	var clean: Dictionary = redactor.redact_report(report)
	_expect(clean.get("message") == "[REDACTED_SECRET]", "telemetry redactor removes authorization values")
	_expect(clean.get(sensitive_token_key) == "[REDACTED_SECRET]", "telemetry redactor removes private key fields")
	_expect(clean.get("breadcrumbs", [])[1] == "[REDACTED_SECRET]", "telemetry redactor removes array secrets")
	for i in range(105):
		queue.enqueue({"report_id": "report:" + str(i)})
	_expect(queue.size() == 100, "telemetry queue enforces max offline reports")
	var batch: Array = queue.dequeue_batch(7)
	_expect(batch.size() == 7, "telemetry queue dequeues bounded batch")
	_expect(queue.size() == 93, "telemetry queue retains remaining reports after batch")
	var crash_payload: Dictionary = crash_hook.build_crash_hook_payload(
		"ENGINE_CRASH",
		"fatal",
		sensitive_header_key + " " + sensitive_auth_scheme + " crash value",
		{
			"app_version": "0.0.0-phase21",
			"platform": "windows-dev",
			"recent_log_buffer": ["safe breadcrumb", sensitive_api_key + " abc"],
			sensitive_token_key: "local-test-only",
		},
		["Phase21OriginProductionView._ready", sensitive_header_key + " " + sensitive_auth_scheme + " frame"]
	)
	var telemetry_report: Dictionary = crash_payload.get("telemetry_report", {})
	var telemetry_context: Dictionary = telemetry_report.get("context", {})
	_expect(crash_payload.get("schema_version") == "phase18.godot_crash_hook_smoke.v1", "phase18 crash hook smoke exposes schema")
	_expect(crash_payload.get("canonical_authority") == false, "phase18 crash hook smoke is not canonical authority")
	_expect(crash_payload.get("settlement_authority") == false, "phase18 crash hook smoke is not settlement authority")
	_expect(crash_payload.get("source_map_evidence_required") == true, "phase18 crash hook requires source map evidence")
	_expect(crash_payload.get("symbol_artifact_required") == true, "phase18 crash hook requires symbol artifacts")
	_expect(str(crash_payload.get("crash_hook_hash", "")).begins_with("sha256:"), "phase18 crash hook emits deterministic hash")
	_expect(telemetry_report.get("message") == "[REDACTED_SECRET]", "phase18 crash hook redacts crash messages")
	_expect(telemetry_context.get(sensitive_token_key) == "[REDACTED_SECRET]", "phase18 crash hook redacts sensitive context keys")
	_expect(telemetry_context.get("recent_log_buffer", [])[1] == "[REDACTED_SECRET]", "phase18 crash hook redacts log buffers")
	var origin_view = load("res://src/runtime/phase21_origin_production_view_20260606.gd").new()
	var origin_renderer: Dictionary = origin_view.origin_start_renderer_snapshot(
		"earth_ancient_greece_asterion_polis",
		["acknowledge_arrival", "speak_to_mentor"]
	)
	var origin_payload: Dictionary = crash_hook.build_origin_renderer_payload(origin_renderer, {
		"recent_log_buffer": ["origin renderer open", sensitive_api_key + " abc"],
		sensitive_token_key: "local-test-only",
	})
	var origin_report: Dictionary = origin_payload.get("telemetry_report", {})
	var origin_context: Dictionary = origin_report.get("context", {})
	var origin_summary: Dictionary = origin_payload.get("origin_renderer", {})
	_expect(origin_payload.get("schema_version") == "phase18.origin_renderer_telemetry.v1", "phase18 origin renderer telemetry emits schema")
	_expect(origin_payload.get("authority") == "local_origin_renderer_telemetry_not_deployed", "phase18 origin renderer telemetry is local only")
	_expect(origin_payload.get("canonical_authority") == false, "phase18 origin renderer telemetry is not canonical authority")
	_expect(origin_payload.get("settlement_authority") == false, "phase18 origin renderer telemetry is not settlement authority")
	_expect(origin_report.get("classification") == "phase21_origin_renderer", "phase18 origin renderer telemetry classifies origin diagnostics")
	_expect(origin_report.get("severity") == "warning", "phase18 origin renderer telemetry warns for pending tutorial steps")
	_expect(origin_context.get("world_checkpoint") == "phase21_origin_start_renderer", "phase18 origin renderer telemetry binds checkpoint")
	_expect(origin_context.get(sensitive_token_key) == "[REDACTED_SECRET]", "phase18 origin renderer telemetry redacts sensitive context keys")
	_expect(origin_context.get("recent_log_buffer", [])[1] == "[REDACTED_SECRET]", "phase18 origin renderer telemetry redacts log buffers")
	_expect(origin_summary.get("source_schema_version") == "phase21.origin_start_renderer.v1", "phase18 origin renderer telemetry binds source renderer schema")
	_expect(origin_summary.get("rendered_by_reusable_scene") == true, "phase18 origin renderer telemetry records reusable scene binding")
	_expect(origin_summary.get("pending_step_ids", []).has("resolve_first_conflict"), "phase18 origin renderer telemetry records pending tutorial steps")
	_expect(origin_payload.get("can_apply_origin_completion") == false, "phase18 origin renderer telemetry cannot apply origin completion")
	_expect(origin_payload.get("can_apply_rewards") == false, "phase18 origin renderer telemetry cannot apply rewards")
	_expect(str(origin_payload.get("origin_renderer_telemetry_hash", "")).begins_with("sha256:"), "phase18 origin renderer telemetry emits deterministic hash")
	origin_view.free()

func _test_phase19_determinism_replay_order_boundaries() -> void:
	var harness = _load_repo_script("engine/testing-runtime/phase19_determinism_test_harness_20260521.gd")
	var commands_a := [
		{"actor": "unit:a", "command": "move", "sequence": 1},
		{"actor": "unit:a", "command": "attack", "sequence": 2}
	]
	var commands_b := [
		{"actor": "unit:a", "command": "attack", "sequence": 2},
		{"actor": "unit:a", "command": "move", "sequence": 1}
	]
	var replay_a: Dictionary = harness.build_replay_input("sha256:start", "phase19", "sha256:canon", "seed:1", commands_a)
	var replay_b: Dictionary = harness.build_replay_input("sha256:start", "phase19", "sha256:canon", "seed:1", commands_a)
	var replay_reordered: Dictionary = harness.build_replay_input("sha256:start", "phase19", "sha256:canon", "seed:1", commands_b)
	var fingerprint_a: String = harness.replay_fingerprint(replay_a)
	_expect(fingerprint_a == harness.replay_fingerprint(replay_b), "determinism harness repeats identical replay fingerprints")
	_expect(fingerprint_a != harness.replay_fingerprint(replay_reordered), "determinism harness preserves ordered command evidence")
	var comparison: Dictionary = harness.compare_runs(fingerprint_a, fingerprint_a)
	_expect(comparison.get("passed") == true, "determinism harness compares matching replay runs")
	_expect(comparison.get("settlement_allowed") == false, "determinism harness remains evidence-only")

func _test_canon_client_is_not_settlement_authority() -> void:
	var client = load("res://src/canon/CanonClient.gd").new()
	var valid_hash := "sha256:" + "a".repeat(64)
	var other_valid_hash := "sha256:" + "b".repeat(64)
	_expect(client.verify_manifest_hash(valid_hash, valid_hash), "canon client accepts matching strict hashes")
	_expect(not client.verify_manifest_hash("", valid_hash), "canon client rejects empty expected hash")
	_expect(not client.verify_manifest_hash("sha256:a", "sha256:a"), "canon client rejects short manifest hashes")
	_expect(not client.verify_manifest_hash("sha256:" + "A".repeat(64), "sha256:" + "A".repeat(64)), "canon client rejects uppercase manifest hashes")
	_expect(not client.verify_manifest_hash(valid_hash, other_valid_hash), "canon client rejects strict hash mismatches")
	_expect(not client.can_settle_canon(), "canon client cannot settle canon")

func _test_local_cache_is_not_canonical_authority() -> void:
	var cache = load("res://src/cache/LocalVerifiedCache.gd").new()
	var valid_hash := "sha256:" + "c".repeat(64)
	_expect(cache.put_verified("record:dev", valid_hash, {"name": "dev"}), "cache stores strict verified manifest hash")
	_expect(not cache.put_verified("record:bad", "sha256:abc", {"name": "bad"}), "cache rejects short manifest hash")
	_expect(not cache.put_verified("record:upper", "sha256:" + "C".repeat(64), {"name": "upper"}), "cache rejects uppercase manifest hash")
	var record: Dictionary = cache.get_record("record:dev")
	_expect(record.get("manifest_hash") == valid_hash, "cache stores verified manifest hash")
	_expect(record.get("authority") == "cache_only", "cache record authority stays cache-only")
	_expect(cache.get_record("record:bad").is_empty(), "cache does not store invalid manifest hash records")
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
	checks_run += 1
	if not condition:
		failures.append(message)
