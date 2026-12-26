extends RefCounted
## Presentation-only orientation. Never writes into the encounter or save.

static func target_for(state: Dictionary, actor: String) -> String:
	var units: Dictionary = state.get("units", {})
	var opponent: String = state.get("opponent", "")
	if not units.has(actor) or opponent.is_empty():
		return ""
	var candidates: Array = ["hero", "companion"] if actor == opponent else [opponent]
	# The defender of the last attack takes priority, including a defeated target.
	var events: Array = state.get("events", [])
	for i in range(events.size() - 1, -1, -1):
		var event: Dictionary = events[i]
		var defender: String = event.get("defender", "")
		if event.get("attacker", "") == actor and defender in candidates and units.has(defender):
			return defender
	var current: Dictionary = units[actor]
	var best := ""
	var best_distance := 2147483647
	for candidate in candidates:
		if not units.has(candidate) or int(units[candidate].get("hp", 0)) <= 0:
			continue
		var other: Dictionary = units[candidate]
		var distance := absi(int(other["x"]) - int(current["x"])) + absi(int(other["y"]) - int(current["y"]))
		if distance < best_distance:
			best = candidate
			best_distance = distance
	return best

static func direction(state: Dictionary, actor: String) -> String:
	var target := target_for(state, actor)
	if target.is_empty():
		return ""
	var units: Dictionary = state["units"]
	var from: Dictionary = units[actor]
	var to: Dictionary = units[target]
	var dx := int(to["x"]) - int(from["x"])
	var dy := int(to["y"]) - int(from["y"])
	if dx == 0 and dy == 0:
		return ""
	# The Archive board projects (x,y) to (x-y,x+y).
	var sx := dx - dy
	var sy := dx + dy
	if sx == 0:
		sx = dx
	if sy == 0:
		sy = dx
	return ("up_" if sy < 0 else "down_") + ("left" if sx < 0 else "right")
