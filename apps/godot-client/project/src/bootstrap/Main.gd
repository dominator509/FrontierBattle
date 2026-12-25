extends Node

const EngineLoggerScript = preload("res://src/core/EngineLogger.gd")
const EngineConfigScript = preload("res://src/core/EngineConfig.gd")
const GameStateManagerScript = preload("res://src/core/GameStateManager.gd")
const RuntimeContext = preload("res://src/runtime/RuntimeContext.gd")
const CanonClient = preload("res://src/canon/CanonClient.gd")
const CanonManifestVerifier = preload("res://src/canon/CanonManifestVerifier.gd")
const LocalVerifiedCache = preload("res://src/cache/LocalVerifiedCache.gd")
const DeterministicClock = preload("res://src/simulation/DeterministicClock.gd")
const DeterministicRandom = preload("res://src/simulation/DeterministicRandom.gd")
const DeterministicCommandLog = preload("res://src/simulation/DeterministicCommandLog.gd")
const DeterministicStateHasher = preload("res://src/simulation/DeterministicStateHasher.gd")
const InputRouter = preload("res://src/input/InputRouter.gd")
const Phase09GuiUpdateOverlay = preload("res://src/gui/phase09_gui_update_overlay_20260521.gd")
const Phase10TacticalCombatView = preload("res://src/combat/phase10_tactical_combat_view_20260527.gd")
const Phase11ProgressionView = preload("res://src/rpg/phase11_progression_view_20260527.gd")
const Phase12WorldMapView = preload("res://src/world/phase12_world_map_view_20260527.gd")
const Phase14VisualDebugOverlay = preload("res://src/visual/phase14_visual_debug_overlay_20260521.gd")
const Phase14ProductionUiSurfaces = preload("res://src/visual/phase14_production_ui_surfaces_20260606.gd")
const Phase17CreatorProposalView = preload("res://src/editor/phase17_creator_proposal_view_20260527.gd")
const Phase21GameplayFlowView = preload("res://src/runtime/phase21_gameplay_flow_view_20260605.gd")
const Phase21CanonPackageMirrorLoader = preload("res://src/runtime/Phase21CanonPackageMirrorLoader.gd")
const CampaignOpeningView = preload("res://src/runtime/CampaignOpeningView.gd")

var runtime_context: RuntimeContext
var input_router: InputRouter
var gui_update_overlay: Phase09GuiUpdateOverlay
var tactical_combat_view: Phase10TacticalCombatView
var progression_view: Phase11ProgressionView
var world_map_view: Phase12WorldMapView
var visual_debug_overlay: Phase14VisualDebugOverlay
var phase14_production_ui_surfaces: Phase14ProductionUiSurfaces
var creator_proposal_view: Phase17CreatorProposalView
var phase21_gameplay_flow_view: Phase21GameplayFlowView
var phase21_canon_package_mirror_loader: Phase21CanonPackageMirrorLoader
var phase21_boot_route_smoke: Dictionary = {}
var engine_logger: Node
var engine_config: Node
var game_state_manager: Node

func _ready() -> void:
    preload("res://src/input/UiGamepadBindings.gd").install()
    engine_logger = _autoload_or_new("EngineLogger", EngineLoggerScript)
    engine_config = _autoload_or_new("EngineConfig", EngineConfigScript)
    game_state_manager = _autoload_or_new("GameStateManager", GameStateManagerScript)
    engine_logger.info("Bootstrap starting.")
    engine_config.load_defaults()

    runtime_context = RuntimeContext.new()
    runtime_context.canon_client = CanonClient.new()
    runtime_context.manifest_verifier = CanonManifestVerifier.new()
    runtime_context.local_cache = LocalVerifiedCache.new()
    runtime_context.clock = DeterministicClock.new()
    runtime_context.random = DeterministicRandom.new()
    runtime_context.command_log = DeterministicCommandLog.new()
    runtime_context.state_hasher = DeterministicStateHasher.new()

    input_router = InputRouter.new()
    add_child(input_router)

    gui_update_overlay = Phase09GuiUpdateOverlay.new()
    gui_update_overlay.name = "Phase09GuiUpdateOverlay"
    add_child(gui_update_overlay)

    tactical_combat_view = Phase10TacticalCombatView.new()
    tactical_combat_view.name = "Phase10TacticalCombatView"
    tactical_combat_view.visible = false
    add_child(tactical_combat_view)

    progression_view = Phase11ProgressionView.new()
    progression_view.name = "Phase11ProgressionView"
    progression_view.visible = false
    add_child(progression_view)

    world_map_view = Phase12WorldMapView.new()
    world_map_view.name = "Phase12WorldMapView"
    world_map_view.visible = false
    add_child(world_map_view)

    visual_debug_overlay = Phase14VisualDebugOverlay.new()
    visual_debug_overlay.name = "Phase14VisualDebugOverlay"
    visual_debug_overlay.visible = false
    add_child(visual_debug_overlay)

    phase14_production_ui_surfaces = Phase14ProductionUiSurfaces.new()
    phase14_production_ui_surfaces.name = "Phase14ProductionUiSurfaces"
    phase14_production_ui_surfaces.visible = false
    add_child(phase14_production_ui_surfaces)

    creator_proposal_view = Phase17CreatorProposalView.new()
    creator_proposal_view.name = "Phase17CreatorProposalView"
    creator_proposal_view.visible = false
    add_child(creator_proposal_view)

    phase21_gameplay_flow_view = Phase21GameplayFlowView.new()
    phase21_gameplay_flow_view.name = "Phase21GameplayFlowView"
    phase21_gameplay_flow_view.visible = false
    add_child(phase21_gameplay_flow_view)
    phase21_canon_package_mirror_loader = Phase21CanonPackageMirrorLoader.new()

    game_state_manager.initialize(runtime_context)
    game_state_manager.transition_to(0)
    phase21_boot_route_smoke = build_phase21_boot_route_smoke()
    engine_logger.info("Bootstrap complete. Packaged canon mirror checked; deployed canon sync remains external evidence.")
    if "--verify-packaged-runtime" in OS.get_cmdline_user_args():
        _verify_packaged_runtime()
    elif DisplayServer.get_name() != "headless":
        var opening := CampaignOpeningView.new()
        opening.configure(progression_view)
        add_child(opening)

func _verify_packaged_runtime() -> void:
    var catalog_preview := progression_view.last_character_spec_preview
    if not phase21_boot_route_smoke.get("ok", false):
        push_error("Packaged runtime bootstrap failed: " + str(phase21_boot_route_smoke.get("blockers", [])))
        get_tree().quit(1)
    elif not catalog_preview.get("species_catalog_valid", false) or not catalog_preview.get("class_catalog_valid", false):
        push_error("Packaged runtime RPG catalogs failed: " + str(progression_view.progression_snapshot().get("catalog_load_errors", [])))
        get_tree().quit(1)
    elif progression_view.get_available_species_ids().size() != 18 or progression_view.get_available_class_ids().size() != 8:
        push_error("Packaged runtime did not load the 18 species and 8 starter classes.")
        get_tree().quit(1)
    else:
        print("Packaged runtime verified.")
        get_tree().quit()

func build_phase21_boot_route_smoke() -> Dictionary:
    if not is_instance_valid(phase21_gameplay_flow_view):
        return {
            "schema_version": "phase21.boot_route_export_smoke.v1",
            "authority": "LOCAL_BOOT_ROUTE_EXPORT_SMOKE_NOT_CANONICAL",
            "canonical_authority": false,
            "settlement_authority": false,
            "ok": false,
            "blockers": ["phase21_gameplay_flow_view_not_mounted"]
        }

    var flow_summary: Dictionary = phase21_gameplay_flow_view.run_default_flow()
    var layout_smoke: Dictionary = flow_summary.get("rendered_layout_smoke", {})
    var platform_smoke: Dictionary = flow_summary.get("platform_smoke", {})
    var production_navigation: Dictionary = flow_summary.get("production_navigation", {})
    var production_scene_state: Dictionary = flow_summary.get("production_scene_state", {})
    var production_content_manifest: Dictionary = flow_summary.get("production_content_manifest", {})
    var origin_pipeline: Dictionary = flow_summary.get("origin_production_pipeline", {})
    var settlement_variant_handoffs: Dictionary = flow_summary.get("settlement_variant_handoffs", {})
    var indexer_readiness_handoff: Dictionary = flow_summary.get("indexer_readiness_handoff", {})
    var packaged_canon_mirror: Dictionary = _phase21_packaged_canon_mirror_snapshot()
    var source_project := FileAccess.file_exists("res://project.godot")
    var export_includes_all_resources := false
    if source_project:
        var export_presets_text := FileAccess.get_file_as_string("res://export_presets.cfg")
        export_includes_all_resources = export_presets_text.contains("export_filter=\"all_resources\"")
    var main_scene_wired: bool = ProjectSettings.get_setting("application/run/main_scene") == "res://scenes/bootstrap.tscn"
    var production_sections_export_ready: bool = production_scene_state.get("section_count", 0) == 7 and production_scene_state.get("scrollable_layout") == true
    var production_navigation_export_ready: bool = production_navigation.get("route_order", []).has("settlement") and production_navigation.get("route_order", []).has("variants") and production_navigation.get("route_order", []).has("creator") and production_navigation.get("route_order", []).has("telemetry")
    var settlement_variants_export_ready: bool = settlement_variant_handoffs.get("case_count", 0) == 4 and settlement_variant_handoffs.get("all_non_authoritative") == true
    var scrollable_layout_export_ready: bool = _all_layout_profiles_scrollable(layout_smoke.get("profiles", []))
    var platform_matrix_export_ready: bool = platform_smoke.get("profile_count", 0) >= 4 and platform_smoke.get("all_profiles_ok") == true and platform_smoke.get("all_input_modes_ok") == true and platform_smoke.get("all_safe_areas_ok") == true
    var production_content_export_ready: bool = production_content_manifest.get("ok") == true and production_content_manifest.get("asset_exists") == true
    var packaged_canon_mirror_export_ready: bool = packaged_canon_mirror.get("status") == "passed" and int(packaged_canon_mirror.get("verified_project_resource_mirror_count", 0)) >= 1 and packaged_canon_mirror.get("canonical_authority") == false and packaged_canon_mirror.get("settlement_authority") == false
    var indexer_handoff_export_ready: bool = indexer_readiness_handoff.get("all_required_endpoints_prepared") == true and indexer_readiness_handoff.get("all_responses_non_canonical") == true and indexer_readiness_handoff.get("http_responses_non_canonical") == true and indexer_readiness_handoff.get("canonical_authority") == false and indexer_readiness_handoff.get("settlement_authority") == false
    var origin_pipeline_export_ready: bool = origin_pipeline.get("all_origin_content_ok") == true and int(origin_pipeline.get("starting_area_count", 0)) >= 17 and int(origin_pipeline.get("act_i_quest_count", 0)) >= 16 and int(origin_pipeline.get("local_law_count", 0)) >= 16 and int(origin_pipeline.get("convergence_variant_count", 0)) >= 16 and int(origin_pipeline.get("origin_start_renderer_count", 0)) >= 16 and int(origin_pipeline.get("origin_start_presentation_count", 0)) >= 16
    var checks := [
        "bootstrap_main_scene_loaded",
        "phase21_integrated_flow_mounted",
        "phase21_integrated_flow_default_run",
        "phase21_integrated_layout_smoke_available",
        "phase21_production_navigation_export_ready" if production_navigation_export_ready else "phase21_production_navigation_export_missing",
        "phase21_production_scene_sections_export_ready" if production_sections_export_ready else "phase21_production_scene_sections_export_missing",
        "phase21_settlement_variant_handoffs_export_ready" if settlement_variants_export_ready else "phase21_settlement_variant_handoffs_export_missing",
        "phase21_scrollable_mobile_desktop_web_layout_export_ready" if scrollable_layout_export_ready else "phase21_scrollable_mobile_desktop_web_layout_export_missing",
        "phase21_platform_safe_area_input_matrix_export_ready" if platform_matrix_export_ready else "phase21_platform_safe_area_input_matrix_export_missing",
        "phase21_production_content_manifest_export_ready" if production_content_export_ready else "phase21_production_content_manifest_export_missing",
        "phase21_packaged_canon_mirror_export_ready" if packaged_canon_mirror_export_ready else "phase21_packaged_canon_mirror_export_missing",
        "phase21_origin_pipeline_export_ready" if origin_pipeline_export_ready else "phase21_origin_pipeline_export_missing",
        "phase21_indexer_readiness_handoff_export_ready" if indexer_handoff_export_ready else "phase21_indexer_readiness_handoff_export_missing",
        "godot_main_scene_bootstrap_route_detected" if main_scene_wired else "godot_main_scene_bootstrap_route_missing"
    ]
    var blockers: Array[String] = []
    if flow_summary.get("schema_version") != "phase21.gameplay_flow.v1":
        blockers.append("phase21_flow_schema_missing")
    if flow_summary.get("canonical_authority") != false:
        blockers.append("phase21_flow_claims_canonical_authority")
    if flow_summary.get("settlement_authority") != false:
        blockers.append("phase21_flow_claims_settlement_authority")
    if layout_smoke.get("all_profiles_ok") != true:
        blockers.append("phase21_layout_smoke_not_passing")
    if not production_navigation_export_ready:
        blockers.append("phase21_production_navigation_not_export_ready")
    if not production_sections_export_ready:
        blockers.append("phase21_production_scene_sections_not_export_ready")
    if not settlement_variants_export_ready:
        blockers.append("phase21_settlement_variant_handoffs_not_export_ready")
    if not scrollable_layout_export_ready:
        blockers.append("phase21_scrollable_layout_not_export_ready")
    if not platform_matrix_export_ready:
        blockers.append("phase21_platform_matrix_not_export_ready")
    if not production_content_export_ready:
        blockers.append("phase21_production_content_manifest_not_export_ready")
    if not packaged_canon_mirror_export_ready:
        blockers.append("phase21_packaged_canon_mirror_not_export_ready")
    if not origin_pipeline_export_ready:
        blockers.append("phase21_origin_pipeline_not_export_ready")
    if not indexer_handoff_export_ready:
        blockers.append("phase21_indexer_readiness_handoff_not_export_ready")
    if source_project:
        if export_includes_all_resources:
            checks.append("godot_export_all_resources_filter_detected")
        else:
            blockers.append("godot_export_filter_not_all_resources")
    if not main_scene_wired:
        blockers.append("godot_main_scene_not_bootstrap")

    return {
        "schema_version": "phase21.boot_route_export_smoke.v1",
        "authority": "LOCAL_BOOT_ROUTE_EXPORT_SMOKE_NOT_CANONICAL",
        "canonical_authority": false,
        "settlement_authority": false,
        "main_scene": "res://scenes/bootstrap.tscn",
        "boot_node": name,
        "integrated_flow_node": phase21_gameplay_flow_view.name,
        "integrated_flow_resource": "res://src/runtime/phase21_gameplay_flow_view_20260605.gd",
        "export_filter_all_resources": export_includes_all_resources,
        "main_scene_wired": main_scene_wired,
        "flow_hash": flow_summary.get("flow_hash", ""),
        "production_navigation_hash": production_navigation.get("navigation_hash", ""),
        "production_scene_hash": production_scene_state.get("scene_hash", ""),
        "production_content_manifest_hash": production_content_manifest.get("manifest_hash", ""),
        "packaged_canon_mirror_hash": packaged_canon_mirror.get("mirror_loading_hash", ""),
        "origin_pipeline_hash": origin_pipeline.get("origin_pipeline_hash", ""),
        "origin_resolver_hash": origin_pipeline.get("origin_creation", {}).get("origin_creation_hash", ""),
        "starting_area_content_hashes": origin_pipeline.get("starting_area_hashes", []),
        "act_i_quest_hashes": origin_pipeline.get("act_i_quest_hashes", []),
        "npc_faction_law_hashes": origin_pipeline.get("local_law_hashes", []),
        "convergence_equation_hashes": origin_pipeline.get("convergence_hashes", []),
        "origin_start_renderer_hashes": origin_pipeline.get("origin_start_renderer_hashes", []),
        "origin_start_presentation_hashes": origin_pipeline.get("origin_start_presentation_hashes", []),
        "native_origin_asset_ids": origin_pipeline.get("origin_asset_ids", []),
        "indexer_readiness_handoff_hash": indexer_readiness_handoff.get("handoff_hash", ""),
        "indexer_http_response_validation_hash": indexer_readiness_handoff.get("http_response_validation_hash", ""),
        "production_content_asset_path": production_content_manifest.get("asset_path", ""),
        "packaged_canon_manifest_path": packaged_canon_mirror.get("manifest_path", ""),
        "packaged_canon_package_path": "res://assets/canon/dev_seed_universe_package.json",
        "packaged_canon_mirror_status": packaged_canon_mirror.get("status", ""),
        "packaged_canon_mirror_non_canonical": packaged_canon_mirror.get("canonical_authority") == false,
        "packaged_canon_mirror_non_settlement": packaged_canon_mirror.get("settlement_authority") == false,
        "packaged_canon_verified_resource_count": packaged_canon_mirror.get("verified_project_resource_mirror_count", 0),
        "settlement_variant_matrix_hash": settlement_variant_handoffs.get("matrix_hash", ""),
        "layout_hash": layout_smoke.get("layout_hash", ""),
        "platform_hash": platform_smoke.get("platform_hash", ""),
        "production_navigation_route_count": production_navigation.get("route_order", []).size(),
        "production_scene_section_count": production_scene_state.get("section_count", 0),
        "production_content_manifest_ok": production_content_manifest.get("ok", false),
        "production_content_asset_exists": production_content_manifest.get("asset_exists", false),
        "packaged_canon_mirror_export_ready": packaged_canon_mirror_export_ready,
        "origin_pipeline_ok": origin_pipeline.get("all_origin_content_ok", false),
        "origin_starting_area_count": origin_pipeline.get("starting_area_count", 0),
        "origin_act_i_quest_count": origin_pipeline.get("act_i_quest_count", 0),
        "origin_local_law_count": origin_pipeline.get("local_law_count", 0),
        "origin_convergence_variant_count": origin_pipeline.get("convergence_variant_count", 0),
        "origin_start_renderer_count": origin_pipeline.get("origin_start_renderer_count", 0),
        "origin_start_presentation_count": origin_pipeline.get("origin_start_presentation_count", 0),
        "indexer_readiness_handoff_endpoint_count": indexer_readiness_handoff.get("request_count", 0),
        "indexer_readiness_handoff_non_canonical": indexer_readiness_handoff.get("all_responses_non_canonical", false),
        "indexer_http_responses_non_canonical": indexer_readiness_handoff.get("http_responses_non_canonical", false),
        "settlement_variant_case_count": settlement_variant_handoffs.get("case_count", 0),
        "platform_profile_count": platform_smoke.get("profile_count", 0),
        "platform_safe_areas_ok": platform_smoke.get("all_safe_areas_ok", false),
        "platform_input_modes_ok": platform_smoke.get("all_input_modes_ok", false),
        "scrollable_layout_profiles_ok": scrollable_layout_export_ready,
        "mobile_desktop_web_layout_ok": layout_smoke.get("all_profiles_ok", false),
        "checks": checks,
        "blockers": blockers,
        "ok": blockers.is_empty()
    }

func phase21_boot_route_smoke_snapshot() -> Dictionary:
    if phase21_boot_route_smoke.is_empty():
        phase21_boot_route_smoke = build_phase21_boot_route_smoke()
    return phase21_boot_route_smoke.duplicate(true)

func _phase21_packaged_canon_mirror_snapshot() -> Dictionary:
    if not is_instance_valid(phase21_canon_package_mirror_loader):
        phase21_canon_package_mirror_loader = Phase21CanonPackageMirrorLoader.new()
    return phase21_canon_package_mirror_loader.packaged_dev_seed_snapshot()

func _all_layout_profiles_scrollable(profiles: Array) -> bool:
    if profiles.size() == 0:
        return false
    for profile in profiles:
        if not bool(profile.get("scrollable_layout", false)):
            return false
        if int(profile.get("scroll_content_height", 0)) <= int(profile.get("height", 0)):
            return false
    return true

func _autoload_or_new(node_name: String, script: Script) -> Node:
    if is_inside_tree():
        var existing := get_node_or_null("/root/" + node_name)
        if existing != null:
            return existing
    var created: Node = script.new()
    created.name = node_name
    add_child(created)
    return created
