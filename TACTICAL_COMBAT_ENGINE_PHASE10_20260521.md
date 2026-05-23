# TACTICAL COMBAT ENGINE — VERSION PHASE10_20260521

## Version Identity
- Versioned filename: `TACTICAL_COMBAT_ENGINE_PHASE10_20260521.md`
- Phase: 10 — Tactical Combat Engine
- Current phase status after this bundle: Phase 10 complete
- Next phase: Phase 11 — RPG Progression Engine

## Objective
Phase 10 creates the deterministic tactical combat scaffold for the canon-driven universe engine.

The combat engine must be:
- deterministic
- data-driven
- replayable from command logs
- easy to rebalance through manifests/schemas
- compatible with off-chain fast execution
- compatible with validator replay and future on-chain settlement summaries
- isolated from GUI manifests and arbitrary downloaded code

## Combat Authority Model
```text
Client prediction
→ deterministic simulation
→ command log
→ replay/state hash
→ validator/indexer review where required
→ on-chain settlement or record only for meaningful outcomes
```

The client may preview movement and attacks. The client is not trusted as final authority for XP, loot, PvP outcomes, ownership transfers, or economy-sensitive rewards.

## MVP Board Model
Phase 10 uses a square tactical grid for MVP.

Board fields:
- width
- height
- terrain cells
- blocking cells
- occupant map
- coordinate format: `{ "x": int, "y": int }`

Future phases may add hex grids, verticality, cover, elevation, destructible terrain, vehicles, mounts, ships, and multi-tile creatures.

## Deterministic Modules
| Module | Purpose |
|---|---|
| `phase10_combat_types_20260521.gd` | Shared constants and validation helpers. |
| `phase10_tactical_board_20260521.gd` | Board bounds, blockers, unit placement, movement occupancy. |
| `phase10_pathfinder_20260521.gd` | Deterministic BFS pathfinding and movement range. |
| `phase10_targeting_model_20260521.gd` | Range, line-of-sight, and target filtering helpers. |
| `phase10_initiative_tracker_20260521.gd` | Deterministic initiative sorting and turn cursor. |
| `phase10_combat_resolver_20260521.gd` | Basic attack/damage resolution scaffold. |
| `phase10_status_engine_20260521.gd` | Ability/status/buff/debuff hooks. |
| `phase10_death_state_machine_20260521.gd` | Alive/downed/dead state transitions. |
| `phase10_combat_command_log_20260521.gd` | Command log append/hash/replay boundary. |
| `phase10_combat_result_formatter_20260521.gd` | Blockchain-compatible result summary format. |

## Command Types
Phase 10 defines scaffold support for:
- `PLACE_UNIT`
- `MOVE_UNIT`
- `BASIC_ATTACK`
- `APPLY_STATUS`
- `END_TURN`
- `DECLARE_RESULT`

## Initial Attack Formula
Phase 10 uses a deliberately simple placeholder formula:

```text
raw_damage = max(1, attacker.attack - defender.defense)
final_damage = raw_damage after manifest/ruleset hooks
```

This is not final balance. The purpose is deterministic plumbing.

## Death / Downed Model
Phase 10 supports these states:
- `ALIVE`
- `DOWNED`
- `DEAD`
- `REMOVED`

Full corpse escrow, ghost guardian, lootability, hardcore Tombstone logic, and NFT transfer settlement are deferred to later phases. Phase 10 only emits combat result fields needed for those systems to consume later.

## Blockchain-Compatible Result Summary
The combat result should summarize:
- match/session ID
- ruleset ID
- canon package hash
- starting state hash
- command log hash
- final state hash
- winner/loser teams
- unit death/downed records
- settlement-required flag
- loot eligibility flag placeholders
- XP event candidate placeholders
- validation status placeholder

The result is a summary for validation/settlement. It is not a trusted client declaration by itself.

## Balance Rule
Combat must remain data-driven. Manifest/ruleset definitions should eventually own numbers such as damage, ranges, movement budgets, status durations, class modifiers, weapon requirements, PvP legality, and environment modifiers.

## Phase 10 Limits
This scaffold is not production combat. It does not validate in Godot, does not implement multiplayer, does not connect to real chain/indexer services, and does not settle loot or XP.
