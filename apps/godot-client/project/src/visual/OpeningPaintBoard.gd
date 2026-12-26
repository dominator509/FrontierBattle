extends "res://src/visual/ArchivePaintBoard.gd"
## Ekur origin only: the authoritative opening map and commands stay unchanged.
const OPEN_GROUND = preload("res://assets/opening_preview/ekur_opening_court.png")
const OPEN_TIER = preload("res://assets/opening_preview/ekur_opening_tier.png")
const OPEN_FRONT = preload("res://assets/opening_preview/ekur_opening_foreground.png")

func configure(width: int, height: int) -> void:
	super.configure(width, height)
	if get_viewport_rect().size.x >= 1200.0:
		_scale = 1.7
		var grid_width := ((width + height - 2) * STEP_X + 44.0) * _scale
		var grid_height := ((width + height - 2) * STEP_Y + 44.0) * _scale
		_grid_left = (1100.0 - grid_width) / 2.0
		custom_minimum_size = Vector2(1100.0, grid_height + 30.0 * _scale + 10.0)
	else:
		# Leave a small scroll gutter around the outer hit targets.
		_grid_left += 2.0
		custom_minimum_size.x = ceilf(custom_minimum_size.x) + 4.0
	queue_redraw()

func foreground_texture() -> Texture2D:
	return OPEN_FRONT

func _draw() -> void:
	draw_texture_rect(OPEN_GROUND, Rect2(Vector2.ZERO, size), false)
	draw_texture_rect(OPEN_TIER, Rect2(Vector2.ZERO, Vector2(size.x, size.y * 1.2)), false)
