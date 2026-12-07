extends RefCounted

const Waybill = preload("res://src/runtime/StonebriarWaybill.gd")
const Procession = preload("res://src/runtime/AsterionProcession.gd")
const Petition = preload("res://src/runtime/VeilcourtPetition.gd")

const ZONE := "local_collider_expedition"
const DEPART := "depart_through_collider"
const SURVEY := "survey_collider_arrival"
const RETURN := "return_through_collider"

const ARRIVAL_ANCHOR := "collider_arrival"
const SURVEY_ANCHOR := "collider_arrival_survey"
const RETURN_ANCHOR := "collider_return_beacon"
const INITIAL_PROGRESS := {"active": false, "surveyed": false, "verified_round_trip": false}

const FIELD_NOTES := {
	"orbus_media_stonebriar_freehold": "Trade seals mark the stone road. The arrival lane is clear up to the survey post.",
	"earth_ancient_greece_asterion_polis": "The oracle watch marked the lane below the polis walls. The road beyond the marker is under patrol.",
	"astral_plane_veilcourt": "A court prism repeats the home anchor's signal. The return beacon holds the same bearing."
}

static func site_from_arrival(source: Dictionary) -> Dictionary:
	var anchors: Dictionary = source.get("spawn_anchors", {})
	for key in ["arrival", "first_conflict", "safe_return"]:
		if not anchors.get(key) is Dictionary:
			return {}
	var site_anchors := {
		ARRIVAL_ANCHOR: anchors["arrival"], SURVEY_ANCHOR: anchors["first_conflict"], RETURN_ANCHOR: anchors["safe_return"]
	}
	match source["area_id"]:
		Waybill.ARRIVAL_ID:
			site_anchors.merge(Waybill.ANCHORS)
		Procession.ARRIVAL_ID:
			site_anchors.merge(Procession.ARRIVAL_ANCHORS)
		Petition.ARRIVAL_ID:
			site_anchors.merge(Petition.ARRIVAL_ANCHORS)
	return {
		"area_id": source["area_id"], "display_name": source["display_name"],
		"map_layout": source["map_layout"], "spawn_anchors": site_anchors
	}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary:
		return {}
	var progress := INITIAL_PROGRESS.duplicate()
	for key in progress:
		if not value.get(key) is bool:
			return {}
		progress[key] = value[key]
	if progress["surveyed"] and not progress["active"]:
		return {}
	return progress
