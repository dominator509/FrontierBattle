# Tile metadata model for exploration/world maps.
class_name Phase12TileMetadataModel
extends RefCounted

static func normalize_tile(tile: Dictionary) -> Dictionary:
	return {
		"x": int(tile.get("x", 0)),
		"y": int(tile.get("y", 0)),
		"terrain": str(tile.get("terrain", "unknown")),
		"biome": str(tile.get("biome", "unknown")),
		"movement_cost": int(tile.get("movement_cost", 1)),
		"blocked": bool(tile.get("blocked", false)),
		"blocks_los": bool(tile.get("blocks_los", false)),
		"cover": int(tile.get("cover", 0)),
		"elevation": int(tile.get("elevation", 0)),
		"hazard": str(tile.get("hazard", "none")),
		"interaction": str(tile.get("interaction", "none"))
	}

static func is_walkable(tile: Dictionary) -> bool:
	return not bool(tile.get("blocked", false)) and int(tile.get("movement_cost", 1)) >= 0
