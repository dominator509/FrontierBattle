extends RefCounted
class_name Phase11StatBlock20260521

const STAT_KEYS := [
	"health",
	"action_capacity",
	"movement_capacity",
	"physical_power",
	"special_power",
	"defense",
	"resistance",
	"accuracy",
	"evasion",
	"initiative",
	"focus"
]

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

const DERIVED_FORMULA_PROFILE_ID := "phase11_provisional_preview_v1"
const DERIVED_FORMULA_STATUS := "PROVISIONAL_PREVIEW"

static func is_known_stat(stat_id: String) -> bool:
	return stat_id in STAT_KEYS

static func validate_stat_block(input_stats: Dictionary, require_all_stats: bool = false) -> Dictionary:
	var errors: Array[String] = []
	for key in input_stats.keys():
		if typeof(key) != TYPE_STRING and typeof(key) != TYPE_STRING_NAME:
			errors.append("stat_id_not_string")
			continue
		var stat_id := String(key)
		if not DEFAULT_STATS.has(stat_id):
			errors.append("unknown_stat:" + stat_id)
			continue
		var value: Variant = input_stats[key]
		if typeof(value) != TYPE_INT and typeof(value) != TYPE_FLOAT:
			errors.append("stat_value_not_numeric:" + stat_id)
			continue
		var numeric_value := float(value)
		if numeric_value != numeric_value or abs(numeric_value) > 2147483647.0 or float(int(numeric_value)) != numeric_value:
			errors.append("stat_value_not_integer:" + stat_id)
			continue
		var minimum_value := 1 if stat_id == "health" else 0
		if int(value) < minimum_value:
			errors.append("stat_below_minimum:" + stat_id)
	if require_all_stats:
		for stat_id in STAT_KEYS:
			if not input_stats.has(stat_id):
				errors.append("stat_missing:" + stat_id)
	return {"valid": errors.is_empty(), "errors": errors}

static func validate_stat_delta(delta: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	for key in delta.keys():
		if typeof(key) != TYPE_STRING and typeof(key) != TYPE_STRING_NAME:
			errors.append("stat_id_not_string")
			continue
		var stat_id := String(key)
		if not DEFAULT_STATS.has(stat_id):
			errors.append("unknown_stat:" + stat_id)
			continue
		var value: Variant = delta[key]
		if typeof(value) != TYPE_INT and typeof(value) != TYPE_FLOAT:
			errors.append("stat_delta_not_numeric:" + stat_id)
			continue
		var numeric_value := float(value)
		if numeric_value != numeric_value or abs(numeric_value) > 2147483647.0 or float(int(numeric_value)) != numeric_value:
			errors.append("stat_delta_not_integer:" + stat_id)
	return {"valid": errors.is_empty(), "errors": errors}

static func normalize_checked(input_stats: Dictionary, require_all_stats: bool = false) -> Dictionary:
	var validation := validate_stat_block(input_stats, require_all_stats)
	return {
		"valid": bool(validation.get("valid", false)),
		"errors": validation.get("errors", []),
		"stats": normalized(input_stats)
	}

static func normalized(input_stats: Dictionary) -> Dictionary:
	var out := DEFAULT_STATS.duplicate(true)
	for key in input_stats.keys():
		if not out.has(key):
			continue
		var value: Variant = input_stats[key]
		if typeof(value) != TYPE_INT and typeof(value) != TYPE_FLOAT:
			continue
		var numeric_value := float(value)
		if not is_finite(numeric_value) or abs(numeric_value) > 2147483647.0 or float(int(numeric_value)) != numeric_value:
			continue
		out[key] = int(value)
	return out

static func apply_delta_checked(base_stats: Dictionary, delta: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	var base_validation := validate_stat_block(base_stats)
	var delta_validation := validate_stat_delta(delta)
	for validation_error in base_validation.get("errors", []):
		errors.append(String(validation_error))
	for validation_error in delta_validation.get("errors", []):
		errors.append(String(validation_error))
	if not errors.is_empty():
		return {"valid": false, "errors": errors, "stats": normalized(base_stats)}
	var result := apply_delta(base_stats, delta)
	var result_validation := validate_stat_block(result, true)
	for validation_error in result_validation.get("errors", []):
		errors.append(String(validation_error))
	if not errors.is_empty():
		return {"valid": false, "errors": errors, "stats": normalized(base_stats)}
	return {"valid": true, "errors": [], "stats": result}

static func allocate_points(base_stats: Dictionary, allocation: Dictionary, available_points: int) -> Dictionary:
	var errors: Array[String] = []
	if available_points < 0:
		errors.append("available_stat_points_negative")
	var allocation_validation := validate_stat_delta(allocation)
	for validation_error in allocation_validation.get("errors", []):
		errors.append(String(validation_error))
	var points_spent := 0
	for key in allocation.keys():
		if typeof(key) != TYPE_STRING and typeof(key) != TYPE_STRING_NAME:
			continue
		var value: Variant = allocation[key]
		if typeof(value) == TYPE_INT or typeof(value) == TYPE_FLOAT:
			var numeric_value := float(value)
			if not is_finite(numeric_value) or abs(numeric_value) > 2147483647.0 or float(int(numeric_value)) != numeric_value:
				continue
			if int(value) < 0:
				errors.append("stat_allocation_negative:" + String(key))
			else:
				points_spent += int(value)
	if points_spent > available_points:
		errors.append("stat_point_budget_exceeded")
	if not errors.is_empty():
		return {
			"valid": false,
			"errors": errors,
			"stats": normalized(base_stats),
			"points_spent": 0,
			"points_remaining": max(0, available_points)
		}
	var candidate := apply_delta_checked(base_stats, allocation)
	for validation_error in candidate.get("errors", []):
		errors.append(String(validation_error))
	if not errors.is_empty():
		return {
			"valid": false,
			"errors": errors,
			"stats": normalized(base_stats),
			"points_spent": 0,
			"points_remaining": max(0, available_points)
		}
	return {
		"valid": true,
		"errors": errors,
		"stats": candidate.get("stats", normalized(base_stats)),
		"points_spent": points_spent,
		"points_remaining": max(0, available_points - points_spent)
	}

static func derive_preview_stats(input_stats: Dictionary, target_stats: Dictionary = {}) -> Dictionary:
	var errors: Array[String] = []
	var base_validation := validate_stat_block(input_stats, true)
	var target_validation := validate_stat_block(target_stats)
	for validation_error in base_validation.get("errors", []):
		errors.append("base_" + String(validation_error))
	for validation_error in target_validation.get("errors", []):
		errors.append("target_" + String(validation_error))
	if not errors.is_empty():
		return {
			"valid": false,
			"errors": errors,
			"derived_stats": {},
			"formula_profile": DERIVED_FORMULA_PROFILE_ID,
			"formula_status": DERIVED_FORMULA_STATUS,
			"authority": "CLIENT_PREVIEW_NOT_CANONICAL",
			"official_rewards_allowed": false
		}

	var base := normalized(input_stats)
	var target := normalized(target_stats)
	return {
		"valid": true,
		"errors": [],
		"derived_stats": {
			"max_hp": int(base["health"]),
			"movement_points": int(base["movement_capacity"]),
			"hit_chance_percent": clampi(50 + int(base["accuracy"]) - int(target["evasion"]), 5, 95),
			"critical_chance_percent": clampi(int(base["focus"]), 0, 50),
			"damage_reduction_percent": clampi(int(base["defense"]), 0, 75),
			"status_resistance_percent": clampi(int(base["resistance"]), 0, 75),
			"turn_priority": int(base["initiative"])
		},
		"formula_profile": DERIVED_FORMULA_PROFILE_ID,
		"formula_status": DERIVED_FORMULA_STATUS,
		"formula_notes": [
			"max_hp = health",
			"movement_points = movement_capacity",
			"hit_chance_percent = clamp(50 + accuracy - target_evasion, 5, 95)",
			"critical_chance_percent = clamp(focus, 0, 50)",
			"damage_reduction_percent = clamp(defense, 0, 75)",
			"status_resistance_percent = clamp(resistance, 0, 75)",
			"turn_priority = initiative"
		],
		"authority": "CLIENT_PREVIEW_NOT_CANONICAL",
		"official_rewards_allowed": false
	}

static func suggest_point_allocation(base_stats: Dictionary, stat_tendencies: Dictionary, available_points: int) -> Dictionary:
	var errors: Array[String] = []
	if available_points < 0:
		errors.append("available_stat_points_negative")
	var base_validation := validate_stat_block(base_stats)
	for validation_error in base_validation.get("errors", []):
		errors.append("base_" + String(validation_error))
	var positive_keys: Array[String] = []
	var weights: Dictionary = {}
	var total_weight := 0.0
	for stat_id in stat_tendencies.keys():
		if typeof(stat_id) != TYPE_STRING and typeof(stat_id) != TYPE_STRING_NAME:
			errors.append("stat_id_not_string")
			continue
		var normalized_stat_id := String(stat_id)
		if not DEFAULT_STATS.has(normalized_stat_id):
			errors.append("unknown_stat_tendency:" + normalized_stat_id)
			continue
		var weight_value: Variant = stat_tendencies[stat_id]
		if typeof(weight_value) != TYPE_INT and typeof(weight_value) != TYPE_FLOAT:
			errors.append("stat_tendency_not_numeric:" + normalized_stat_id)
			continue
		var weight := float(weight_value)
		if weight != weight or abs(weight) > 2147483647.0 or weight < 0.0:
			errors.append("stat_tendency_weight_invalid:" + normalized_stat_id)
			continue
		if weight > 0.0:
			weights[normalized_stat_id] = weight
			total_weight += weight
	if total_weight <= 0.0:
		errors.append("stat_tendencies_have_no_positive_weight")
	if not errors.is_empty():
		return {
			"valid": false,
			"errors": errors,
			"allocation": {},
			"stats": normalized(base_stats),
			"points_spent": 0,
			"points_remaining": max(0, available_points),
			"authority": "CLIENT_PREVIEW_NOT_CANONICAL",
			"official_rewards_allowed": false
		}

	for stat_id in STAT_KEYS:
		if weights.has(stat_id):
			positive_keys.append(stat_id)
	var allocation: Dictionary = {}
	var remainders: Dictionary = {}
	var points_spent := 0
	for stat_id in positive_keys:
		var exact_allocation := float(available_points) * float(weights[stat_id]) / total_weight
		var whole_allocation := int(floor(exact_allocation))
		allocation[stat_id] = whole_allocation
		remainders[stat_id] = exact_allocation - float(whole_allocation)
		points_spent += whole_allocation
	var points_left := available_points - points_spent
	for _point_index in range(points_left):
		var best_stat_id := ""
		var best_remainder := -1.0
		for stat_id in positive_keys:
			var remainder := float(remainders[stat_id])
			if remainder > best_remainder:
				best_remainder = remainder
				best_stat_id = stat_id
		if best_stat_id.is_empty():
			break
		allocation[best_stat_id] = int(allocation[best_stat_id]) + 1
		remainders[best_stat_id] = -1.0
	var allocation_result := allocate_points(base_stats, allocation, available_points)
	return {
		"valid": bool(allocation_result.get("valid", false)),
		"errors": allocation_result.get("errors", []),
		"allocation": allocation,
		"stats": allocation_result.get("stats", normalized(base_stats)),
		"points_spent": allocation_result.get("points_spent", 0),
		"points_remaining": allocation_result.get("points_remaining", max(0, available_points - allocation_result.get("points_spent", 0))),
		"tendency_semantics": "relative_priority_weight",
		"applied_as_base_stat_modifier": false,
		"authority": "CLIENT_PREVIEW_NOT_CANONICAL",
		"official_rewards_allowed": false
	}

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
