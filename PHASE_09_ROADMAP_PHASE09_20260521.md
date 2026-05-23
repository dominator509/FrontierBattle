# PHASE 09 ROADMAP — VERSION 20260521

## Version Identity
- Versioned filename: `PHASE_09_ROADMAP_PHASE09_20260521.md`
- Created: 2026-05-21
- Current phase: Phase 09 — Automatic GUI Update System
- Prior completed phase: Phase 08 — World Sync and Update System
- Next phase after completion: Phase 10 — Tactical Combat Engine
- File policy: Phase 09 generates versioned files only. No unversioned control files are overwritten.

## Current Objective
Design and scaffold a safe, manifest-driven GUI update system so Godot and future platform clients can update presentation, warnings, layout data, text, icons, localization references, and content views from approved manifests without accepting arbitrary executable-code self-updates.

## Source Review Requirement
Before execution, read the updated Markdown source files supplied for the project and treat the Phase 08 versioned control docs as the current status baseline. The source review must be recorded in `PHASE_09_SOURCE_REVIEW_LOG_PHASE09_20260521.md`.

## Phase 09 Scope
Included:
- versioned GUI update system design document
- versioned GUI manifest schema
- versioned development GUI manifest fixture
- versioned Godot/GDScript GUI runtime scaffolds
- warning taxonomy for sync/update/high-consequence states
- platform capability detection model
- offline cached GUI definition model
- stale GUI/client warning model
- manifest verification and compatibility rules
- static validation tests
- versioned Phase 09 control/status docs

Deferred:
- production Godot editor validation
- real scene rendering
- app-store update workflow implementation
- production localization pipeline
- production icon/art asset pipeline
- real wallet/RPC integration
- combat implementation
- PvP/loot/arena logic implementation
- final accessibility QA
- signed remote manifest infrastructure

## Non-Negotiable Rules
1. GUI updates are data/layout/text/asset/config updates only.
2. Mobile clients must not execute arbitrary downloaded code as a self-update.
3. Executable client updates require platform-approved release channels.
4. GUI manifests are non-canonical unless hash-approved by the universe/canon protocol.
5. Indexer and local caches are rebuildable mirrors, not canonical authority.
6. High-consequence warnings must be explicit, readable, and hard to bypass accidentally.
7. All Phase 09 outputs must use versioned filenames.

## Execution Tasks
- [x] Read updated project Markdown sources.
- [x] Create this versioned Phase 09 roadmap.
- [x] Create `GUI_UPDATE_SYSTEM_PHASE09_20260521.md`.
- [x] Create GUI manifest schema and development fixture.
- [x] Create GDScript scaffold files for manifest verification, loading, capability checks, warnings, and update service.
- [x] Create static validation tests.
- [x] Create versioned control docs reflecting Phase 09 completion and Phase 10 next.
- [x] Package all Phase 09 outputs into a versioned archive.

## Completion Criteria
Phase 09 is complete only if:
- all generated files are versioned;
- no unversioned control file is overwritten;
- validation checks pass;
- output docs state Phase 09 complete and Phase 10 next;
- output docs do not claim production runtime validation that was not performed;
- GUI update rules explicitly prohibit arbitrary executable-code self-updates.
