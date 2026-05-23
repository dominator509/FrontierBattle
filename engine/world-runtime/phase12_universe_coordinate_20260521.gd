# Deterministic universe coordinate scaffold. Not canonical authority.
class_name Phase12UniverseCoordinate
extends RefCounted

var universe_id: String
var sector_id: String
var world_id: String
var region_id: String
var zone_id: String
var chunk_x: int
var chunk_y: int
var layer: int
var local_tile_x: int
var local_tile_y: int

func _init(data: Dictionary = {}):
	universe_id = str(data.get("universe_id", ""))
	sector_id = str(data.get("sector_id", ""))
	world_id = str(data.get("world_id", ""))
	region_id = str(data.get("region_id", ""))
	zone_id = str(data.get("zone_id", ""))
	chunk_x = int(data.get("chunk_x", 0))
	chunk_y = int(data.get("chunk_y", 0))
	layer = int(data.get("layer", 0))
	local_tile_x = int(data.get("local_tile_x", 0))
	local_tile_y = int(data.get("local_tile_y", 0))

func chunk_key() -> String:
	return "%s/%s/%s/%s/%s/%d/%d/%d" % [universe_id, sector_id, world_id, region_id, zone_id, chunk_x, chunk_y, layer]

func tile_key() -> String:
	return "%s/%d/%d" % [chunk_key(), local_tile_x, local_tile_y]
