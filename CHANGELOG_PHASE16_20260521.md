# Abandonware Resurrection Project — Phase 16

- Version: `20260521`
- Phase: `16`
- Status: Phase 16 complete after this bundle is generated
- Next phase: Phase 17 — Editor, Modding, Proposal Builder, and Content Pipeline
- Versioning rule: all Phase 16 artifacts use versioned filenames; no unversioned control docs are overwritten.


## Added

- `DECENTRALIZED_HOSTING_SPEC_PHASE16_20260521.md`
- `HOSTING_SECURITY_MODEL_PHASE16_20260521.md`
- `engine/hosting-runtime/phase16_hosting_session_adapter_20260521.gd`
- host manifest/session checkpoint schemas
- Godot hosting runtime models
- TypeScript hosting/discovery/security scaffolds
- Phase 16 validation tests
- versioned Phase 16 control docs

## Changed

- Project roadmap status advanced from Phase 15 complete / Phase 16 next to Phase 16 complete / Phase 17 next.
- Decentralized hosting is now defined as optional infrastructure and evidence production, not canon authority.
- Phase 21 local implementation now composes host discovery/trust, relay fallback, migration, checkpoint evidence, and validator replay handoff into a single Godot hosting session adapter with deterministic local hashes and unsafe-authority blockers.

## 2026-06-08 - Local Host Abuse And Reputation Rehearsal
- Added a local host abuse/reputation matrix and validator for official high-risk host eligibility, probation standard-only discovery, abuse-report suspension, and governance-moderation ban decisions.
- The validator uses the existing Phase 16 reputation helper and blocks client host-discovery approval, client session settlement, client abuse-report clearance, and production-moderation authority claims.
- Deployed host discovery, live reputation, production moderation, audited validators, privacy/legal review, and live high-risk multiplayer tests remain external.

## Not Changed

- Blockchain canon registry remains the source of truth.
- Hosts cannot finalize XP, loot, NFT transfer, bounty claims, hardcore deaths, governance activation, or ownership.
- Production decentralized hosting, live relay deployment, and audited validator networks remain future work.
