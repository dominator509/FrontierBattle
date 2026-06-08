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

const ATLAS_ENTRIES := {
    "safe_zone": {
        "icon_key": "icon_safe_zone",
        "label_key": "phase14.icon.safe_zone.label",
        "tooltip_key": "phase14.icon.safe_zone.tooltip",
        "shape": "rounded_shield_open_gate",
        "semantic_color": "safe",
        "stroke_pattern": "solid_outer_inner_gate",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    },
    "hostile_zone": {
        "icon_key": "icon_hostile_zone",
        "label_key": "phase14.icon.hostile_zone.label",
        "tooltip_key": "phase14.icon.hostile_zone.tooltip",
        "shape": "warning_diamond_crossed_angles",
        "semantic_color": "hostile",
        "stroke_pattern": "double_diagonal",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    },
    "hardcore_zone": {
        "icon_key": "icon_hardcore_zone",
        "label_key": "phase14.icon.hardcore_zone.label",
        "tooltip_key": "phase14.icon.hardcore_zone.tooltip",
        "shape": "hourglass_broken_ring",
        "semantic_color": "hardcore",
        "stroke_pattern": "broken_outer_ring",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    },
    "bounty": {
        "icon_key": "icon_bounty",
        "label_key": "phase14.icon.bounty.label",
        "tooltip_key": "phase14.icon.bounty.tooltip",
        "shape": "target_warrant_tab",
        "semantic_color": "bounty",
        "stroke_pattern": "target_ring",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    },
    "contraband": {
        "icon_key": "icon_contraband",
        "label_key": "phase14.icon.contraband.label",
        "tooltip_key": "phase14.icon.contraband.tooltip",
        "shape": "sealed_crate_slash",
        "semantic_color": "contraband",
        "stroke_pattern": "slash_overlay",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    },
    "at_risk": {
        "icon_key": "icon_at_risk",
        "label_key": "phase14.icon.at_risk.label",
        "tooltip_key": "phase14.icon.at_risk.tooltip",
        "shape": "open_pack_exclamation_pin",
        "semantic_color": "warning",
        "stroke_pattern": "pin_dash",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    },
    "secure_storage": {
        "icon_key": "icon_secure_storage",
        "label_key": "phase14.icon.secure_storage.label",
        "tooltip_key": "phase14.icon.secure_storage.tooltip",
        "shape": "vault_box_lock_core",
        "semantic_color": "success",
        "stroke_pattern": "locked_solid",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    },
    "corpse_escrow": {
        "icon_key": "icon_corpse_escrow",
        "label_key": "phase14.icon.corpse_escrow.label",
        "tooltip_key": "phase14.icon.corpse_escrow.tooltip",
        "shape": "marker_post_sealed_bag",
        "semantic_color": "danger",
        "stroke_pattern": "escrow_ticks",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    },
    "ghost_guardian": {
        "icon_key": "icon_ghost_guardian",
        "label_key": "phase14.icon.ghost_guardian.label",
        "tooltip_key": "phase14.icon.ghost_guardian.tooltip",
        "shape": "guardian_prism_watch_arc",
        "semantic_color": "neutral",
        "stroke_pattern": "watch_arc",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    },
    "canonical": {
        "icon_key": "icon_canonical",
        "label_key": "phase14.icon.canonical.label",
        "tooltip_key": "phase14.icon.canonical.tooltip",
        "shape": "seal_ring_check_core",
        "semantic_color": "canonical",
        "stroke_pattern": "seal_ring",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    },
    "proposal": {
        "icon_key": "icon_proposal",
        "label_key": "phase14.icon.proposal.label",
        "tooltip_key": "phase14.icon.proposal.tooltip",
        "shape": "scroll_panel_clock_pin",
        "semantic_color": "proposal",
        "stroke_pattern": "clock_tick",
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "review_status": "local_native_review_asset",
        "final_art_authority": false
    }
}

func get_icon_key(concept: String) -> String:
    return ICON_KEYS.get(concept, "icon_unknown")

func get_icon_entry(concept: String) -> Dictionary:
    return ATLAS_ENTRIES.get(concept, {}).duplicate(true)

func icon_atlas_snapshot() -> Dictionary:
    return {
        "schema_version": "phase14.native_icon_registry_snapshot.v1",
        "authority": "LOCAL_NATIVE_ICON_REGISTRY_NOT_FINAL_ART",
        "canonical_authority": false,
        "settlement_authority": false,
        "final_art_authority": false,
        "display_rule": "icon_plus_label_plus_tooltip_not_color_only",
        "concept_count": ATLAS_ENTRIES.size(),
        "entries": ATLAS_ENTRIES.duplicate(true)
    }
