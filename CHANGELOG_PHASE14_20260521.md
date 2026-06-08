# CHANGELOG — PHASE 14 VERSION 20260521

## Version Identity
- Versioned filename: `CHANGELOG_PHASE14_20260521.md`
- Current phase status: Phase 14 complete
- Next phase: Phase 15 — PvE/PvP/multiplayer networking

## Added
- Added `PHASE_14_ROADMAP_PHASE14_20260521.md`.
- Added `PHASE_14_SOURCE_REVIEW_LOG_PHASE14_20260521.md`.
- Added `VISUAL_IDENTITY_SYSTEM_PHASE14_20260521.md`.
- Added `UI_LAYOUT_SYSTEM_PHASE14_20260521.md`.
- Added `ART_ASSET_STYLE_GUIDE_PHASE14_20260521.md`.
- Added visual style manifest schema and dev fixture.
- Added GDScript visual runtime scaffolds for tokens, theme manifest loading, warning visuals, tactical board visuals, universe-map visuals, accessibility settings, icon registry, avatar preview, visual manifest verification, and debug overlay.
- Added Phase 14 validation tests.
- Added Phase 21 follow-up local evidence for the roadmap-backed production UI surface set, including warning modal, tactical HUD, map overlay, character sheet, inventory risk panel, and minimap legend panel surfaces.
- Added `phase14.minimap_legend_payload.v1` to bind Phase 12 minimap render/legend hashes into non-final-art visual surface evidence without hidden-content reveal, canon authority, or settlement authority.
- Added Phase 21 follow-up localization wiring for the minimap legend production surface through repo en_US/es_ES/fr_FR catalogs and `Phase21RepoLocalization`.
- Added Phase 21 follow-up `phase14.production_surface_accessibility.v1` metadata for production-style UI surfaces, covering screen-reader labels, semantic roles, controller focus order, scaled text, high contrast, and non-certification authority boundaries.
- Added Phase 21 follow-up local native icon atlas coverage with `phase14_native_icon_atlas_20260608.json`, `phase14_native_icon_atlas_cli_20260608.ts`, `npm run visual:native-icon-atlas`, and `icon_atlas_snapshot()` in the Godot icon registry.

## Updated Through Versioned Docs Only
- Added `ROADMAP_STATUS_PHASE14_20260521.md`.
- Added `DECISIONS_PHASE14_20260521.md`.
- Added `GAPS_FOR_CODEX_PHASE14_20260521.md`.
- Added `BUILD_ROADMAP_PHASE14_20260521.md`.

## Validation
- Phase 13 regression validation passed.
- Phase 14 validation passed.

## Not Completed
- Final production art.
- Externally approved final icon pack.
- Final platform-approved UI scenes.
- Final animation/audio/brand package.
- Godot editor/runtime validation.
- Full accessibility certification.
- Production platform compliance review.
