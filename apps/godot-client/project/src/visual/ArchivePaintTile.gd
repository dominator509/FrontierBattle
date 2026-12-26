extends Button
## A non-overlapping 44x44 hit region with highlights inside the target.
const TOP := [Vector2(22, 11), Vector2(44, 22), Vector2(22, 33), Vector2(0, 22)]
const BLOCKER = preload("res://assets/opening_preview/terrain_blocker.png")
const BLOCKER_ART = preload("res://assets/opening_preview/archive_crate_painted.png")
var _highlight := ""
var _has_actor := false
var _blocker := false
var _depth := 0

func archive_painted() -> bool:
	return true

func configure_depth(depth: int) -> void:
	_depth = depth
	z_index = depth
	custom_minimum_size = Vector2(44, 44)
	size = Vector2(44, 44)
	for color_name in ["font_color", "font_hover_color", "font_pressed_color", "font_disabled_color", "font_focus_color"]:
		add_theme_color_override(color_name, Color.TRANSPARENT)
	focus_entered.connect(func(): z_index = 100; queue_redraw())
	focus_exited.connect(func(): z_index = _depth; queue_redraw())

func set_isometric_art(texture: Texture2D, highlight: String, has_actor: bool) -> void:
	_highlight = highlight
	_has_actor = has_actor
	_blocker = texture == BLOCKER
	var transparent := StyleBoxEmpty.new()
	for state in ["normal", "hover", "pressed", "disabled", "focus"]:
		add_theme_stylebox_override(state, transparent)
	queue_redraw()

func _draw() -> void:
	if _blocker:
		draw_texture_rect(BLOCKER_ART, Rect2(0, 0, 44, 44), false)
	if _has_actor:
		draw_set_transform(Vector2(22, 37), 0.0, Vector2(1.0, 0.30))
		draw_circle(Vector2.ZERO, 14.0, Color(0.01, 0.02, 0.04, 0.85))
		draw_set_transform(Vector2.ZERO)
	var outline := PackedVector2Array([TOP[0], TOP[1], TOP[2], TOP[3], TOP[0]])
	if _highlight == "move":
		draw_colored_polygon(PackedVector2Array(TOP), Color(0.15, 0.65, 0.9, 0.13))
		draw_polyline(outline, Color(0.36, 0.88, 1.0, 0.95), 1.2, true)
	elif _highlight == "target":
		draw_polyline(outline, Color(1.0, 0.45, 0.4), 2.5, true)
		draw_arc(Vector2(22, 22), 5.0, 0.0, TAU, 20, Color.WHITE, 1.5, true)
	if has_focus():
		draw_polyline(outline, Color.WHITE, 2.0, true)
