extends RefCounted
class_name DeterministicCommandLog

const AUTHORITY := "deterministic_replay_evidence_only"
const StateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")

var entries: Array[Dictionary] = []

func append_command(
	actor_id: String,
	command_type: String,
	payload: Dictionary = {},
	diagnostics: Dictionary = {}
) -> Dictionary:
	if actor_id.strip_edges().is_empty() or command_type.strip_edges().is_empty():
		return {
			"accepted": false,
			"error": "invalid_command_identity",
			"authority": AUTHORITY,
			"settlement_allowed": false
		}

	var entry := {
		"accepted": true,
		"sequence": entries.size() + 1,
		"actor_id": actor_id,
		"command_type": command_type,
		"payload": payload.duplicate(true),
		"diagnostics": diagnostics.duplicate(true),
		"authority": AUTHORITY,
		"settlement_allowed": false
	}
	entries.append(entry)
	return entry.duplicate(true)

func deterministic_entries() -> Array:
	var out: Array = []
	for entry in entries:
		out.append({
			"sequence": entry.get("sequence", 0),
			"actor_id": entry.get("actor_id", ""),
			"command_type": entry.get("command_type", ""),
			"payload": entry.get("payload", {})
		})
	return out

func fingerprint() -> String:
	return StateHasher.stable_hash(deterministic_entries())

func snapshot() -> Array:
	return entries.duplicate(true)
