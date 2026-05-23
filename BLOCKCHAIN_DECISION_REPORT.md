# BLOCKCHAIN_DECISION_REPORT.md

## Phase
PHASE 04 — Tech Stack + Existing Blockchain Stack Decision

## Purpose
Compare realistic existing blockchain options and select the best practical stack for an autonomous blockchain-governed tactical/RPG world.

This report is deliberately practical. It does not assume that “fully on-chain everything” is the best design.

---

# 1. Decision Summary

## Final Recommended Chain Stack

```text
MVP blockchain: Base
Development network: Base Sepolia
Production target: Base mainnet, after audits and staged testing
Smart contracts: Solidity
Contract framework: Foundry first; Hardhat optional
Core libraries: OpenZeppelin-style Governor, Timelock, AccessControl, ERC-721/ERC-1155/ERC-20 patterns where appropriate
Indexer/read API: TypeScript event indexer + PostgreSQL + verified manifest resolver
Content storage: IPFS-compatible CIDs plus redundant mirrors; on-chain hashes/manifests remain authoritative
Governance: Hybrid bootstrap governance -> on-chain Governor/Timelock after maturity
Client sync: Engine reads verified state from indexer/API, verifies hashes/signatures, and falls back to direct chain checks for critical records
```

## Plain-English Reasoning
Base is the best MVP chain because it gives this project the least-friction path to working smart contracts, wallets, mobile-friendly account flows, indexers, and LLM-assisted development.

Solana and Sui are attractive for speed and low-cost writes, but they require more specialized programming models. Immutable is attractive for gaming onboarding, but the project should not lock into a game-specific vendor ecosystem before the core protocol is validated. Arbitrum and Optimism are strong EVM alternatives, but Base has the best combination of EVM familiarity, consumer/mobile positioning, Coinbase ecosystem support, and MVP simplicity.

---

# 2. What the Blockchain Must Do

The selected stack must support:
- persistent canonical world data
- smart contracts/programs
- governance voting
- expansion proposal records
- item/environment registries
- signed content manifests
- low-cost frequent-enough updates
- fast client reads through indexers
- mobile-friendly wallet/account UX
- developer tooling suitable for LLM-assisted development
- long-term ecosystem support
- security maturity
- upgrade/migration options

---

# 3. Chain Scoring Table

Scoring: 1 = weak fit, 5 = strong fit for this project. Scores are judgments based on public documentation, ecosystem maturity, project needs, and non-programmer maintainability as of 2026-05-20.

| Candidate | Ecosystem | Speed/Cost | Tooling | Mobile UX | Indexing | Governance Fit | Game Fit | Security Maturity | Non-Programmer/Codex Fit | Overall Project Fit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Base | 5 | 4 | 5 | 5 | 5 | 4 | 4 | 4 | 5 | **4.6** |
| Arbitrum | 5 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 5 | **4.5** |
| Immutable zkEVM / Immutable Chain | 4 | 4 | 4 | 5 | 5 | 3 | 5 | 4 | 4 | **4.2** |
| Optimism / OP Stack | 5 | 4 | 5 | 4 | 4 | 4 | 3 | 4 | 5 | **4.2** |
| Solana | 5 | 5 | 4 | 4 | 4 | 3 | 5 | 4 | 3 | **4.1** |
| Sui | 4 | 5 | 4 | 4 | 4 | 3 | 5 | 4 | 3 | **4.0** |
| Aptos | 4 | 5 | 4 | 4 | 4 | 3 | 4 | 4 | 3 | **3.9** |
| Polygon PoS / CDK | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 4 | 4 | **3.9** |
| Avalanche L1/Subnet route | 4 | 4 | 4 | 3 | 3 | 4 | 4 | 4 | 2 | **3.6** |
| Starknet | 3 | 4 | 3 | 3 | 3 | 3 | 3 | 4 | 2 | **3.1** |
| Cosmos SDK / custom appchain | 4 | 4 | 3 | 2 | 3 | 5 | 4 | 4 | 1 | **3.0** |

---

# 4. Top 5 Chain Candidates

## 1. Base — Best MVP Choice

### Pros
- EVM/Solidity ecosystem is familiar and LLM-friendly.
- Coinbase-backed ecosystem and consumer/mobile positioning are useful for wallet/account UX.
- Base docs include direct smart-contract deployment and indexer guidance.
- Strong compatibility with Solidity, OpenZeppelin, Foundry, Hardhat, viem, wagmi, and common web3 services.
- Good fit for registry-heavy protocols where on-chain records are compact and large assets are content-addressed.

### Cons
- Rollup/sequencer assumptions must be understood.
- Not as cheap for very high-frequency writes as Solana/Sui-style architectures.
- Serious PvP should still execute off-chain and settle results, not write every move on-chain.

### Best Use in This Project
- World registry.
- Manifest registry.
- Governance proposal/vote/timelock records.
- Item/ownership records.
- Ranked/PvP settlement summaries.
- Expansion approvals.

## 2. Arbitrum — Strong EVM Alternative

### Pros
- Mature EVM L2 ecosystem.
- Strong liquidity and tooling.
- Arbitrum docs cover Nitro, fees, sequencing, chain launching, and permissionless validation through BoLD.
- Good if project later wants an Arbitrum Orbit-style appchain path.

### Cons
- Less consumer/mobile-brand-focused than Base for this project.
- Still rollup/sequencer architecture, not a magic decentralized server.
- Does not materially simplify non-programmer development more than Base.

### Best Use in This Project
Good fallback if Base ecosystem or policies become undesirable.

## 3. Immutable zkEVM / Immutable Chain — Best Gaming-Specific Candidate

### Pros
- Purpose-built gaming ecosystem.
- Passport/embedded-wallet-style onboarding is highly relevant to games.
- Immutable docs list chain, Passport, Checkout, Indexer, asset contracts, and game-focused SDKs.
- Strong candidate for NFT/game-asset-heavy projects.

### Cons
- More vendor/ecosystem coupling.
- Governance/custom world protocol may be constrained by platform conventions.
- Best benefits appear when the project is ready for game distribution/onboarding, not just protocol architecture.

### Best Use in This Project
Potential later migration/side deployment if player onboarding and asset marketplace needs dominate.

## 4. Solana — Best High-Throughput Existing Chain Candidate

### Pros
- Very fast/low-cost design.
- Strong for frequent state updates compared with many EVM L2s.
- Mature enough to consider for game economies and high-volume interactions.
- Rust/Anchor ecosystem is powerful.

### Cons
- Solana account/program model is more complex for a non-programmer.
- Rust smart-contract development increases Codex/handoff difficulty.
- Governance and upgrade patterns require careful custom design.
- EVM asset/wallet interoperability is not as straightforward.

### Best Use in This Project
A future high-frequency settlement layer if Base fees/throughput become a proven blocker.

## 5. Sui — Best Object-Centric Game Asset Candidate

### Pros
- Object-centric model maps naturally to game objects/assets.
- Move is asset-safe by design.
- Sui documentation emphasizes programmable objects and game-oriented parallel execution patterns.
- Fast finality/throughput characteristics are attractive for games.

### Cons
- Move/Sui architecture is less familiar than Solidity/EVM for most LLM-assisted workflows.
- Smaller ecosystem than EVM for general tooling, governance templates, and mobile wallet integrations.
- Requires project team confidence in Move.

### Best Use in This Project
Long-term candidate if the world becomes heavily object/asset-centric and the team grows Move capability.

---

# 5. Other Candidates Considered

## Optimism / OP Stack
Strong because Base itself sits in the OP Stack/Superchain orbit. OP Stack is a long-term route if this project eventually needs its own chain, but launching a custom OP Stack chain is premature for MVP.

## Aptos
Technically attractive: Move, parallel execution, strong docs, formal verification/security posture. But for this project it adds too much non-EVM complexity too early.

## Polygon PoS / CDK
Polygon remains a broad EVM ecosystem with mature tooling and CDK/appchain options. However, the project should avoid the now-risky/transitioning Polygon zkEVM Beta path and should not start with a custom CDK chain.

## Avalanche L1/Subnets
Powerful for app-specific chains, but too infrastructure-heavy for the MVP.

## Starknet
Strong ZK technology and Cairo ecosystem, but too specialized for the first implementation of a non-programmer-led game protocol.

## Cosmos SDK / Appchain
Best for a sovereign custom chain, but by far the highest operational burden. Not appropriate until the project has a real team, usage, treasury, validators, security process, and a reason existing chains cannot satisfy.

---

# 6. Required Report Answers

## 6.1 Top 5 Chain Candidates
1. Base
2. Arbitrum
3. Immutable zkEVM / Immutable Chain
4. Solana
5. Sui

## 6.2 Best MVP Choice
**Base**.

Reason: best combined fit for EVM tooling, Coinbase/Base ecosystem, mobile wallet path, Solidity contracts, indexers, and LLM-assisted development.

## 6.3 Best Long-Term Choice
**Base-first, with optional migration/extension to an app-specific rollup only after real usage proves the need.**

Likely long-term options:
- stay on Base
- OP Stack/Superchain path
- Arbitrum Orbit path
- Immutable path for gaming distribution/onboarding
- Solana/Sui only if high-frequency economics force a non-EVM design

## 6.4 Highest-Risk Choice
**Cosmos SDK/custom appchain for MVP.**

Reason: heavy validator, bridge, infra, security, wallet, and governance burden.

## 6.5 Cheapest Practical Choice
For raw frequent transactions: **Solana or Sui**.

For this project’s practical MVP, considering engineering simplicity: **Base with compact on-chain records, batching, and off-chain/content-addressed assets**.

## 6.6 Most Developer-Friendly Choice
**Base / EVM / Solidity**.

Reason: broad tutorials, templates, Solidity libraries, Foundry/Hardhat, wallet tools, and LLM familiarity.

## 6.7 Final Recommended Chain Stack
```text
Base Sepolia -> Base mainnet
Solidity contracts
Foundry tests/deploy scripts
OpenZeppelin-style governance/security contracts
TypeScript indexer/API
PostgreSQL derived state
IPFS-compatible content-addressed manifests/assets
Godot client reads verified indexer/API state and verifies hashes/signatures
```

---

# 7. On-Chain vs Off-Chain / Content-Addressed Data

## Put On-Chain
- world ID
- protocol version
- schema version
- active rule-set hash/root
- active content manifest root
- region/zone/chunk registry references
- item definition registry references
- entity/skill/quest registry references
- content CIDs/hashes
- proposal IDs
- proposal state
- votes/results
- activation/deprecation records
- ownership/permission records
- ranked/PvP settlement summaries where useful
- treasury/reward records if adopted

## Keep Off-Chain / Content-Addressed
- full map bundles
- art/sprite sheets
- sound/music
- localization text
- long quest text
- GUI layouts/assets
- replay files unless submitted as settlement evidence
- raw telemetry/crash logs
- editor draft files

## Keep Client-Local Runtime Only
- rendering state
- animation state
- input state
- local settings
- unsynced draft content
- temporary combat previews
- non-canonical cache

---

# 8. Indexer / API Architecture Needed for Fast Game Clients

## Why an Indexer Is Required
Game clients cannot query raw smart contracts for every menu, map, item, or sync event. That would be slow, expensive, and bad UX.

## Architecture
```text
Base contracts
  emit events for world/manifest/governance/ownership changes
        ↓
Indexer event listener
  validates event order, stores normalized derived records
        ↓
PostgreSQL world snapshot
  queryable regions, manifests, item definitions, proposal states
        ↓
Read API
  serves signed/checksummed payloads to clients
        ↓
Godot client
  verifies hashes, versions, manifest signatures, and local cache freshness
```

## Rules
- Indexer is not canonical.
- Indexer can be rebuilt from chain events and content manifests.
- Critical client actions should include chain reference/block number/version.
- Client must detect stale indexer data.
- Multiple indexers can exist later.

---

# 9. Governance Architecture Recommendation

## MVP Governance
Use a staged model:

```text
Stage 0 — Developer multisig/admin on testnet only
Stage 1 — Bootstrap council/multisig with timelock on early mainnet
Stage 2 — Token/reputation/delegated voting with timelock and proposal validation
Stage 3 — Mature governance with emergency controls, audits, and formal content review
```

## Required Governance Components
- proposal creation
- content package hash/CID
- validation status
- voting period
- quorum
- approval threshold
- timelock
- activation version
- emergency pause
- rollback/deprecation policy
- anti-spam deposits or reputation gates
- copyright/moderation reporting path

## Important Limit
Governance should approve canonical world changes. It should not force mobile clients to execute arbitrary code. GUI/content updates must be manifest/config/asset updates only.

---

# 10. PvP / Session Settlement Practicality

Do **not** put every PvP action on-chain for MVP.

Recommended:
- off-chain deterministic match session
- command logs signed by participants or validator
- replay verification
- dispute window for ranked/high-stakes matches
- on-chain settlement only for result summaries, rewards, rankings, or tournament state

---

# 11. Final Decision

## Decision
Use **Base + Solidity + Foundry + TypeScript indexer/API + content-addressed manifests** for the MVP autonomous world protocol.

## Why
It gives the strongest practical path for:
- non-programmer + Codex development
- common smart-contract tooling
- mobile-friendly wallet direction
- governance templates
- indexer support
- cheap-enough registry/settlement records
- compatibility with future appchain paths

## What Not To Do Yet
- Do not create a custom chain.
- Do not put every gameplay action on-chain.
- Do not store large maps/assets directly on-chain.
- Do not use unsafe executable self-updating clients.
- Do not launch mainnet contracts without audits and testnet validation.

---

# 12. Sources Checked

Sources were checked on 2026-05-20. Re-check before implementation.

- Base docs: https://docs.base.org/get-started/base
- Base deployment docs: https://docs.base.org/get-started/deploy-smart-contracts
- Base indexer docs: https://docs.base.org/get-started/data-indexers
- OP Stack introduction: https://docs.optimism.io/op-stack/introduction/op-stack
- OP transaction fees: https://docs.optimism.io/op-stack/transactions/fees
- OP transaction finality: https://docs.optimism.io/op-stack/transactions/transaction-finality
- Arbitrum docs: https://docs.arbitrum.io/
- Arbitrum Nitro docs: https://docs.arbitrum.io/how-arbitrum-works/inside-arbitrum-nitro
- Arbitrum BoLD docs: https://docs.arbitrum.io/how-arbitrum-works/bold/gentle-introduction
- Solana docs: https://solana.com/docs
- Sui Move/object docs: https://docs.sui.io/develop/write-move/sui-move-concepts
- Sui Ethereum migration/object model docs: https://docs.sui.io/getting-started/sui-for-ethereum
- Sui gaming reference: https://docs.sui.io/references/awesome-sui-gaming
- Aptos docs: https://aptos.dev/
- Aptos smart contracts docs: https://aptos.dev/build/smart-contracts
- Aptos white paper summary: https://aptos.dev/network/blockchain/aptos-white-paper
- Immutable docs: https://docs.immutable.com/docs/immutable
- Immutable Passport: https://www.immutable.com/passport
- Polygon CDK docs: https://docs.polygon.technology/chain-development/cdk
- Polygon docs changelog: https://docs.polygon.technology/changelog
- Avalanche overview: https://www.avax.network/about/avalanche-avax
- Starknet overview: https://www.starknet.io/
- Cosmos SDK docs: https://docs.cosmos.network/
