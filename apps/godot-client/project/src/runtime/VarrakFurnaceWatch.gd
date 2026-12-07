extends RefCounted

const WORLD_ID := "omega_ultimus"
const ARRIVAL_ID := "omega_ultimus_varrak_crucible"

const FOREMAN := Vector2i(1, 2)
const QUENCH_VENT := Vector2i(2, 3)
const NEAR_GRATE := Vector2i(3, 3)
const FAR_GRATE := Vector2i(4, 3)
const BYPASS_DAMPER := Vector2i(5, 3)
const QUENCH_MOVES := 2

const UNSTARTED := "unstarted"
const BRIEFED := "briefed"
const STABILIZED := "stabilized"
const FILED := "filed"
const STAGES := [UNSTARTED, BRIEFED, STABILIZED, FILED]
const INITIAL_PROGRESS := {"stage": UNSTARTED, "moves_left": 0}

const ACCEPT := "accept_varrak_furnace_watch"
const VENT := "open_varrak_quench_vent"
const STABILIZE := "secure_varrak_bypass_damper"
const FILE := "file_varrak_return_trace"
const REPORT_XP := 6500

const ANCHORS := {
	"varrak_furnace_foreman": {"x": FOREMAN.x, "y": FOREMAN.y},
	"varrak_quench_vent": {"x": QUENCH_VENT.x, "y": QUENCH_VENT.y},
	"varrak_near_grate": {"x": NEAR_GRATE.x, "y": NEAR_GRATE.y},
	"varrak_far_grate": {"x": FAR_GRATE.x, "y": FAR_GRATE.y},
	"varrak_bypass_damper": {"x": BYPASS_DAMPER.x, "y": BYPASS_DAMPER.y}
}

static func configure_site(site: Dictionary) -> void:
	site["map_layout"] = site["map_layout"].duplicate(true)
	# The furnace wall funnels travel between the vent and the damper over both grates.
	site["map_layout"]["blocked_cells"].append_array([
		{"x": 3, "y": 0}, {"x": 3, "y": 1}, {"x": 3, "y": 2}, {"x": 3, "y": 4},
		{"x": 4, "y": 0}, {"x": 4, "y": 2}, {"x": 4, "y": 4}
	])
	site["spawn_anchors"].merge(ANCHORS)

static func is_grate(cell: Vector2i) -> bool:
	return cell in [NEAR_GRATE, FAR_GRATE]

static func stabilized(stage: String) -> bool:
	return stage in [STABILIZED, FILED]

static func step_allowed(progress: Dictionary, cell: Vector2i) -> bool:
	return not is_grate(cell) or stabilized(progress["stage"]) or progress["moves_left"] > 0

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("stage") not in STAGES:
		return {}
	var remaining: Variant = value.get("moves_left")
	if not (remaining is int or remaining is float) or remaining < 0 or remaining > QUENCH_MOVES or int(remaining) != remaining:
		return {}
	if remaining > 0 and value["stage"] != BRIEFED:
		return {}
	return {"stage": value["stage"], "moves_left": int(remaining)}

static func position_allowed(progress: Dictionary, position: Vector2i, visiting: bool) -> bool:
	var remaining: int = progress["moves_left"]
	if remaining > 0:
		var distance := (position - QUENCH_VENT).abs()
		return visiting and distance.x + distance.y == QUENCH_MOVES - remaining
	return not visiting or progress["stage"] != UNSTARTED or position.x < NEAR_GRATE.x
