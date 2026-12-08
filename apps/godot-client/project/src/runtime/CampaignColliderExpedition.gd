extends RefCounted

const Waybill = preload("res://src/runtime/StonebriarWaybill.gd")
const Procession = preload("res://src/runtime/AsterionProcession.gd")
const Petition = preload("res://src/runtime/VeilcourtPetition.gd")
const Court = preload("res://src/runtime/AstralReflectionCourt.gd")
const Aurelion = preload("res://src/runtime/AurelionReturningLight.gd")
const Varrak = preload("res://src/runtime/VarrakFurnaceWatch.gd")
const Calitha = preload("res://src/runtime/CalithaQuietSignal.gd")

const ZONE := "local_collider_expedition"
const DEPART := "depart_through_collider"
const SURVEY := "survey_collider_arrival"
const RETURN := "return_through_collider"
const RELAY := "relay_through_collider"

const ARRIVAL_ANCHOR := "collider_arrival"
const SURVEY_ANCHOR := "collider_arrival_survey"
const RETURN_ANCHOR := "collider_return_beacon"
const ACT_IV_LEVEL := 30
const CALIBRATED_WORLDS := {
	Aurelion.ARRIVAL_ID: Aurelion.WORLD_ID,
	Varrak.ARRIVAL_ID: Varrak.WORLD_ID,
	Calitha.ARRIVAL_ID: Calitha.WORLD_ID
}
const ARRIVED := "arrived"
const VERIFIED := "verified"
const INITIAL_PROGRESS := {"active": false, "surveyed": false, "selected_arrival_id": "", "visits": {}}

const FIELD_NOTES := {
	"orbus_media_stonebriar_freehold": "Trade seals mark the stone road. The arrival lane is clear up to the survey post.",
	"earth_ancient_greece_asterion_polis": "The oracle watch marked the lane below the polis walls. The road beyond the marker is under patrol.",
	"astral_plane_veilcourt": "A court prism repeats the home anchor's signal. The return beacon holds the same bearing.",
	Aurelion.ARRIVAL_ID: "The relit lantern repeats the calibrated return pulse across the bridge.",
	Varrak.ARRIVAL_ID: "The secured bypass keeps the furnace crossing cool. The survey signal reaches the return beacon.",
	Calitha.ARRIVAL_ID: "The rangefinder repeats Calitha’s return bearing while the infirmary holds on reserve power."
}

static func calibrated_arrivals_from_package(canon: Dictionary) -> Array[String]:
	var approved: Array = canon.get("parallax_collider", {}).get("approved_destination_ids", [])
	var arrivals: Array[String] = []
	for area in canon.get("starting_areas", []):
		var id: String = area["id"]
		var world_id: String = CALIBRATED_WORLDS.get(id, "")
		if not world_id.is_empty() and world_id in approved and area.get("world_id") == world_id:
			arrivals.append(id)
	return arrivals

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
			site_anchors.merge(Court.ARRIVAL_ANCHORS)
	var site := {
		"area_id": source["area_id"], "display_name": source["display_name"],
		"map_layout": source["map_layout"], "spawn_anchors": site_anchors
	}
	match site["area_id"]:
		Aurelion.ARRIVAL_ID:
			Aurelion.configure_site(site)
		Varrak.ARRIVAL_ID:
			Varrak.configure_site(site)
		Calitha.ARRIVAL_ID:
			Calitha.configure_site(site)
	return site

static func arrival_id(review: Dictionary, progress: Dictionary) -> String:
	var selected: String = progress["selected_arrival_id"]
	return review["arrival_id"] if selected.is_empty() else selected

static func first_route_verified(review: Dictionary, progress: Dictionary) -> bool:
	return progress["visits"].get(review["arrival_id"]) == VERIFIED

static func read_progress(value: Variant, review: Dictionary, sites: Dictionary) -> Dictionary:
	if not value is Dictionary or not value.get("active") is bool or not value.get("surveyed") is bool:
		return {}
	if value["surveyed"] and not value["active"]:
		return {}
	var progress := INITIAL_PROGRESS.duplicate(true)
	progress["active"] = value["active"]
	progress["surveyed"] = value["surveyed"]
	var first_id: String = review["arrival_id"]
	if value.has("visits") or value.has("selected_arrival_id"):
		if not value.get("visits") is Dictionary or not value.get("selected_arrival_id") is String:
			return {}
		progress["visits"] = value["visits"]
		progress["selected_arrival_id"] = value["selected_arrival_id"]
	else:
		# Earlier checkpoints only recorded a round trip for their filed arrival.
		if not value.get("verified_round_trip") is bool:
			return {}
		if value["verified_round_trip"]:
			progress["visits"][first_id] = VERIFIED
		elif value["active"]:
			progress["visits"][first_id] = ARRIVED
	if progress == INITIAL_PROGRESS:
		return progress
	if not review["filed"] or not sites.has(first_id):
		return {}
	var selected: String = progress["selected_arrival_id"]
	var first_verified := first_route_verified(review, progress)
	if not selected.is_empty() and (not sites.has(selected) or selected == first_id or not first_verified):
		return {}
	var visits: Dictionary = progress["visits"]
	for id in visits:
		if not sites.has(id) or visits[id] not in [ARRIVED, VERIFIED] or (id != first_id and not first_verified):
			return {}
	if progress["active"] and not visits.has(arrival_id(review, progress)):
		return {}
	return progress
