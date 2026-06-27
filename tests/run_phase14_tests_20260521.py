#!/usr/bin/env python3
from pathlib import Path
import json
import re
from schema_validation_utils import assert_matches_schema

ROOT = Path(__file__).resolve().parents[1]
DATE = "20260521"
required = [
    f"PHASE_14_ROADMAP_PHASE14_{DATE}.md",
    f"PHASE_14_SOURCE_REVIEW_LOG_PHASE14_{DATE}.md",
    f"VISUAL_IDENTITY_SYSTEM_PHASE14_{DATE}.md",
    f"UI_LAYOUT_SYSTEM_PHASE14_{DATE}.md",
    f"ART_ASSET_STYLE_GUIDE_PHASE14_{DATE}.md",
    f"ROADMAP_STATUS_PHASE14_{DATE}.md",
    f"CHANGELOG_PHASE14_{DATE}.md",
    f"DECISIONS_PHASE14_{DATE}.md",
    f"GAPS_FOR_CODEX_PHASE14_{DATE}.md",
    f"BUILD_ROADMAP_PHASE14_{DATE}.md",
    f"content/schemas/visual_style_manifest_phase14_{DATE}.schema.json",
    f"content/visual-fixtures/dev_visual_style_manifest_phase14_{DATE}.json",
    "content/visual-fixtures/phase14_native_icon_atlas_20260608.json",
    f"apps/godot-client/project/src/visual/phase14_visual_debug_overlay_{DATE}.gd",
    "apps/godot-client/project/src/visual/phase14_production_ui_surfaces_20260606.gd",
    "tools/visual/phase14_visual_asset_pack_fetch_cli_20260606.ts",
    "tools/visual/phase14_native_icon_atlas_cli_20260608.ts",
]
runtime = [
    "phase14_accessibility_settings_model_20260521.gd",
    "phase14_avatar_preview_model_20260521.gd",
    "phase14_icon_registry_20260521.gd",
    "phase14_tactical_board_visual_model_20260521.gd",
    "phase14_theme_manifest_loader_20260521.gd",
    "phase14_universe_map_visual_model_20260521.gd",
    "phase14_visual_manifest_verifier_20260521.gd",
    "phase14_visual_tokens_20260521.gd",
    "phase14_warning_visual_model_20260521.gd",
]
missing = [p for p in required if not (ROOT / p).exists()]
missing += [f"engine/visual-runtime/{name}" for name in runtime if not (ROOT / "engine/visual-runtime" / name).exists()]
assert not missing, f"Missing Phase 14 artifacts: {missing}"

for rel in [f"ROADMAP_STATUS_PHASE14_{DATE}.md", f"BUILD_ROADMAP_PHASE14_{DATE}.md", f"GAPS_FOR_CODEX_PHASE14_{DATE}.md"]:
    text = (ROOT / rel).read_text(encoding="utf-8")
    assert "Phase 14 complete" in text, f"{rel} missing Phase 14 complete"
    assert "Phase 15" in text, f"{rel} missing Phase 15 next"
    for stale in ["Phase 13 is next", "Phase 14 is next", "blockchain stack not selected"]:
        assert stale.lower() not in text.lower(), f"{rel} contains stale phrase: {stale}"

manifest = json.loads((ROOT / f"content/visual-fixtures/dev_visual_style_manifest_phase14_{DATE}.json").read_text(encoding="utf-8"))
schema = json.loads((ROOT / f"content/schemas/visual_style_manifest_phase14_{DATE}.schema.json").read_text(encoding="utf-8"))
assert_matches_schema(manifest, schema, "Phase 14 visual style fixture")
serialized = json.dumps(manifest).lower()
assert "authority_boundary" in schema["required"]
assert schema["properties"]["authority_boundary"]["properties"]["presentation_only"]["const"] is True
assert schema["properties"]["warning_states"]["minItems"] >= 8
cannot_control = set(manifest.get("authority_boundary", {}).get("cannot_control", []))
for forbidden in ["xp", "loot", "ownership", "combat_results", "canon_activation", "governance_outcomes"]:
    assert forbidden in cannot_control, f"visual manifest missing cannot_control domain: {forbidden}"
assert manifest.get("authority_boundary", {}).get("presentation_only") is True
for required_warning in ["lootable", "hardcore", "bounty", "contraband"]:
    assert required_warning in serialized, f"visual manifest missing warning state: {required_warning}"
for accessibility_flag in ["color_only_indicators_allowed", "supports_reduced_motion", "supports_high_contrast", "supports_scalable_text"]:
    assert accessibility_flag in manifest.get("accessibility", {}), f"visual manifest missing accessibility flag: {accessibility_flag}"
assert manifest["accessibility"]["color_only_indicators_allowed"] is False
for pack in manifest.get("asset_packs", []):
    assert re.fullmatch(r"sha256:[a-f0-9]{64}", pack.get("content_hash", "")), "visual asset pack content_hash must be content-addressed sha256"
    assert pack.get("status") == "local_native_review_asset", "visual asset pack must be local review evidence, not placeholder status"

asset_fetcher = (ROOT / "tools/visual/phase14_visual_asset_pack_fetch_cli_20260606.ts").read_text(encoding="utf-8")
for phrase in [
    "phase14.visual_asset_pack_fetch.v1",
    "non_canonical_visual_asset_pack_fetch",
    "visual_asset_pack_all_packs_fetched",
    "visual_asset_pack_hashes_verified",
    "asset_pack_claims_canonical_authority",
    "asset_pack_fetch_failed",
    "local-cas://sha256/",
    "computePhase14VisualAssetPackFetchReportHash",
    "reportHash",
]:
    assert phrase in asset_fetcher, f"Phase 14 visual asset pack fetcher missing: {phrase}"

native_icon_atlas = json.loads((ROOT / "content/visual-fixtures/phase14_native_icon_atlas_20260608.json").read_text(encoding="utf-8"))
serialized_icon_atlas = json.dumps(native_icon_atlas)
for phrase in [
    "phase14.native_icon_atlas.v1",
    "LOCAL_NATIVE_ICON_ATLAS_NOT_FINAL_ART",
    "icon_plus_label_plus_tooltip_not_color_only",
    "local_native_review_asset",
    "final_art_approval_required",
]:
    assert phrase in serialized_icon_atlas, f"Phase 14 native icon atlas missing: {phrase}"
assert native_icon_atlas.get("canonicalAuthority") is False, "native icon atlas cannot claim canon authority"
assert native_icon_atlas.get("settlementAuthority") is False, "native icon atlas cannot claim settlement authority"
assert native_icon_atlas.get("finalArtAuthority") is False, "native icon atlas cannot claim final-art authority"
required_icon_concepts = [
    "safe_zone",
    "hostile_zone",
    "hardcore_zone",
    "bounty",
    "contraband",
    "at_risk",
    "secure_storage",
    "corpse_escrow",
    "ghost_guardian",
    "canonical",
    "proposal",
]
atlas_concepts = {icon.get("concept") for icon in native_icon_atlas.get("icons", [])}
for concept in required_icon_concepts:
    assert concept in atlas_concepts, f"Phase 14 native icon atlas missing concept: {concept}"

native_icon_tool = (ROOT / "tools/visual/phase14_native_icon_atlas_cli_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "PHASE14_REQUIRED_ICON_CONCEPTS",
    "computePhase14NativeIconHash",
    "computePhase14NativeIconAtlasReportHash",
    "reportHash",
    "phase14.native_icon_atlas_check.v1",
    "non_canonical_native_icon_atlas_validator",
    "atlas_missing_required_icon_concepts",
    "atlas_claims_final_art_authority",
    "icon_hash_mismatch",
    "icon_registry_key_mismatch",
    "native_icon_atlas_display_rules_verified",
]:
    assert phrase in native_icon_tool, f"Phase 14 native icon atlas validator missing: {phrase}"

icon_registry = (ROOT / "engine/visual-runtime" / f"phase14_icon_registry_{DATE}.gd").read_text(encoding="utf-8")
for phrase in [
    "ATLAS_ENTRIES",
    "icon_atlas_snapshot",
    "phase14.native_icon_registry_snapshot.v1",
    "LOCAL_NATIVE_ICON_REGISTRY_NOT_FINAL_ART",
    "final_art_authority",
    "icon_plus_label_plus_tooltip_not_color_only",
]:
    assert phrase in icon_registry, f"Phase 14 icon registry missing native atlas phrase: {phrase}"

warning_model = (ROOT / "engine/visual-runtime" / f"phase14_warning_visual_model_{DATE}.gd").read_text(encoding="utf-8")
for state in manifest["warning_states"]:
    assert state in warning_model, f"warning visual model missing state from fixture: {state}"
assert "icon_plus_label_plus_text_not_color_only" in warning_model

for name in runtime:
    text = (ROOT / "engine/visual-runtime" / name).read_text(encoding="utf-8")
    assert "class_name" in text, f"{name} missing class_name"

visual_overlay = (ROOT / f"apps/godot-client/project/src/visual/phase14_visual_debug_overlay_{DATE}.gd").read_text(encoding="utf-8")
for phrase in [
    "phase14.godot_theme_resource_report.v1",
    "LOCAL_THEME_RESOURCE_EVIDENCE_NOT_FINAL_ART",
    "theme_asset_pack_not_reviewable",
    "phase14_visual_asset_pack_hash_invalid",
    "is_lower_hex",
    "theme_resource_hash",
    "local_native_review_asset",
    "final_art_approval",
]:
    assert phrase in visual_overlay, f"visual overlay missing theme resource evidence phrase: {phrase}"
for stale in ["to_lower() in \"0123456789abcdef\"", "var normalized := value.strip_edges().to_lower()", "is_upper_hex", "code >= 65", "code <= 70"]:
    assert stale not in visual_overlay, f"visual overlay retains stale hash normalization term: {stale}"

visual_manifest_verifier = (ROOT / "engine/visual-runtime/phase14_visual_manifest_verifier_20260521.gd").read_text(encoding="utf-8")
for phrase in [
    "phase14_visual_asset_pack_hash_invalid",
    "_is_sha256",
    "is_lower_hex",
]:
    assert phrase in visual_manifest_verifier, f"visual manifest verifier missing strict asset hash phrase: {phrase}"
for stale in ["var normalized := value.strip_edges().to_lower()", "is_upper_hex", "code >= 65", "code <= 70"]:
    assert stale not in visual_manifest_verifier, f"visual manifest verifier retains stale hash normalization term: {stale}"

production_surfaces = (ROOT / "apps/godot-client/project/src/visual/phase14_production_ui_surfaces_20260606.gd").read_text(encoding="utf-8")
for phrase in [
    "phase14.production_ui_surfaces.v1",
    "PHASE14_PRESENTATION_SURFACES_NOT_CANONICAL",
    "warning_modal",
    "tactical_hud",
    "map_overlay",
    "character_sheet",
    "inventory_risk_panel",
    "minimap_legend_panel",
    "MinimapLegendSurface",
    "icon_plus_label_plus_text_not_color_only",
    "phase14.minimap_legend_payload.v1",
    "symbol_label_tooltip_not_color_only",
    "hidden_content_omitted",
    "surface_scene_hash",
    "phase14.production_surface_accessibility.v1",
    "labels_roles_focus_order_not_color_only",
    "autowrap_word_smart_labels",
    "semantic_tokens_plus_text",
    "platform_certification",
    "accessibility_hash",
    "final_art_approval",
]:
    assert phrase in production_surfaces, f"Phase 14 production UI surfaces missing: {phrase}"
bootstrap = (ROOT / "apps/godot-client/project/src/bootstrap/Main.gd").read_text(encoding="utf-8")
assert "Phase14ProductionUiSurfaces" in bootstrap, "bootstrap must mount Phase 14 production UI surfaces"

print("Phase 14 validation passed: 11 check groups passed.")
