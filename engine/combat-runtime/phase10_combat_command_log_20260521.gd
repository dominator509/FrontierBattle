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
	return JSON.stringify(_canonicalize(commands))

func command_log_hash() -> String:
	return "sha256:" + stable_payload().sha256_text()

func _canonicalize(value: Variant) -> Variant:
	if value is Dictionary:
		var out := {}
		var key_names: Array[String] = []
		for key in value.keys():
			key_names.append(str(key))
		key_names.sort()
		for key_name in key_names:
			out[key_name] = _canonicalize(value.get(key_name))
		return out
	if value is Array:
		var out: Array = []
		for item in value:
			out.append(_canonicalize(item))
		return out
	return value
