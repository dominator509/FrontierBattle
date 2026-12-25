extends SceneTree
## Launches the actual bootstrap. Use only with a separately isolated profile.

const Listener = preload("res://tests/RetailGamepadProbeListener.gd")

func _initialize() -> void:
	call_deferred("_start")

func _start() -> void:
	var root_listener := Listener.new()
	root_listener.name = "PrivateGamepadProbeRoot"
	root.add_child(root_listener)
	node_added.connect(_on_node_added)
	var packed := load("res://scenes/bootstrap.tscn") as PackedScene
	var main := packed.instantiate()
	root.add_child(main)
	current_scene = main
	await process_frame
	await process_frame
	var probe := InputEventJoypadButton.new()
	probe.device = 0
	probe.button_index = JOY_BUTTON_B
	probe.pressed = true
	print("PAD bootstrap synthetic_b_cancel=", probe.is_action_pressed("ui_cancel"),
		" display=", DisplayServer.get_name(),
		" focus=", str(root.gui_get_focus_owner().name) if root.gui_get_focus_owner() != null else "<none>")
	print("PAD diagnostic logs node names and button metadata only; no character text.")
	if "--smoke-diagnostic" in OS.get_cmdline_user_args():
		Input.parse_input_event(probe)
		await process_frame
		quit(0)

func _on_node_added(node: Node) -> void:
	if node is ConfirmationDialog:
		_attach_dialog_listener.call_deferred(node)

func _attach_dialog_listener(dialog: Node) -> void:
	if not is_instance_valid(dialog) or not dialog.is_inside_tree():
		return
	var listener := Listener.new()
	listener.name = "PrivateGamepadProbeDialog"
	dialog.add_child(listener)
