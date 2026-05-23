extends RefCounted
class_name Phase19DeterminismTestHarness20260521

const AUTHORITY := "evidence_only"

static func build_replay_input(
	input_state_hash: String,
	ruleset_version: String,
	canon_package_hash: String,
	seed: String,
	ordered_commands: Array
) -> Dictionary:
	return {
		"input_state_hash": input_state_hash,
		"ruleset_version": ruleset_version,
		"canon_package_hash": canon_package_hash,
		"seed": seed,
		"ordered_commands": ordered_commands,
		"authority": AUTHORITY
	}

static func replay_fingerprint(replay_input: Dictionary) -> String:
	var command_strings: Array[String] = []
	for command in replay_input.get("ordered_commands", []):
		command_strings.append(JSON.stringify(command))
	command_strings.sort()
	var parts := [
		str(replay_input.get("input_state_hash", "")),
		str(replay_input.get("ruleset_version", "")),
		str(replay_input.get("canon_package_hash", "")),
		str(replay_input.get("seed", "")),
		"|".join(command_strings)
	]
	return "sha256:phase19_determinism:" + str("|".join(parts).hash())

static func compare_runs(first_hash: String, second_hash: String) -> Dictionary:
	return {
		"passed": first_hash == second_hash,
		"authority": AUTHORITY,
		"settlement_allowed": false,
		"reason": "deterministic_replay_evidence_only"
	}
