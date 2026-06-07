# CHANGELOG — PHASE 09 VERSION 20260521

## Version Identity
- Versioned filename: `CHANGELOG_PHASE09_20260521.md`
- Created: 2026-05-21
- Current phase status: Phase 09 complete
- Next phase: Phase 10 — Tactical Combat Engine

## Added
- Versioned Phase 09 roadmap.
- Versioned source review log for updated Markdown source files.
- Versioned `GUI_UPDATE_SYSTEM` design document.
- Versioned GUI manifest JSON schema.
- Versioned development GUI manifest fixture.
- Versioned GDScript scaffolds for manifest verification, manifest loading, GUI update decisions, warning modeling, platform capability detection, and a placeholder warning overlay.
- Versioned Phase 09 validation script and validation report.
- Versioned Phase 09 roadmap/status/control documents.

## Changed
- No unversioned control files were overwritten.
- Phase 09 output policy uses versioned filenames only.

## 2026-06-07 - Repo Localization Surface Coverage

- Added repo-level localization coverage for the Phase 14 minimap legend production surface through `phase14_production_surfaces`.
- Added en_US/es_ES/fr_FR strings for minimap legend title, symbol, selected-cell, tooltip, and preview-authority labels.
- Wired the Godot Phase 14 production UI surface controller to `Phase21RepoLocalization` while keeping localization client-side and non-canonical.

## 2026-06-07 - Production Surface Accessibility Metadata

- Added deterministic local accessibility metadata for the Phase 14 production UI surface set, including screen-reader labels, semantic roles, controller focus order, scaled-text policy, and high-contrast policy.
- Extended Godot validation so warning modal, tactical HUD, map overlay, character sheet, inventory risk, and minimap legend production-style surfaces expose local accessibility metadata without claiming platform certification.

## 2026-06-07 - GUI Manifest Status API

- Added a read-only TypeScript indexer endpoint at `/phase09/gui-manifest/status` for GUI manifest metadata, package hash, local trusted-record status, and deterministic status hashes.
- Mounted the route in the existing indexer service runtime and HTTP server while keeping GUI manifests presentation-only and non-canonical.

## Not Changed
- No combat engine implementation.
- No production GUI rendering implementation.
- No executable self-update mechanism.
- No smart-contract changes.
- No indexer production runtime changes.

## Validation
Static validation was performed by `tests/run_phase09_tests_20260521.py`.
