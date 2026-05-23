extends RefCounted
class_name Phase11StatBlock20260521

const DEFAULT_STATS := {
	"health": 10,
	"action_capacity": 2,
	"movement_capacity": 4,
	"physical_power": 1,
	"special_power": 1,
	"defense": 0,
	"resistance": 0,
	"accuracy": 0,
	"evasion": 0,
	"initiative": 0,
	"focus": 0
}

static func normalized(input_stats: Dictionary) -> Dictionary:
	var out := DEFAULT_STATS.duplicate(true)
	for key in input_stats.keys():
		if out.has(key):
			out[key] = int(input_stats[key])
	return out

static func apply_delta(base_stats: Dictionary, delta: Dictionary) -> Dictionary:
	var out := normalized(base_stats)
	for key in delta.keys():
		if out.has(key):
			out[key] = int(out[key]) + int(delta[key])
	return out

static func stable_stat_string(stats: Dictionary) -> String:
	var keys := stats.keys()
	keys.sort()
	var parts: Array[String] = []
	for key in keys:
		parts.append(str(key) + "=" + str(stats[key]))
	return "|".join(parts)
