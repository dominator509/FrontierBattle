# NETWORKING MODEL — PHASE 15 VERSION 20260521

## Version Identity
- Versioned filename: `NETWORKING_MODEL_PHASE15_20260521.md`
- Current phase status: Phase 15 complete when paired with validation report
- Next phase: Phase 16 — Decentralized / autonomous hosting model

## Current Objective
Define the multiplayer networking model for PvE, co-op, PvP, lootable arenas, hostile zones, bounties, hardcore consequences, replay validation, and settlement handoff while preserving the existing canon-driven architecture.

## Non-Negotiable Networking Rules

### 1. Never Trust the Client
Clients may predict, render, submit commands, display warnings, and cache verified state. Clients may not authoritatively decide XP, loot, item ownership, PvP kills, corpse access, hardcore death, bounty payouts, arena victory, or chain settlement.

### 2. Determinism First, Authority Where Needed
Tactical simulation should remain deterministic where practical. PvP and economy-sensitive outcomes require validation by trusted server/validator infrastructure before settlement.

### 3. Blockchain Is Settlement, Not Every Packet
The blockchain records canonical ownership, approved manifest hashes, canon events, and final settlement where meaningful. It does not carry every movement, animation, targeting preview, packet, or attack frame.

### 4. Network Sessions Are Non-Canonical Until Settled
A session state, lobby state, command relay log, or replay package is evidence, not canon. Canon changes only through validator/protocol-recognized settlement.

### 5. Risk Requires Explicit Warning
Lootable PvP, hostile zones, hardcore zones, illegal-tech enforcement, bounty exposure, and lootable arena matches must display Phase 09/14-compatible warnings before session commitment.

## Session Types

| Session Type | Authority Model | Canon Impact | Notes |
|---|---|---|---|
| Solo PvE Local | local deterministic + later validation for rewards | low to moderate | Good for offline-like play and testing; reward settlement still needs anti-farm checks. |
| Solo PvE Online | server-assisted validation | moderate | Better for reward integrity and bot resistance. |
| Co-op PvE | command relay + host/session validator | moderate | Shared rewards, party state, and encounter replay require validation. |
| Friendly PvP | deterministic relay + optional validation | low to moderate | No loot loss unless ruleset says so. |
| Ranked PvP | authoritative validation required | high | Rating, ladder, XP, or competitive results require strong validation. |
| Lootable Arena | authoritative validation + escrow/settlement handoff | high | Both players consent to at-risk gear rules before match. Not gambling/wagering language. |
| Hostile Zone PvP | authoritative event validation + corpse/ghost hooks | high | Death may create corpse escrow and ghost guardian flow. |
| Bounty Pursuit | law/bounty validator + PvP permission check | high | Normal PvE safety may have bounty exception where local law allows. |
| Hardcore Realm/Zone | authoritative validation + death/tombstone handoff | very high | 45-minute resurrection/death-window logic belongs to validator/settlement systems. |
| Local Dev Test | deterministic local fixtures only | none | Cannot mint, settle, or modify canon. |

## Networking Layers

```text
Godot Client
  → Input router / risk warnings / prediction
  → Network session client
  → Command relay client
  → Desync detector
  → Replay/result formatter
  → Validator/API submission
  → Settlement pipeline handoff

Relay / Session Services
  → lobby + invite code
  → matchmaking
  → command relay
  → session clock/cursor
  → reconnect state
  → command log persistence
  → replay package assembly

Validator / Integrity Services
  → manifest/ruleset verification
  → deterministic replay
  → anti-cheat/anomaly scoring
  → reward/loot/XP eligibility
  → corpse/ghost/hardcore/bounty/arena validation
  → settlement recommendation

Protocol / Chain
  → canonical ownership/canon records
  → approved manifest hashes
  → settlement events
  → title/item/character/deed registries
```

## Session Lifecycle

```text
1. Discover or create session.
2. Verify canon package, zone rules, GUI warning requirements, visual risk state, and protocol/ruleset version.
3. Display required risk warning if session is lootable, hostile, hardcore, bounty-enabled, or contraband-sensitive.
4. Players/party members confirm session terms.
5. Session locks ruleset parameters and stores pre-match state hashes.
6. Relay accepts signed player commands.
7. Clients simulate deterministically and receive authoritative corrections when needed.
8. Desync detector compares command/replay/state hashes.
9. Session ends or checkpoint submits result package.
10. Validator replays command log and checks anti-cheat/rules/reward eligibility.
11. Settlement pipeline records meaningful canonical outcomes where approved.
```

## Lobby, Party, Invite, and Matchmaking

### Lobby Model
A lobby is a pre-session container. It is not canonical and may be discarded. It stores:
- lobby ID
- owner/host candidate
- session type
- required manifest/ruleset versions
- party slots
- invite code, if private
- entry warnings required
- ready confirmations
- preflight compatibility checks

### Party Model
A party is a temporary gameplay grouping. It may reference characters, wallets, or accounts, but the party object itself is not canon unless a future system records guild/faction/party history.

### Invite Codes
Invite codes are temporary, revocable session discovery tokens. They do not grant ownership, bypass level requirements, bypass risk confirmations, or bypass zone law.

### Matchmaking Rules
Matchmaking should consider:
- session type
- character level band
- party size
- combat power budget
- ruleset version
- region/latency
- risk mode
- bounty/hardcore eligibility
- item legality
- ranked/normalized/open format

## PvE Model
PvE can support local and online modes, but reward-bearing PvE should eventually be validated. For MVP scaffolding:
- local test sessions produce evidence packages only
- normal PvE can use validator-reviewed summaries
- high-value drops should use delayed or quarantined settlement
- bot-like farming patterns must be monitored later by anti-cheat systems

## PvP Model
PvP outcomes are higher risk. They should require:
- locked ruleset version
- session-side command relay
- pre-match state hash
- deterministic command log
- replay/state hash
- validator replay
- anti-cheat/anomaly score
- settlement recommendation

Lootable arena and hostile-zone PvP must never be framed as wagering/gambling. They are consensual match/zone rules where at-risk equipment may become claimable through validated gameplay outcome.

## Reconnect and Mobile Network Instability
Phase 15 assumes mobile networks are unstable. Sessions should support:
- short disconnect grace period
- command cursor resume
- state snapshot recovery
- deterministic resync from latest checkpoint
- surrender/forfeit rules by session type
- hostile-zone disconnect rules that cannot be exploited to avoid death/loot risk
- server-side timeout policy

## Latency Handling
Use:
- local input prediction for safe previews
- command buffering for deterministic turns
- turn timers for PvP
- server timestamps/cursors for ordering
- rollback/resim only where deterministic and safe
- explicit desync warnings when hashes diverge

## Desync Detection
Each significant turn/checkpoint should produce:
- command log hash
- ruleset hash
- manifest hash
- pre-state hash
- post-state hash
- participant cursor

If hashes diverge:
- pause or soft-lock session depending on mode
- request resync snapshot
- flag replay for review
- prevent settlement until validated

## Settlement Handoff
Networking submits evidence packages to the validator/settlement pipeline. It does not directly mint or transfer assets.

Settlement targets may include:
- XP/progression evidence
- PvE loot drop evidence
- PvP kill evidence
- corpse creation evidence
- ghost guardian state evidence
- bounty claim evidence
- lootable arena outcome evidence
- hardcore death/resurrection evidence
- reputation/law consequence evidence

## Phase 16 Boundary
Phase 15 defines normal client/server/relay/validator networking. It does not solve decentralized hosting, player-hosted nodes, host migration, or autonomous hosting consensus. Those are Phase 16 topics.
