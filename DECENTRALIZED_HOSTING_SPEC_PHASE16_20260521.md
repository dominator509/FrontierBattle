# Abandonware Resurrection Project — Phase 16

- Version: `20260521`
- Phase: `16`
- Status: Phase 16 complete after this bundle is generated
- Next phase: Phase 17 — Editor, Modding, Proposal Builder, and Content Pipeline
- Versioning rule: all Phase 16 artifacts use versioned filenames; no unversioned control docs are overwritten.


# Decentralized / Autonomous Hosting Spec

## Core Principle

The hosting system is a facilitation layer, not the universe authority.

```text
Blockchain canon registry + approved manifest hashes = canonical truth.
Host nodes = availability, relay, session execution, replay capture, and evidence production.
Validators/indexers = review and mirror layers.
Clients = prediction and user interaction.
```

A host may coordinate a battle, realm instance, lobby, co-op session, or community zone, but it cannot unilaterally decide ownership, XP, loot, corpse state, bounty outcomes, hardcore death, governance activation, or canonical content.

## Hosting Tiers

| Tier | Purpose | Canon Authority? | Recommended Phase |
|---|---|---:|---|
| Local Offline / Solo | local testing, solo PvE, disconnected play | No | MVP support |
| Official Lightweight Host | stable relay/session host operated by project/team | No | MVP |
| Dedicated Community Host | guild/community-run relay or realm host | No | Advanced |
| Player-Hosted Session | small co-op/PvP or private realm session | No | Advanced / opt-in |
| Validator-Attached Host | host paired with validation services | No; validation still separate | Advanced |
| Fully Autonomous Mesh | future peer/community network | No direct canon authority | Long-term |

## MVP Hosting Model

MVP should use a conservative hybrid model:

```text
Godot clients
→ official lightweight relay/session host
→ deterministic command logs
→ replay/result submission
→ validator/indexer review
→ chain settlement only for meaningful outcomes
```

MVP requirements:

- server/relay accepts signed session intents
- clients submit deterministic commands
- host records ordered command log
- host emits session evidence package
- validation service can replay or inspect results
- high-risk settlement uses delayed finality/review where needed
- host cannot mint rewards, transfer NFTs, or finalize canonical state by itself

## Advanced Decentralized Hosting

Advanced hosting can add:

- community host registry
- host node reputation
- host capability manifests
- player-hosted private sessions
- guild-hosted realms
- region-specific host pools
- host migration between compatible nodes
- relay fallback
- content-availability mirrors
- validator staking/reputation, after legal/security design

These features must remain opt-in until production-grade security and moderation exist.

## Long-Term Future

Long-term hosting may include:

- autonomous host mesh
- decentralized storage pinning markets
- community-operated validator networks
- multi-region community-hosted shards
- governance-managed host allowlists/reputation
- zero-knowledge or fraud-proof style validation for selected deterministic results
- credible neutral infrastructure for official universe availability

These are not MVP promises.

## Host Node Roles

| Role | Function | Risk |
|---|---|---|
| Discovery Node | publishes available sessions and host metadata | spam/sybil |
| Relay Node | forwards signed commands/messages | ordering/tampering/availability |
| Session Host | maintains live session state and command order | desync/cheat/collusion |
| Content Mirror | serves content-addressed packages | stale/missing/malicious content |
| Replay Archive | stores replay/evidence packages | tamper/loss/privacy |
| Validator Service | reviews deterministic replays/results | cartel/centralization |

## Host Trust Policy

Hosts are scored by:

- identity and signing key
- software build hash
- supported protocol version
- uptime
- replay availability
- dispute history
- desync frequency
- validator agreement rate
- abuse reports
- governance moderation state

Possible trust states:

```text
unknown
experimental
trusted_for_low_risk
trusted_for_standard_sessions
trusted_for_high_risk_with_review
suspended
deprecated
```

## Host Migration

Host migration is required for mobile instability and community-hosted uptime.

Migration flow:

```text
1. Active host publishes latest signed session checkpoint.
2. Clients confirm checkpoint hash.
3. Candidate host verifies protocol version, content manifests, ruleset, and command log.
4. Clients reconnect to candidate host.
5. Session resumes from checkpoint.
6. Replay/evidence package records migration event.
```

Host migration must not erase dispute evidence.

## Relay Fallback

If a host fails:

- clients attempt reconnect
- session enters paused/suspended state
- fallback relay attempts recovery
- if recovery fails, session becomes review-required
- high-risk outcomes do not settle automatically

## Content Availability

Content packages are content-addressed and verified before use.

Hosts may mirror:

- approved manifests
- map chunks
- GUI/visual manifests
- rules packages
- replay evidence
- session checkpoints

A host serving incorrect content is rejected if hashes do not match canonical records.

## Offline-First Boundary

Offline play can support:

- solo practice
- local test maps
- draft characters
- private non-canonical scenarios
- cached approved content viewing

Offline play cannot finalize:

- tradeable rewards
- XP progression
- NFT ownership changes
- canonical quest outcomes
- bounty claims
- hardcore deaths
- lootable PvP outcomes
- governance/canon activation

## Abuse and Griefing Controls

Required controls:

- signed session intents
- explicit risk gates
- host reputation scoring
- host ban/suspension state
- replay availability requirements
- delayed settlement for high-value outcomes
- rate limits and spam protection
- identity/wallet risk scoring
- kill-trading and collusion detection hooks
- no surprise full-loot session entry
- no invisible host-rule changes mid-session

## Moderation Limits

Decentralized hosting does not eliminate moderation needs. Community hosts may create abusive, illegal, or malicious content/session behavior. Canonical universe integration must still require approved manifests, governance, validation, and abuse controls.

## Anti-Cheat Limits

Decentralized hosting does not solve anti-cheat by itself. It can improve availability and community control, but high-value outcomes still require deterministic replay, validator review, reputation, delayed settlement, and suspiciousness scoring.

## Settlement Boundary

Hosts may submit evidence. They cannot settle canon.

Settlement path:

```text
host/session evidence
→ replay validation
→ anti-cheat/economy checks
→ dispute window if needed
→ settlement intent
→ chain/indexer record where allowed
```
