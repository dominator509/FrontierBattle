# PERFORMANCE BUDGET — PHASE19_20260521

## Purpose
Define target performance budgets for the MVP direction. These are **targets, not proven measurements**.

Do not claim any budget is met until measured on representative devices, networks, builds, content packages, and hosting conditions.

## Performance Principles

1. Mobile frame pacing matters more than visual excess.
2. Determinism matters more than animation flourish for settlement-relevant simulation.
3. Local cache improves performance but never becomes canonical truth.
4. Indexer/API improves read speed but never becomes canonical truth.
5. Chunk streaming must protect memory and battery.
6. High-value session validation may add latency, but should be clear to the player.

## Target Budgets

| Area | Target | Measurement Status |
|---|---:|---|
| Mobile frame pacing | stable 30 FPS minimum target; 60 FPS preferred where feasible | not measured |
| Input response | tactical command feedback under 100 ms locally | not measured |
| Combat replay determinism | same input produces same hash 100% of tested cases | scaffold validation only |
| Initial boot to menu | under 10 seconds target on mid-tier mobile | not measured |
| Region/chunk visible transition | under 2 seconds target after cached manifest | not measured |
| Local cache rebuild | safe rebuild after stale/mismatched state | scaffold validation only |
| Memory use | device-tier budget required before production | not measured |
| Asset loading | missing/wrong hash must fail safe | scaffold validation only |
| Multiplayer latency | playable target under 150 ms RTT for normal sessions | not measured |
| Strict validation settlement | may be delayed; must show clear pending state | design only |
| Blockchain sync | fast enough for client state display through indexer mirror | not measured |
| Telemetry upload | non-blocking, retrying, offline-safe | scaffold only |

## Hot Paths To Profile Later

- chunk streaming and tile metadata loading
- tactical board rendering
- pathfinding and line-of-sight
- command-log hashing
- combat replay validation
- GUI warning overlays
- asset/package hash verification
- indexer diff application
- network reconnect and resync
- telemetry queue redaction/upload

## Performance Failure Modes

- stutter from loading too many chunks
- memory leak from unreleased assets
- network waits blocking input
- blockchain/indexer calls blocking UI
- excessive telemetry capture during crash loops
- creator package too large for mobile
- GUI manifest update causing layout/render stalls

## Production Requirements Deferred

- Godot profiler pass
- mobile device matrix
- web export performance review
- desktop performance review
- network simulation/load testing
- memory-leak testing
- asset compression strategy
- CI performance baselines
- frame-time regression gates
