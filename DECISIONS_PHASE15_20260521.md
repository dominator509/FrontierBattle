# DECISIONS — PHASE 15 VERSION 20260521

## Version Identity
- Versioned filename: `DECISIONS_PHASE15_20260521.md`
- Current phase status: Phase 15 complete
- Next phase: Phase 16 — Decentralized / autonomous hosting model

## Phase 15 Decisions

1. Network sessions are evidence containers, not canonical truth.
2. Clients may predict and submit commands but cannot authoritatively decide XP, loot, item ownership, arena results, corpse states, bounty claims, or hardcore death outcomes.
3. PvP and economy-sensitive outcomes require strict validation before settlement.
4. Lootable arena matches, hostile-zone PvP, bounty-pursuit sessions, and hardcore sessions require risk-warning confirmation evidence.
5. The command relay should preserve deterministic command order and produce replayable logs.
6. Desyncs must halt or quarantine settlement until replay validation succeeds.
7. Mobile disconnects require ruleset-specific grace/forfeit policies, but disconnects cannot bypass hostile, lootable, bounty, or hardcore consequences.
8. Matchmaking must account for session type, level band, power band, risk mode, region/latency, ruleset version, and eligibility.
9. The network layer submits settlement intents; it does not directly mint, transfer, or canonize outcomes.
10. Phase 16 is reserved for decentralized/autonomous hosting, host migration, player/community nodes, and trust assumptions beyond ordinary relay/validator networking.
