extends SceneTree

# Isolated synthetic fixture: opt into motion regardless of the host setting.
class MotionEnabledCombat extends "res://src/combat/CampaignCombatView.gd":
	func _reduce_motion() -> bool:
		return false

const Progression = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const Opening = preload("res://src/runtime/CampaignOpeningView.gd")
const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
var failures: Array[String] = []

func _init() -> void:
	call_deferred("_run")

func _check(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)

func _select(option: OptionButton, value: String) -> void:
	for index in range(option.item_count):
		if str(option.get_item_metadata(index)) == value:
			option.select(index)
			option.item_selected.emit(index)
			return
	failures.append("missing choice: " + value)

func _button(view: Node, id: String) -> Button:
	return view.find_child(id, true, false) as Button

func _silhouette_rect(tile: Button, used: Rect2i, texture_size: Vector2i) -> Rect2:
	var slot := tile.get_node("ArtSpriteSlot") as TextureRect
	var canvas := Vector2(44.0 + slot.offset_right - slot.offset_left, 44.0 + slot.offset_bottom - slot.offset_top)
	var factor := canvas.x / float(texture_size.x)
	var local_pos := Vector2(slot.offset_left, slot.offset_top) + Vector2(used.position) * factor
	return Rect2(tile.position + local_pos * tile.scale, Vector2(used.size) * factor * tile.scale)

func _run() -> void:
	var progression := Progression.new()
	progression._ready()
	var path := "user://art-slot-integration-%d.json" % OS.get_process_id()
	_check(not FileAccess.file_exists(path), "synthetic profile must start empty")
	var view := Opening.new()
	view.configure(progression, path)
	root.add_child(view)
	var name_input := view.find_child("CampaignCharacterName", true, false) as LineEdit
	var species := view.find_child("CampaignSpecies", true, false) as OptionButton
	var klass := view.find_child("CampaignClass", true, false) as OptionButton
	var confirm := _button(view, "CampaignContinue")
	_select(species, "anunnaki")
	_select(klass, "warrior")
	name_input.text = "Synthetic hero"
	name_input.text_changed.emit(name_input.text)
	confirm.pressed.emit()
	_select(species, "human_terran")
	_select(klass, "engineer")
	name_input.text = "Synthetic companion"
	name_input.text_changed.emit(name_input.text)
	confirm.pressed.emit()
	for id in ["CampaignTile0_4", "CampaignTile5_2"]:
		var marker := _button(view, id)
		_check(marker != null and not marker.get_node("ArtCaption").visible, "opening marker replaces glyph: " + id)
		_check(marker != null and not marker.tooltip_text.is_empty() and marker.accessibility_name == marker.tooltip_text, "opening marker preserves accessible description: " + id)
	var mentor_tile := _button(view, "CampaignTile1_2")
	var blocked := _button(view, "CampaignTile2_2")
	_check(mentor_tile != null and not mentor_tile.disabled and mentor_tile.focus_mode == Control.FOCUS_ALL, "mentor movement/focus")
	_check(blocked != null and blocked.disabled and blocked.focus_mode == Control.FOCUS_NONE, "blocker movement/focus")
	var up_tile := _button(view, "CampaignTile0_1")
	var down_tile := _button(view, "CampaignTile0_3")
	if mentor_tile != null and up_tile != null and down_tile != null:
		_check(up_tile.focus_neighbor_bottom == up_tile.get_path_to(mentor_tile), "projected down focus follows the screen")
		_check(mentor_tile.focus_neighbor_top == mentor_tile.get_path_to(up_tile), "projected up focus follows the screen")
		if root.size.x >= 700:
			_check(mentor_tile.focus_neighbor_left == mentor_tile.get_path_to(down_tile), "projected left focus follows the screen")
			_check(down_tile.focus_neighbor_right == down_tile.get_path_to(mentor_tile), "projected right focus follows the screen")
	if mentor_tile != null:
		_check(mentor_tile.has_method("archive_painted") and mentor_tile.size.is_equal_approx(Vector2(44, 44)), "opening uses 44px painted target")
		var opening_tiles: Array[Button] = []
		for node in mentor_tile.get_parent().get_children():
			if node is Button and str(node.name).begins_with("CampaignTile"):
				opening_tiles.append(node)
		_check(opening_tiles.size() == 30, "Ekur opening retains all 6x5 cells")
		for i in range(opening_tiles.size()):
			var a: Button = opening_tiles[i]
			_check(a.size.is_equal_approx(Vector2(44,44)) and a.scale.x >= 1.0, "Ekur opening touch target is at least 44px")
			for j in range(i + 1, opening_tiles.size()):
				var b: Button = opening_tiles[j]
				_check(not Rect2(a.position, a.size * a.scale).intersects(Rect2(b.position, b.size * b.scale)), "Ekur opening touch targets do not overlap")
		_check(mentor_tile.get_node("ArtSpriteSlot").get_meta("art_role") == "mentor" and mentor_tile.get_node("ArtSpriteSlot").visible, "mentor slot")
		mentor_tile.pressed.emit()
		_check(mentor_tile.get_node("ArtSpriteSlot").get_meta("art_role") == "hero", "party takes visual priority")
	_button(view, "CampaignMentor").pressed.emit()
	for id in ["CampaignTile0_2", "CampaignTile0_3", "CampaignTile0_4"]:
		_button(view, id).pressed.emit()
	_button(view, "CampaignMarkReturn").pressed.emit()
	view.free()
	var resumed := Opening.new()
	resumed.configure(progression, path)
	root.add_child(resumed)
	_button(resumed, "CampaignContinue").pressed.emit()
	_check(_button(resumed, "CampaignTile0_4").get_node("ArtSpriteSlot").get_meta("art_role") == "hero", "resume restores party slot")
	for cell in [Vector2i(1,4), Vector2i(1,3), Vector2i(2,3), Vector2i(3,3), Vector2i(4,3), Vector2i(5,3), Vector2i(5,2)]:
		_button(resumed, "CampaignTile%d_%d" % [cell.x, cell.y]).pressed.emit()
	_button(resumed, "CampaignEngageArchive").pressed.emit()
	var details := _button(resumed, "ArchiveUnitDetailsToggle")
	var roster := resumed.find_child("ArchiveRoster", true, false) as Label
	_check(details != null and details.visible and roster != null and not roster.visible, "archive details start collapsed")
	if details != null and roster != null:
		var original_roster := roster.text
		details.pressed.emit()
		_check(roster.visible and roster.text == original_roster and details.accessibility_name == "Hide unit details", "archive details expand without altering stats")
		details.pressed.emit()
		_check(not roster.visible and details.accessibility_name == "Show unit details", "archive details collapse")
	var hero := _button(resumed, "ArchiveTile0_1")
	var ally := _button(resumed, "ArchiveTile0_2")
	var crate := _button(resumed, "ArchiveTile2_2")
	_check(hero != null and ally != null and crate != null, "archive board available")
	if hero != null and ally != null and crate != null:
		_check(hero.get_node("ArtSpriteSlot").get_meta("art_role") == "hero" and hero.get_node("ArtSpriteSlot").visible, "combat hero slot")
		_check(ally.get_node("ArtSpriteSlot").get_meta("art_role") == "companion", "combat companion slot")
		var hero_art := hero.get_node("ArtSpriteSlot") as TextureRect
		_check(hero_art.get_node_or_null("AnunnakiMotion") != null and hero_art.texture is AtlasTexture, "Anunnaki hero uses directional pose atlas")
		var ally_art := ally.get_node("ArtSpriteSlot") as TextureRect
		_check(ally_art.texture is AtlasTexture and (ally_art.texture as AtlasTexture).atlas == preload("res://assets/opening_preview/companion_motion_sheet.png"), "companion uses her own animated atlas")
		# Exercise real combat-view routing with a synthetic copy, never the checkpoint.
		var motion_view := MotionEnabledCombat.new()
		root.add_child(motion_view)
		var synthetic: Dictionary = resumed.get("_checkpoint").duplicate(true)
		motion_view.show_turn(synthetic)
		var synthetic_state: Dictionary = synthetic["encounter"]
		synthetic_state["units"]["hero"]["x"] = 2
		motion_view.show_turn(synthetic)
		var motion_tile := motion_view.find_child("ArchiveTile2_1", true, false) as Button
		var motion_slot := motion_tile.get_node("ArtSpriteSlot") as TextureRect
		_check(motion_slot.get_meta("motion_mode") == "walk", "actual combat view routes movement to walk")
		_check((motion_slot.get_meta("motion_travel_offset") as Vector2).length() > 0.0, "walk starts at the prior tile")
		var moving_player := motion_slot.get_node("AnunnakiMotion")
		var expected_mid: Vector2 = (motion_view.get("_board").call("cell_position", Vector2i(1, 1)) - motion_view.get("_board").call("cell_position", Vector2i(2, 1))) / motion_view.get("_board").call("board_scale")
		moving_player._process(float(moving_player.get("_walk_turns")[0]) + 0.36)
		_check((motion_slot.get_meta("motion_travel_offset") as Vector2).is_equal_approx(expected_mid), "two-cell walk passes through the intermediate cell")
		moving_player._process(float(moving_player.get("_walk_turns")[1]) + 0.36)
		_check((motion_slot.get_meta("motion_travel_offset") as Vector2).is_zero_approx(), "walk ends at the new tile")
		# Two accepted moves before the first visual walk has finished must not jump.
		synthetic_state["units"]["hero"]["x"] = 1
		motion_view.show_turn(synthetic)
		var rapid_slot := (motion_view.find_child("ArchiveTile1_1", true, false) as Button).get_node("ArtSpriteSlot") as TextureRect
		(rapid_slot.get_node("AnunnakiMotion"))._process(0.12)
		var rapid_board: Node = motion_view.get("_board")
		var before_rapid: Vector2 = rapid_board.call("cell_position", Vector2i(1, 1)) / rapid_board.call("board_scale") + rapid_slot.get_meta("motion_travel_offset")
		synthetic_state["units"]["hero"]["x"] = 2
		motion_view.show_turn(synthetic)
		var after_rapid: Vector2 = rapid_board.call("cell_position", Vector2i(2, 1)) / rapid_board.call("board_scale") + motion_slot.get_meta("motion_travel_offset")
		_check(before_rapid.distance_to(after_rapid) < 0.1, "rapid accepted moves preserve visual position")
		var rapid_player := motion_slot.get_node("AnunnakiMotion")
		rapid_player._process(float(rapid_player.get("_walk_turns")[0]) + 0.36 - 0.12)
		var junction: Vector2 = (rapid_board.call("cell_position", Vector2i(1, 1)) - rapid_board.call("cell_position", Vector2i(2, 1))) / rapid_board.call("board_scale")
		_check((motion_slot.get_meta("motion_travel_offset") as Vector2).distance_to(junction) < 0.1, "rapid walk finishes the original cell before returning")
		rapid_player._process(float(rapid_player.get("_walk_turns")[1]) + 0.36)
		_check((motion_slot.get_meta("motion_travel_offset") as Vector2).length() < 0.1, "rapid walk reaches its final cell")
		var opponent: String = synthetic_state["opponent"]
		synthetic_state["events"] = [{"attacker": "hero", "defender": opponent, "damage": 1}]
		motion_view.show_turn(synthetic)
		_check(motion_slot.get_meta("motion_mode") == "action", "actual combat view routes an attack to action")
		var enemy_probe := motion_view.find_child("ArchiveTile3_1", true, false) as Button
		var enemy_slot := enemy_probe.get_node("ArtSpriteSlot") as TextureRect
		_check(enemy_slot.get_meta("motion_mode") == "hit", "actual combat view routes the agent's hit reaction")
		synthetic_state["events"] = [{"attacker": opponent, "defender": "hero", "damage": 1}]
		motion_view.show_turn(synthetic)
		_check(motion_slot.get_meta("motion_mode") == "hit", "actual combat view routes a hit to reaction")
		_check(enemy_slot.get_meta("motion_mode") == "action", "actual combat view animates the pressure agent's attack")
		synthetic_state["units"]["hero"]["hp"] = 0
		synthetic_state["events"] = [{"attacker": opponent, "defender": "hero", "damage": 10}]
		motion_view.show_turn(synthetic)
		_check(motion_slot.visible and motion_slot.get_meta("motion_mode") == "defeat" and motion_tile.get_meta("visual_defeat_shadow", false), "actual combat view shows a grounded transient defeat reaction")
		var ghost := motion_slot.get_node("AnunnakiMotion")
		ghost._process(0.73)
		_check(not motion_slot.visible and not motion_tile.get_meta("visual_defeat_shadow", false), "defeat reaction clears without altering tile rules")
		synthetic_state["units"]["hero"]["hp"] = 10
		synthetic_state["units"][opponent]["x"] = 4
		synthetic_state["events"] = []
		motion_view.show_turn(synthetic)
		var moving_enemy := (motion_view.find_child("ArchiveTile4_1", true, false) as Button).get_node("ArtSpriteSlot") as TextureRect
		_check(moving_enemy.get_meta("motion_mode") == "walk" and (moving_enemy.get_meta("motion_travel_offset") as Vector2).length() > 0.0, "pressure agent walks from its previous tile")
		synthetic_state["units"]["companion"]["x"] = 1
		synthetic_state["units"]["companion"]["y"] = 2
		motion_view.show_turn(synthetic)
		var moving_companion := (motion_view.find_child("ArchiveTile1_2", true, false) as Button).get_node("ArtSpriteSlot") as TextureRect
		_check(moving_companion.get_meta("motion_mode") == "walk" and (moving_companion.get_meta("motion_travel_offset") as Vector2).length() > 0.0, "companion walks between her cells")
		synthetic_state["events"] = [{"attacker": "companion", "defender": opponent, "damage": 1}]
		motion_view.show_turn(synthetic)
		_check(moving_companion.get_meta("motion_mode") == "action", "companion uses her staff action")
		synthetic_state["units"][opponent]["hp"] = 0
		synthetic_state["events"] = [{"attacker": "hero", "defender": opponent, "damage": 10}]
		motion_view.show_turn(synthetic)
		_check(moving_enemy.visible and moving_enemy.get_meta("motion_mode") == "defeat", "pressure agent shows a defeat reaction")
		motion_view.lock_outcome_controls()
		_check((motion_view.get("_guard") as Button).disabled and (motion_view.get("_details_toggle") as Button).disabled, "outcome presentation blocks combat controls")
		motion_view.show_turn(resumed.get("_checkpoint").duplicate(true))
		_check(not (motion_view.get("_guard") as Button).disabled and not (motion_view.get("_details_toggle") as Button).disabled, "next fight restores reusable controls")
		motion_view.free()
		_check(hero_art.get_meta("figure_enlarged", false) and ally_art.get_meta("figure_enlarged", false), "initial non-overlapping figures are enlarged")
		_check(hero_art.offset_bottom == -22.0 and ally_art.offset_bottom == -22.0, "figure feet align with tile center")
		_check(crate.get_node("ArtTerrainSlot").get_meta("art_role") == "blocker" and crate.disabled, "combat blocker slot")
		_check(hero.has_method("archive_painted") and hero.custom_minimum_size == Vector2(44,44) and ally.custom_minimum_size == Vector2(44,44), "painted Archive uses 44x44 hit regions")
		var all_tiles: Array[Button] = []
		for node in hero.get_parent().get_children():
			if node is Button and str(node.name).begins_with("ArchiveTile"):
				all_tiles.append(node)
		_check(all_tiles.size() == 20, "Archive retains all 5x4 cells")
		var board := hero.get_parent()
		_check(board.call("cell_elevation", Vector2i(0, 1)) > board.call("cell_elevation", Vector2i(1, 2)), "playable Archive cells have distinct presentation heights")
		_check(hero.position == board.call("cell_position", Vector2i(0, 1)), "upper cell control follows its visible height")
		var wall: Vector2 = board.call("surface_wall_bounds")
		for tile in all_tiles:
			var parts := str(tile.name).trim_prefix("ArchiveTile").split("_")
			var sum := int(parts[0]) + int(parts[1])
			if sum <= 2:
				_check(tile.position.y + 44.0 * tile.scale.y <= wall.x + 0.01, "upper target stays on the raised surface")
			else:
				_check(tile.position.y >= wall.y - 0.01, "lower target stays clear of the wall face")
		# Exhaust every pair using the widest opaque sprite as a conservative bound.
		# This only changes transient controls, then show_turn restores the real state.
		var widest_texture := hero_art.texture
		var widest_image := widest_texture.get_image()
		var widest_used := widest_image.get_used_rect()
		# Include the new planted and walking silhouettes in the conservative bound.
		for planted in [preload("res://assets/opening_preview/anunnaki_planted_motion.png"), preload("res://assets/opening_preview/pressure_agent_planted_motion.png")]:
			var sheet: Image = planted.get_image()
			for row in [0, 1]:
				for column in range(4):
					widest_used = widest_used.merge(sheet.get_region(Rect2i(column * 256, row * 256, 256, 256)).get_used_rect())
		widest_used = widest_used.grow(2)
		var combat: Control = resumed.get("_combat")
		var tile_map: Dictionary = combat.get("_tiles")
		for test_tile in all_tiles:
			(test_tile.get_node("ArtSpriteSlot") as TextureRect).hide()
		for i in range(all_tiles.size()):
			for j in range(i + 1, all_tiles.size()):
				var first: Button = all_tiles[i]
				var second: Button = all_tiles[j]
				var first_art := first.get_node("ArtSpriteSlot") as TextureRect
				var second_art := second.get_node("ArtSpriteSlot") as TextureRect
				first_art.texture = widest_texture
				second_art.texture = widest_texture
				first_art.show()
				second_art.show()
				board.call("update_focus", tile_map)
				_check(not _silhouette_rect(first, widest_used, widest_image.get_size()).intersects(_silhouette_rect(second, widest_used, widest_image.get_size())), "Archive figure silhouettes overlap: %s and %s" % [first.name, second.name])
				first_art.hide()
				second_art.hide()
		# Repeat with the widest sword pose against a second figure.
		var atlas := preload("res://assets/opening_preview/anunnaki_motion_sheet.png").get_image()
		var attack_image := atlas.get_region(Rect2i(0, 512, 256, 256))
		var attack_texture := ImageTexture.create_from_image(attack_image)
		var attack_used := attack_image.get_used_rect()
		# Include every new actor's anticipation/contact silhouette in the conservative bound.
		for more in [preload("res://assets/opening_preview/anunnaki_more_motion.png"), preload("res://assets/opening_preview/companion_more_motion.png"), preload("res://assets/opening_preview/pressure_agent_more_motion.png"), preload("res://assets/opening_preview/anunnaki_planted_motion.png"), preload("res://assets/opening_preview/pressure_agent_planted_motion.png")]:
			var sheet: Image = more.get_image()
			for row in [2, 3]:
				for column in range(4):
					var used := sheet.get_region(Rect2i(column * 256, row * 256, 256, 256)).get_used_rect()
					attack_used = attack_used.merge(used)
		attack_used = attack_used.grow(2)
		for i in range(all_tiles.size()):
			for j in range(i + 1, all_tiles.size()):
				var first: Button = all_tiles[i]
				var second: Button = all_tiles[j]
				var first_art := first.get_node("ArtSpriteSlot") as TextureRect
				var second_art := second.get_node("ArtSpriteSlot") as TextureRect
				first_art.texture = attack_texture
				first_art.set_meta("motion_mode", "action")
				second_art.texture = widest_texture
				first_art.show()
				second_art.show()
				board.call("update_focus", tile_map)
				_check(first_art.offset_bottom == -22.0 and is_equal_approx(first_art.offset_left, -first_art.offset_right) and is_equal_approx(first_art.offset_right - first_art.offset_left, first_art.offset_bottom - first_art.offset_top), "nearby action keeps its grounded center and square proportions")
				_check(not _silhouette_rect(first, attack_used, attack_image.get_size()).intersects(_silhouette_rect(second, widest_used, widest_image.get_size())), "Attack silhouette overlaps neighbor: %s and %s" % [first.name, second.name])
				first_art.set_meta("motion_mode", "")
				first_art.hide()
				second_art.hide()
		# Simultaneous attack and counterattack poses must also stay separate.
		for i in range(all_tiles.size()):
			for j in range(i + 1, all_tiles.size()):
				var first: Button = all_tiles[i]
				var second: Button = all_tiles[j]
				var first_art := first.get_node("ArtSpriteSlot") as TextureRect
				var second_art := second.get_node("ArtSpriteSlot") as TextureRect
				first_art.texture = attack_texture
				second_art.texture = attack_texture
				first_art.set_meta("motion_mode", "action")
				second_art.set_meta("motion_mode", "action")
				first_art.show()
				second_art.show()
				board.call("update_focus", tile_map)
				_check(not _silhouette_rect(first, attack_used, attack_image.get_size()).intersects(_silhouette_rect(second, attack_used, attack_image.get_size())), "Two attack silhouettes overlap: %s and %s" % [first.name, second.name])
				first_art.set_meta("motion_mode", "")
				second_art.set_meta("motion_mode", "")
				first_art.hide()
				second_art.hide()
		combat.call("show_turn", resumed.get("_checkpoint"))
		for i in range(all_tiles.size()):
			var a: Button = all_tiles[i]
			if not a.size.is_equal_approx(Vector2(44,44)) or a.scale.x < 1.0:
				print("HIT SIZE ", a.name, " size=", a.size, " scale=", a.scale, " position=", a.position)
			_check(a.size.is_equal_approx(Vector2(44,44)) and a.scale.x >= 1.0, "every Archive touch area is at least 44x44")
			for point in a.TOP:
				_check(point.x >= 0.0 and point.x <= 44.0 and point.y >= 0.0 and point.y <= 44.0, "highlight stays inside its touch target")
			for j in range(i + 1, all_tiles.size()):
				var b: Button = all_tiles[j]
				if Rect2(a.position, a.size * a.scale).intersects(Rect2(b.position, b.size * b.scale)):
					print("HIT OVERLAP ", a.name, " ", a.position, " ", a.size, " / ", b.name, " ", b.position, " ", b.size)
				_check(not Rect2(a.position, a.size * a.scale).intersects(Rect2(b.position, b.size * b.scale)), "Archive touch areas do not overlap")
		var enemy := _button(resumed, "ArchiveTile3_1")
		var move := _button(resumed, "ArchiveTile2_1")
		_check(enemy.get_node("ArtSpriteSlot").get_meta("art_role") == "enemy", "combat enemy slot")
		_check(hero_art.get_meta("battle_facing") == "down_right" and not hero_art.flip_h, "hero faces the enemy")
		var enemy_art := enemy.get_node("ArtSpriteSlot") as TextureRect
		_check(enemy_art.get_meta("battle_facing") == "up_left" and not enemy_art.flip_h and enemy_art.texture is AtlasTexture, "enemy faces the party")
		_check((enemy_art.texture as AtlasTexture).atlas == preload("res://assets/opening_preview/pressure_agent_motion_sheet.png"), "enemy uses its own original atlas")
		_check(not move.disabled and move.focus_mode == Control.FOCUS_ALL and move.get_node("ArtHighlightSlot").get_meta("art_role") == "move", "reachable move slot and focus")
		move.pressed.emit()
		_check(move.get_node("ArtSpriteSlot").get_meta("art_role") == "hero", "combat move updates hero slot")
		_check(move.get_node("ArtSpriteSlot").get_meta("battle_facing") == "down_right", "hero faces enemy after moving")
	resumed.free()
	var combat_resume := Opening.new()
	combat_resume.configure(progression, path)
	root.add_child(combat_resume)
	_button(combat_resume, "CampaignContinue").pressed.emit()
	var restored_move := _button(combat_resume, "ArchiveTile2_1")
	_check(restored_move != null and restored_move.get_node("ArtSpriteSlot").get_meta("art_role") == "hero", "combat resume restores moved hero slot")
	combat_resume.free()
	# A different origin must retain the existing rectangular control grid.
	var other_path := "user://art-slot-other-origin-%d.json" % OS.get_process_id()
	_check(not FileAccess.file_exists(other_path), "other-origin synthetic profile must start empty")
	var other := Opening.new()
	other.configure(progression, other_path)
	root.add_child(other)
	var other_name := other.find_child("CampaignCharacterName", true, false) as LineEdit
	var other_species := other.find_child("CampaignSpecies", true, false) as OptionButton
	var other_class := other.find_child("CampaignClass", true, false) as OptionButton
	var other_confirm := _button(other, "CampaignContinue")
	_select(other_species, "human_terran")
	_select(other_class, "engineer")
	other_name.text = "Synthetic hero"
	other_name.text_changed.emit(other_name.text)
	other_confirm.pressed.emit()
	_select(other_species, "anunnaki")
	_select(other_class, "warrior")
	other_name.text = "Synthetic companion"
	other_name.text_changed.emit(other_name.text)
	other_confirm.pressed.emit()
	_check(other.get("_map_grid") is GridContainer, "other origin retains rectangular board")
	other.free()
	progression.free()
	if failures.is_empty():
		print("Opening art integration: movement, resume, first encounter and role slots passed")
		quit(0)
	else:
		for message in failures:
			printerr("FAIL: " + message)
		quit(1)
