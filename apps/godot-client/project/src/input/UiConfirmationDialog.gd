extends ConfirmationDialog
## Keep controller cancellation inside the modal window's input context.

func _input(event: InputEvent) -> void:
	if visible and event is InputEventJoypadButton and event.is_action_pressed("ui_cancel"):
		get_cancel_button().pressed.emit()
		get_viewport().set_input_as_handled()
