extends RefCounted
class_name Phase15NetworkTypes20260521

const SESSION_SOLO_PVE_LOCAL := "solo_pve_local"
const SESSION_COOP_PVE := "coop_pve"
const SESSION_RANKED_PVP := "ranked_pvp"
const SESSION_LOOTABLE_ARENA := "lootable_arena"
const SESSION_HOSTILE_ZONE_PVP := "hostile_zone_pvp"
const SESSION_BOUNTY_PURSUIT := "bounty_pursuit"
const SESSION_HARDCORE_ZONE := "hardcore_zone"

const AUTHORITY_EVIDENCE_ONLY := "evidence_only"
const AUTHORITY_NON_CANONICAL := "non_canonical"

static func high_risk_session_types() -> Array[String]:
	return [SESSION_LOOTABLE_ARENA, SESSION_HOSTILE_ZONE_PVP, SESSION_BOUNTY_PURSUIT, SESSION_HARDCORE_ZONE]

