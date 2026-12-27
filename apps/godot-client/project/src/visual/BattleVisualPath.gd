extends RefCounted
## Reconstruct the existing deterministic route solely for visual playback.
const Board = preload("res://src/exported_runtime/phase10_tactical_board_20260521.gd")
const Pathfinder = preload("res://src/exported_runtime/phase10_pathfinder_20260521.gd")

static func path(width: int, height: int, blocked: Array, previous_units: Dictionary, actor: String, destination: Vector2i) -> Array[Vector2i]:
	var output: Array[Vector2i] = []
	if width <= 0 or height <= 0 or not previous_units.has(actor):
		return output
	var board = Board.new(width, height)
	for cell in blocked:
		board.add_blocker(cell)
	for id in previous_units:
		var unit: Dictionary = previous_units[id]
		if id != actor and int(unit.get("hp", 0)) > 0:
			board.place_unit(str(id), {"x": int(unit["x"]), "y": int(unit["y"])})
	var start_unit: Dictionary = previous_units[actor]
	var start := {"x": int(start_unit["x"]), "y": int(start_unit["y"])}
	var goal := {"x": destination.x, "y": destination.y}
	if not board.can_enter(goal):
		return output
	for cell in Pathfinder.shortest_path(board, start, goal):
		output.append(Vector2i(int(cell["x"]), int(cell["y"])))
	return output
