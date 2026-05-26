# Godot Client Setup Notes

## Current Status
This is a Godot 4.x/GDScript-first scaffold. It is not a production client yet.

Open the project at:

```text
apps/godot-client/project/project.godot
```

## Expected Local Tooling
- Godot 4.x editor or headless binary available as `godot`.
- Android/iOS/desktop/web export profiles are scaffolded in `project/export_presets.cfg`, but export templates, signing credentials, and platform export execution are not configured yet.

## Current Known Load Risks
- `project.godot` now loads the bootstrap scene in headless mode.
- `src/bootstrap/Main.gd` preloads runtime, canon, manifest verification, cache, deterministic simulation, command-log, state-hash, and input scripts.
- `tests/PhaseScaffoldTestRunner.gd` provides scaffold-level headless checks for authority boundaries, deterministic clock/RNG behavior, state hashing, command-log replay hashing, local manifest verification, broadened combat/RPG evidence flows, world/runtime sync and cache repair boundaries, hosting fallback/migration boundaries, telemetry privacy runtime behavior, and network replay/desync evidence.

These are tracked implementation gaps, not production-ready behavior.

## Local Checks

```text
npm run test:godot:phase
npm run build:godot:headless
npm run test:exports
```
