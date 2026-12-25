extends SceneTree
## Exercises the actual bootstrap's bindings with synthetic input; no physical device claim.

var failures: Array[String] = []

func _init() -> void:
	call_deferred("_run")

func _check(ok: bool, label: String) -> void:
	print(("PASS: " if ok else "FAIL: ") + label)
	if not ok:
		failures.append(label)

func _press(index: JoyButton) -> void:
	var event := InputEventJoypadButton.new()
	event.device = 0
	event.button_index = index
	event.pressed = true
	Input.parse_input_event(event)
	await process_frame
	event = event.duplicate()
	event.pressed = false
	Input.parse_input_event(event)
	await process_frame

func _run() -> void:
	var scene := load("res://scenes/bootstrap.tscn") as PackedScene
	var main := scene.instantiate()
	root.add_child(main)
	await process_frame
	await process_frame
	var b := InputEventJoypadButton.new()
	b.device = 0
	b.button_index = JOY_BUTTON_B
	b.pressed = true
	_check(b.is_action_pressed("ui_cancel"), "retail bootstrap maps synthetic B to ui_cancel")
	var progression = main.get("progression_view")
	_check(progression != null, "retail bootstrap progression view available")
	if progression == null:
		quit(1)
		return
	var path := "user://retail-gamepad-unsaved-%s.json" % OS.get_process_id()
	_check(not FileAccess.file_exists(path), "synthetic save path initially absent")
	var view = preload("res://src/runtime/CampaignOpeningView.gd").new()
	view.configure(progression, path)
	main.add_child(view)
	await process_frame
	var name_input := view.find_child("CampaignCharacterName", true, false) as LineEdit
	var confirm := view.find_child("CampaignContinue", true, false) as Button
	var back := view.find_child("CampaignBackToHero", true, false) as Button
	var class_choice := view.find_child("CampaignClass", true, false) as OptionButton
	var species_choice := view.find_child("CampaignSpecies", true, false) as OptionButton
	var adjust := view.find_child("StarterStatsAdjust", true, false) as Button
	_check(root.gui_get_focus_owner() == name_input, "initial creation focus is the name field")
	for target in [name_input, class_choice, species_choice, adjust, back]:
		name_input.text = "Synthetic"
		name_input.text_changed.emit(name_input.text)
		await process_frame
		if confirm.disabled:
			_check(false, "synthetic hero valid before " + str(target.name))
			break
		confirm.grab_focus()
		await process_frame
		await _press(JOY_BUTTON_A)
		_check(back.is_visible_in_tree() and confirm.text == "Enter the origin world", "A enters companion exactly once before " + str(target.name))
		if not back.is_visible_in_tree():
			break
		target.grab_focus()
		await process_frame
		print("FOCUS BEFORE B: ", root.gui_get_focus_owner())
		await _press(JOY_BUTTON_B)
		_check(not back.is_visible_in_tree() and name_input.text == "Synthetic", "synthetic B returns from companion with focus on " + str(target.name))
		_check(not FileAccess.file_exists(path), "no checkpoint after B with focus on " + str(target.name))
		if back.is_visible_in_tree():
			break
	var warning := view.find_child("CampaignSummitWarning", true, false) as ConfirmationDialog
	var cancelled := [0]
	var confirmed := [0]
	warning.canceled.connect(func(): cancelled[0] += 1)
	warning.confirmed.connect(func(): confirmed[0] += 1)
	warning.popup_centered()
	await process_frame
	warning.get_ok_button().grab_focus()
	await process_frame
	await _press(JOY_BUTTON_B)
	_check(not warning.visible and cancelled[0] == 1 and confirmed[0] == 0, "B cancels actual campaign warning with confirm focused")
	_check(not FileAccess.file_exists(path), "modal cancellation created no checkpoint")
	# Separate synthetic progression, stored only at this disposable profile path.
	name_input.text = "Synthetic"
	name_input.text_changed.emit(name_input.text)
	confirm.grab_focus()
	await process_frame
	await _press(JOY_BUTTON_A)
	_check(back.is_visible_in_tree(), "synthetic hero enters companion before world probe")
	name_input.text = "Synthetic companion"
	name_input.text_changed.emit(name_input.text)
	await process_frame
	confirm.grab_focus()
	await process_frame
	await _press(JOY_BUTTON_A)
	await process_frame
	var route := view.find_child("CampaignMarkReturn", true, false) as Button
	_check(route != null and route.is_visible_in_tree() and FileAccess.file_exists(path), "isolated synthetic world and route-marking affordance available")
	if route != null and FileAccess.file_exists(path):
		var digest_before := FileAccess.get_sha256(path)
		await _press(JOY_BUTTON_B)
		_check(FileAccess.get_sha256(path) == digest_before, "B does not activate the in-world route-marking action or modify the checkpoint")
	view.queue_free()
	main.queue_free()
	await process_frame
	if failures.is_empty():
		print("Retail synthetic route checks passed")
		quit(0)
	else:
		quit(1)
