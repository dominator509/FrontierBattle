# COMBAT RESULT FORMAT — VERSION PHASE10_20260521

## Version Identity
- Versioned filename: `COMBAT_RESULT_FORMAT_PHASE10_20260521.md`
- Phase: 10 — Tactical Combat Engine

## Purpose
Define the first blockchain-compatible combat result shape. The result exists so future validators, indexers, and settlement contracts can reason about combat outcomes without trusting raw client claims.

## Result Principles
- Store hashes and IDs, not entire combat transcripts on-chain.
- Keep full command logs off-chain/content-addressed unless dispute or validation requires inspection.
- Do not use the result format as automatic proof of loot, XP, or ownership transfer.
- Treat PvP/high-value outcomes as requiring validator replay or dispute-resistant validation.

## Draft Result Shape
```json
{
  "schema_version": "phase10_20260521",
  "match_id": "dev_match_001",
  "ruleset_id": "dev_square_grid_v0",
  "canon_package_hash": "sha256:...",
  "starting_state_hash": "sha256:...",
  "command_log_hash": "sha256:...",
  "final_state_hash": "sha256:...",
  "winner_team_id": "team_alpha",
  "loser_team_ids": ["team_beta"],
  "unit_outcomes": [],
  "settlement_required": false,
  "loot_eligibility_pending": false,
  "xp_events_pending_validation": [],
  "validation_status": "UNVALIDATED_CLIENT_SUMMARY"
}
```

## Settlement Boundary
A combat result can later feed:
- ranked match records
- tournament results
- PvP reward candidates
- full-loot/corpse systems
- hardcore death systems
- XP/credit proof-of-play candidate emissions

But no result created by an untrusted client should directly mint or transfer assets without validation.
