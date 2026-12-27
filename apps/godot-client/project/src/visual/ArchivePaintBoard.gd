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
	var canvas_width := maxf(grid_width, 1200.0 if get_viewport_rect().size.x >= 1200.0 else grid_width)
	_grid_left = (canvas_width - grid_width) / 2.0
	custom_minimum_size = Vector2(canvas_width, grid_height + 60.0 * _scale + 10.0)
	mouse_filter = Control.MOUSE_FILTER_PASS
	queue_redraw()

# Presentation height only: the authoritative combat grid and commands are unchanged.
func cell_elevation(cell: Vector2i) -> float:
	return 15.0 if cell.x + cell.y <= 2 else 0.0

func cell_position(cell: Vector2i) -> Vector2:
	var lower_offset := 30.0 if cell.x + cell.y >= 3 else 0.0
	return Vector2(_grid_left + (cell.x - cell.y + _height - 1) * STEP_X * _scale, (30.0 + (cell.x + cell.y) * STEP_Y - cell_elevation(cell) + lower_offset) * _scale)

func surface_wall_bounds() -> Vector2:
	# The upper targets end before the wall; lower targets begin after it.
	return Vector2((30.0 + 2.0 * STEP_Y - 15.0 + 44.0) * _scale, (30.0 + 3.0 * STEP_Y + 30.0) * _scale)

func board_scale() -> float:
	return _scale

func _draw() -> void:
	draw_texture_rect(GROUND, Rect2(Vector2.ZERO, size), false)
	var source := TIER.get_size()
	var bounds := surface_wall_bounds()
	# Register the painted surface and vertical face to the exact playable grid.
	draw_texture_rect_region(TIER, Rect2(0, 0, size.x, bounds.x), Rect2(0, 0, source.x, source.y * 0.115))
	draw_texture_rect_region(TIER, Rect2(0, bounds.x, size.x, bounds.y - bounds.x), Rect2(0, source.y * 0.115, source.x, source.y * 0.13))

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
		var near_action := false
		var wide_action: bool = slot.get_meta("motion_mode", "") == "action" or slot.get_meta("motion_wide_action", false)
		for other in occupied:
			if other == actor_tile:
				continue
			var dx := absf(other.position.x - actor_tile.position.x)
			var dy := absf(other.position.y - actor_tile.position.y)
			if dx < 0.01 and dy < 57.6 * _scale:
				enlarge = false
				break
			if wide_action and dx < 57.6 * _scale and dy < 57.6 * _scale:
				var other_slot := other.get_node("ArtSpriteSlot") as TextureRect
				if other_slot.get_meta("motion_mode", "") == "action" or other_slot.get_meta("motion_wide_action", false):
					enlarge = false
					break
				near_action = true
		# Wide drawn follow-through poses keep their center and grounded bottom origin.
		var padding := 2.0 if near_action and enlarge else (6.7 if enlarge else 0.0)
		slot.offset_left = -padding
		slot.offset_right = padding
		slot.offset_top = -26.0 if near_action and enlarge else (-35.4 if enlarge else -22.0)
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
