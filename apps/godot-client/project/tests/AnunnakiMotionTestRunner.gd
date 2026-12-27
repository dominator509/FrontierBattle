extends SceneTree
const Motion = preload("res://src/visual/AnunnakiAvatarMotion.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var slot := TextureRect.new()
	slot.size = Vector2(44, 44)
	root.add_child(slot)
	var player := Motion.new()
	slot.add_child(player)
	player.configure(slot, "up_left", "walk", true)
	assert(not player.is_processing())
	assert(slot.get_meta("motion_mode") == "idle")
	assert((slot.texture as AtlasTexture).region == Rect2(768, 0, 256, 256))
	assert(slot.scale == Vector2.ONE)
	player.configure(slot, "down_right", "walk", false)
	assert(player.is_processing())
	player.sync_layout()
	var base := slot.position
	var path: Array[Vector2] = [Vector2(-88, -44), Vector2(-44, -22), Vector2.ZERO]
	player.start_walk(path)
	assert(slot.position == base + Vector2(-88, -44))
	player._process(0.13)
	assert(slot.position.x > base.x - 88 and slot.position.x < base.x - 44)
	assert((slot.texture as AtlasTexture).atlas == Motion.ANUNNAKI_INBETWEENS and (slot.texture as AtlasTexture).region == Rect2(0, 256, 256, 256))
	player._process(0.23)
	assert(slot.position.is_equal_approx(base + Vector2(-44, -22)))
	player.configure(slot, "up_right", "action", false)
	player._process(0.13)
	assert((slot.texture as AtlasTexture).region == Rect2(512, 512, 256, 256))
	player.configure(slot, "down_left", "hit", false)
	assert((slot.texture as AtlasTexture).region == Rect2(256, 768, 256, 256))
	player.configure(slot, "up_left", "defeat", false)
	assert((slot.texture as AtlasTexture).region == Rect2(768, 768, 256, 256))
	player.configure(slot, "down_right", "action|hit", false)
	player._process(0.49)
	assert(slot.get_meta("motion_mode") == "hit")
	var agent_sheet := preload("res://assets/opening_preview/pressure_agent_motion_sheet.png")
	player.configure(slot, "up_left", "hit", false, false, agent_sheet)
	assert((slot.texture as AtlasTexture).atlas == agent_sheet)
	assert((slot.texture as AtlasTexture).region == Rect2(768, 768, 256, 256))
	player.configure(slot, "up_left", "defeat", false, true)
	slot.show()
	player._process(0.25)
	assert(slot.visible and slot.modulate.a < 1.0)
	player._process(0.36)
	assert(not slot.visible and not player.is_processing())
	player.stop()
	assert(not player.is_processing() and slot.scale == Vector2.ONE)
	var view := preload("res://src/combat/CampaignCombatView.gd").new()
	root.add_child(view)
	var state := {"width": 5, "height": 4, "blocked_cells": [], "opponent": "enemy", "units": {"hero": {"x": 0, "y": 0, "hp": 10}, "companion": {"x": 0, "y": 1, "hp": 10}, "enemy": {"x": 3, "y": 1, "hp": 10}}, "events": []}
	assert(view.call("_visual_motion_triggers", state).is_empty())
	state.units.hero.x = 1
	assert(view.call("_visual_motion_triggers", state).get("hero") == "walk")
	state.events = [{"attacker": "hero", "defender": "enemy"}]
	assert(view.call("_visual_motion_triggers", state).get("hero") == "action")
	state.events = [{"attacker": "enemy", "defender": "hero", "missed": true}]
	var miss: Dictionary = view.call("_visual_motion_triggers", state)
	assert(miss.get("enemy") == "action" and not miss.has("hero"))
	state.events = [{"attacker": "enemy", "defender": "hero"}]
	var exchange: Dictionary = view.call("_visual_motion_triggers", state)
	assert(exchange.get("hero") == "hit" and exchange.get("enemy") == "action")
	state.events = [{"attacker": "hero", "defender": "enemy", "damage": 2}, {"attacker": "enemy", "defender": "hero", "damage": 1}]
	assert(view.call("_visual_motion_triggers", state).get("hero") == "action|hit")
	state.units.hero.hp = 0
	state.events = [{"attacker": "enemy", "defender": "hero", "damage": 10}]
	assert(view.call("_visual_motion_triggers", state).get("hero") == "defeat")
	view.free()
	slot.free()
	print("Anunnaki motion: four directions, walk, action, hit, defeat pose and reduced motion passed")
	quit()
