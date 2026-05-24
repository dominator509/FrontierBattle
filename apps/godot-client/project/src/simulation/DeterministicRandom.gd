extends RefCounted
class_name DeterministicRandom

const MODULUS := 2147483647
const MULTIPLIER := 48271

var state := 1

func set_seed(seed_value: int) -> void:
	state = abs(seed_value) % MODULUS
	if state == 0:
		state = 1

func next_int() -> int:
	state = int((state * MULTIPLIER) % MODULUS)
	return state

func next_range(min_value: int, max_value: int) -> int:
	var low = min(min_value, max_value)
	var high = max(min_value, max_value)
	return low + (next_int() % (high - low + 1))
