extends SceneTree
## Fixed-30fps Movie Maker observer; real bootstrap and isolated synthetic profile.
var output := ""
var frame_no := 0
var boot: Node
var view: Node
var trace: FileAccess
var observed: Dictionary = {}

func _initialize() -> void:
	call_deferred("_run")

func _button(id: String) -> Button:
	return boot.find_child(id, true, false) as Button

func _select(id: String, value: String) -> void:
	var box := boot.find_child(id, true, false) as OptionButton
	for i in range(box.item_count):
		if str(box.get_item_metadata(i)) == value:
			box.select(i)
			box.item_selected.emit(i)
			return
	push_error("Missing selection " + value)
	quit(1)

func _activate(id: String) -> bool:
	var button := _button(id)
	if button == null or button.disabled or not button.is_visible_in_tree():
		print("UNAVAILABLE ", id)
		return false
	button.grab_focus()
	await process_frame
	var e := InputEventKey.new()
	e.keycode = KEY_SPACE
	e.pressed = true
	Input.parse_input_event(e)
	await process_frame
	e = e.duplicate()
	e.pressed = false
	Input.parse_input_event(e)
	# Observe the first post-release draw, rather than waiting a full extra frame.
	if id.begins_with("Archive") and id != "ArchiveMotionToggle":
		await _frames("command:" + id, 2)
	else:
		await process_frame
	return true

func _frames(label: String, count: int) -> void:
	# Each process frame is a fixed 1/30 simulated second in Movie Maker.
	var total := maxi(1, ceili(count * 0.06 * 30.0))
	for i in range(total):
		await process_frame
		var cp: Dictionary = view.get("_checkpoint")
		var encounter: Dictionary = cp.get("encounter", {})
		var actors := {}
		for id in ["hero", "companion", encounter.get("opponent", "")]:
			var unit: Dictionary = encounter.get("units", {}).get(id, {})
			var tile := _button("ArchiveTile%d_%d" % [unit.get("x", -1), unit.get("y", -1)])
			if tile != null:
				var slot := tile.get_node_or_null("ArtSpriteSlot") as TextureRect
				if slot != null:
					var animator := slot.get_node_or_null("AnunnakiMotion")
					actors[id] = {"visible": slot.visible, "facing": slot.get_meta("battle_facing", ""), "mode": slot.get_meta("motion_mode", ""), "frame": slot.get_meta("motion_frame", -1), "processing": animator != null and animator.is_processing(), "travel": str(slot.get_meta("motion_travel_offset", Vector2.ZERO)), "alpha": slot.modulate.a, "atlas": (slot.texture as AtlasTexture).atlas.resource_path if slot.texture is AtlasTexture else ""}
		for actor_id in actors:
			var actor: Dictionary = actors[actor_id]
			if actor.get("visible", false):
				observed[str(actor_id) + ":" + str(actor.get("mode", ""))] = true
		if encounter.get("status", "") == "won" and _button("ArchiveStrike").is_visible_in_tree():
			if not _button("ArchiveStrike").disabled or not _button("ArchiveGuard").disabled:
				push_error("Combat commands remained enabled during the final visual reaction")
				quit(1)
				return
		trace.store_line(JSON.stringify({"frame": frame_no, "engine_frame": Engine.get_process_frames(), "label": label, "actors": actors, "status": encounter.get("status", ""), "events": encounter.get("events", [])}))
		frame_no += 1

func _run() -> void:
	output = OS.get_environment("FRONTIER_LIVE_CAPTURE")
	if output.is_empty() or not output.is_absolute_path() or not OS.get_user_data_dir().begins_with("/tmp/fb-live-"):
		push_error("Missing isolated output/profile")
		quit(1)
		return
	if FileAccess.file_exists("user://frontierbattle-campaign-opening.json"):
		push_error("Synthetic profile is not fresh")
		quit(1)
		return
	DirAccess.make_dir_recursive_absolute(output)
	trace = FileAccess.open(output.path_join("trace.jsonl"), FileAccess.WRITE)
	root.size = Vector2i(1280, 720)
	boot = load("res://scenes/bootstrap.tscn").instantiate()
	root.add_child(boot)
	await process_frame
	await process_frame
	var confirm := _button("CampaignContinue")
	if confirm == null:
		push_error("Real bootstrap did not expose campaign creation")
		quit(1)
		return
	view = confirm
	while view != null and not view.has_method("_refresh_opening"):
		view = view.get_parent()
	if view == null:
		push_error("Campaign view missing")
		quit(1)
		return
	_select("CampaignSpecies", "anunnaki")
	_select("CampaignClass", "warrior")
	var name := boot.find_child("CampaignCharacterName", true, false) as LineEdit
	name.text = "Synthetic hero"
	name.text_changed.emit(name.text)
	if not await _activate("CampaignContinue"):
		quit(1)
		return
	_select("CampaignSpecies", "human_terran")
	_select("CampaignClass", "engineer")
	name.text = "Synthetic companion"
	name.text_changed.emit(name.text)
	if not await _activate("CampaignContinue"):
		quit(1)
		return
	for id in ["CampaignTile1_2", "CampaignMentor", "CampaignTile0_2", "CampaignTile0_3", "CampaignTile0_4", "CampaignMarkReturn", "CampaignTile1_4", "CampaignTile1_3", "CampaignTile2_3", "CampaignTile3_3", "CampaignTile4_3", "CampaignTile5_3", "CampaignTile5_2", "CampaignEngageArchive"]:
		if not await _activate(id):
			push_error("Opening route failed at " + id)
			quit(1)
			return
	print("BOOTSTRAP fight started profile=", OS.get_user_data_dir(), " reduce=", DisplayServer.call("accessibility_should_reduce_animation"))
	if OS.get_environment("FRONTIER_ENABLE_MOTION") == "1":
		var toggle := _button("ArchiveMotionToggle")
		if toggle == null or toggle.disabled or toggle.text != "Enable motion":
			push_error("Motion opt-in not available")
			quit(1)
			return
		var before := FileAccess.get_sha256("user://frontierbattle-campaign-opening.json")
		if not await _activate("ArchiveMotionToggle") or FileAccess.get_sha256("user://frontierbattle-campaign-opening.json") != before or toggle.text != "Reduce motion":
			push_error("Motion opt-in changed the checkpoint or failed")
			quit(1)
			return
		print("MOTION enabled by synthetic keyboard, checkpoint unchanged")
	await _frames("idle", 16)
	if not await _activate("ArchiveTile2_1"):
		push_error("Initial combat move unavailable")
		quit(1)
		return
	# A second real UI command arrives while the first visual route is still playing.
	var rapid_state: Dictionary = (view.get("_checkpoint") as Dictionary)["encounter"]
	var rapid_choice := ""
	var rapid_distance := 999
	var rapid_enemy: Dictionary = rapid_state["units"][rapid_state["opponent"]]
	for cell in rapid_state.get("moves", []):
		var candidate := "ArchiveTile%d_%d" % [cell.x, cell.y]
		var distance := absi(int(cell.x) - int(rapid_enemy.x)) + absi(int(cell.y) - int(rapid_enemy.y))
		if _button(candidate) != null and not _button(candidate).disabled and distance < rapid_distance:
			rapid_choice = candidate
			rapid_distance = distance
	if rapid_choice.is_empty():
		push_error("No second legal move for rapid-input capture")
		quit(1)
		return
	print("RAPID second move ", rapid_choice)
	if not await _activate(rapid_choice):
		push_error("Rapid second move was not accepted")
		quit(1)
		return
	await _frames("rapid_move", 16)
	# Let the opposing side take a real turn before attempting to win.
	for member in ["hero", "companion"]:
		if not await _activate("ArchiveGuard"):
			push_error("Cannot advance " + member + " to the opposing turn")
			quit(1)
			return
		await _frames("guard", 16)
	for turn in range(24):
		var cp: Dictionary = view.get("_checkpoint")
		var state: Dictionary = cp.get("encounter", {})
		if state.get("status", "") != "active":
			print("FIGHT END ", state.get("status", ""), " turns=", turn, " frames=", frame_no)
			await create_timer(0.7).timeout
			if (view.get("_combat") as Control).visible:
				push_error("The outcome did not return to the world after the reaction")
				quit(1)
				return
			print("OUTCOME returned to world")
			trace.close()
			trace = null
			if OS.get_environment("FRONTIER_ENABLE_MOTION") == "1":
				var opponent: String = state.get("opponent", "")
				for expected in ["hero:idle", "hero:walk", "hero:action", "companion:idle", "companion:walk", "companion:action", opponent + ":idle", opponent + ":action", opponent + ":hit", opponent + ":defeat"]:
					if not observed.has(expected):
						push_error("Missing real-fight observation: " + expected)
						quit(1)
						return
				print("REAL FIGHT observations passed: ", observed.keys())
			boot.free()
			boot = null
			view = null
			await process_frame
			quit(0)
			return
		var strike := _button("ArchiveStrike")
		if strike != null and strike.is_visible_in_tree() and not strike.disabled:
			print("COMMAND strike ", state.get("active_unit"), " ", strike.text)
			await _activate("ArchiveStrike")
			await _frames("strike", 16)
		else:
			var active: Dictionary = state["units"][state["active_unit"]]
			var enemy: Dictionary = state["units"][state["opponent"]]
			var best := ""
			var distance := absi(int(active.x)-int(enemy.x))+absi(int(active.y)-int(enemy.y))
			for cell in state.get("moves", []):
				var d := absi(int(cell.x)-int(enemy.x))+absi(int(cell.y)-int(enemy.y))
				if d < distance:
					distance = d
					best = "ArchiveTile%d_%d" % [cell.x, cell.y]
			if not best.is_empty() and _button(best) != null and not _button(best).disabled:
				print("COMMAND move ", state.get("active_unit"), " ", best)
				await _activate(best)
				await _frames("move", 16)
			else:
				print("COMMAND guard ", state.get("active_unit"))
				if not await _activate("ArchiveGuard"):
					push_error("No legal combat command")
					quit(1)
					return
				await _frames("guard", 16)
	push_error("Fight did not finish in 24 commands")
	quit(1)
