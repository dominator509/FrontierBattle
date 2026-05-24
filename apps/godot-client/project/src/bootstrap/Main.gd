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

var runtime_context: RuntimeContext
var input_router: InputRouter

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

    GameStateManager.initialize(runtime_context)
    GameStateManager.transition_to(GameStateManager.State.BOOT)
    EngineLogger.info("Bootstrap complete. Awaiting canon sync implementation in later phases.")
