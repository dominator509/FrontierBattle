# CHANGELOG — PHASE 13 VERSION 20260521

## Version Identity
- Versioned filename: `CHANGELOG_PHASE13_20260521.md`
- Current phase status: Phase 13 complete
- Next phase: Phase 14 — Graphics, UI, and Retro Visual Identity

## Added
- Versioned Phase 13 roadmap.
- Versioned Phase 13 source review log.
- Governance specification.
- Expansion proposal format specification.
- Governance proposal schema and fixture.
- Governance contract scaffolds for proposal lifecycle/status/events.
- Proposal-builder TypeScript scaffolds for building, validating, packaging, and consensus previewing proposals.
- Governance runtime/indexer placeholder scaffolds.
- Phase 13 validation script and validation report.
- Versioned control docs.

## Changed
- Region expansion proposals from Phase 12 are now explicitly routed through Phase 13 governance before canon activation.
- Canon activation now has a defined review/vote/timelock/activation lifecycle.
- Proposal-builder previews are explicitly non-canonical.

## 2026-06-08 - Local Proposal Moderation Rehearsal
- Added a local proposal moderation matrix and validator for clean review handoff, duplicate content rejection, protected visual/IP provenance rejection, executable creator payload rejection, authority-claim rejection, and unsafe-content moderation failure.
- The validator preserves non-canonical preview authority and blocks client production-moderation approval, client canonization, and client activation claims.
- Production moderation engines, duplicate detection, legal/IP approval, live governance submission, on-chain activation, and governance audits remain external.

## 2026-06-07 - Local Governance Policy Matrix
- Added a local governance policy matrix and validator for quorum, approval threshold, voting period, timelock, and consensus-preview pass/fail coverage.
- The validator preserves non-canonical preview authority and blocks client activation, client governance-policy mutation, and client settlement claims.
- Audited Governor/Timelock design, production key custody, on-chain activation, legal review, and governance audit remain external.

## Deferred
- Production DAO deployment.
- Final governance token/reputation model.
- Final treasury/reward economics.
- Legal review.
- Audited contracts.
- Live chain deployment.
- Full anti-sybil identity solution.
- Production moderation staffing/processes.
