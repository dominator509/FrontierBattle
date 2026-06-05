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
const Phase17CreatorProposalView = preload("res://src/editor/phase17_creator_proposal_view_20260527.gd")
const Phase21GameplayFlowView = preload("res://src/runtime/phase21_gameplay_flow_view_20260605.gd")

var runtime_context: RuntimeContext
var input_router: InputRouter
var gui_update_overlay: Phase09GuiUpdateOverlay
var tactical_combat_view: Phase10TacticalCombatView
var progression_view: Phase11ProgressionView
var world_map_view: Phase12WorldMapView
var visual_debug_overlay: Phase14VisualDebugOverlay
var creator_proposal_view: Phase17CreatorProposalView
var phase21_gameplay_flow_view: Phase21GameplayFlowView
var phase21_boot_route_smoke: Dictionary = {}
var engine_logger: Node
var engine_config: Node
var game_state_manager: Node

func _ready() -> void:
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

    creator_proposal_view = Phase17CreatorProposalView.new()
    creator_proposal_view.name = "Phase17CreatorProposalView"
    creator_proposal_view.visible = false
    add_child(creator_proposal_view)

    phase21_gameplay_flow_view = Phase21GameplayFlowView.new()
    phase21_gameplay_flow_view.name = "Phase21GameplayFlowView"
    phase21_gameplay_flow_view.visible = false
    add_child(phase21_gameplay_flow_view)

    game_state_manager.initialize(runtime_context)
    game_state_manager.transition_to(0)
    phase21_boot_route_smoke = build_phase21_boot_route_smoke()
    engine_logger.info("Bootstrap complete. Awaiting canon sync implementation in later phases.")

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
    var export_presets_text := FileAccess.get_file_as_string("res://export_presets.cfg")
    var project_text := FileAccess.get_file_as_string("res://project.godot")
    var export_includes_all_resources: bool = export_presets_text.contains("export_filter=\"all_resources\"")
    var main_scene_wired: bool = project_text.contains("run/main_scene=\"res://scenes/bootstrap.tscn\"")
    var checks := [
        "bootstrap_main_scene_loaded",
        "phase21_integrated_flow_mounted",
        "phase21_integrated_flow_default_run",
        "phase21_integrated_layout_smoke_available",
        "godot_export_all_resources_filter_detected" if export_includes_all_resources else "godot_export_all_resources_filter_missing",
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
    if not export_includes_all_resources:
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
        "layout_hash": layout_smoke.get("layout_hash", ""),
        "mobile_desktop_web_layout_ok": layout_smoke.get("all_profiles_ok", false),
        "checks": checks,
        "blockers": blockers,
        "ok": blockers.is_empty()
    }

func phase21_boot_route_smoke_snapshot() -> Dictionary:
    if phase21_boot_route_smoke.is_empty():
        phase21_boot_route_smoke = build_phase21_boot_route_smoke()
    return phase21_boot_route_smoke.duplicate(true)

func _autoload_or_new(node_name: String, script: Script) -> Node:
    if is_inside_tree():
        var existing := get_node_or_null("/root/" + node_name)
        if existing != null:
            return existing
    var created: Node = script.new()
    created.name = node_name
    add_child(created)
    return created
