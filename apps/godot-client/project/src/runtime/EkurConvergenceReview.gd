extends RefCounted

const ORIGIN_WORLD := "nibiru"
const BEGIN := "begin_convergence_review"
const ACKNOWLEDGE := "acknowledge_convergence_dangers"
const CONFIRM_ANCHOR := "confirm_convergence_return_anchor"
const SELECT_ROUTE := "select_convergence_review_route"
const FILE := "file_convergence_review"
const WARNING := "An unfamiliar arrival may be hostile, and a disrupted connection can strand the party. Use only the reviewed arrival. If the connection drifts, abort to the tested Meridian Anchorhouse return anchor."

const INITIAL_PROGRESS := {
	"started": false, "danger_acknowledged": false, "return_confirmed": false,
	"destination_id": "", "arrival_id": "", "filed": false
}

static func routes_from_package(canon: Dictionary) -> Dictionary:
	var convergence: Dictionary = canon.get("convergence_equation", {})
	var variants: Dictionary = convergence.get("origin_discovery_variants", {})
	var variant: Dictionary = variants.get(ORIGIN_WORLD, {})
	var global_approvals: Array = canon.get("parallax_collider", {}).get("approved_destination_ids", [])
	var world_names := {}
	for world in canon.get("worlds", []):
		world_names[world["id"]] = world["display_name"]
	var arrivals := {}
	for area in canon.get("starting_areas", []):
		arrivals[area["id"]] = area
	var routes := {}
	for id in variant.get("first_approved_destination_ids", []):
		var start_id: String = variants.get(id, {}).get("starting_area_id", "")
		var arrival: Dictionary = arrivals.get(start_id, {})
		if id not in global_approvals or not world_names.has(id) or arrival.get("world_id") != id:
			return {}
		routes[id] = {
			"world_name": world_names[id], "arrival_name": arrival["display_name"], "arrival_id": arrival["id"]
		}
	return routes

static func read_progress(value: Variant, routes: Dictionary) -> Dictionary:
	if not value is Dictionary or not value.get("destination_id") is String or not value.get("arrival_id") is String:
		return {}
	var progress := INITIAL_PROGRESS.duplicate()
	for key in ["started", "danger_acknowledged", "return_confirmed", "filed"]:
		if not value.get(key) is bool:
			return {}
		progress[key] = value[key]
	var destination: String = value["destination_id"]
	var arrival: String = value["arrival_id"]
	if destination.is_empty() != arrival.is_empty():
		return {}
	if not destination.is_empty():
		if not prerequisites_confirmed(progress) or routes.get(destination, {}).get("arrival_id") != arrival:
			return {}
	if progress["filed"] and destination.is_empty():
		return {}
	progress["destination_id"] = destination
	progress["arrival_id"] = arrival
	if not progress["started"] and progress != INITIAL_PROGRESS:
		return {}
	return progress

static func prerequisites_confirmed(progress: Dictionary) -> bool:
	return progress["danger_acknowledged"] and progress["return_confirmed"]
