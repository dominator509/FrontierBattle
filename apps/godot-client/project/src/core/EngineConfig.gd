extends Node

var values := {}

func load_defaults() -> void:
	values = {
		"build_channel": "dev",
		"client_authority": "non_canonical",
		"chain_target": "base_sepolia",
		"minimum_protocol_phase": "phase07"
	}

func get_value(key: String, fallback: Variant = null) -> Variant:
	return values.get(key, fallback)
