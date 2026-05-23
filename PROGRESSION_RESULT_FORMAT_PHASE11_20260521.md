# PROGRESSION RESULT FORMAT — VERSION PHASE11_20260521

## Version Identity
- Versioned filename: `PROGRESSION_RESULT_FORMAT_PHASE11_20260521.md`
- Phase: 11 — RPG Progression Engine
- Current phase status after this bundle: Phase 11 complete
- Next phase: Phase 12 — Large World + Map System

## Purpose
Define a blockchain-compatible RPG progression result summary that can be produced by the engine, replayed or reviewed by validators/indexers, and later settled or recorded when the outcome is canonical.

## Design Rule
```text
Progression result summaries are evidence packages, not automatic truth.
```

A progression result may include XP candidates, level-up candidates, skill unlock candidates, quest progress candidates, reputation deltas, and build hashes. Whether those changes become authoritative depends on authority classification and validation.

## Required Fields
- `schema_version`
- `phase`
- `ruleset_version`
- `character_id`
- `source_event_type`
- `source_event_hash`
- `authority_classification`
- `before_state_hash`
- `after_state_hash_candidate`
- `xp_delta_candidate`
- `level_before`
- `level_after_candidate`
- `skill_unlock_candidates`
- `stat_delta_candidates`
- `quest_delta_candidates`
- `reputation_delta_candidates`
- `equipment_legality_summary`
- `anti_cheat_flags`
- `result_hash`

## Authority Classification
Allowed values:
- `local_only`
- `session_verified`
- `hybrid`
- `canonical_on_chain`

## Hash Boundary
The result hash should bind:
- source combat/result hash or quest/event hash
- before progression state hash
- candidate after-state hash
- ruleset version
- character ID
- authority class

The hash is not a substitute for validation. It is a stable reference for audit, replay, indexer review, and future settlement.

## Settlement Boundary
The format may support future settlement, but Phase 11 does not settle:
- XP on-chain
- credits
- NFT items
- loot transfers
- marketplace listings
- corpse/ghost outcomes
- ranked ladder changes
- land/shop/business rights
- hardcore Tombstone status

Those require later validator, economy, governance, contract, and anti-cheat phases.
