# SESSION VALIDATION MODEL — PHASE 15 VERSION 20260521

## Version Identity
- Versioned filename: `SESSION_VALIDATION_MODEL_PHASE15_20260521.md`
- Scope: validation, replay, desync, and settlement handoff for Phase 15 networking

## Purpose
Define how network sessions produce verifiable evidence packages without letting clients dictate canonical results.

## Validation Inputs
Every reward-bearing or risk-bearing session should eventually provide:

```text
session_id
session_type
canon_manifest_hash
ruleset_hash
zone_or_arena_id
participant roster
pre_state_hash
command_log_hash
post_state_hash
replay_hash
client_version
validator_version
anti_cheat_score
settlement_intent
```

## Command Acceptance Rules
A command is relay-eligible only if it includes:
- session ID
- participant ID
- character/unit ID
- sequence number
- command type
- payload
- client timestamp
- signature placeholder or auth token placeholder
- previous command/state hash where applicable

The relay should reject commands that are:
- out of sequence beyond allowed tolerance
- not from a session participant
- inconsistent with locked ruleset
- impossible under known action points/range/cooldowns
- submitted after session expiration
- submitted by disconnected participant beyond grace policy
- attempting to bypass risk-warning confirmation

## Validation Modes

| Mode | Use | Validator Behavior |
|---|---|---|
| advisory | local dev / non-reward PvE | log only, no canon settlement |
| standard | normal PvE/co-op | replay sample/checkpoints, settle modest rewards |
| strict | ranked/lootable/hostile/bounty/hardcore | full replay, anti-cheat checks, settlement gating |
| quarantine | suspicious/high-value | delay rewards/transfers pending review |

## Desync Policy
If participant post-state hashes diverge:
1. halt settlement
2. request canonical checkpoint from session service
3. replay from latest valid checkpoint
4. mark offending command range if found
5. resume, forfeit, or invalidate depending on ruleset

## Disconnect Policy
Disconnect handling must be ruleset-specific:
- safe PvE: generous pause/reconnect
- co-op PvE: host/relay pause or AI-safe fallback
- ranked PvP: grace timer then forfeit/surrender policy
- hostile zone: disconnect cannot automatically save character or gear
- hardcore: disconnect cannot bypass death/resurrection windows

## Risk Confirmation Evidence
For high-consequence sessions, the validation package should include evidence that the client displayed and the player accepted:
- lootable zone or match warning
- hardcore/permadeath warning
- bounty target exposure warning
- contraband/illegal-tech warning
- at-risk inventory/equipment list hash
- ruleset version

## Anti-Cheat Handoff
Phase 15 does not implement production anti-cheat. It defines handoff points:
- command timing anomaly data
- impossible movement/action flags
- replay determinism mismatch
- repeated kill/loot patterns
- suspicious disconnects
- duplicate device/session risk placeholder
- reward quarantine flag

## Settlement Recommendations
The session validator may recommend:
- no settlement
- XP/progression settlement
- PvE loot settlement
- PvP result settlement
- corpse/ghost workflow creation
- bounty claim settlement
- hardcore death/resurrection update
- quarantine/review
- invalidation

The protocol/settlement layer makes final canonical changes.
