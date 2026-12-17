extends RefCounted
## Keep Web navigation guarded between an atomic checkpoint rename and the
## Web filesystem's successful durable sync. Native checkpoint IO is unchanged.

# Godot 4.6's Web bridge can observe the module-local filesystem sync. Do not
# issue an extra sync from the game: it competes with the engine's writes.
# If the selected Web template changes, keep the guard rather than incorrectly
# treating a checkpoint as durable. No game data crosses the JS bridge.
const MARK_PENDING := """
(() => {
  const key = Symbol.for('frontierbattle.campaignCheckpointGuard');
  const host = typeof Module === 'object' && Module ? Module : globalThis;
  if (!host[key]) {
    let generation = 0;
    let guarded = false;
    let inFlight = null;
    let warned = false;
    const guard = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    const warn = () => {
      if (!warned) console.warn('FrontierBattle: browser checkpoint durability is unavailable.');
      warned = true;
    };
    const compatible = typeof GodotFS !== 'undefined' &&
      typeof GodotFS.sync === 'function' && typeof GodotFS.is_persistent === 'function';
    if (compatible) {
      const sync = GodotFS.sync.bind(GodotFS);
      GodotFS.sync = (...args) => {
        if (inFlight) return inFlight;
        // An engine sync started before installation cannot confirm the new
        // checkpoint. Don't treat an already syncing no-op as completion.
        if (GodotFS._syncing) return sync(...args);
        const started = generation;
        inFlight = sync(...args).then(error => {
          if (!error && guarded && started === generation && GodotFS.is_persistent()) {
            guarded = false;
            warned = false;
            globalThis.removeEventListener('beforeunload', guard);
          } else if (error) {
            warn();
          }
          return error;
        }).finally(() => { inFlight = null; });
        return inFlight;
      };
    }
    host[key] = () => {
      generation++;
      if (!guarded) {
        guarded = true;
        globalThis.addEventListener('beforeunload', guard);
      }
      if (!compatible || !GodotFS.is_persistent()) warn();
    };
  }
  host[key]();
})();
"""

static func mark_pending() -> void:
	if OS.has_feature("web"):
		JavaScriptBridge.eval(MARK_PENDING, false)
