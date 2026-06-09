# GAPS FOR CODEX â€” PHASE 09 VERSION 20260521

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this phase file is retained for historical context and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize items with executable local gates in the active Phase 21 backlog.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- This phase’s status was reconfirmed in the current codebase; local executable progress remains tied to active Phase 21 evidence tasks.
- New internal blockers were not introduced; historical claims remain historical.
- External evidence blockers unchanged: production infra, live services, credentials, audit/signing, and platform approvals.


## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: Godot manifest loader/verifier/update-service smoke, GUI warning overlay, deterministic platform capability snapshots and manifest support reports, deterministic integrated-scene localization catalog, production content manifest checks, focus-chain/touch-target/layout smoke, high-risk warning UX, repo-level localization catalog/bundle validation, TypeScript/indexer GUI manifest metadata and package-hash status endpoint wiring, Phase 14 minimap legend production-surface localization wiring across en_US/es_ES/fr_FR, Phase 14 production-surface accessibility metadata for screen-reader labels/controller focus/scaled text/high contrast, and local Ed25519 fixture signature verification for GUI/content/visual manifest trusted records.
- Still internally fillable: additional localization/signature fixture coverage only when new GUI/content/visual manifest families are added by the roadmap.
- External evidence required: chain/deployed trust roots, approved UI/art/content, signed/platform-approved exports, and platform accessibility review.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE09_20260521.md`
- Created: 2026-05-21
- Current phase status: Phase 09 complete
- Next phase: Phase 10 â€” Tactical Combat Engine

## Verified Here
- Phase 09 files use versioned filenames.
- GUI update docs prohibit arbitrary executable-code self-updates.
- GUI manifest fixture and schema include presentation-only security boundaries.
- Static Phase 09 validation script passed.
- Status update 2026-05-27 reconciliation pass: Godot headless validation now loads the Phase 09 manifest loader, verifier, capability detector, warning model, and dependency-injected update service.
- Status update 2026-06-06 platform capability pass: `engine/gui-runtime/phase09_platform_capability_detector_20260521.gd` now emits deterministic `phase09.platform_capability_snapshot.v1` and `phase09.platform_manifest_support.v1` reports for desktop/web/mobile profiles, blocks unsafe manifest authority claims, and declares `CLIENT_PLATFORM_CAPABILITY_DETECTION_NOT_CERTIFICATION`.

## Remaining Gaps

### Gap: Godot runtime/editor validation not performed
- Status update 2026-06-06: Godot headless runtime validation loads and executes Phase 09 manifest loading, manifest verification, platform capability detection, warning modeling, update-service decisions, and GUI overlay state transitions.
- Remaining work: real Godot editor/manual QA and platform-specific device/store review remain external.
- Priority: Phase 09 follow-up / Codex.

### Gap: TypeScript/indexer integration not connected to GUI manifest flow
- Status update 2026-06-07: `indexer/api/phase09_gui_manifest_status_endpoint_20260607.ts` now exposes `phase09.gui_manifest_status.v1` at `/phase09/gui-manifest/status` for GUI manifest metadata, package hash, local trusted-record status, and deterministic status hashes.
- Status update 2026-06-07: the Phase 08 TypeScript service runtime and HTTP server mount the route; the HTTP provider derives local status from the Phase 21 manifest-trust bundle.
- Remaining work: deployed chain/indexer trust-root records, production key custody, hosted indexer deployment, platform approval, and audit evidence remain external.
- Priority: Phase 10+ infrastructure.

### Gap: Real signed manifest verification not implemented
- Status update 2026-05-27: `engine/gui-runtime/phase09_gui_manifest_verifier_20260521.gd` now performs deterministic local SHA-256 manifest hash verification and rejects mismatched expected hashes.
- Status update 2026-06-06: `content/manifest-trust/phase21_manifest_trust_bundle_20260606.json` and `tools/manifest-trust/phase21_manifest_trust_bundle_20260606.ts` now verify local non-production Ed25519 fixture signatures for GUI/content/visual/canon trusted records and reject payload/signature drift.
- Remaining work: production signed manifest verification against deployed chain/indexer trust-root records, production key custody, platform approval, and audit evidence.
- Priority: Before production client sync.

### Gap: Production UI scenes not built
- Status update 2026-05-26: `apps/godot-client/project/src/gui/phase09_gui_update_overlay_20260521.gd` now builds a real Godot `Control` with warning panel, title/body/status labels, action buttons, sync-status handling, update-required state, repair-required state, content-unavailable state, and offline-limited mode. `Main.gd` mounts it during bootstrap and the headless Godot phase runner covers the state transitions.
- Status update 2026-06-07 accessibility metadata pass: the Phase 14 production-style UI surfaces now emit deterministic local screen-reader labels, semantic roles, controller focus order, scaled-text policy, high-contrast policy, and non-certification authority boundaries.
- Remaining work: visual polish, final art direction, platform-specific layout review, real-device accessibility review, and platform certification remain external.
- Priority: GUI implementation phase.

### Gap: Localization pipeline not implemented
- Status update 2026-06-06: repo-level localization catalog and locale-bundle validation now cover required Phase 09/10/11/12/14/17/21 visible UI strings across en_US/es_ES/fr_FR with deterministic hashes and client non-canonical authority.
- Status update 2026-06-07 production surface localization pass: the Phase 14 minimap legend production surface now has required catalog keys and Godot runtime lookup through `Phase21RepoLocalization`.
- Remaining work: professional translation review, real-device text fitting, platform accessibility certification, and localization QA approval remain external evidence.
- Priority: Before public alpha.

### Gap: Accessibility QA not performed
- Status update 2026-06-07: local accessibility metadata checks now cover the Phase 14 production surface set with screen-reader labels, semantic roles, controller focus order, scaled-text policy, high-contrast policy, and color-only-indicator rejection.
- Remaining work: real-device accessibility QA, assistive-technology testing, platform accessibility certification, and store/platform review remain external evidence.
- Priority: Before release.

### Gap: Combat not implemented
- Why: Phase 10 owns tactical combat.
- Recommended action: Begin Phase 10 with versioned roadmap.
- Priority: Phase 10.
