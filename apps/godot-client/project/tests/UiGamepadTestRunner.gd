extends SceneTree

const Bindings = preload("res://src/input/UiGamepadBindings.gd")
const OpeningView = preload("res://src/runtime/CampaignOpeningView.gd")
const ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")

var failures: Array[String] = []

func _init() -> void:
	call_deferred("_run")

func _check(ok: bool, message: String) -> void:
	if not ok:
		failures.append(message)

func _event_texts(action: StringName) -> Array[String]:
	var result: Array[String] = []
	for event in InputMap.action_get_events(action):
		result.append(event.as_text())
	return result

func _keyboard_events(action: StringName) -> Array[String]:
	var result: Array[String] = []
	for event in InputMap.action_get_events(action):
		if event is InputEventKey:
			result.append(event.as_text())
	return result

func _press_joy(button: JoyButton) -> void:
	var event := InputEventJoypadButton.new()
	event.device = 0
	event.button_index = button
	event.pressed = true
	Input.parse_input_event(event)
	await process_frame
	event = event.duplicate()
	event.pressed = false
	Input.parse_input_event(event)
	await process_frame

func _run() -> void:
	var accept_keys := _keyboard_events("ui_accept")
	var cancel_keys := _keyboard_events("ui_cancel")
	var directions := {}
	for action in ["ui_left", "ui_right", "ui_up", "ui_down"]:
		directions[action] = _event_texts(action)
	var accept_deadzone := InputMap.action_get_deadzone("ui_accept")
	var cancel_deadzone := InputMap.action_get_deadzone("ui_cancel")
	Bindings.install()
	var installed_accept := _event_texts("ui_accept")
	var installed_cancel := _event_texts("ui_cancel")
	Bindings.install()
	_check(_event_texts("ui_accept") == installed_accept and _event_texts("ui_cancel") == installed_cancel, "installation must be idempotent")
	_check(not accept_keys.is_empty() and _keyboard_events("ui_accept") == accept_keys, "accept keyboard mappings changed")
	_check(not cancel_keys.is_empty() and _keyboard_events("ui_cancel") == cancel_keys, "cancel keyboard mappings changed")
	for action in directions:
		_check(_event_texts(action) == directions[action], "directional mappings changed: " + action)
	_check(InputMap.action_get_deadzone("ui_accept") == accept_deadzone and InputMap.action_get_deadzone("ui_cancel") == cancel_deadzone, "deadzone changed")
	var a := InputEventJoypadButton.new()
	a.device = 0
	a.button_index = JOY_BUTTON_A
	a.pressed = true
	var b := InputEventJoypadButton.new()
	b.device = 0
	b.button_index = JOY_BUTTON_B
	b.pressed = true
	_check(a.is_action_pressed("ui_accept") and not a.is_action_pressed("ui_cancel"), "A must route to accept")
	_check(b.is_action_pressed("ui_cancel") and not b.is_action_pressed("ui_accept"), "B must route to cancel")

	var button := Button.new()
	button.text = "Synthetic"
	root.add_child(button)
	button.grab_focus()
	var count := [0]
	button.pressed.connect(func(): count[0] += 1)
	await process_frame
	await _press_joy(JOY_BUTTON_A)
	_check(count[0] == 1, "synthetic A must activate focused button once")
	var key := InputEventKey.new()
	key.keycode = KEY_SPACE
	key.pressed = true
	Input.parse_input_event(key)
	await process_frame
	key = key.duplicate()
	key.pressed = false
	Input.parse_input_event(key)
	await process_frame
	_check(count[0] == 2, "Space must still activate focused button")
	var neighbor := Button.new()
	neighbor.text = "Neighbor"
	root.add_child(neighbor)
	button.focus_neighbor_right = button.get_path_to(neighbor)
	neighbor.focus_neighbor_left = neighbor.get_path_to(button)
	await _press_joy(JOY_BUTTON_DPAD_RIGHT)
	_check(root.gui_get_focus_owner() == neighbor, "D-pad right must retain directional focus navigation")
	await _press_joy(JOY_BUTTON_DPAD_LEFT)
	_check(root.gui_get_focus_owner() == button, "D-pad left must retain directional focus navigation")
	button.queue_free()
	neighbor.queue_free()
	await process_frame

	var dialog := preload("res://src/input/UiConfirmationDialog.gd").new()
	root.add_child(dialog)
	var cancelled := [0]
	var confirmed := [0]
	dialog.confirmed.connect(func(): confirmed[0] += 1)
	dialog.canceled.connect(func(): cancelled[0] += 1)
	dialog.popup_centered()
	await process_frame
	await _press_joy(JOY_BUTTON_B)
	print("DIALOG B visible=", dialog.visible, " cancelled=", cancelled[0], " focus=", dialog.gui_get_focus_owner())
	_check(not dialog.visible and cancelled[0] == 1 and confirmed[0] == 0, "B must cancel without confirming a dialog")
	var before_escape: int = cancelled[0]
	dialog.popup_centered()
	await process_frame
	var escape := InputEventKey.new()
	escape.keycode = KEY_ESCAPE
	escape.pressed = true
	Input.parse_input_event(escape)
	await process_frame
	escape = escape.duplicate()
	escape.pressed = false
	Input.parse_input_event(escape)
	await process_frame
	print("DIALOG Escape visible=", dialog.visible, " cancelled=", cancelled[0], " focus=", dialog.gui_get_focus_owner())
	_check(not dialog.visible and cancelled[0] == before_escape + 1, "Escape must still cancel a confirmation dialog")
	dialog.queue_free()
	await process_frame

	var progression := ProgressionView.new()
	progression._ready()
	var path := "user://gamepad-ui-unsaved-%s.json" % OS.get_process_id()
	_check(not FileAccess.file_exists(path), "isolated test path must be empty")
	var view := OpeningView.new()
	view.configure(progression, path)
	root.add_child(view)
	await process_frame
	var name_input := view.find_child("CampaignCharacterName", true, false) as LineEdit
	var confirm := view.find_child("CampaignContinue", true, false) as Button
	var back := view.find_child("CampaignBackToHero", true, false) as Button
	name_input.text = "Synthetic"
	name_input.text_changed.emit(name_input.text)
	_check(not confirm.disabled, "synthetic hero should be valid")
	confirm.pressed.emit()
	_check(back.is_visible_in_tree(), "hero confirmation opens companion creation")
	await _press_joy(JOY_BUTTON_B)
	_check(not back.is_visible_in_tree() and name_input.text == "Synthetic", "B returns from companion creation to the hero")
	_check(not FileAccess.file_exists(path), "no campaign checkpoint may be created")
	var warning := view.find_child("CampaignSummitWarning", true, false) as ConfirmationDialog
	_check(warning != null and warning.get_script() == preload("res://src/input/UiConfirmationDialog.gd"), "campaign warning must use controller-aware dialog")
	if warning != null:
		var campaign_cancelled := [0]
		var campaign_confirmed := [0]
		warning.canceled.connect(func(): campaign_cancelled[0] += 1)
		warning.confirmed.connect(func(): campaign_confirmed[0] += 1)
		warning.popup_centered()
		await process_frame
		await _press_joy(JOY_BUTTON_B)
		_check(not warning.visible and campaign_cancelled[0] == 1 and campaign_confirmed[0] == 0, "B cancels the actual Summit warning without confirming")
		_check(not FileAccess.file_exists(path), "dialog cancellation must not create a checkpoint")

	view.queue_free()
	progression.free()
	await process_frame
	if failures.is_empty():
		print("Gamepad UI tests passed: additive bindings, keyboard, A and companion B")
		quit(0)
	else:
		for failure in failures:
			printerr("FAIL: " + failure)
		quit(1)
