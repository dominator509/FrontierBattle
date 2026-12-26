extends SceneTree
const Facing = preload("res://src/visual/BattleFacing.gd")

func _initialize() -> void:
	var state := {"opponent": "guard", "units": {
		"hero": {"x": 0, "y": 1, "hp": 10},
		"companion": {"x": 0, "y": 2, "hp": 10},
		"guard": {"x": 3, "y": 1, "hp": 10}}, "events": []}
	var original := state.duplicate(true)
	assert(Facing.target_for(state, "hero") == "guard")
	assert(Facing.target_for(state, "guard") == "hero")
	assert(Facing.direction(state, "hero") == "down_right")
	assert(Facing.direction(state, "guard") == "up_left")
	assert(state == original)
	# Movement changes the projected facing without mutating input.
	state.units.hero.x = 4
	state.units.hero.y = 2
	assert(Facing.direction(state, "hero") == "up_left")
	# Attack direction follows the actual opposing target, even on defeat.
	state.units.companion.hp = 0
	state.events = [{"attacker": "guard", "defender": "companion"}]
	assert(Facing.target_for(state, "guard") == "companion")
	# Invalid friendly targets cannot make units face their own side.
	state.events = [{"attacker": "guard", "defender": "guard"}]
	assert(Facing.target_for(state, "guard") == "hero")
	state.events = []
	state.units.hero.hp = 0
	assert(Facing.target_for(state, "guard") == "")
	print("Battle facing: sides, movement, attack target, defeat, invalid target and immutability passed")
	quit()
