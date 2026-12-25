extends SceneTree
const Slots = preload("res://src/visual/OpeningBoardArtSlots.gd")

func _init() -> void:
	var tile := Button.new()
	tile.text = "M"
	tile.tooltip_text = "Mentor"
	tile.disabled = true
	tile.focus_mode = Control.FOCUS_NONE
	tile.custom_minimum_size = Vector2(44, 44)
	Slots.assign(tile, "floor", "mentor", "")
	var ok := tile.text == "M" and tile.tooltip_text == "Mentor" and tile.disabled and tile.focus_mode == Control.FOCUS_NONE and tile.custom_minimum_size == Vector2(44, 44)
	for slot_name in Slots.SLOT_NAMES:
		var slot := tile.get_node_or_null(slot_name) as TextureRect
		ok = ok and slot != null and not slot.visible and slot.texture == null and slot.mouse_filter == Control.MOUSE_FILTER_IGNORE and slot.focus_mode == Control.FOCUS_NONE
	Slots.assign(tile, "blocker", "hero", "move")
	ok = ok and tile.get_child_count() == 3 and tile.get_node("ArtSpriteSlot").get_meta("art_role") == "hero"
	Slots.clear(tile)
	ok = ok and tile.get_node("ArtSpriteSlot").get_meta("art_role") == "" and tile.text == "M"
	tile.free()
	if ok:
		print("Opening board art slots: semantic roles and input invariants passed")
		quit(0)
	else:
		printerr("FAIL: opening board art slots")
		quit(1)
