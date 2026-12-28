extends RefCounted
## Reparents existing Archive controls into non-overlapping desktop rails.
var _entries: Array[Dictionary] = []
var _rails: Array[Control] = []
var _board: Control

func attached_to(board: Control) -> bool:
	return is_instance_valid(_board) and _board == board and not _entries.is_empty()

func _rail(board: Control, on_right: bool) -> VBoxContainer:
	var panel := PanelContainer.new()
	panel.name = "ArchiveInfoOverlay" if on_right else "ArchiveActionOverlay"
	panel.z_index = 90
	panel.mouse_filter = Control.MOUSE_FILTER_PASS
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.025, 0.04, 0.07, 0.90)
	style.set_content_margin_all(4.0)
	panel.add_theme_stylebox_override("panel", style)
	board.add_child(panel)
	panel.anchor_left = 1.0 if on_right else 0.0
	panel.anchor_right = panel.anchor_left
	panel.anchor_top = 0.0
	panel.anchor_bottom = 1.0
	panel.offset_left = -200.0 if on_right else 0.0
	panel.offset_right = 0.0 if on_right else 200.0
	panel.offset_top = 0.0
	panel.offset_bottom = 0.0
	var scroll := ScrollContainer.new()
	scroll.follow_focus = true
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	panel.add_child(scroll)
	var column := VBoxContainer.new()
	column.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	column.add_theme_constant_override("separation", 4)
	scroll.add_child(column)
	_rails.append(panel)
	return column

func attach(board: Control, information: Array[Control], actions: Array[Control]) -> void:
	if attached_to(board):
		return
	detach()
	_board = board
	# Record every original index before moving any control.
	for node in information + actions:
		var item := {"node": node, "parent": node.get_parent(), "index": node.get_index(), "flags": node.size_flags_horizontal, "tooltip": node.tooltip_text}
		if node is Label:
			item["font_override"] = node.has_theme_font_size_override("font_size")
			item["font_size"] = node.get_theme_font_size("font_size")
		if node is Button:
			item["wrap"] = node.autowrap_mode
			item["clip"] = node.clip_text
			item["tooltip_override"] = node.tooltip_text.is_empty()
		_entries.append(item)
	var action_column := _rail(board, false)
	var info_column := _rail(board, true)
	for node in information:
		node.reparent(info_column, false)
		node.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		if node is Label:
			node.add_theme_font_size_override("font_size", 18 if node.name == "CampaignHeading" else 15)
	for node in actions:
		node.reparent(action_column, false)
		node.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		if node is Button:
			node.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			node.clip_text = true
	sync()

func sync() -> void:
	for item in _entries:
		var node: Control = item["node"]
		if is_instance_valid(node) and node is Button and item.get("tooltip_override", false):
			node.tooltip_text = node.text

func detach() -> void:
	_entries.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a["index"] < b["index"])
	for item in _entries:
		var node: Control = item["node"]
		var parent: Node = item["parent"]
		if is_instance_valid(node) and is_instance_valid(parent):
			node.reparent(parent, false)
			parent.move_child(node, mini(int(item["index"]), parent.get_child_count() - 1))
			node.size_flags_horizontal = item["flags"]
			node.tooltip_text = item["tooltip"]
			if node is Label:
				if item["font_override"]:
					node.add_theme_font_size_override("font_size", item["font_size"])
				else:
					node.remove_theme_font_size_override("font_size")
			if node is Button:
				node.autowrap_mode = item["wrap"]
				node.clip_text = item["clip"]
	_entries.clear()
	for rail in _rails:
		if is_instance_valid(rail):
			rail.queue_free()
	_rails.clear()
	_board = null
