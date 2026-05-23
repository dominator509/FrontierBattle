# Static collision grid scaffold for world chunks.
class_name Phase12CollisionGrid
extends RefCounted

var width: int = 0
var height: int = 0
var blocked: Dictionary = {}

func build_from_tiles(tile_list: Array) -> void:
	blocked.clear()
	for tile in tile_list:
		var x := int(tile.get("x", 0))
		var y := int(tile.get("y", 0))
		width = max(width, x + 1)
		height = max(height, y + 1)
		if bool(tile.get("blocked", false)):
			blocked["%d,%d" % [x, y]] = true

func is_blocked(x: int, y: int) -> bool:
	return blocked.has("%d,%d" % [x, y])
