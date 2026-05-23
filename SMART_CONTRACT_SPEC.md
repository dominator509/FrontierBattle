# SMART_CONTRACT_SPEC.md

## Phase
PHASE 04 — Tech Stack + Existing Blockchain Stack Decision

## Purpose
Define the first smart-contract architecture for the autonomous blockchain world protocol after selecting the MVP chain stack.

This is a specification only. No smart-contract code has been written or tested in Phase 04.

---

# 1. Selected Contract Stack

```text
Target MVP chain: Base
Development network: Base Sepolia
Language: Solidity
Contract framework: Foundry first
Libraries: OpenZeppelin-style audited libraries where applicable
Pattern: Small modular contracts with clear registry boundaries
Upgrade posture: Conservative; prefer versioned registries + governed replacement over opaque upgrade magic
```

---

# 2. Plain-English Contract Model

The contracts should act like the public rulebook and official registry for the world.

They should answer:
- What world version is active?
- Which maps/regions/items/skills/entities are approved?
- Which content manifests are official?
- Which governance proposals passed?
- Which player-owned assets or permissions are canonical?
- Which PvP/ranked/session outcomes are officially settled?

They should **not** store huge maps, art files, music, animations, crash logs, or every combat click.

---

# 3. Contract Modules

## 3.1 WorldRegistry
Tracks the top-level world deployment.

Fields/concepts:
- `worldId`
- `protocolVersion`
- `activeRuleSetRoot`
- `activeContentManifestRoot`
- `activeGuiManifestRoot`
- `minimumClientVersion`
- `governanceAddress`
- `paused` flag

Responsibilities:
- expose active world metadata
- point clients/indexers to current roots
- emit events when protocol/world roots change
- support emergency pause through governance/guardian rules

## 3.2 SchemaVersionRegistry
Tracks approved schema versions.

Responsibilities:
- register schema IDs
- mark versions active/deprecated
- record compatibility ranges
- emit schema update events

## 3.3 ContentManifestRegistry
Stores approved manifest references.

Fields/concepts:
- `manifestId`
- `contentHash`
- `cid`
- `schemaVersion`
- `contentType`
- `sizeBytes`
- `dependencyRoot`
- `proposalId`
- `activationVersion`
- `status`

Responsibilities:
- register approved content bundles
- support deprecation/replacement
- emit manifest approval/deprecation events

## 3.4 RegionRegistry
Canonical registry for world regions, zones, and chunks.

Responsibilities:
- register region IDs
- map zones/chunks to manifest IDs
- track coordinate bounds
- mark active/deprecated/paused status
- emit region activation events

## 3.5 ItemRegistry
Canonical registry for item definitions.

Responsibilities:
- register approved item definition IDs
- link definition IDs to content manifest records
- store tradeability/ownership policy references
- support balance/version metadata
- emit item activation/deprecation events

## 3.6 EntityArchetypeRegistry
Canonical registry for player/enemy/NPC archetypes.

Responsibilities:
- register entity archetype IDs
- link stat/growth/visual/AI/skill profile manifest references
- mark active/deprecated
- emit archetype events

## 3.7 SkillRegistry
Canonical registry for ability/skill definitions.

Responsibilities:
- register skill IDs
- link skill rules manifests
- track activation/deprecation
- emit skill registry events

## 3.8 QuestEventRegistry
Canonical registry for quests, events, and mission templates.

Responsibilities:
- register quest/event IDs
- link objective/reward/prerequisite manifests
- track active windows
- emit quest/event updates

## 3.9 OwnershipRegistry / Asset Contracts
Tracks player-owned canonical assets where needed.

Possible standards:
- ERC-721 for unique high-value items/characters/land claims
- ERC-1155 for fungible or semi-fungible items
- ERC-20 only if a token/economy is deliberately introduced later

MVP warning: do not launch a tradable token until the legal/economic model is reviewed.

## 3.10 GovernanceProposalManager
Handles proposal lifecycle.

Responsibilities:
- create proposal records
- link proposal to content package CID/hash
- enforce proposal deposit/reputation gate if adopted
- track validation status
- route accepted proposals to governor/timelock
- emit proposal lifecycle events

## 3.11 Governor / Timelock
Uses audited governance patterns where practical.

Responsibilities:
- voting
- quorum
- threshold checks
- timelocked execution
- governed contract calls
- activation of approved world/content changes

## 3.12 SettlementRegistry
Records important validated outcomes.

Use cases:
- ranked PvP match result
- tournament result
- canonical reward claim
- rare item issuance
- challenge completion proof

Should store compact summary:
- session ID
- rules version
- starting state hash
- command log hash or replay CID
- participants
- validator/signature proof
- result hash
- reward/settlement reference

Do not store full replays on-chain by default.

---

# 4. Access Control Model

## MVP/Testnet
- deployer/admin for local and testnet only
- explicit roles for registry manager, pauser, governance executor
- no irreversible mainnet trust assumptions

## Early Mainnet
- multisig-controlled roles
- timelock for non-emergency changes
- emergency pause guardian with limited powers
- public events for all changes

## Mature Governance
- Governor controls normal upgrades/registrations
- timelock enforces delay
- emergency guardian can pause but not steal assets or rewrite world state
- proposal validation required before activation

---

# 5. Data Rules

## Store Compact Data On-Chain
Examples:
- IDs
- hashes
- CIDs
- version numbers
- proposal states
- ownership records
- settlement hashes

## Keep Heavy Data Off-Chain
Examples:
- full maps
- sprites
- music
- localization
- dialogue
- editor projects
- crash logs
- raw replays

## All Off-Chain Canonical Content Needs On-Chain Verification
A content bundle is only canonical if its hash/CID/manifest record is approved by the protocol.

---

# 6. Event Requirements

Every meaningful state change should emit an event for indexers.

Required event families:
- WorldUpdated
- SchemaVersionRegistered
- ManifestApproved
- ManifestDeprecated
- RegionActivated
- ItemDefinitionActivated
- EntityArchetypeActivated
- SkillActivated
- QuestEventActivated
- ProposalCreated
- ProposalValidated
- ProposalQueued
- ProposalExecuted
- EmergencyPaused
- EmergencyUnpaused
- SettlementRecorded
- AssetMinted/Burned/Transferred where relevant

---

# 7. Client/Indexer Interaction

```text
Contract event -> indexer -> normalized DB -> API response -> Godot client -> hash/signature verification -> local cache
```

The client should store:
- contract addresses
- chain ID
- latest verified block number
- manifest hashes
- schema versions
- content version

The client should reject:
- unknown chain ID
- unsupported protocol version
- stale minimum client version
- manifest hash mismatch
- invalid signature
- unsupported schema version

---

# 8. Upgrade Strategy

Prefer:
- versioned registries
- append-only history
- deprecate/replace records rather than deleting
- explicit migration manifests
- timelocked contract replacements if needed

Avoid for MVP:
- complicated proxy trees
- mutable hidden state
- arbitrary admin rewrite powers
- contracts that cannot be indexed/rebuilt cleanly

---

# 9. Security Requirements

Before mainnet:
- unit tests for all access controls
- fuzz/property tests for registry invariants
- tests for duplicate IDs and invalid hashes
- tests for governance/timelock flow
- tests for emergency pause limits
- tests for settlement replay/duplicate claims
- static analysis
- dependency review
- external audit for mainnet contracts

Private data rule:
- never put private keys, seed phrases, crash logs, auth tokens, or private user telemetry on-chain.

---

# 10. MVP Contract Deployment Order

1. Deploy mock/local test contracts.
2. Implement `WorldRegistry` and `ContentManifestRegistry` first.
3. Add `SchemaVersionRegistry`.
4. Add region/item/entity/skill registries.
5. Add basic proposal manager.
6. Add governor/timelock on testnet.
7. Add settlement registry only after deterministic replay format exists.
8. Deploy to Base Sepolia.
9. Run indexer against Base Sepolia.
10. Connect Godot client to read-only verified state.
11. Do not deploy mainnet until tests, audit, and governance policy are ready.

---

# 11. Validation Commands for Codex Later

These are expected future commands, not run in Phase 04.

```bash
# Contract setup
forge build
forge test
forge coverage
slither .

# Local chain smoke test
anvil
forge script script/DeployLocal.s.sol --rpc-url http://127.0.0.1:8545 --broadcast

# Testnet dry run
forge script script/DeployBaseSepolia.s.sol --rpc-url $BASE_SEPOLIA_RPC_URL --private-key $DEPLOYER_PRIVATE_KEY --broadcast --verify

# Indexer/API tests
pnpm install
pnpm test
pnpm indexer:dev
pnpm api:dev
```

---

# 12. Current Phase 04 Limitations

- No contracts were written.
- No contracts were compiled.
- No contracts were deployed.
- No gas measurements were taken.
- No security audit was performed.
- No indexer was implemented.
- No wallet flow was tested.

All implementation and validation move to Phase 05+.
