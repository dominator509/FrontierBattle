# Phase 10 command-log scaffold. Version: PHASE10_20260521
class_name Phase10CombatCommandLog
extends RefCounted

var commands := []

func append_command(command: Dictionary) -> void:
	var copy := command.duplicate(true)
	copy["sequence"] = commands.size()
	commands.append(copy)

func to_array() -> Array:
	return commands.duplicate(true)

func command_count() -> int:
	return commands.size()

func stable_payload() -> String:
	return JSON.stringify(commands)

func placeholder_hash() -> String:
	# Phase 10 placeholder. Replace with project StateHasher/crypto helper later.
	return "sha256:phase10_placeholder:" + str(stable_payload().hash())
