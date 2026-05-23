extends RefCounted
class_name Phase14WarningVisualModel20260521

const REQUIRED_WARNING_STATES := [
    "hostile_zone", "hardcore_zone", "lootable_arena", "bounty_marked", "contraband",
    "at_risk_inventory", "corpse_escrow", "ghost_guardian", "proposal_non_canon", "canon_activation"
]

func build_warning_payload(state: String, risk_items: Array = [], ruleset_version: String = "unknown") -> Dictionary:
    return {
        "state": state,
        "headline": _headline_for_state(state),
        "risk_items": risk_items,
        "ruleset_version": ruleset_version,
        "requires_confirmation": state in ["hostile_zone", "hardcore_zone", "lootable_arena", "contraband"],
        "display_rule": "icon_plus_label_plus_text_not_color_only"
    }

func _headline_for_state(state: String) -> String:
    match state:
        "hostile_zone": return "Hostile Lootable PvP Area"
        "hardcore_zone": return "Hardcore Consequence Area"
        "lootable_arena": return "Consensual Lootable Arena Ruleset"
        "bounty_marked": return "Bounty Status Active"
        "contraband": return "Restricted Item / Local Law Warning"
        "at_risk_inventory": return "Inventory At Risk"
        "corpse_escrow": return "Corpse Escrow Active"
        "ghost_guardian": return "Ghost Guardian Protecting Loot"
        "proposal_non_canon": return "Proposal Preview — Not Canon"
        "canon_activation": return "Canon Activation Record"
        _: return "Universe Warning"
