extends RefCounted

const ZONE := "nibiru_iltara_meridian_vault"
const ENTRY := Vector2i(0, 2)
const SEAL_DOOR := Vector2i(3, 2)
const DISPATCH_CELL := Vector2i(5, 1)

const ENTER := "enter_meridian_vault"
const RETURN := "return_from_meridian_vault"
const CONFRONT := "confront_meridian_sealkeeper"
const READ_DISPATCH := "read_meridian_dispatch"
const FILE := "file_meridian_dispatch"
const REPORT_XP := 2900
const WARNING := "A shielded Sealkeeper guards the dispatch room. Use the backup relay during combat to drop its shield. A lost battle sends the party back to the vault hatch."
const INITIAL_PROGRESS := {"sealkeeper": {}, "dispatch_read": false, "filed": false}

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 6, "height": 4,
		"blocked_cells": [
			{"x": 0, "y": 0}, {"x": 3, "y": 0}, {"x": 3, "y": 1},
			{"x": 3, "y": 3}, {"x": 5, "y": 3}
		]
	},
	"spawn_anchors": {
		"meridian_vault_hatch": {"x": ENTRY.x, "y": ENTRY.y},
		"meridian_vault_seal": {"x": SEAL_DOOR.x, "y": SEAL_DOOR.y},
		"meridian_vault_dispatch": {"x": DISPATCH_CELL.x, "y": DISPATCH_CELL.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("sealkeeper") is Dictionary:
		return {}
	if not value.get("dispatch_read") is bool or not value.get("filed") is bool:
		return {}
	if value["filed"] and not value["dispatch_read"]:
		return {}
	return {"sealkeeper": value["sealkeeper"], "dispatch_read": value["dispatch_read"], "filed": value["filed"]}
