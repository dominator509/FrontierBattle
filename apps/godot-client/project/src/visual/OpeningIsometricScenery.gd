extends Control
## Fixed foreground scenery. Never handles input or changes a map cell.
const LAMASSU = preload("res://assets/opening_preview/prop_lamassu.png")
var art_scale := 1.0

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	focus_mode = Control.FOCUS_NONE
	z_index = 80
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

func _draw() -> void:
	var side := 52.0 * art_scale
	var base_y := size.y - 5.0 * art_scale
	draw_colored_polygon(PackedVector2Array([Vector2(0, base_y - 8.0 * art_scale), Vector2(side * 0.75, base_y - 8.0 * art_scale), Vector2(side, base_y), Vector2(0, base_y)]), Color("#273f57"))
	draw_texture_rect(LAMASSU, Rect2(0, base_y - side, side, side), false)
