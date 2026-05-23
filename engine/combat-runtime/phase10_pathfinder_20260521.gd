# Phase 10 deterministic pathfinder scaffold. Version: PHASE10_20260521
class_name Phase10Pathfinder
extends RefCounted

static func _key(coord: Dictionary) -> String:
	return str(int(coord.get("x", 0))) + ":" + str(int(coord.get("y", 0)))

static func movement_range(board, start: Dictionary, movement_points: int) -> Array:
	var visited := {_key(start): {"coord": start, "cost": 0}}
	var queue := [start]
	while queue.size() > 0:
		var current = queue.pop_front()
		var current_cost := int(visited[_key(current)]["cost"])
		if current_cost >= movement_points:
			continue
		var ns = board.neighbors(current)
		ns.sort_custom(func(a, b): return _key(a) < _key(b))
		for n in ns:
			var nk := _key(n)
			if visited.has(nk):
				continue
			if board.is_occupied(n) and nk != _key(start):
				continue
			visited[nk] = {"coord": n, "cost": current_cost + 1}
			queue.append(n)
	var output := []
	for k in visited.keys():
		output.append(visited[k]["coord"])
	output.sort_custom(func(a, b): return _key(a) < _key(b))
	return output

static func shortest_path(board, start: Dictionary, goal: Dictionary) -> Array:
	var start_key := _key(start)
	var goal_key := _key(goal)
	var came_from := {start_key: null}
	var queue := [start]
	while queue.size() > 0:
		var current = queue.pop_front()
		if _key(current) == goal_key:
			break
		var ns = board.neighbors(current)
		ns.sort_custom(func(a, b): return _key(a) < _key(b))
		for n in ns:
			var nk := _key(n)
			if came_from.has(nk):
				continue
			if board.is_occupied(n) and nk != goal_key:
				continue
			came_from[nk] = current
			queue.append(n)
	if not came_from.has(goal_key):
		return []
	var path := []
	var cur = goal
	while cur != null:
		path.push_front(cur)
		cur = came_from[_key(cur)]
	return path
