extends SceneTree
## Names both characters with injected joypad events only, then starts a campaign.

const OpeningView = preload("res://src/runtime/CampaignOpeningView.gd")

var _failures: Array[String] = []
var _checks := 0

func _init() -> void:
	call_deferred("_run")

func _check(ok: bool, label: String) -> void:
	_checks += 1
	if not ok:
		_failures.append(label)

func _press(button: JoyButton) -> void:
	for down in [true, false]:
		var event := InputEventJoypadButton.new()
		event.device = 0
		event.button_index = button
		event.pressed = down
		Input.parse_input_event(event)
		await process_frame
		await process_frame

# Walk the grid with the D-pad only: rows first, then columns.
func _select(keyboard: GridContainer, label: String) -> void:
	var target := -1
	for child in keyboard.get_children():
		if (child as Button).text == label:
			target = child.get_index()
	for _step in range(16):
		var owner := root.gui_get_focus_owner()
		if owner == null or owner.get_parent() != keyboard:
			break
		var at := owner.get_index()
		if at == target:
			return
		if at / keyboard.columns < target / keyboard.columns:
			await _press(JOY_BUTTON_DPAD_DOWN)
		elif at / keyboard.columns > target / keyboard.columns:
			await _press(JOY_BUTTON_DPAD_UP)
		elif at < target:
			await _press(JOY_BUTTON_DPAD_RIGHT)
		else:
			await _press(JOY_BUTTON_DPAD_LEFT)
	_check(false, "D-pad reaches key " + label)

func _type(keyboard: GridContainer, keys: Array) -> void:
	for key in keys:
		await _select(keyboard, key)
		await _press(JOY_BUTTON_A)

func _walk_down_to(target: Control, label: String) -> void:
	for _step in range(16):
		if root.gui_get_focus_owner() == target:
			break
		await _press(JOY_BUTTON_DPAD_DOWN)
	_check(root.gui_get_focus_owner() == target, "D-pad reaches " + label)

func _run() -> void:
	var main: Node = (load("res://scenes/bootstrap.tscn") as PackedScene).instantiate()
	root.add_child(main)
	await process_frame
	await process_frame
	for child in main.get_children():
		if child.get_script() == OpeningView:
			child.free()
	var path := "user://controller-name-entry-%d.json" % OS.get_process_id()
	var view = OpeningView.new()
	view.configure(main.get("progression_view"), path)
	main.add_child(view)
	await process_frame
	await process_frame
	var field := view.find_child("CampaignCharacterName", true, false) as LineEdit
	var keyboard := view.find_child("CampaignNameKeyboard", true, false) as GridContainer
	var confirm := view.find_child("CampaignContinue", true, false) as Button
	var back := view.find_child("CampaignBackToHero", true, false) as Button
	_check(field != null and keyboard != null and not keyboard.visible, "Keyboard starts closed")
	_check(root.gui_get_focus_owner() == field, "Name field starts focused")

	await _press(JOY_BUTTON_A)
	_check(keyboard.visible and root.gui_get_focus_owner() == keyboard.get_child(0), "A on the field opens the keyboard on the first key")
	_check(field.text.is_empty(), "Opening does not type a letter")
	for _step in range(9):
		await _press(JOY_BUTTON_DPAD_DOWN)
		_check(root.gui_get_focus_owner().get_parent() == keyboard, "D-pad down stays in the keyboard")
		await _press(JOY_BUTTON_DPAD_RIGHT)
		_check(root.gui_get_focus_owner().get_parent() == keyboard, "D-pad right stays in the keyboard")
	await _type(keyboard, ["A", "D", "A", "X", "Del", "Sp", "L"])
	_check(field.text == "Ada L", "Letters, delete, space and capitals: got '%s'" % field.text)
	await _press(JOY_BUTTON_B)
	_check(not keyboard.visible and root.gui_get_focus_owner() == field and field.text == "Ada L", "B closes the keyboard and keeps the name")
	await _press(JOY_BUTTON_A)
	await _type(keyboard, ["OK"])
	_check(not keyboard.visible and root.gui_get_focus_owner() == field, "OK closes the keyboard")
	await _walk_down_to(confirm, "hero Continue")
	await _press(JOY_BUTTON_A)
	_check(back.is_visible_in_tree() and field.text.is_empty() and not keyboard.visible, "Companion screen opens with a closed keyboard")

	await _press(JOY_BUTTON_A)
	await _type(keyboard, ["B", "O"])
	await _press(JOY_BUTTON_B)
	_check(back.is_visible_in_tree() and field.text == "Bo" and not keyboard.visible, "B with the keyboard open does not leave the companion screen")
	await _press(JOY_BUTTON_A)
	field.text = "Z".repeat(field.max_length)
	await _type(keyboard, ["A"])
	_check(field.text.length() == field.max_length, "Name length limit holds")
	field.text = "Bo"
	field.text_changed.emit("Bo")
	await _press(JOY_BUTTON_B)
	await _walk_down_to(confirm, "Enter the origin world")
	await _press(JOY_BUTTON_A)
	await process_frame
	var saved: Variant = JSON.parse_string(FileAccess.get_file_as_string(path)) if FileAccess.file_exists(path) else null
	_check(saved is Dictionary and saved["hero"]["name"] == "Ada L" and saved["companion"]["name"] == "Bo", "Both controller-typed names are saved")
	_check(not keyboard.visible and not field.visible, "Keyboard is gone in the world")

	view.queue_free()
	main.queue_free()
	await process_frame
	for failure in _failures:
		push_error(failure)
	if _failures.is_empty():
		print("Controller name entry tests passed: %d checks" % _checks)
	quit(0 if _failures.is_empty() else 1)
