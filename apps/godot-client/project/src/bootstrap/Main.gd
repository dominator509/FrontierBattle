extends Node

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

var runtime_context: RuntimeContext
var input_router: InputRouter
var gui_update_overlay: Phase09GuiUpdateOverlay
var tactical_combat_view: Phase10TacticalCombatView
var progression_view: Phase11ProgressionView
var world_map_view: Phase12WorldMapView
var visual_debug_overlay: Phase14VisualDebugOverlay
var creator_proposal_view: Phase17CreatorProposalView

func _ready() -> void:
    EngineLogger.info("Bootstrap starting.")
    EngineConfig.load_defaults()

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

    GameStateManager.initialize(runtime_context)
    GameStateManager.transition_to(GameStateManager.State.BOOT)
    EngineLogger.info("Bootstrap complete. Awaiting canon sync implementation in later phases.")
