extends RefCounted
class_name Phase14TacticalBoardVisualModel20260521

func describe_cell_visual(cell: Dictionary) -> Dictionary:
    return {
        "coordinate": cell.get("coordinate", [0, 0]),
        "terrain": cell.get("terrain", "unknown"),
        "movement_readability": true,
        "cover_visible": cell.get("cover", "none") != "none",
        "hazard_visible": cell.get("hazard", "none") != "none",
        "risk_overlay": cell.get("risk_overlay", "none")
    }

func describe_unit_badges(unit_state: Dictionary) -> Array:
    var badges := []
    if unit_state.get("bounty_marked", false): badges.append("bounty")
    if unit_state.get("hardcore_rules", false): badges.append("hardcore")
    if unit_state.get("at_risk_inventory", false): badges.append("at_risk")
    if unit_state.get("contraband", false): badges.append("contraband")
    return badges
