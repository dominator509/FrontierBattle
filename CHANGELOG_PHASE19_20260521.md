# CHANGELOG — PHASE19_20260521

## Added

- Phase 19 roadmap.
- Test plan covering unit, integration, deterministic, combat, save/load, content, chain, governance, indexer, sync, GUI, multiplayer, security, mobile performance, memory, asset, crash, bug-reporting, anti-cheat, abuse, and fuzz/property tests.
- Security baseline and threat model.
- Performance budget targets with explicit not-yet-measured status.
- Anti-cheat and abuse-case test plan.
- Security checklist and abuse-case matrix.
- Testing/runtime scaffold files.
- Phase 19 validation script.

## Changed

- Roadmap status now marks Phase 19 complete and Phase 20 next.
- Control docs continue versioned-only artifact discipline.

## 2026-05-31 - Anti-Cheat Replay Enforcement

- Added local non-canonical Phase 15 replay enforcement for deterministic command-log/replay hash verification, command legality boundaries, reward quarantine, and replay rejection before settlement handoff.
- Expanded Phase 19 validation markers so anti-cheat coverage requires the replay enforcement layer as well as the integrity review layer.
- Kept production account graph analysis, legal policy, device lab review, deployed validator service execution, and real transport/session enforcement open.

## 2026-06-07 - Minimap Render Telemetry Evidence

- Added `minimap_render_telemetry` as a required local evidence category in the Phase 19 local security evidence package.
- Bound the Phase 18 minimap render telemetry hook to Phase 12 minimap render markers, local diagnostic markers, hidden-content boundaries, and production-upload approval boundaries.
- Added Vitest plus Phase 19/21 validation coverage so marker drift blocks local security evidence packaging and release-manifest security evidence handoff without granting audit, release, canon, or settlement authority.

## 2026-06-07 - Visual Surface Telemetry Evidence

- Added `visual_surface_telemetry` as a required local evidence category in the Phase 19 local security evidence package.
- Bound the Phase 18 visual surface telemetry hook to Phase 14 minimap legend payload markers, final-art boundaries, local diagnostic markers, and production-upload approval boundaries.
- Added Vitest plus Phase 19/21 validation coverage so marker drift or missing visual surface telemetry blocks local security evidence packaging and release-manifest security evidence handoff without granting audit, release, final-art, canon, or settlement authority.

## 2026-06-08 - Host Abuse Reputation Evidence

- Added `host_abuse_reputation_rehearsal` as a required local evidence category in the Phase 19 local security evidence package.
- Bound the Phase 16 host abuse/reputation rehearsal to report-schema, non-canonical authority, required-case, high-risk eligibility, ban, and suspension markers.
- Added Vitest plus Phase 19/21 validation coverage so marker drift blocks local security evidence packaging and release-manifest security evidence handoff without granting moderation, audit, release, canon, or settlement authority.

## 2026-06-08 - Repo Schema Matrix Security Evidence

- Added `repo_schema_fixture_matrix` as a required local evidence category in the Phase 19 local security evidence package.
- Bound the Phase 21 Ajv 2020 schema fixture matrix to all-schema coverage, required phase coverage, and non-canonical/non-settlement authority markers.
- Added Vitest plus Phase 19/21 validation coverage so schema evidence drift blocks local security evidence packaging and release-manifest security evidence handoff without granting audit, release, canon, or settlement authority.

## Not Added

- No production security audit.
- No live penetration testing.
- No Godot runtime profiling.
- No Foundry test execution.
- No mobile device lab results.
- No CI/CD release pipeline.
