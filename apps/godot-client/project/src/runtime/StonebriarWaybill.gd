extends RefCounted

const ARRIVAL_ID := "orbus_media_stonebriar_freehold"
const WARDEN := Vector2i(1, 2)
const ROADBLOCK := Vector2i(4, 3)
const FREIGHT_CART := Vector2i(5, 4)

const ACCEPT := "accept_stonebriar_waybill_quest"
const CHALLENGE := "challenge_stonebriar_toll_raider"
const RECOVER := "recover_stonebriar_waybill"
const REPORT := "return_stonebriar_waybill"
const REPORT_XP := 2400
const WARNING := "The toll raider holds the quarry road. Clear the marked rubble from an adjacent tile to open a lane during the fight. If you lose, the party regroups to the Warden's wayhouse."

const ANCHORS := {
	"stonebriar_wayhouse": {"x": WARDEN.x, "y": WARDEN.y},
	"stonebriar_roadblock": {"x": ROADBLOCK.x, "y": ROADBLOCK.y},
	"stonebriar_freight_cart": {"x": FREIGHT_CART.x, "y": FREIGHT_CART.y}
}
const INITIAL_PROGRESS := {"accepted": false, "toll_raider": {}, "waybill_found": false, "reported": false}

static func read_progress(value: Variant) -> Dictionary:
	if not value is Dictionary or not value.get("toll_raider") is Dictionary:
		return {}
	for key in ["accepted", "waybill_found", "reported"]:
		if not value.get(key) is bool:
			return {}
	if not value["accepted"] and (not value["toll_raider"].is_empty() or value["waybill_found"] or value["reported"]):
		return {}
	if value["reported"] and not value["waybill_found"]:
		return {}
	return {
		"accepted": value["accepted"], "toll_raider": value["toll_raider"],
		"waybill_found": value["waybill_found"], "reported": value["reported"]
	}
