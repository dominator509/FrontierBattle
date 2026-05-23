extends RefCounted
class_name Phase14VisualTokens20260521

const PHASE := "14"
const VERSION := "20260521"

const SEMANTIC_STATES := [
    "safe", "frontier", "hostile", "hardcore", "bounty", "contraband",
    "canonical", "proposal", "warning", "danger", "success", "neutral"
]

const RARITY_STATES := ["common", "uncommon", "rare", "epic", "legendary", "relic"]

func has_state(state_name: String) -> bool:
    return SEMANTIC_STATES.has(state_name) or RARITY_STATES.has(state_name)

func authority_boundary() -> Dictionary:
    return {
        "presentation_only": true,
        "cannot_control": ["xp", "loot", "ownership", "combat_results", "canon_activation", "governance_outcomes"]
    }
