extends Node
## Private opt-in diagnostic. Records event metadata, never field contents.

func _input(event: InputEvent) -> void:
	_report("input", event)

func _unhandled_input(event: InputEvent) -> void:
	_report("unhandled", event)

func _report(phase: String, event: InputEvent) -> void:
	if not event is InputEventJoypadButton:
		return
	var focus := get_viewport().gui_get_focus_owner()
	print("PAD phase=", phase, " viewport=", get_viewport().name,
		" device=", event.device, " button_index=", event.button_index,
		" pressed=", event.pressed, " accept=", event.is_action("ui_accept"),
		" cancel=", event.is_action("ui_cancel"),
		" focus=", str(focus.name) if focus != null else "<none>")
