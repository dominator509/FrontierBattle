extends RefCounted

const ZONE := "ekur_the_sink"
const EXTERIOR := Vector2i(0, 3)
const ENTRY := Vector2i(0, 2)
const DRAIN_WHEEL := Vector2i(1, 1)
const GALLERY := Vector2i(2, 2)
const WARD := Vector2i(3, 2)
const REGISTER := Vector2i(5, 2)
const STAR_ENGINE_HATCH := Vector2i(5, 3)

const ENTER := "enter_the_sink"
const LEAVE := "leave_the_sink"
const DRAIN := "drain_gallery"
const CONFRONT := "confront_ash_bound_house"
const COPY := "copy_flooded_register"
const REPORT := "file_flooded_register"
const REPORT_XP := 400
const WARNING := "The Lower Archive has partially collapsed. Drain the gallery before crossing. The Ash-Bound House can shake nearby party members unless they have Focus 4 or fear pressure resistance. If it defeats the party, it regroups at the stair."

const INITIAL_PROGRESS := {"gallery_drained": false, "ash_bound_house": {}, "register_copied": false, "register_filed": false}
const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 6, "height": 4,
		"blocked_cells": [
			{"x": 2, "y": 0}, {"x": 2, "y": 1}, {"x": 2, "y": 3},
			{"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 3},
			{"x": 5, "y": 1}
		]
	},
	"spawn_anchors": {
		"sink_ledge": {"x": ENTRY.x, "y": ENTRY.y},
		"sink_drain_wheel": {"x": DRAIN_WHEEL.x, "y": DRAIN_WHEEL.y},
		"sink_gallery": {"x": GALLERY.x, "y": GALLERY.y},
		"ekur_ash_bound_house_anchor": {"x": WARD.x, "y": WARD.y},
		"sink_flooded_register": {"x": REGISTER.x, "y": REGISTER.y},
		"sink_star_engine_hatch": {"x": STAR_ENGINE_HATCH.x, "y": STAR_ENGINE_HATCH.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("ash_bound_house") is Dictionary:
		return {}
	for key in ["gallery_drained", "register_copied", "register_filed"]:
		if not value.get(key) is bool:
			return {}
	var record: Dictionary = value["ash_bound_house"]
	if (not record.is_empty() and not value["gallery_drained"]) or (value["register_copied"] and record.is_empty()):
		return {}
	if value["register_filed"] and not value["register_copied"]:
		return {}
	return {
		"gallery_drained": value["gallery_drained"], "ash_bound_house": record,
		"register_copied": value["register_copied"], "register_filed": value["register_filed"]
	}
