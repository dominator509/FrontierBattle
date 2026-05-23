extends RefCounted
class_name DeterministicClock

var tick := 0

func reset() -> void:
	tick = 0

func advance(steps: int = 1) -> int:
	tick += max(0, steps)
	return tick

func current_tick() -> int:
	return tick

