extends RefCounted

const DECK := Vector2i(5, 3)
const SERVICE_HATCH := Vector2i(4, 2)
const SERVICE_CATWALK := Vector2i(4, 1)
const SHORTCUT := [SERVICE_CATWALK, SERVICE_HATCH]

const ACCEPT := "accept_calitha_spare_array"
const START := "engage_calitha_array_guard"
const FILE := "certify_calitha_spare_array"
const REPORT_XP := 7600
const WARNING := "The Array Guard is drawing a shield from the deck relay. Reroute backup power through the marked relay before striking. The Guard’s radiant strike can dazzle its target for one turn. If the party loses, it regroups with the station technician."

const INITIAL_PROGRESS := {"briefed": false, "guard": {}}
const ANCHORS := {
	"calitha_spare_array": {"x": DECK.x, "y": DECK.y},
	"calitha_service_hatch": {"x": SERVICE_HATCH.x, "y": SERVICE_HATCH.y},
	"calitha_service_catwalk": {"x": SERVICE_CATWALK.x, "y": SERVICE_CATWALK.y}
}

static func certified(progress: Dictionary) -> bool:
	return progress["guard"].get("returned", false)

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("briefed") is bool or not value.get("guard") is Dictionary:
		return {}
	if not value["briefed"] and not value["guard"].is_empty():
		return {}
	return {"briefed": value["briefed"], "guard": value["guard"]}
