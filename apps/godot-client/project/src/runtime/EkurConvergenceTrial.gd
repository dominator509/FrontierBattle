extends RefCounted

const ZONE := "nibiru_ekur_convergence_trial"
const ENTRY := Vector2i(0, 2)
const BEACON := Vector2i(4, 1)
const UNBOUND := "unbound"
const ANCHOR_BOUND := "anchor_bound"
const BEACON_SYNCED := "beacon_synced"
const RETURN_PROVEN := "return_proven"
const FILED := "filed"
const STAGES := [UNBOUND, ANCHOR_BOUND, BEACON_SYNCED, RETURN_PROVEN, FILED]
const BIND := "bind_convergence_return_anchor"
const ENTER := "enter_convergence_trial"
const SYNC := "sync_convergence_beacon"
const RECALL := "recall_convergence_anchor"
const FILE := "file_convergence_return_proof"
const WARNING := "The test aperture leads to a calibration chamber beneath Ekur-Nibiru. The recall control returns the party to the vault hatch. Synchronize the beacon before using recall to prove the return."

const MAP := {
	"area_id": ZONE,
	"map_layout": {
		"width": 5, "height": 4,
		"blocked_cells": [
			{"x": 1, "y": 1}, {"x": 2, "y": 2}, {"x": 3, "y": 0}, {"x": 4, "y": 3}
		]
	},
	"spawn_anchors": {
		"convergence_recall": {"x": ENTRY.x, "y": ENTRY.y},
		"convergence_beacon": {"x": BEACON.x, "y": BEACON.y}
	}
}
