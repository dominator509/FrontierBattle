extends RefCounted

const WORLD_ID := "alpha_primus"
const ARRIVAL_ID := "alpha_primus_aurelion_gate"
const ACT_IV_LEVEL := 30
const KEEPER := Vector2i(1, 2)
const LENS_CRADLE := Vector2i(3, 1)
const LIGHT_BRIDGE := Vector2i(4, 3)

const UNSTARTED := "unstarted"
const COMMISSIONED := "commissioned"
const LENS_READY := "lens_ready"
const LIT := "lit"
const FILED := "filed"
const STAGES := [UNSTARTED, COMMISSIONED, LENS_READY, LIT, FILED]

const ACCEPT := "accept_aurelion_returning_light"
const CHARGE := "charge_aurelion_prism"
const LIGHT := "light_aurelion_wayfinding_beacon"
const FILE := "file_aurelion_beacon_survey"
const REPORT_XP := 6500

const ANCHORS := {
	"aurelion_keeper": {"x": KEEPER.x, "y": KEEPER.y},
	"aurelion_lens_cradle": {"x": LENS_CRADLE.x, "y": LENS_CRADLE.y},
	"aurelion_light_bridge": {"x": LIGHT_BRIDGE.x, "y": LIGHT_BRIDGE.y}
}

static func approved_in(canon: Dictionary) -> bool:
	if WORLD_ID not in canon.get("parallax_collider", {}).get("approved_destination_ids", []):
		return false
	for area in canon.get("starting_areas", []):
		if area["id"] == ARRIVAL_ID and area["world_id"] == WORLD_ID:
			return true
	return false

static func configure_site(site: Dictionary) -> void:
	site["map_layout"] = site["map_layout"].duplicate(true)
	# The calibrated arrival approaches the beacon terrace across its light bridge.
	site["map_layout"]["blocked_cells"].append_array([{"x": 4, "y": 0}, {"x": 4, "y": 2}, {"x": 4, "y": 4}])
	site["spawn_anchors"].merge(ANCHORS)

static func step_allowed(stage: String, cell: Vector2i) -> bool:
	return cell.x < LIGHT_BRIDGE.x or stage in [LENS_READY, LIT, FILED]

static func beacon_lit(stage: String) -> bool:
	return stage in [LIT, FILED]
