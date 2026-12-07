extends RefCounted

const Nexus = preload("res://src/runtime/EkurDryQuaysNexus.gd")

const ZONE := "ekur_dry_quays"
const DEPOT_WALKWAY := Vector2i(4, 2)
const ENTRY := Vector2i(0, 2)
const FACTOR := Vector2i(1, 2)
const MUSTER_GATE := Vector2i(3, 2)
const MANIFEST := Vector2i(5, 2)
const CEDAR_GATE := Vector2i(5, 0)
const NEXUS_CELL := Vector2i(2, 1)

const ENTER := "enter_dry_quays_from_depot"
const LEAVE := "return_to_outer_sluice_depot"
const BRIEF := "hear_dry_quays_manifest_claim"
const CONFRONT := "confront"
const COPY_MANIFEST := "copy_manifest"
const REPORT_MANIFEST := "report_manifest"
const REPORT_XP := 320
const WARNING := "The Quay Pressure Agent is holding the loading table. Use the cargo stacks for cover. A lost fight returns the party to the Dry Quays entrance."

const INITIAL_PROGRESS := {"briefed": false, "pressure_cell": {}, "manifest_copied": false, "manifest_reported": false}
const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 6, "height": 4,
		"blocked_cells": [{"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 3}]
	},
	"spawn_anchors": {
		"dry_quays_return": {"x": ENTRY.x, "y": ENTRY.y},
		"dry_quays_factor": {"x": FACTOR.x, "y": FACTOR.y},
		"dry_quays_muster_gate": {"x": MUSTER_GATE.x, "y": MUSTER_GATE.y},
		"dry_quays_manifest": {"x": MANIFEST.x, "y": MANIFEST.y},
		"dry_quays_cedar_gate": {"x": CEDAR_GATE.x, "y": CEDAR_GATE.y},
		Nexus.EVENT_ID: {"x": NEXUS_CELL.x, "y": NEXUS_CELL.y}
	}
}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("briefed") is bool or not value.get("pressure_cell") is Dictionary:
		return {}
	if not value.get("manifest_copied") is bool or not value.get("manifest_reported") is bool:
		return {}
	var record: Dictionary = value["pressure_cell"]
	if (not record.is_empty() and not value["briefed"]) or (value["manifest_copied"] and record.is_empty()):
		return {}
	if value["manifest_reported"] and not value["manifest_copied"]:
		return {}
	return {
		"briefed": value["briefed"], "pressure_cell": record,
		"manifest_copied": value["manifest_copied"], "manifest_reported": value["manifest_reported"]
	}
