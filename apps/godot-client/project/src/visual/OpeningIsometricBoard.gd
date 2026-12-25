extends Control
## Draws a 2D water backdrop under the unchanged logical opening grid.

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
	_board_scale = 1.5 if get_viewport_rect().size.x >= 700.0 else 1.0
	custom_minimum_size = Vector2(((width + height) * HALF_WIDTH + 12.0) * _board_scale, ((width + height - 2) * HALF_HEIGHT + 62.0) * _board_scale + BACKDROP_HEIGHT)
	mouse_filter = Control.MOUSE_FILTER_PASS
	queue_redraw()

func cell_position(cell: Vector2i) -> Vector2:
	return Vector2(6.0 + (cell.x - cell.y + _height - 1) * HALF_WIDTH, 10.0 + (cell.x + cell.y) * HALF_HEIGHT) * _board_scale + Vector2(0, BACKDROP_HEIGHT)

func board_scale() -> float:
	return _board_scale

func _draw() -> void:
	draw_texture_rect(SANCTUARY, Rect2(Vector2.ZERO, size), false)
	for index in range(14):
		var x := float((index * 71 + 17) % maxi(1, int(size.x)))
		var y := float((index * 43 + 19) % maxi(1, int(size.y)))
		draw_line(Vector2(x, y), Vector2(minf(x + 12.0, size.x), y), Color(0.28, 0.53, 0.64, 0.26), 1.0)

func update_focus(tiles: Dictionary) -> void:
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
