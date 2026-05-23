extends RefCounted
class_name Phase14AvatarPreviewModel20260521

func preview_identity(character_manifest: Dictionary) -> Dictionary:
    return {
        "species": character_manifest.get("species", "human_terran"),
        "class_archetype": character_manifest.get("class_archetype", "unassigned"),
        "equipment_readability_required": true,
        "pvp_silhouette_integrity_required": true,
        "customization_limit": "must_not_hide_weapon_armor_bounty_or_risk_state"
    }
