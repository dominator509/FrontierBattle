extends Button
## A 2D projected tile; activation still calls the original cell action.

const TILE_ART = preload("res://assets/opening_preview/terrain_isometric.png")
const TILE_SIZE := Vector2(56, 44)
const TOP := [Vector2(28, 2), Vector2(56, 16), Vector2(28, 30), Vector2(0, 16)]
const UV := [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]
var _texture: Texture2D
var _highlight := ""
var _has_actor := false
var _depth := 0

func configure_depth(depth: int) -> void:
	_depth = depth
	z_index = depth
	custom_minimum_size = TILE_SIZE
	size = TILE_SIZE
	focus_entered.connect(_on_focus_entered)
	focus_exited.connect(_on_focus_exited)

func set_isometric_art(texture: Texture2D, highlight: String, has_actor: bool) -> void:
	_texture = texture
	_highlight = highlight
	_has_actor = has_actor
	var transparent := StyleBoxEmpty.new()
	for state in ["normal", "hover", "pressed", "disabled", "focus"]:
		add_theme_stylebox_override(state, transparent)
	queue_redraw()

func _on_focus_entered() -> void:
	z_index = 100
	queue_redraw()

func _on_focus_exited() -> void:
	z_index = _depth
	queue_redraw()

func _has_point(point: Vector2) -> bool:
	# The visible diamond is the hit surface, not the overlapping tile rectangle.
	return absf(point.x - 28.0) / 28.0 + absf(point.y - 16.0) / 14.0 <= 1.0

func _draw() -> void:
	var top := PackedVector2Array(TOP)
	draw_texture_rect(TILE_ART, Rect2(0, 0, 56, 42), false)
	if _texture != null:
		draw_polygon(top, PackedColorArray([Color(0.82, 0.88, 0.98, 0.72)]), PackedVector2Array(UV), _texture)
	else:
		draw_colored_polygon(top, Color(0.11, 0.18, 0.3))
	draw_polyline(PackedVector2Array([TOP[3], TOP[0], TOP[1]]), Color(0.54, 0.66, 0.77, 0.8), 1.4, true)
	draw_polyline(PackedVector2Array([TOP[1], TOP[2], TOP[3]]), Color(0.025, 0.04, 0.08, 0.9), 1.4, true)
	if _has_actor:
		draw_set_transform(Vector2(28, 24), 0.0, Vector2(1.0, 0.35))
		draw_circle(Vector2.ZERO, 15.0, Color(0.01, 0.02, 0.04, 0.8))
		draw_set_transform(Vector2.ZERO)
	if not _has_actor and text == "R":
		# A route beacon rather than a letter; the full text remains in the tooltip.
		draw_circle(Vector2(28, 17), 7.0, Color(0.035, 0.09, 0.13, 0.95))
		draw_arc(Vector2(28, 17), 7.0, 0.0, TAU, 20, Color(0.65, 0.93, 1.0), 1.7, true)
		draw_colored_polygon(PackedVector2Array([Vector2(28, 10), Vector2(32, 18), Vector2(28, 16), Vector2(24, 18)]), Color(0.82, 0.98, 1.0))
	elif not _has_actor and text == "!":
		# Crossed blades mark conflict without relying on colour.
		draw_circle(Vector2(28, 17), 7.0, Color(0.10, 0.035, 0.04, 0.95))
		draw_line(Vector2(23, 12), Vector2(33, 22), Color(1.0, 0.88, 0.80), 2.0, true)
		draw_line(Vector2(33, 12), Vector2(23, 22), Color(1.0, 0.88, 0.80), 2.0, true)
	if _highlight == "move":
		draw_polyline(PackedVector2Array([TOP[0], TOP[1], TOP[2], TOP[3], TOP[0]]), Color(0.22, 0.9, 1.0, 0.92), 2.0, true)
	if _highlight == "target":
		draw_polyline(PackedVector2Array([TOP[0], TOP[1], TOP[2], TOP[3], TOP[0]]), Color(1.0, 0.45, 0.40, 1.0), 2.5, true)
		draw_arc(Vector2(28, 16), 5.0, 0.0, TAU, 20, Color(1.0, 0.9, 0.82, 1.0), 1.5, true)
	if has_focus():
		draw_polyline(PackedVector2Array([TOP[0], TOP[1], TOP[2], TOP[3], TOP[0]]), Color.WHITE, 3.0, true)
