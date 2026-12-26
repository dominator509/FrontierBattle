extends "res://src/visual/ArchivePaintBoard.gd"
## Ekur origin only: the authoritative opening map and commands stay unchanged.
const OPEN_GROUND = preload("res://assets/opening_preview/ekur_opening_court.png")
const OPEN_TIER = preload("res://assets/opening_preview/ekur_opening_tier.png")
const OPEN_FRONT = preload("res://assets/opening_preview/ekur_opening_foreground.png")
var _compact_step := 50.0

func configure(width: int, height: int) -> void:
	super.configure(width, height)
	if get_viewport_rect().size.x >= 1200.0:
		_scale = 1.7
		var grid_width := ((width + height - 2) * STEP_X + 44.0) * _scale
		var grid_height := ((width + height - 2) * STEP_Y + 44.0) * _scale
		_grid_left = (1100.0 - grid_width) / 2.0
		custom_minimum_size = Vector2(1100.0, grid_height + 30.0 * _scale + 10.0)
	elif get_viewport_rect().size.x < 700.0:
		# Compact view uses a straight grid so every 44px target fits at once.
		_scale = 1.0
		var available_width := get_viewport_rect().size.x - 20.0
		_compact_step = clampf((available_width - 60.0) / maxf(1, width - 1), 44.02, 50.0)
		var grid_width := (width - 1) * _compact_step + 44.0
		var board_width := maxf(available_width, grid_width + 16.0)
		_grid_left = (board_width - grid_width) / 2.0
		custom_minimum_size = Vector2(board_width, (height - 1) * 50.0 + 98.0)
	else:
		_grid_left += 2.0
		custom_minimum_size.x = ceilf(custom_minimum_size.x) + 4.0
	queue_redraw()

func cell_elevation(cell: Vector2i) -> float:
	return 15.0 if cell.x + cell.y <= 1 else 0.0

func cell_position(cell: Vector2i) -> Vector2:
	if get_viewport_rect().size.x < 700.0:
		return Vector2(_grid_left + cell.x * _compact_step, 46.0 + cell.y * 50.0)
	return Vector2(_grid_left + (cell.x - cell.y + _height - 1) * STEP_X * _scale, (30.0 + (cell.x + cell.y) * STEP_Y - cell_elevation(cell)) * _scale)

func foreground_texture() -> Texture2D:
	return OPEN_FRONT

func _draw() -> void:
	draw_texture_rect(OPEN_GROUND, Rect2(Vector2.ZERO, size), false)
	draw_texture_rect(OPEN_TIER, Rect2(Vector2.ZERO, Vector2(size.x, size.y * 1.2)), false)
