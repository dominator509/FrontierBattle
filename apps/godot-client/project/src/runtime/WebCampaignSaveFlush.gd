extends RefCounted
## Web FileAccess commits to the in-memory filesystem first. Flush its mounted
## IndexedDB filesystem after a successful atomic checkpoint rename.

# Godot 4.6 Web's module-local eval exposes the same sync implementation as
# the engine's periodic flush. Keep this adapter in one place and feature-test
# it so a future template change guards pending navigation rather than silently
# claiming a durable save. No game data is passed into the JavaScript bridge.
const REQUEST_FLUSH := """
(() => {
  const key = Symbol.for('frontierbattle.campaignCheckpointFlush');
  const host = typeof Module === 'object' && Module ? Module : globalThis;
  if (!host[key]) {
    let dirty = 0;
    let committed = 0;
    let scheduled = false;
    let guarded = false;
    let warned = false;
    const guard = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    const warn = () => {
      if (!warned) console.warn('FrontierBattle: browser checkpoint durability is unavailable.');
      warned = true;
    };
    const compatible = typeof GodotFS !== 'undefined' && typeof GodotOS !== 'undefined' &&
      typeof GodotFS.sync === 'function' && typeof GodotFS.is_persistent === 'function';
    if (compatible) {
      // Serialize both our requests and Godot's own periodic requests. The
      // stock implementation drops an overlapping call, which may have
      // requested a newer checkpoint than the in-flight transaction saw.
      const nativeSync = GodotFS.sync.bind(GodotFS);
      let tail = Promise.resolve();
      const flush = async () => {
        // The first hook can be installed during a stock in-flight flush.
        while (GodotFS._syncing) await new Promise(resolve => setTimeout(resolve, 16));
        return nativeSync();
      };
      GodotFS.sync = () => {
        const next = tail.then(flush, flush);
        tail = next.catch(() => {});
        return next;
      };
    }
    const pump = async () => {
      if (!compatible || !GodotFS.is_persistent()) {
        scheduled = false;
        warn();
        return;
      }
      const generation = dirty;
      try {
        const pending = GodotFS.sync();
        GodotOS._fs_sync_promise = pending;
        if (await pending) throw new Error('IndexedDB sync failed');
        committed = generation;
        warned = false;
      } catch (_) {
        scheduled = false;
        warn();
        // Keep navigation guarded. A subsequent save can retry the flush.
        return;
      }
      if (committed !== dirty) {
        queueMicrotask(pump);
      } else {
        scheduled = false;
        guarded = false;
        globalThis.removeEventListener('beforeunload', guard);
      }
    };
    host[key] = () => {
      dirty++;
      if (!guarded) {
        guarded = true;
        globalThis.addEventListener('beforeunload', guard);
      }
      if (!scheduled) {
        scheduled = true;
        queueMicrotask(pump);
      }
    };
  }
  host[key]();
})();
"""

static func request() -> void:
	if OS.has_feature("web"):
		JavaScriptBridge.eval(REQUEST_FLUSH, false)
