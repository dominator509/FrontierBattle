extends RefCounted
class_name Phase14IconRegistry20260521

const ICON_KEYS := {
    "safe_zone": "icon_safe_zone",
    "hostile_zone": "icon_hostile_zone",
    "hardcore_zone": "icon_hardcore_zone",
    "bounty": "icon_bounty",
    "contraband": "icon_contraband",
    "at_risk": "icon_at_risk",
    "secure_storage": "icon_secure_storage",
    "corpse_escrow": "icon_corpse_escrow",
    "ghost_guardian": "icon_ghost_guardian",
    "canonical": "icon_canonical",
    "proposal": "icon_proposal"
}

func get_icon_key(concept: String) -> String:
    return ICON_KEYS.get(concept, "icon_unknown")
