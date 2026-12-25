extends SceneTree
const Slots = preload("res://src/visual/OpeningBoardArtSlots.gd")

func _init() -> void:
	var tile := Button.new()
	tile.text = "M"
	tile.tooltip_text = "Mentor"
	tile.accessibility_name = "Original name"
	tile.disabled = true
	tile.focus_mode = Control.FOCUS_NONE
	tile.custom_minimum_size = Vector2(44, 44)
	Slots.assign(tile, "floor", "mentor", "")
	var ok := tile.text == "M" and tile.tooltip_text == "Mentor" and tile.disabled and tile.focus_mode == Control.FOCUS_NONE and tile.custom_minimum_size == Vector2(44, 44) and tile.accessibility_name == "Mentor"
	for slot_name in Slots.SLOT_NAMES:
		var slot := tile.get_node_or_null(slot_name) as TextureRect
		ok = ok and slot != null and slot.mouse_filter == Control.MOUSE_FILTER_IGNORE and slot.focus_mode == Control.FOCUS_NONE
		if slot_name == "ArtHighlightSlot":
			ok = ok and not slot.visible and slot.texture == null
		else:
			ok = ok and slot.visible and slot.texture != null
	Slots.assign(tile, "blocker", "hero", "move")
	ok = ok and tile.get_child_count() == 5 and tile.get_node("ArtSpriteSlot").get_meta("art_role") == "hero"
	ok = ok and tile.accessibility_name == "Party - Mentor"
	var base := tile.get_node("ArtUnitBase") as Panel
	ok = ok and base.visible and base.mouse_filter == Control.MOUSE_FILTER_IGNORE and base.focus_mode == Control.FOCUS_NONE
	ok = ok and tile.get_node("ArtHighlightSlot").visible and tile.get_node("ArtHighlightSlot").get_meta("art_role") == "move"
	Slots.assign(tile, "floor", "enemy", "target", 1)
	ok = ok and tile.get_node("ArtTerrainSlot").texture == Slots.TEXTURES["floor_b"]
	ok = ok and tile.get_node("ArtHighlightSlot").visible and tile.get_node("ArtHighlightSlot").get_meta("art_role") == "target"
	for asset in ["hero", "companion", "mentor", "enemy", "move", "target", "floor", "floor_b", "floor_c", "blocker"]:
		var image: Image = Slots.TEXTURES[asset].get_image()
		var expected := Vector2i(256, 256) if asset in ["hero", "companion", "mentor", "enemy"] else Vector2i(128, 128)
		ok = ok and image.get_size() == expected
		if asset in ["hero", "companion", "mentor", "enemy", "move", "target"]:
			ok = ok and image.get_pixel(0, 0).a == 0.0
	Slots.clear(tile)
	ok = ok and tile.get_node("ArtSpriteSlot").get_meta("art_role") == "" and tile.text == "M" and tile.accessibility_name == "Original name" and not tile.get_node("ArtTerrainSlot").visible and not base.visible
	tile.free()
	if ok:
		print("Opening board art slots: textures, semantic roles and input invariants passed")
		quit(0)
	else:
		printerr("FAIL: opening board art slots")
		quit(1)
