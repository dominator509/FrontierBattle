# ON_CHAIN_DATA_SCHEMA.md

## Purpose
Define the Phase 07 on-chain data schema for the canon-driven blockchain universe protocol.

This schema is intentionally compact. The chain stores canonical IDs, hashes, statuses, versions, ownership/title records, proposal records, and events. Large maps, art, audio, dialogue, GUI layouts, and full UDL packages remain off-chain/content-addressed, with authoritative hashes recorded on-chain.

---

# 1. Canonical Principles

## 1.1 Chain as Canon Registry
The blockchain records what officially exists and which manifest/package hashes are canonical.

## 1.2 Content-Addressed Packages
Full content packages are stored off-chain or in content-addressed systems. On-chain records store:
- `manifestHash`
- `contentUri` or CID
- `schemaVersion`
- `rulesetVersion`
- lifecycle status
- parent/relationship identifiers

## 1.3 Append-Only History
Canon is not silently overwritten. Bad or outdated content is paused, deprecated, superseded, or migrated through new records.

---

# 2. Core Canon Record

```text
CanonRecord
├── recordId: bytes32
├── kind: ContentKind
├── parentId: bytes32
├── manifestHash: bytes32
├── contentUri: string
├── schemaVersion: uint64
├── rulesetVersion: uint64
├── status: CanonStatus
├── supersedes: bytes32
├── creator: address
├── createdAt: uint64
└── activatedAt: uint64
```

## Status Values
- `None`
- `Draft`
- `Proposed`
- `Validated`
- `UnderReview`
- `Approved`
- `Timelocked`
- `Active`
- `Paused`
- `Deprecated`
- `Superseded`
- `Rejected`

---

# 3. Content Kinds

Phase 07 supports typed records for:

```text
UniverseRoot
Sector
World
Region
Zone
LandParcel
Structure
Locker
Shop
Vehicle
Mount
Ship
SpeciesDefinition
ClassDefinition
CharacterArchetype
EntityArchetype
ItemDefinition
SkillDefinition
QuestDefinition
LootTable
LawRuleset
BountyRuleset
PvPRuleset
HardcoreRuleset
ArenaRuleset
GuiManifest
ExpansionPack
RulesetVersion
SchemaVersion
GovernanceConfig
```

---

# 4. Universe Hierarchy

```text
UniverseRoot
  Sector
    World / Planet / Realm / Station / Dungeon
      Region
        Zone
          Parcel / Structure / Shop / Locker / Encounter Space
```

Each record can point to a `parentId`. This lets indexers and clients reconstruct the canonical universe tree from chain events.

---

# 5. Definition Records

Definition records describe canon concepts rather than owned instances.

Examples:
- species definitions
- class definitions
- item definitions
- character archetypes
- entity/NPC archetypes
- skills/abilities
- quests/events
- law rulesets
- bounty rulesets
- loot tables
- vehicle/mount/ship definitions

Definitions become official only when their manifest hash is approved and active.

---

# 6. Title Records

Title records are Phase 07 placeholders for future ERC-721/ERC-1155 ownership contracts.

```text
TitleRecord
├── titleId: bytes32
├── kind: TitleKind
├── definitionId: bytes32
├── locationId: bytes32
├── owner: address
├── manifestHash: bytes32
├── transferable: bool
├── atRisk: bool
├── active: bool
├── createdAt: uint64
└── updatedAt: uint64
```

## Title Kinds
- `Character`
- `LandDeed`
- `HomeBase`
- `VehicleTitle`
- `MountTitle`
- `ShipTitle`
- `ShopLicense`
- `LockerVault`
- `RelicTitle`

Full production NFT contracts are deferred. Phase 07 establishes the canonical title model only.

---

# 7. Governance Proposal Records

```text
ProposalRecord
├── proposalId: bytes32
├── targetRecordId: bytes32
├── manifestHash: bytes32
├── proposer: address
├── createdAt: uint64
├── votingStartsAt: uint64
├── votingEndsAt: uint64
├── yesVotes: uint256
├── noVotes: uint256
└── status: CanonStatus
```

The Phase 07 proposal registry is a bootstrap scaffold, not final governance.

---

# 8. What Must Not Be Stored On-Chain By Default

Do not store:
- private keys or seed phrases
- private crash logs
- personal diagnostics
- every animation frame
- every combat click
- large maps/assets/audio
- arbitrary executable creator code
- private chat/log data

---

# 9. Client/Indexer Usage

The indexer rebuilds a fast read model from contract events. The Godot client or future clients read from the indexer/API, then verify package hashes against on-chain records before treating content as canon.

```text
Chain event → indexer read model → manifest resolver → package hash verification → engine runtime
```

The indexer is not canonical. The contracts and approved hashes are canonical.
