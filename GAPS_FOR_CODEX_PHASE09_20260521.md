# GAPS FOR CODEX — PHASE 09 VERSION 20260521

## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: Godot manifest loader/verifier/update-service smoke, GUI warning overlay, deterministic integrated-scene localization catalog, production content manifest checks, focus-chain/touch-target/layout smoke, high-risk warning UX, repo-level localization catalog/bundle validation, and local Ed25519 fixture signature verification for GUI/content/visual manifest trusted records.
- Still internally fillable: additional localization/signature fixture coverage only when new GUI/content/visual manifest families are added by the roadmap.
- External evidence required: chain/deployed trust roots, approved UI/art/content, signed/platform-approved exports, and platform accessibility review.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE09_20260521.md`
- Created: 2026-05-21
- Current phase status: Phase 09 complete
- Next phase: Phase 10 — Tactical Combat Engine

## Verified Here
- Phase 09 files use versioned filenames.
- GUI update docs prohibit arbitrary executable-code self-updates.
- GUI manifest fixture and schema include presentation-only security boundaries.
- Static Phase 09 validation script passed.
- Status update 2026-05-27 reconciliation pass: Godot headless validation now loads the Phase 09 manifest loader, verifier, capability detector, warning model, and dependency-injected update service.

## Remaining Gaps

### Gap: Godot runtime/editor validation not performed
- Why: No Godot editor/runtime execution was performed here.
- Recommended action: Open project in Godot 4.x, attach/load the Phase 09 GDScript scaffolds, and fix syntax/API issues.
- Priority: Phase 09 follow-up / Codex.

### Gap: TypeScript/indexer integration not connected to GUI manifest flow
- Why: Phase 08 sync API scaffold is not compiled or connected to a real backend.
- Recommended action: Define API endpoint for GUI manifest metadata and package hash status after TypeScript project setup.
- Priority: Phase 10+ infrastructure.

### Gap: Real signed manifest verification not implemented
- Status update 2026-05-27: `engine/gui-runtime/phase09_gui_manifest_verifier_20260521.gd` now performs deterministic local SHA-256 manifest hash verification and rejects mismatched expected hashes.
- Status update 2026-06-06: `content/manifest-trust/phase21_manifest_trust_bundle_20260606.json` and `tools/manifest-trust/phase21_manifest_trust_bundle_20260606.ts` now verify local non-production Ed25519 fixture signatures for GUI/content/visual/canon trusted records and reject payload/signature drift.
- Remaining work: production signed manifest verification against deployed chain/indexer trust-root records, production key custody, platform approval, and audit evidence.
- Priority: Before production client sync.

### Gap: Production UI scenes not built
- Status update 2026-05-26: `apps/godot-client/project/src/gui/phase09_gui_update_overlay_20260521.gd` now builds a real Godot `Control` with warning panel, title/body/status labels, action buttons, sync-status handling, update-required state, repair-required state, content-unavailable state, and offline-limited mode. `Main.gd` mounts it during bootstrap and the headless Godot phase runner covers the state transitions.
- Remaining work: visual polish, final art direction, localization assets, accessibility QA, controller navigation, and platform-specific layout review.
- Priority: GUI implementation phase.

### Gap: Localization pipeline not implemented
- Why: Phase 09 fixture only includes inline localization placeholders.
- Recommended action: Add localization asset pipeline and validation.
- Priority: Before public alpha.

### Gap: Accessibility QA not performed
- Why: Static docs/scaffolds only.
- Recommended action: Add font scaling, contrast, controller navigation, screen reader strategy, and platform accessibility checks.
- Priority: Before release.

### Gap: Combat not implemented
- Why: Phase 10 owns tactical combat.
- Recommended action: Begin Phase 10 with versioned roadmap.
- Priority: Phase 10.
