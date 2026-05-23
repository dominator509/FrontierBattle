extends RefCounted
class_name Phase14UniverseMapVisualModel20260521

func zone_visual_tags(zone_manifest: Dictionary) -> Array:
    var tags := []
    var safety = zone_manifest.get("safety", "unknown")
    tags.append(safety)
    if zone_manifest.get("full_loot", false): tags.append("lootable")
    if zone_manifest.get("hardcore", false): tags.append("hardcore")
    if zone_manifest.get("land_claims", {}).get("enabled", false): tags.append("claimable")
    if zone_manifest.get("status", "proposal") != "canonical": tags.append("proposal_non_canon")
    return tags

func route_warning_summary(route: Dictionary) -> Dictionary:
    return {
        "route_id": route.get("route_id", "unknown"),
        "warnings": route.get("warnings", []),
        "requires_confirm": route.get("risk_level", "safe") in ["hostile", "hardcore"]
    }
