extends RefCounted
## Presentation-only art layers on existing board buttons.

const SLOT_NAMES := ["ArtTerrainSlot", "ArtSpriteSlot", "ArtHighlightSlot"]
const ISO_RIM = preload("res://src/visual/OpeningIsoSpriteRim.gdshader")
const TEXTURES := {
	"floor": preload("res://assets/opening_preview/terrain_floor.png"),
	"floor_b": preload("res://assets/opening_preview/terrain_floor_b.png"),
	"floor_c": preload("res://assets/opening_preview/terrain_floor_c.png"),
	"blocker": preload("res://assets/opening_preview/terrain_blocker.png"),
	"hero": preload("res://assets/opening_preview/hero.png"),
	"companion": preload("res://assets/opening_preview/companion.png"),
	"mentor": preload("res://assets/opening_preview/mentor.png"),
	"enemy": preload("res://assets/opening_preview/enemy.png"),
	"move": preload("res://assets/opening_preview/highlight_move.png"),
	"target": preload("res://assets/opening_preview/highlight_target.png"),
}

static func assign(tile: Button, terrain: String, sprite: String, highlight: String, variation: int = 0) -> void:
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
			var inset := 1 if index == 1 else 3
			slot.offset_left = inset
			slot.offset_top = inset
			slot.offset_right = -inset
			slot.offset_bottom = -inset
		var role: String = roles[index]
		slot.set_meta("art_role", role)
		var texture_role := role
		if index == 0 and role == "floor":
			texture_role = ["floor", "floor_b", "floor_c"][posmod(variation, 3)]
		slot.texture = TEXTURES.get(texture_role)
		slot.modulate = Color(0.78, 0.82, 0.9, 1.0) if index == 0 else Color.WHITE
		slot.visible = slot.texture != null
	var base := tile.get_node_or_null("ArtUnitBase") as Panel
	if base == null:
		base = Panel.new()
		base.name = "ArtUnitBase"
		base.mouse_filter = Control.MOUSE_FILTER_IGNORE
		base.focus_mode = Control.FOCUS_NONE
		tile.add_child(base)
		base.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		base.offset_left = 3
		base.offset_top = 3
		base.offset_right = -3
		base.offset_bottom = -3
		tile.move_child(base, 1)
	base.visible = not sprite.is_empty()
	if base.visible:
		var plate := StyleBoxFlat.new()
		plate.bg_color = Color(0.025, 0.04, 0.075, 0.94)
		plate.border_color = Color(0.94, 0.73, 0.66, 1.0) if sprite == "enemy" else Color(0.82, 0.91, 0.96, 1.0)
		plate.set_border_width_all(2)
		var radius := 4 if sprite == "enemy" else 18
		plate.set_corner_radius_all(radius)
		base.add_theme_stylebox_override("panel", plate)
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
	if tile.has_method("set_isometric_art"):
		if sprite.is_empty() and tile.text in ["R", "!"]:
			caption.hide()
			for color_name in ["font_color", "font_hover_color", "font_pressed_color", "font_disabled_color", "font_focus_color"]:
				tile.add_theme_color_override(color_name, Color.TRANSPARENT)
		var terrain_slot := tile.get_node("ArtTerrainSlot") as TextureRect
		var sprite_slot := tile.get_node("ArtSpriteSlot") as TextureRect
		var highlight_slot := tile.get_node("ArtHighlightSlot") as TextureRect
		tile.call("set_isometric_art", terrain_slot.texture, highlight, not sprite.is_empty())
		terrain_slot.hide()
		highlight_slot.hide()
		base.hide()
		# Raise the figure above the diamond so its feet stay on the top face.
		sprite_slot.offset_left = 4
		sprite_slot.offset_right = -4
		sprite_slot.offset_top = -12
		sprite_slot.offset_bottom = -10
		if tile.has_method("archive_painted"):
			# Keep each figure inside its own non-overlapping 44px cell.
			sprite_slot.offset_left = 0
			sprite_slot.offset_right = 0
			sprite_slot.offset_top = 0
			sprite_slot.offset_bottom = 0
		if sprite_slot.material == null:
			var rim := ShaderMaterial.new()
			rim.shader = ISO_RIM
			sprite_slot.material = rim

static func clear(tile: Button) -> void:
	for slot_name in SLOT_NAMES:
		var slot := tile.get_node_or_null(slot_name) as TextureRect
		if slot != null:
			slot.hide()
			slot.set_meta("art_role", "")
	var caption := tile.get_node_or_null("ArtCaption") as Label
	if caption != null:
		caption.hide()
	var base := tile.get_node_or_null("ArtUnitBase") as Panel
	if base != null:
		base.hide()
	if tile.has_meta("art_original_accessibility_name"):
		tile.accessibility_name = str(tile.get_meta("art_original_accessibility_name"))
		tile.remove_meta("art_original_accessibility_name")
