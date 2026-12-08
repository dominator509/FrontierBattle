extends RefCounted

const SpareArray = preload("res://src/runtime/CalithaSpareArray.gd")

const WORLD_ID := "arcturus"
const ARRIVAL_ID := "arcturus_calitha_light_station"
const TECHNICIAN := Vector2i(1, 2)
const CONSOLE := Vector2i(2, 3)
const INFIRMARY_SHUTTER := Vector2i(3, 1)
const RESERVE_RACK := Vector2i(4, 0)
const ARRAY_SHUTTER := Vector2i(3, 3)

const UNSTARTED := "unstarted"
const BRIEFED := "briefed"
const WARD_RESERVED := "ward_reserved"
const ALIGNED := "aligned"
const FILED := "filed"
const STAGES := [UNSTARTED, BRIEFED, WARD_RESERVED, ALIGNED, FILED]
const IDLE := "idle"
const WARD_FEED := "ward"
const ARRAY_FEED := "array"
const INITIAL_PROGRESS := {"stage": UNSTARTED, "feed": IDLE}

const ACCEPT := "accept_calitha_quiet_signal"
const POWER_WARD := "send_calitha_feed_to_infirmary"
const POWER_ARRAY := "send_calitha_feed_to_rangefinder"
const CHARGE_RESERVE := "charge_calitha_infirmary_reserve"
const ALIGN := "align_calitha_rangefinder"
const FILE := "file_calitha_return_trace"
const REPORT_XP := 6600

const ANCHORS := {
	"calitha_station_technician": {"x": TECHNICIAN.x, "y": TECHNICIAN.y},
	"calitha_feed_console": {"x": CONSOLE.x, "y": CONSOLE.y},
	"calitha_infirmary_shutter": {"x": INFIRMARY_SHUTTER.x, "y": INFIRMARY_SHUTTER.y},
	"calitha_reserve_rack": {"x": RESERVE_RACK.x, "y": RESERVE_RACK.y},
	"calitha_array_shutter": {"x": ARRAY_SHUTTER.x, "y": ARRAY_SHUTTER.y}
}

static func configure_site(site: Dictionary) -> void:
	site["map_layout"] = site["map_layout"].duplicate(true)
	# The infirmary and observation deck each open onto the common console corridor.
	var blocked: Array = site["map_layout"]["blocked_cells"]
	blocked = blocked.filter(func(cell): return Vector2i(int(cell["x"]), int(cell["y"])) != SpareArray.SERVICE_CATWALK)
	blocked.append_array([{"x": 2, "y": 0}, {"x": 3, "y": 2}, {"x": 3, "y": 4}, {"x": 5, "y": 1}])
	site["map_layout"]["blocked_cells"] = blocked
	site["spawn_anchors"].merge(ANCHORS)
	site["spawn_anchors"].merge(SpareArray.ANCHORS)

static func ward_on_reserve(stage: String) -> bool:
	return stage in [WARD_RESERVED, ALIGNED, FILED]

static func aligned(stage: String) -> bool:
	return stage in [ALIGNED, FILED]

static func step_allowed(progress: Dictionary, cell: Vector2i) -> bool:
	if cell.x < INFIRMARY_SHUTTER.x:
		return true
	if cell.y <= INFIRMARY_SHUTTER.y:
		return progress["feed"] == WARD_FEED or ward_on_reserve(progress["stage"])
	return progress["feed"] == ARRAY_FEED

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or value.get("stage") not in STAGES or value.get("feed") not in [IDLE, WARD_FEED, ARRAY_FEED]:
		return {}
	var stage: String = value["stage"]
	var feed: String = value["feed"]
	if (stage == UNSTARTED and feed != IDLE) or (stage == WARD_RESERVED and feed == IDLE):
		return {}
	if aligned(stage) and feed != ARRAY_FEED:
		return {}
	return {"stage": stage, "feed": feed}
