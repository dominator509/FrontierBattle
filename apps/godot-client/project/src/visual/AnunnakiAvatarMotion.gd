extends Node
## Local visual playback only; no gameplay, checkpoint, or timing authority.
const SHEET = preload("res://assets/opening_preview/anunnaki_motion_sheet.png")
const AGENT_SHEET = preload("res://assets/opening_preview/pressure_agent_motion_sheet.png")
const ANUNNAKI_INBETWEENS = preload("res://assets/opening_preview/anunnaki_inbetweens.png")
const AGENT_INBETWEENS = preload("res://assets/opening_preview/pressure_agent_inbetweens.png")
const COMPANION_SHEET = preload("res://assets/opening_preview/companion_motion_sheet.png")
const COMPANION_INBETWEENS = preload("res://assets/opening_preview/companion_inbetweens.png")
const KNEEL_SHEET = preload("res://assets/opening_preview/battle_kneel_sheet.png")
const COLUMNS := {"down_right": 0, "down_left": 1, "up_right": 2, "up_left": 3}
const SEQUENCES := {"idle": [0, 0, 0, 0], "walk": [1, 4, 5, 4, 1, 4], "action": [6, 2, 7, 0], "hit": [3, 7, 0], "defeat": [3, 8, 8, 8, 8, 8]}
const IDLE_SCALE := [1.0, 0.99, 0.98, 0.99]
const FRAME_SECONDS := 0.12
const WALK_CELL_SECONDS := 0.36
var _slot: TextureRect
var _direction := "down_right"
var _mode := "idle"
var _pending: Array[String] = []
var _elapsed := 0.0
var _reduced := true
var _hide_after_defeat := false
var _base_position := Vector2.ZERO
var _layout_synced := false
var _walk_points: Array[Vector2] = []
var _frames: Array[AtlasTexture] = []
var _atlas: Texture2D

func _ready() -> void:
	_set_atlas(SHEET)

func _set_atlas(atlas: Texture2D) -> void:
	_atlas = atlas
	_frames.clear()
	var extra := ANUNNAKI_INBETWEENS if atlas == SHEET else (COMPANION_INBETWEENS if atlas == COMPANION_SHEET else AGENT_INBETWEENS)
	for source in [atlas, extra]:
		for row in range(4):
			for column in range(4):
				var frame := AtlasTexture.new()
				frame.atlas = source
				frame.region = Rect2(column * 256, row * 256, 256, 256)
				_frames.append(frame)
	var kneel_row := 0 if atlas == SHEET else (2 if atlas == COMPANION_SHEET else 1)
	for column in range(4):
		var kneel := AtlasTexture.new()
		kneel.atlas = KNEEL_SHEET
		kneel.region = Rect2(column * 256, kneel_row * 256, 256, 256)
		_frames.append(kneel)

func source_sheet() -> Texture2D:
	return _atlas

static func frame_row(mode: String, frame: int) -> int:
	var sequence: Array = SEQUENCES.get(mode, SEQUENCES["idle"])
	return int(sequence[clampi(frame, 0, sequence.size() - 1)])

func configure(slot: TextureRect, facing: String, trigger: String, reduced: bool, hide_after_defeat: bool = false, sheet: Texture2D = SHEET) -> void:
	_slot = slot
	if _atlas != sheet:
		_set_atlas(sheet)
	_direction = facing if COLUMNS.has(facing) else "down_right"
	_reduced = reduced
	_hide_after_defeat = hide_after_defeat
	if not trigger.is_empty():
		_walk_points.clear()
		_pending.clear()
		for item in trigger.split("|"):
			if SEQUENCES.has(item):
				_pending.append(item)
		if not _pending.is_empty():
			_mode = _pending.pop_front()
			_elapsed = 0.0
	if _reduced:
		_pending.clear()
		_mode = "idle"
		_elapsed = 0.0
	set_process(not _reduced)
	_render()

func stop() -> void:
	set_process(false)
	if is_instance_valid(_slot):
		_slot.scale = Vector2.ONE
		_slot.modulate = Color.WHITE
		if _layout_synced:
			_slot.position = _base_position
		_set_shadow_offset(Vector2.ZERO)
		_slot.set_meta("motion_mode", "idle")
		_slot.set_meta("motion_wide_action", false)
	_mode = "idle"
	_pending.clear()
	_elapsed = 0.0
	_walk_points.clear()
	_layout_synced = false

func sync_layout() -> void:
	if is_instance_valid(_slot):
		_base_position = _slot.position
		_layout_synced = true
		_render()

func walk_snapshot() -> Dictionary:
	if _mode != "walk" or _reduced or _walk_points.size() < 2:
		return {}
	return {"points": _walk_points.duplicate(), "elapsed": _elapsed}

func start_walk(points: Array[Vector2], elapsed: float = 0.0) -> void:
	if _mode == "walk" and not _reduced and _layout_synced and points.size() >= 2:
		_walk_points = points.duplicate()
		_elapsed = elapsed
		_render()

func _set_shadow_offset(offset: Vector2) -> void:
	if not is_instance_valid(_slot):
		return
	var tile := _slot.get_parent()
	if tile is CanvasItem:
		tile.set_meta("visual_shadow_offset", offset)
		tile.queue_redraw()

func _process(delta: float) -> void:
	if not is_instance_valid(_slot):
		set_process(false)
		return
	_elapsed += delta
	var duration: float = WALK_CELL_SECONDS * maxi(1, _walk_points.size() - 1) if _mode == "walk" else FRAME_SECONDS * SEQUENCES[_mode].size()
	if _mode != "idle" and _elapsed >= duration:
		if _mode == "defeat" and _hide_after_defeat:
			_slot.hide()
			var tile := _slot.get_parent()
			if tile is CanvasItem:
				tile.set_meta("visual_defeat_shadow", false)
				tile.queue_redraw()
			stop()
			return
		_elapsed = 0.0
		_mode = _pending.pop_front() if not _pending.is_empty() else "idle"
	_render()

func _render() -> void:
	if not is_instance_valid(_slot) or _frames.is_empty():
		return
	var sequence: Array = SEQUENCES[_mode]
	var index := 0 if _reduced else posmod(int(_elapsed / FRAME_SECONDS), sequence.size())
	if _mode == "walk" and not _reduced:
		index = mini(sequence.size() - 1, int(fmod(_elapsed, WALK_CELL_SECONDS) / WALK_CELL_SECONDS * sequence.size()))
	var row := frame_row(_mode, index)
	var travel := Vector2.ZERO
	if _mode == "walk" and not _reduced and _walk_points.size() >= 2:
		var progress := clampf(_elapsed / WALK_CELL_SECONDS, 0.0, float(_walk_points.size() - 1))
		var segment := mini(int(progress), _walk_points.size() - 2)
		travel = _walk_points[segment].lerp(_walk_points[segment + 1], progress - segment)
	if _layout_synced:
		_slot.position = _base_position + travel
	_set_shadow_offset(travel)
	_slot.set_meta("motion_travel_offset", travel)
	_slot.texture = _frames[row * 4 + int(COLUMNS[_direction])]
	_slot.flip_h = false
	_slot.pivot_offset = Vector2(_slot.size.x / 2.0, _slot.size.y)
	_slot.scale = Vector2(1.0, IDLE_SCALE[index] if _mode == "idle" and not _reduced else 1.0)
	var alpha: float = [1.0, 1.0, 1.0, 0.75, 0.5, 0.25][index] if _mode == "defeat" and not _reduced else 1.0
	_slot.modulate = Color(1.0, 1.0, 1.0, alpha)
	_slot.set_meta("motion_mode", _mode)
	_slot.set_meta("motion_wide_action", _mode == "action" or _pending.has("action"))
	_slot.set_meta("motion_frame", index)
