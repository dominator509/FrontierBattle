# BLOCKCHAIN_WORLD_PROTOCOL.md

## Phase
PHASE 03 — New Engine + Blockchain World Vision

## Purpose
Define the chain-agnostic product vision for the autonomous blockchain world protocol. This phase does not select a blockchain. Chain selection and current ecosystem comparison are required in Phase 04.

## Plain-English Summary
The blockchain world protocol is the official record of the shared world. It decides what regions, items, rules, manifests, permissions, expansions, and governance results are canonical. The engine reads this verified state and displays it. The engine does not make up official world truth locally.

---

# 1. Core Principle

```text
The blockchain world protocol is the canonical source of truth.
The engine is a client that reads, verifies, caches, simulates, renders, and submits allowed changes.
```

---

# 2. Protocol Goals

The protocol should support:
- persistent world records
- approved region/zone/chunk registries
- item definition registry
- actor/entity archetype registry
- skill/ability registry
- quest/event registry
- rule-set versioning
- schema versioning
- signed/content-addressed manifests
- ownership/permission records
- expansion proposals
- governance voting
- activation of approved content
- rollback/emergency guardrails where practical
- fast indexed client reads
- mobile-friendly wallet/account UX
- low-cost frequent updates where required
- security maturity

---

# 3. Chain-Agnostic Architecture

```text
Smart Contracts / Programs
  store canonical registries, governance, ownership, manifest roots, protocol versions
        ↓ events
Indexer / Event Processor
  builds fast queryable state, snapshots, diffs, client APIs
        ↓ verified responses
Game Clients / Engine
  verify manifests, load world state, simulate gameplay, submit signed actions
        ↓ optional tools
Editor / Proposal Builder
  creates content packages and governance proposal payloads
```

---

# 4. Canonical On-Chain Data Candidates

Likely on-chain/protocol-canonical records:
- world ID and protocol version
- active rule-set versions
- schema version registry
- region registry
- zone registry
- chunk/map manifest registry
- item definition registry
- actor/entity archetype registry
- skill/ability registry
- quest/event registry
- content manifest hashes
- GUI manifest hashes where relevant
- ownership/permission records
- governance proposal records
- voting records/results
- expansion activation records
- treasury/reward records if adopted
- ranked/tournament settlement summaries if adopted

---

# 5. Off-Chain / Content-Addressed Data Candidates

Large data should usually be off-chain or content-addressed, with the chain holding authoritative hashes/manifests.

Examples:
- large map files
- art assets
- animation sheets
- sound/music
- localization text bundles
- cinematic files
- editor project files
- large quest text packs
- GUI icons/layout bundles

Recommended content-addressed record:
- content hash/CID
- file size
- media type
- schema version
- dependency list
- creator/proposer
- approval proposal ID
- activation version
- deprecation/replacement pointer if needed

---

# 6. Protocol Registries

## 6.1 World Registry
Tracks the active world deployment:
- world ID
- protocol version
- governance config
- active rule-set root
- active content manifest root
- active GUI manifest root
- minimum client version

## 6.2 Region/Zone/Chunk Registry
Tracks approved world spaces:
- IDs and parent relationships
- coordinate bounds
- manifest references
- active/deprecated/paused status
- proposal approval reference

## 6.3 Item Registry
Tracks approved item definitions:
- item definition ID
- item category/tags
- manifest reference
- tradeability/ownership policy
- balance version
- activation status

## 6.4 Entity/Actor Registry
Tracks approved actor archetypes:
- archetype ID
- role tags
- stat/growth profile reference
- allowed equipment/skills
- AI profile reference
- visual manifest reference

## 6.5 Skill/Ability Registry
Tracks approved skills:
- skill ID
- rules payload reference
- cost/cooldown/targeting metadata
- balance version
- activation status

## 6.6 Quest/Event Registry
Tracks approved quest/event templates:
- quest/event ID
- prerequisite rules
- objective definitions
- reward classifications
- activation windows
- manifest references

## 6.7 Governance Registry
Tracks proposals, votes, outcomes, and activation records.

---

# 7. Governance Model Vision

Phase 03 does not finalize governance mechanics, but the protocol must support:
- proposal creation
- content package hash/reference
- validation status
- discussion/review period
- voting period
- quorum threshold
- approval threshold
- rejection reason
- activation delay
- emergency pause
- rollback/deprecation path
- anti-spam/anti-sybil controls

Possible controls to evaluate later:
- proposal deposits
- reputation requirements
- token voting
- delegated voting
- council/multisig guardrails
- quadratic voting where appropriate
- fraud/copyright reporting
- staged rollout

Full design deferred to Phase 13.

---

# 8. State Update Policy

## 8.1 Frequent Moment-to-Moment Gameplay
Do not put every animation frame, movement preview, UI click, or basic combat frame on-chain.

Reason:
- expensive
- slow
- bad mobile UX
- unnecessary for deterministic simulation

## 8.2 Settlement / Canonical Events
Use protocol settlement for:
- ownership changes
- rare/tradable rewards
- governance votes
- approved expansions
- ranked PvP/tournament outcomes, if adopted
- world-changing quest milestones
- content activation/deprecation

## 8.3 Hybrid Validation
For PvE/PvP sessions, a practical model is:
- local/off-chain fast simulation
- command log and state hash
- validator/indexer/replay checks
- on-chain settlement only for important result summaries

---

# 9. Client Sync Model

The client should:
1. Read current protocol version/checkpoint.
2. Fetch approved manifest roots.
3. Fetch indexed world state snapshot/diff.
4. Verify hashes/signatures/schema versions.
5. Update local verified cache.
6. Load content into engine runtime.
7. Warn if stale/incompatible.
8. Submit allowed signed actions through wallet/protocol adapter.

The local cache is not canonical.

---

# 10. Indexer / Read API Requirements

A fast game client needs an indexer.

Indexer responsibilities:
- consume chain events
- materialize world registries
- build region/zone/chunk views
- expose account/player state queries
- expose content manifest lookups
- produce diffs since checkpoint
- serve cache rebuild snapshots
- validate references where possible
- expose replay/settlement data where relevant

Indexer risk:
- centralized indexers can lie or go down.

Mitigation:
- clients verify critical records against chain proofs or direct chain reads where practical
- support multiple indexers later
- keep indexer rebuildable from chain events

---

# 11. Security and Abuse Principles

- Do not trust clients for canonical state.
- Require manifest hash verification.
- Require schema validation before activation.
- Add governance proposal validation and moderation.
- Add anti-spam controls for proposals.
- Add emergency pause for malicious content.
- Avoid unbounded on-chain storage growth.
- Avoid arbitrary executable content updates.
- Keep wallet signing explicit and understandable.
- Do not put private crash logs or personal diagnostics on-chain.

---

# 12. Chain Selection Deferred to Phase 04

Phase 04 must evaluate current realistic candidates, including:
- Solana
- Base
- Arbitrum
- Optimism
- Polygon ecosystem options
- Sui
- Aptos
- Avalanche/Subnets
- Starknet
- Immutable gaming ecosystem options
- Cosmos/appchain route only if justified
- other strong current gaming-friendly options if relevant

Phase 04 must produce:
- `TECH_STACK_DECISION.md`
- `BLOCKCHAIN_DECISION_REPORT.md`
- `SMART_CONTRACT_SPEC.md`

No final chain choice is made in Phase 03.

---

# 13. Phase 03 Protocol Decision
The protocol will be designed as a chain-agnostic canonical world layer with on-chain registries, governance, content manifest approvals, ownership/permission records, and settlement for important outcomes. Large assets and heavy map data should be content-addressed/off-chain with authoritative hashes and manifests recorded on-chain.
