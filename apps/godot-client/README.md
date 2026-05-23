# Godot Client Setup Notes

## Current Status
This is a Godot 4.x/GDScript-first scaffold. It is not a production client yet.

Open the project at:

```text
apps/godot-client/project/project.godot
```

## Expected Local Tooling
- Godot 4.x editor or headless binary available as `godot`.
- Android/iOS/desktop/web export templates are not configured yet.

## Current Known Load Risks
- `project.godot` registers autoloads under `res://src/core/`, but those scripts are not present in the Phase 21 bundle.
- `src/bootstrap/Main.gd` preloads runtime, canon, cache, simulation, and input scripts that are not present yet.
- Headless smoke tests are deferred to Patch 02.

These are tracked implementation gaps, not production-ready behavior.
