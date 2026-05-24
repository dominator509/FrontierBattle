extends SceneTree

var failures: Array[String] = []

func _init() -> void:
	_test_deterministic_clock()
	_test_deterministic_random_is_seeded()
	_test_state_hasher_canonicalizes_state()
	_test_command_log_hashes_deterministic_inputs()
	_test_canon_client_is_not_settlement_authority()
	_test_local_cache_is_not_canonical_authority()
	_test_input_router_sequences_client_intents()
	_test_runtime_context_authority_boundary()

	if failures.is_empty():
		print("Godot phase scaffold tests passed: 8 checks")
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
	_expect(context.random == null, "runtime random is wired by bootstrap, not global authority")
	_expect(context.command_log == null, "runtime command log is wired by bootstrap, not global authority")
	_expect(not context.is_canonical_authority(), "runtime context is not canonical authority")

func _expect(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)
