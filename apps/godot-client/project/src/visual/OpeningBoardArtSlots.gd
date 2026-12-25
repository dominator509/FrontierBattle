extends RefCounted
## Presentation-only art layers on existing board buttons.

const SLOT_NAMES := ["ArtTerrainSlot", "ArtSpriteSlot", "ArtHighlightSlot"]
const TEXTURES := {
	"floor": preload("res://assets/opening_preview/terrain_floor.png"),
	"blocker": preload("res://assets/opening_preview/terrain_blocker.png"),
	"hero": preload("res://assets/opening_preview/hero.png"),
	"companion": preload("res://assets/opening_preview/companion.png"),
	"mentor": preload("res://assets/opening_preview/mentor.png"),
	"enemy": preload("res://assets/opening_preview/enemy.png"),
	"move": preload("res://assets/opening_preview/highlight_move.png"),
	"target": preload("res://assets/opening_preview/highlight_target.png"),
}

static func assign(tile: Button, terrain: String, sprite: String, highlight: String) -> void:
	var roles := [terrain, sprite, highlight]
	if not tile.has_meta("art_original_accessibility_name"):
		tile.set_meta("art_original_accessibility_name", tile.accessibility_name)
	tile.accessibility_name = ("Party - " if sprite == "hero" else "") + tile.tooltip_text
	for index in range(SLOT_NAMES.size()):
		var slot := tile.get_node_or_null(SLOT_NAMES[index]) as TextureRect
		if slot == null:
			slot = TextureRect.new()
			slot.name = SLOT_NAMES[index]
			slot.mouse_filter = Control.MOUSE_FILTER_IGNORE
			slot.focus_mode = Control.FOCUS_NONE
			slot.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			slot.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED if index == 1 else TextureRect.STRETCH_SCALE
			tile.add_child(slot)
			slot.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
			slot.offset_left = 3
			slot.offset_top = 3
			slot.offset_right = -3
			slot.offset_bottom = -3
		var role: String = roles[index]
		slot.set_meta("art_role", role)
		slot.texture = TEXTURES.get(role)
		slot.visible = slot.texture != null
	var caption := tile.get_node_or_null("ArtCaption") as Label
	if caption == null:
		caption = Label.new()
		caption.name = "ArtCaption"
		caption.mouse_filter = Control.MOUSE_FILTER_IGNORE
		caption.focus_mode = Control.FOCUS_NONE
		caption.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		caption.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		caption.add_theme_font_size_override("font_size", 16)
		caption.add_theme_color_override("font_color", Color.WHITE)
		caption.add_theme_color_override("font_outline_color", Color(0.03, 0.06, 0.1, 1.0))
		caption.add_theme_constant_override("outline_size", 3)
		tile.add_child(caption)
		caption.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	caption.text = tile.text if sprite.is_empty() and terrain != "blocker" and tile.text != char(183) else ""
	caption.visible = not caption.text.is_empty()

static func clear(tile: Button) -> void:
	for slot_name in SLOT_NAMES:
		var slot := tile.get_node_or_null(slot_name) as TextureRect
		if slot != null:
			slot.hide()
			slot.set_meta("art_role", "")
	var caption := tile.get_node_or_null("ArtCaption") as Label
	if caption != null:
		caption.hide()
	if tile.has_meta("art_original_accessibility_name"):
		tile.accessibility_name = str(tile.get_meta("art_original_accessibility_name"))
		tile.remove_meta("art_original_accessibility_name")
