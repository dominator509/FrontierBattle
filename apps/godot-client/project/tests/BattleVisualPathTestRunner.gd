extends SceneTree
const VisualPath = preload("res://src/visual/BattleVisualPath.gd")
func _initialize() -> void:
	var units := {"hero": {"x": 0, "y": 1, "hp": 10}, "ally": {"x": 1, "y": 1, "hp": 10}}
	var old := units.duplicate(true)
	var blocked := [{"x": 1, "y": 0}]
	var route := VisualPath.path(4, 4, blocked, units, "hero", Vector2i(2, 1))
	assert(route == [Vector2i(0, 1), Vector2i(0, 2), Vector2i(1, 2), Vector2i(2, 2), Vector2i(2, 1)])
	assert(units == old)
	for i in range(1, route.size()):
		assert(absi(route[i].x - route[i - 1].x) + absi(route[i].y - route[i - 1].y) == 1)
	assert(VisualPath.path(4, 4, blocked, units, "hero", Vector2i(1, 1)).is_empty())
	print("Visual path: deterministic cell steps, blocker and occupied avoidance, no mutation passed")
	quit()
