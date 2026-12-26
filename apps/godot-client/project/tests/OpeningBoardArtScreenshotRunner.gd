extends SceneTree
## Private offscreen capture of real opening and Archive controls using synthetic saves.
const Progression = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const Opening = preload("res://src/runtime/CampaignOpeningView.gd")
var capture_failed := false

func _init() -> void:
	call_deferred("_run")

func _select(option: OptionButton, id: String) -> void:
	for i in range(option.item_count):
		if str(option.get_item_metadata(i)) == id:
			option.select(i)
			option.item_selected.emit(i)
			return
	push_error("Missing choice: " + id)

func _button(view: Node, id: String) -> Button:
	return view.find_child(id, true, false) as Button

func _capture(view: Node, focus: Button, label: String, directory: String) -> void:
	focus.grab_focus()
	await process_frame
	var scroll := view.get("_opening_scroll") as ScrollContainer
	var board := focus.get_parent() as Control
	scroll.ensure_control_visible(board)
	await process_frame
	await process_frame
	await RenderingServer.frame_post_draw
	var image := root.get_texture().get_image()
	var path := directory.path_join(label + ".png")
	var err := image.save_png(path)
	print("CAPTURE ", label, " path=", path, " image=", image.get_size(), " tile=", focus.get_global_rect(), " board=", board.get_global_rect(), " viewport=", scroll.get_global_rect(), " scroll_y=", scroll.scroll_vertical, " full_board_visible=", scroll.get_global_rect().encloses(board.get_global_rect()), " focus=", focus.has_focus(), " save_error=", err)
	var expected_size := Vector2(56, 44) if focus.has_method("set_isometric_art") and not focus.has_method("archive_painted") else Vector2(44, 44)
	if err != OK or not focus.has_focus() or not focus.size.is_equal_approx(expected_size):
		push_error("Capture failed or tile size/focus differs: " + label)
		capture_failed = true

func _mouse_click(point: Vector2) -> void:
	var motion := InputEventMouseMotion.new()
	motion.position = point
	motion.global_position = point
	root.push_input(motion, true)
	var press := InputEventMouseButton.new()
	press.button_index = MOUSE_BUTTON_LEFT
	press.position = point
	press.global_position = point
	press.pressed = true
	root.push_input(press, true)
	await process_frame
	press = press.duplicate()
	press.pressed = false
	root.push_input(press, true)
	await process_frame

func _touch(point: Vector2) -> void:
	var event := InputEventScreenTouch.new()
	event.index = 0
	event.position = point
	event.pressed = true
	Input.parse_input_event(event)
	await process_frame
	event = event.duplicate()
	event.pressed = false
	Input.parse_input_event(event)
	await process_frame

func _accept() -> void:
	var event := InputEventJoypadButton.new()
	event.device = 0
	event.button_index = JOY_BUTTON_A
	event.pressed = true
	Input.parse_input_event(event)
	await process_frame
	event = event.duplicate()
	event.pressed = false
	Input.parse_input_event(event)
	await process_frame

func _space() -> void:
	var event := InputEventKey.new()
	event.keycode = KEY_SPACE
	event.pressed = true
	Input.parse_input_event(event)
	await process_frame
	event = event.duplicate()
	event.pressed = false
	Input.parse_input_event(event)
	await process_frame

func _run() -> void:
	var directory := OS.get_environment("FRONTIER_ART_SCREENSHOTS")
	if directory.is_empty() or not directory.is_absolute_path():
		push_error("Set FRONTIER_ART_SCREENSHOTS to an absolute disposable directory")
		quit(1)
		return
	DirAccess.make_dir_recursive_absolute(directory)
	preload("res://src/input/UiGamepadBindings.gd").install()
	var requested_width := int(OS.get_environment("FRONTIER_ART_WIDTH")) if not OS.get_environment("FRONTIER_ART_WIDTH").is_empty() else 960
	var requested_height := int(OS.get_environment("FRONTIER_ART_HEIGHT")) if not OS.get_environment("FRONTIER_ART_HEIGHT").is_empty() else 720
	root.size = Vector2i(requested_width, requested_height)
	var progression := Progression.new()
	progression._ready()
	var path := "user://private-art-synthetic-%d.json" % OS.get_process_id()
	if FileAccess.file_exists(path):
		push_error("Synthetic profile is not fresh")
		quit(1)
		return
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
	await process_frame
	var dpad_start := _button(view, "CampaignTile0_1")
	dpad_start.grab_focus()
	await process_frame
	var before_dpad := FileAccess.get_sha256(path)
	var dpad := InputEventJoypadButton.new()
	dpad.device = 0
	dpad.button_index = JOY_BUTTON_DPAD_DOWN
	dpad.pressed = true
	Input.parse_input_event(dpad)
	await process_frame
	dpad = dpad.duplicate()
	dpad.pressed = false
	Input.parse_input_event(dpad)
	await process_frame
	var dpad_focus := root.gui_get_focus_owner() as Button
	print("DPAD opening from=", dpad_start.name, " to=", dpad_focus.name if dpad_focus != null else "<none>")
	if dpad_focus == null or dpad_focus == dpad_start or not str(dpad_focus.name).begins_with("CampaignTile") or dpad_focus.disabled or FileAccess.get_sha256(path) != before_dpad:
		push_error("D-pad did not move focus safely between opening tiles")
		capture_failed = true
		dpad_focus = _button(view, "CampaignTile1_2")
	await _capture(view, dpad_focus, "opening-44px", directory)
	if requested_width >= 1200:
		var wide_scroll := view.get("_opening_scroll") as ScrollContainer
		var wide_board := dpad_focus.get_parent() as Control
		if not wide_scroll.get_global_rect().encloses(wide_board.get_global_rect()):
			push_error("Wide Ekur board is clipped")
			capture_failed = true
		var focused_name := str(dpad_focus.name)
		var before_opening_resize := FileAccess.get_sha256(path)
		root.size = Vector2i(390, 720)
		await process_frame
		await process_frame
		await process_frame
		var compact_focus := _button(view, focused_name)
		if compact_focus == null or not compact_focus.has_focus() or not compact_focus.size.is_equal_approx(Vector2(44, 44)) or FileAccess.get_sha256(path) != before_opening_resize:
			push_error("Opening focus or checkpoint changed on compact resize")
			capture_failed = true
		root.size = Vector2i(requested_width, requested_height)
		await process_frame
		await process_frame
		await process_frame
		dpad_focus = _button(view, focused_name)
		if dpad_focus == null or not dpad_focus.has_focus() or FileAccess.get_sha256(path) != before_opening_resize:
			push_error("Opening focus or checkpoint changed on wide resize")
			capture_failed = true
		print("OPENING wide/narrow resize and focus checked")
	if requested_width < 700:
		var opening_scroll := view.get("_opening_board_scroll") as ScrollContainer
		var board := dpad_focus.get_parent() as Control
		if opening_scroll.scroll_horizontal != 0 or not opening_scroll.get_global_rect().encloses(board.get_global_rect()):
			push_error("Compact Ekur board does not fit without horizontal scrolling")
			capture_failed = true
		print("OPENING compact board fits=", opening_scroll.get_global_rect().encloses(board.get_global_rect()), " horizontal=", opening_scroll.scroll_horizontal)
		var viewport_rect := opening_scroll.get_global_rect()
		var board_rect := board.get_global_rect()
		if absf(board_rect.position.x - viewport_rect.position.x) > 1.0 or absf(board_rect.end.x - viewport_rect.end.x) > 1.0:
			push_error("Compact Ekur board does not fill the available width evenly")
			capture_failed = true
		for tile in board.get_children():
			if tile is Button and str(tile.name).begins_with("CampaignTile"):
				var slot := tile.get_node("ArtSpriteSlot") as TextureRect
				if not board_rect.encloses(tile.get_global_rect()) or (slot.visible and not board_rect.encloses(slot.get_global_rect().grow(2.0))):
					push_error("Compact Ekur tile or sprite is clipped: " + str(tile.name))
					capture_failed = true
		print("OPENING board edge margins left=", board_rect.position.x - viewport_rect.position.x, " right=", viewport_rect.end.x - board_rect.end.x)

	var blocked := _button(view, "CampaignTile2_2")
	var blocked_before := FileAccess.get_sha256(path)
	if requested_width < 700:
		var opening_scroll := view.get("_opening_board_scroll") as ScrollContainer
		if not opening_scroll.get_global_rect().encloses(blocked.get_global_rect()):
			push_error("Blocked opening target was not visible during touch check")
			capture_failed = true
		await _touch(blocked.get_global_transform() * Vector2(22, 22))
	else:
		await _mouse_click(blocked.get_global_transform() * Vector2(22, 22))
	if FileAccess.get_sha256(path) != blocked_before:
		push_error("Blocked projected tile changed the checkpoint")
		capture_failed = true
	var mentor := _button(view, "CampaignTile1_2")
	mentor.grab_focus()
	await process_frame
	await _accept()
	if mentor.get_node("ArtSpriteSlot").get_meta("art_role") != "hero":
		push_error("Controller accept did not move to the projected mentor tile")
		capture_failed = true
	_button(view, "CampaignMentor").pressed.emit()
	var return_step := _button(view, "CampaignTile0_2")
	if requested_width < 700:
		return_step.grab_focus()
		await process_frame
		await process_frame
		await process_frame
		var opening_scroll := view.get("_opening_board_scroll") as ScrollContainer
		if not return_step.has_focus() or not opening_scroll.get_global_rect().encloses(return_step.get_global_rect()):
			push_error("Legal opening target was not fully revealed")
			capture_failed = true
	var before_click := FileAccess.get_sha256(path)
	if requested_width < 700:
		await _touch(return_step.get_global_transform() * Vector2(22, 22))
	else:
		await _mouse_click(return_step.get_global_transform() * Vector2(22, 22))
	print("POINTER projected return changed_checkpoint=", FileAccess.get_sha256(path) != before_click)
	if return_step.get_node("ArtSpriteSlot").get_meta("art_role") != "hero":
		push_error("Pointer did not move to the projected return tile")
		capture_failed = true
		view.free()
		progression.free()
		quit(1)
		return
	for id in ["CampaignTile0_3", "CampaignTile0_4"]:
		_button(view, id).pressed.emit()
	_button(view, "CampaignMarkReturn").pressed.emit()
	for cell in [Vector2i(1,4), Vector2i(1,3), Vector2i(2,3), Vector2i(3,3), Vector2i(4,3), Vector2i(5,3), Vector2i(5,2)]:
		_button(view, "CampaignTile%d_%d" % [cell.x, cell.y]).pressed.emit()
	_button(view, "CampaignEngageArchive").pressed.emit()
	await process_frame
	await process_frame
	var top_scroll := view.get("_opening_scroll") as ScrollContainer
	top_scroll.scroll_vertical = 0
	await process_frame
	await process_frame
	var description := view.get("_description") as Label
	var opening_board := _button(view, "ArchiveTile2_1").get_parent() as Control
	var expected_description := "A Pressure Agent bars the Lower Archive under a disputed seal. Move close and weaken the agent, then disarm them."
	await RenderingServer.frame_post_draw
	var top_path := directory.path_join("archive-top-44px.png")
	var top_error := root.get_texture().get_image().save_png(top_path)
	print("ARCHIVE TOP text=", description.text, " text_rect=", description.get_global_rect(), " viewport=", top_scroll.get_global_rect(), " scroll_y=", top_scroll.scroll_vertical, " full_text_visible=", top_scroll.get_global_rect().encloses(description.get_global_rect()), " board=", opening_board.get_global_rect(), " full_board_visible=", top_scroll.get_global_rect().encloses(opening_board.get_global_rect()), " save_error=", top_error)
	if top_error != OK or description.text != expected_description or not top_scroll.get_global_rect().encloses(description.get_global_rect()) or top_scroll.scroll_vertical != 0:
		push_error("Archive top text was not fully visible or did not match")
		capture_failed = true
	var move := _button(view, "ArchiveTile2_1")
	await _capture(view, move, "archive-44px", directory)
	if OS.get_environment("FRONTIER_ANIM_CAPTURE") == "1":
		var hero_tile := _button(view, "ArchiveTile0_1")
		var hero_slot := hero_tile.get_node("ArtSpriteSlot") as TextureRect
		var player := hero_slot.get_node("AnunnakiMotion")
		var unchanged := FileAccess.get_sha256(path)
		for mode in ["idle", "walk", "action", "hit"]:
			player.configure(hero_slot, "down_right", mode, false)
			player.set_process(false)
			if mode in ["walk", "action"]:
				player._process(0.13)
			var combat := view.get("_combat") as Control
			opening_board.call("update_focus", combat.get("_tiles"))
			player.sync_layout()
			player._process(0.0)
			await RenderingServer.frame_post_draw
			var file := directory.path_join("anunnaki-" + mode + ".png")
			var err := root.get_texture().get_image().save_png(file)
			print("ANUNNAKI FRAME ", mode, " path=", file, " sprite=", hero_slot.get_global_rect(), " root=", root.size, " save_error=", err)
			if err != OK or FileAccess.get_sha256(path) != unchanged:
				capture_failed = true
		player.configure(hero_slot, "down_right", "", true)
		var agent_tile := _button(view, "ArchiveTile3_1")
		var agent_slot := agent_tile.get_node("ArtSpriteSlot") as TextureRect
		var agent_player := agent_slot.get_node("AnunnakiMotion")
		var agent_sheet := preload("res://assets/opening_preview/pressure_agent_motion_sheet.png")
		for mode in ["idle", "walk", "action", "hit"]:
			agent_player.configure(agent_slot, "up_left", mode, false, false, agent_sheet)
			agent_player.set_process(false)
			if mode in ["walk", "action"]:
				agent_player._process(0.13)
			var combat := view.get("_combat") as Control
			opening_board.call("update_focus", combat.get("_tiles"))
			agent_player.sync_layout()
			agent_player._process(0.0)
			await RenderingServer.frame_post_draw
			var file := directory.path_join("pressure-agent-" + mode + ".png")
			var err := root.get_texture().get_image().save_png(file)
			print("PRESSURE AGENT FRAME ", mode, " path=", file, " sprite=", agent_slot.get_global_rect(), " root=", root.size, " save_error=", err)
			if err != OK or FileAccess.get_sha256(path) != unchanged:
				capture_failed = true
		agent_player.configure(agent_slot, "up_left", "", true, false, agent_sheet)
	if requested_width >= 1200:
		var left_rail := view.find_child("ArchiveActionOverlay", true, false) as Control
		var right_rail := view.find_child("ArchiveInfoOverlay", true, false) as Control
		var details := _button(view, "ArchiveUnitDetailsToggle")
		var roster := view.find_child("ArchiveRoster", true, false) as Label
		if left_rail == null or right_rail == null or details == null or roster == null:
			push_error("Archive overlay controls missing")
			capture_failed = true
		else:
			for node in opening_board.get_children():
				if node is Button and str(node.name).begins_with("ArchiveTile") and (left_rail.get_global_rect().intersects(node.get_global_rect()) or right_rail.get_global_rect().intersects(node.get_global_rect())):
					push_error("Overlay covers Archive hit target: " + str(node.name))
					capture_failed = true
			var before_details := FileAccess.get_sha256(path)
			details.grab_focus()
			await process_frame
			await _space()
			if not roster.visible or not details.has_focus() or FileAccess.get_sha256(path) != before_details:
				push_error("Keyboard did not open Archive details safely")
				capture_failed = true
			await _space()
			if roster.visible or not details.has_focus() or FileAccess.get_sha256(path) != before_details:
				push_error("Keyboard did not close Archive details safely")
				capture_failed = true
			print("ARCHIVE OVERLAY keyboard details passed; rails do not cover hit targets")
			move.grab_focus()
			await process_frame
	var neighbor: Button
	var dpad_button := -1
	for candidate in [[move.focus_neighbor_left, JOY_BUTTON_DPAD_LEFT], [move.focus_neighbor_right, JOY_BUTTON_DPAD_RIGHT], [move.focus_neighbor_top, JOY_BUTTON_DPAD_UP], [move.focus_neighbor_bottom, JOY_BUTTON_DPAD_DOWN]]:
		if not candidate[0].is_empty():
			neighbor = move.get_node_or_null(candidate[0]) as Button
			if neighbor != null and not neighbor.disabled:
				dpad_button = candidate[1]
				break
	if neighbor == null:
		push_error("No enabled Archive D-pad neighbor")
		capture_failed = true
	else:
		var before_archive_dpad := FileAccess.get_sha256(path)
		var archive_dpad := InputEventJoypadButton.new()
		archive_dpad.device = 0
		archive_dpad.button_index = dpad_button
		archive_dpad.pressed = true
		Input.parse_input_event(archive_dpad)
		await process_frame
		archive_dpad = archive_dpad.duplicate()
		archive_dpad.pressed = false
		Input.parse_input_event(archive_dpad)
		await process_frame
		print("ARCHIVE DPAD from=", move.name, " expected=", neighbor.name, " actual=", root.gui_get_focus_owner().name if root.gui_get_focus_owner() != null else "<none>")
		if root.gui_get_focus_owner() != neighbor or FileAccess.get_sha256(path) != before_archive_dpad:
			push_error("Archive D-pad did not move focus safely")
			capture_failed = true
		move.grab_focus()
		await process_frame
	var archive_blocked := _button(view, "ArchiveTile2_2")
	var before_archive_blocked := FileAccess.get_sha256(path)
	await _mouse_click(archive_blocked.get_global_transform() * Vector2(22, 22))
	if FileAccess.get_sha256(path) != before_archive_blocked:
		push_error("Blocked Archive cell changed checkpoint")
		capture_failed = true
	var before_archive_move := FileAccess.get_sha256(path)
	await _mouse_click(move.get_global_transform() * Vector2(22, 22))
	if FileAccess.get_sha256(path) == before_archive_move or move.get_node("ArtSpriteSlot").get_meta("art_role") != "hero":
		push_error("Painted Archive touch region failed to move hero")
		capture_failed = true
	var target := _button(view, "ArchiveTile3_1")
	var target_slot := target.get_node("ArtHighlightSlot") as TextureRect
	var scroll := view.get("_opening_scroll") as ScrollContainer
	scroll.ensure_control_visible(target.get_parent() as Control)
	await process_frame
	await process_frame
	await RenderingServer.frame_post_draw
	var target_path := directory.path_join("archive-target-44px.png")
	var target_error := root.get_texture().get_image().save_png(target_path)
	print("CAPTURE archive-target-44px path=", target_path, " tile=", target.get_global_rect(), " role=", target_slot.get_meta("art_role"), " save_error=", target_error)
	if target_error != OK or not target.size.is_equal_approx(Vector2(44, 44)) or target_slot.get_meta("art_role") != "target" or target.get("_highlight") != "target":
		push_error("Target-state capture failed")
		capture_failed = true
	if requested_width >= 1200:
		var overlay: RefCounted = view.get("_archive_overlay")
		var original_entries: Array = overlay.get("_entries").duplicate()
		var before_resize := FileAccess.get_sha256(path)
		root.size = Vector2i(390, 720)
		await process_frame
		await process_frame
		var resized_heading := view.get("_heading") as Control
		var resized_layout := view.get("_layout") as Control
		var resized_strike := _button(view, "ArchiveStrike")
		var combat := view.get("_combat") as Control
		if resized_heading.get_parent() != resized_layout or resized_strike.get_parent() != combat or FileAccess.get_sha256(path) != before_resize:
			push_error("Archive controls were not restored safely on narrow resize")
			capture_failed = true
		for item in original_entries:
			var original_node: Control = item["node"]
			if original_node.get_parent() != item["parent"] or original_node.get_index() != int(item["index"]) or original_node.tooltip_text != item["tooltip"]:
				push_error("Archive overlay failed to restore control: " + str(original_node.name))
				capture_failed = true
		root.size = Vector2i(requested_width, requested_height)
		await process_frame
		await process_frame
		if view.find_child("ArchiveActionOverlay", true, false) == null or FileAccess.get_sha256(path) != before_resize:
			push_error("Archive overlay did not return safely on wide resize")
			capture_failed = true
		print("ARCHIVE OVERLAY wide/narrow resize checked")
	view.free()
	progression.free()
	quit(1 if capture_failed else 0)
