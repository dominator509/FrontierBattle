extends Control
## Archive-only painted stage. Cells remain the existing authoritative buttons.
const ARCHIVE_RIM = preload("res://src/visual/ArchiveSpriteRim.gdshader")
const GROUND = preload("res://assets/opening_preview/archive_courtyard_painted.png")
const TIER = preload("res://assets/opening_preview/archive_raised_tier.png")
const FRONT = preload("res://assets/opening_preview/archive_foreground_painted.png")
# A small subpixel gap prevents rounded Control bounds from overlapping.
const STEP_X := 44.02
const STEP_Y := 22.02
var _height := 4
var _scale := 1.0
var _grid_left := 0.0

func configure(width: int, height: int) -> void:
	_height = height
	_scale = 2.25 if get_viewport_rect().size.x >= 1200.0 else (1.8 if get_viewport_rect().size.x >= 700.0 else 1.0)
	var grid_width := ((width + height - 2) * STEP_X + 44.0) * _scale
	var grid_height := ((width + height - 2) * STEP_Y + 44.0) * _scale
	var canvas_width := maxf(grid_width, 1100.0 if get_viewport_rect().size.x >= 1200.0 else grid_width)
	_grid_left = (canvas_width - grid_width) / 2.0
	custom_minimum_size = Vector2(canvas_width, grid_height + 30.0 * _scale + 10.0)
	mouse_filter = Control.MOUSE_FILTER_PASS
	queue_redraw()

# Presentation height only: the authoritative combat grid and commands are unchanged.
func cell_elevation(cell: Vector2i) -> float:
	return 15.0 if cell.x + cell.y <= 1 else 0.0

func cell_position(cell: Vector2i) -> Vector2:
	return Vector2(_grid_left + (cell.x - cell.y + _height - 1) * STEP_X * _scale, (30.0 + (cell.x + cell.y) * STEP_Y - cell_elevation(cell)) * _scale)

func board_scale() -> float:
	return _scale

func _draw() -> void:
	draw_texture_rect(GROUND, Rect2(Vector2.ZERO, size), false)
	draw_texture_rect(TIER, Rect2(Vector2.ZERO, Vector2(size.x, size.y * 1.9)), false)

func foreground_texture() -> Texture2D:
	return FRONT

func update_focus(tiles: Dictionary) -> void:
	if get_node_or_null("PaintedForeground") == null:
		var foreground := TextureRect.new()
		foreground.name = "PaintedForeground"
		foreground.texture = foreground_texture()
		foreground.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		foreground.stretch_mode = TextureRect.STRETCH_SCALE
		foreground.mouse_filter = Control.MOUSE_FILTER_IGNORE
		foreground.focus_mode = Control.FOCUS_NONE
		foreground.z_index = 80
		add_child(foreground)
		foreground.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	# Enlarge figures when their alpha silhouettes can remain in separate columns.
	# A same-column neighbor uses the compact size when vertical spacing is tight.
	var occupied: Array[Button] = []
	for cell in tiles:
		var actor_tile: Button = tiles[cell]
		var actor_slot := actor_tile.get_node_or_null("ArtSpriteSlot") as TextureRect
		if actor_slot != null and actor_slot.visible:
			occupied.append(actor_tile)
	for actor_tile in occupied:
		var slot := actor_tile.get_node("ArtSpriteSlot") as TextureRect
		var rim := slot.material as ShaderMaterial
		if rim == null or rim.shader != ARCHIVE_RIM:
			rim = ShaderMaterial.new()
			rim.shader = ARCHIVE_RIM
			slot.material = rim
		var enlarge := true
		for other in occupied:
			if other != actor_tile and absf(other.position.x - actor_tile.position.x) < 0.01 and absf(other.position.y - actor_tile.position.y) < 57.6 * _scale:
				enlarge = false
				break
		slot.offset_left = -6.7 if enlarge else 0.0
		slot.offset_right = 6.7 if enlarge else 0.0
		slot.offset_top = -35.4 if enlarge else -22.0
		slot.offset_bottom = -22.0
		slot.set_meta("figure_enlarged", enlarge)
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
				var score := forward + absf(delta.cross(directions[index])) * 2.0
				if score < best_score:
					best_score = score
					paths[index] = tile.get_path_to(other)
		tile.focus_neighbor_left = paths[0]
		tile.focus_neighbor_right = paths[1]
		tile.focus_neighbor_top = paths[2]
		tile.focus_neighbor_bottom = paths[3]
