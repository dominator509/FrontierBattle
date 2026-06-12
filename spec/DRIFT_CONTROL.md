---
title: "FrontierBattle Drift Control Retrofit"
version: 0.1.1-frontierbattle
source_bundle: baseline-v1-retrofit
trinity_version: 0.1.1
status: adopted-additively
---

# Drift Control

The trinity principle is: don't drift, don't freeze, don't fixate.

For FrontierBattle, drift control is additive and subordinate to the existing Phase 21 source of truth. The active canonical controls remain:

- `SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md`
- `GAPS_FOR_CODEX_PHASE21_20260521.md`
- `ROADMAP_STATUS_PHASE21_20260521.md`
- `BUILD_ROADMAP_PHASE21_20260521.md`
- `CHANGELOG_PHASE21_20260521.md`

## Retrofit Rule

New retrofit artifacts may clarify workflow, inventory, and handoff state, but they must not replace roadmap-backed coding work or claim canon, settlement, production, signing, audit, legal, privacy, security, or platform approval authority.

## Working Stack

- Bidirectional anchoring: new work cites the roadmap/spec/gap file it implements.
- Deterministic context: `docs/ai/*` and `spec/PROJECT_STATE.md` provide concise agent context.
- Machine checks: `npm run retrofit:validate` verifies the retrofit overlay.
- Decision trail: Phase-specific `DECISIONS*.md` files remain the current decision log; future retrofit-specific decisions may be appended to this overlay or a later ledger if needed.
- Bounded authority: client, indexer, validator preview, and local evidence remain non-canonical unless chain/external evidence proves otherwise.

