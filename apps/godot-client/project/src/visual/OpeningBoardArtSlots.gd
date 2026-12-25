extends RefCounted
## Non-rendering slots for reviewed opening-board artwork.

const SLOT_NAMES := ["ArtTerrainSlot", "ArtSpriteSlot", "ArtHighlightSlot"]

static func assign(tile: Button, terrain: String, sprite: String, highlight: String) -> void:
	var roles := [terrain, sprite, highlight]
	for index in range(SLOT_NAMES.size()):
		var slot := tile.get_node_or_null(SLOT_NAMES[index]) as TextureRect
		if slot == null:
			slot = TextureRect.new()
			slot.name = SLOT_NAMES[index]
			slot.mouse_filter = Control.MOUSE_FILTER_IGNORE
			slot.focus_mode = Control.FOCUS_NONE
			slot.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			slot.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
			slot.hide()
			tile.add_child(slot)
		# Art requires review and focus, label and export tests before display.
		slot.set_meta("art_role", roles[index])

static func clear(tile: Button) -> void:
	for slot_name in SLOT_NAMES:
		var slot := tile.get_node_or_null(slot_name) as TextureRect
		if slot != null:
			slot.hide()
			slot.set_meta("art_role", "")
