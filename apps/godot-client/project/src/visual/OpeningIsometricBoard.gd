extends Control
## Draws a 2D water backdrop under the unchanged logical opening grid.

const Scenery = preload("res://src/visual/OpeningIsometricScenery.gd")
const BRAZIER = preload("res://assets/opening_preview/prop_brazier.png")
const PYLON = preload("res://assets/opening_preview/prop_orb_pylon.png")
const URNS = preload("res://assets/opening_preview/prop_urns.png")
const SANCTUARY = preload("res://assets/opening_preview/ekur_sanctuary_backdrop.png")
const WATER = preload("res://assets/opening_preview/water_backdrop.png")
const HALF_WIDTH := 28.0
const HALF_HEIGHT := 14.0
var _width := 0
var _height := 0
var _board_scale := 1.0
const BACKDROP_HEIGHT := 100.0

func configure(width: int, height: int) -> void:
	_width = width
	_height = height
	_board_scale = 2.0 if get_viewport_rect().size.x >= 1200.0 else (1.5 if get_viewport_rect().size.x >= 700.0 else 1.0)
	custom_minimum_size = Vector2(((width + height) * HALF_WIDTH + 12.0) * _board_scale, ((width + height - 2) * HALF_HEIGHT + 62.0) * _board_scale + BACKDROP_HEIGHT)
	mouse_filter = Control.MOUSE_FILTER_PASS
	queue_redraw()

func cell_position(cell: Vector2i) -> Vector2:
	return Vector2(6.0 + (cell.x - cell.y + _height - 1) * HALF_WIDTH, 10.0 + (cell.x + cell.y) * HALF_HEIGHT) * _board_scale + Vector2(0, BACKDROP_HEIGHT)

func board_scale() -> float:
	return _board_scale

func _draw() -> void:
	draw_texture_rect(SANCTUARY, Rect2(Vector2.ZERO, size), false)
	# Props are seated at the left and right ends of the platform, behind cells.
	var prop_size := 38.0 * _board_scale
	var left_foot := cell_position(Vector2i(0, _height - 1)) + Vector2(5, 16) * _board_scale
	var right_foot := cell_position(Vector2i(_width - 1, 0)) + Vector2(51, 16) * _board_scale
	draw_texture_rect(BRAZIER, Rect2(left_foot - Vector2(prop_size * 0.4, prop_size), Vector2(prop_size, prop_size)), false)
	draw_texture_rect(PYLON, Rect2(right_foot - Vector2(prop_size * 0.6, prop_size), Vector2(prop_size, prop_size)), false)
	draw_texture_rect(URNS, Rect2(right_foot - Vector2(prop_size * 1.25, prop_size * 0.60), Vector2(prop_size * 0.65, prop_size * 0.65)), false)
	# A continuous stone foundation beneath the interactive tops; purely decorative.
	var left := cell_position(Vector2i(0, _height - 1)) + Vector2(0, 16) * _board_scale
	var bottom := cell_position(Vector2i(_width - 1, _height - 1)) + Vector2(28, 30) * _board_scale
	var right := cell_position(Vector2i(_width - 1, 0)) + Vector2(56, 16) * _board_scale
	var drop := Vector2(0, 17) * _board_scale
	draw_colored_polygon(PackedVector2Array([left, bottom, bottom + drop, left + drop]), Color("#172d48"))
	draw_colored_polygon(PackedVector2Array([bottom, right, right + drop, bottom + drop]), Color("#0a1d33"))
	draw_polyline(PackedVector2Array([left + drop, bottom + drop, right + drop]), Color("#526b81"), 1.4 * _board_scale, true)
	draw_polyline(PackedVector2Array([left + drop * 0.45, bottom + drop * 0.45, right + drop * 0.45]), Color("#334e67"), 1.0 * _board_scale, true)

func update_focus(tiles: Dictionary) -> void:
	if get_node_or_null("ForegroundScenery") == null:
		var foreground := Scenery.new()
		foreground.name = "ForegroundScenery"
		foreground.art_scale = _board_scale
		add_child(foreground)
	var directions := [Vector2.LEFT, Vector2.RIGHT, Vector2.UP, Vector2.DOWN]
	for cell in tiles:
		var tile: Button = tiles[cell]
		if tile.disabled:
			continue
		var paths: Array[NodePath] = [NodePath(), NodePath(), NodePath(), NodePath()]
		for index in range(directions.size()):
			var best_score := INF
			for other_cell in tiles:
				var other: Button = tiles[other_cell]
				if other == tile or other.disabled:
					continue
				var delta := other.position - tile.position
				var forward := delta.dot(directions[index])
				if forward <= 0.0:
					continue
				var lateral := absf(delta.cross(directions[index]))
				var score := forward + lateral * 2.0
				if score < best_score:
					best_score = score
					paths[index] = tile.get_path_to(other)
		tile.focus_neighbor_left = paths[0]
		tile.focus_neighbor_right = paths[1]
		tile.focus_neighbor_top = paths[2]
		tile.focus_neighbor_bottom = paths[3]
