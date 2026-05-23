# TECH_STACK_DECISION.md

## Phase
PHASE 04 — Tech Stack + Existing Blockchain Stack Decision

## Purpose
Select the practical technology stack for the clean-room tactical/RPG engine, platform clients, backend/indexer, content pipeline, and blockchain world protocol.

This document chooses an MVP stack that a non-programmer can realistically manage with ChatGPT/Codex support, while preserving a path toward production hardening.

---

# 1. Executive Decision

## Recommended MVP Stack

```text
Game/client engine: Godot 4.x using GDScript-first client code
Deterministic rules: isolated Godot/GDScript modules first; optional Rust/WASM core only after MVP stability
Content format: JSON/TOML/YAML schemas plus signed manifests
Blockchain: Base Sepolia for development, Base mainnet for MVP production target
Contracts: Solidity with OpenZeppelin-style audited primitives
Contract tooling: Foundry first; Hardhat optional for plugin-heavy workflows
Indexer/read API: TypeScript service using a purpose-built event indexer framework or custom event processor
Backend/API: TypeScript + Node.js/Fastify or Hono; PostgreSQL for indexed state; Redis optional cache
Content-addressed storage: IPFS-compatible CIDs for public assets/manifests; optional Arweave/Filecoin/S3 mirror strategy
Wallet/account UX: Base/EVM-compatible wallet flow; later embedded/account-abstraction wallet after security review
Testing: Godot headless tests, TypeScript tests, Solidity unit/fork tests, deterministic replay fixtures
CI/CD: GitHub Actions after Phase 05 repo structure
```

## Plain-English Recommendation
Use **Godot 4** for the game and **Base/EVM/Solidity** for the blockchain world MVP.

This is not the most theoretically powerful stack. It is the stack most likely to let the project move from concept to a working cross-platform prototype without burying the project under advanced infrastructure too early.

---

# 2. Why Godot 4 for the MVP Engine

Godot is the best MVP choice because it is:
- strong for 2D games and tactical maps
- open source
- relatively friendly for non-programmers
- scriptable and fast to prototype
- capable of exporting to Android, iOS, desktop, and web with platform-specific caveats
- easier for LLM-assisted coding than a custom Rust engine
- less licensing-risky than commercial engine dependencies

Important caveat: use **GDScript-first** for the MVP because Godot 4 C# currently has web export limitations and mobile C# caveats. Keep deterministic simulation isolated so it can later be moved to a stricter shared core if needed.

## Godot Client Architecture

```text
/apps/godot-client
  scenes, UI, render adapters, platform export settings

/engine-core-specs
  deterministic rules described as data and tests

/content
  original JSON/TOML/YAML data, maps, items, skills, manifests

/chain
  Solidity contracts and deployment scripts

/indexer
  TypeScript event processor and verified read API
```

## How Godot Handles the Project Needs

| Requirement | Godot MVP Fit | Notes |
|---|---:|---|
| 2D tactical/RPG rendering | High | Strong 2D toolset and scene model. |
| Mobile controls | High | Touch UI can be built directly. |
| Desktop controls | High | Mouse/keyboard/controller feasible. |
| Web client | Medium/High | Web export exists; avoid Godot C# for MVP web. |
| Deterministic simulation | Medium | Must be disciplined; avoid frame-time logic in simulation. |
| Blockchain integration | Medium | Use HTTP/WebSocket APIs and wallet/deep-link adapters first. |
| Non-programmer maintainability | High | More approachable than Rust/custom engine. |
| Production scaling | Medium/High | Good enough for 2D tactical game if architecture stays clean. |

---

# 3. Engine/Client Stack Comparison

Scores are project-fit judgments from 1–5, not universal rankings.

| Stack | iOS | Android | Desktop | Web | 2D Tactical | Determinism | Blockchain Integration | LLM/Codex Maintainability | Overall Fit | Recommendation |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Godot 4 + GDScript | 4 | 4 | 5 | 4 | 5 | 3 | 3 | 5 | 4.2 | Best MVP choice |
| Unity/C# | 5 | 5 | 5 | 3 | 5 | 4 | 4 | 4 | 4.1 | Strong production alternative |
| Rust core + native clients | 5 | 5 | 5 | 4 | 4 | 5 | 4 | 2 | 3.8 | Powerful but too complex now |
| Rust + Bevy | 2 | 2 | 4 | 3 | 4 | 5 | 3 | 2 | 3.1 | Future/research, not MVP |
| TypeScript/WebGPU + Tauri | 3 | 3 | 4 | 5 | 3 | 3 | 5 | 4 | 3.7 | Good tools/editor path, not best game MVP |
| Kotlin Multiplatform | 5 | 5 | 3 | 2 | 2 | 3 | 3 | 3 | 3.0 | App UI/backend logic, not tactical engine |
| Swift/SpriteKit + Kotlin/Android split | 5 | 5 | 2 | 1 | 4 | 3 | 3 | 2 | 3.0 | Too much duplicated client work |

## Decision
Use **Godot 4 + GDScript-first** for the MVP client/engine.

## Alternative Kept Open
Unity/C# remains the strongest fallback if:
- Godot export reliability becomes a blocker,
- commercial mobile tooling becomes more important than open-source control,
- a larger engineering team joins,
- asset pipeline needs strongly favor Unity.

---

# 4. Blockchain Stack Decision Summary

The blockchain decision is fully detailed in `BLOCKCHAIN_DECISION_REPORT.md`.

## Recommended MVP Chain
**Base**.

## Recommended Long-Term Chain Strategy
Start on Base. Do not launch a custom chain or appchain until there is proven usage and a specific need.

Future options:
- stay on Base if costs and throughput are acceptable
- use OP Stack/Superchain path if the project eventually needs app-specific chain economics
- evaluate Immutable if game distribution/onboarding benefits outweigh vendor/ecosystem lock-in
- evaluate Solana/Sui only if ultra-low-cost high-frequency state writes become central and the team can handle Rust/Move complexity

## Recommended Smart-Contract Model
Solidity contracts on Base:
- registry contracts for world/content records
- governance proposal/vote/timelock contracts
- manifest hash registries
- versioned rule-set registries
- ownership records using ERC standards where appropriate
- settlement records for ranked/PvP/economy-sensitive outcomes

## Recommended Indexer/Read Layer
A TypeScript event indexer that listens to Base contract events and builds a fast queryable PostgreSQL-backed world snapshot.

The indexer is **not canonical**. It is a rebuildable mirror of chain events and content manifests.

## Recommended Content Storage
- On-chain: IDs, hashes, CIDs, manifest roots, approval records, version numbers, permissions.
- Off-chain/content-addressed: maps, art, audio, localization, large data bundles, GUI manifests, editor packages.
- Mirror strategy: IPFS-compatible storage plus redundant HTTP/CDN mirrors for client reliability.

---

# 5. Backend / Indexer / API Stack

## Recommended MVP Backend
```text
Language: TypeScript
Runtime: Node.js LTS
API framework: Fastify or Hono
Database: PostgreSQL
Cache: Redis optional, not required initially
Indexer: Ponder, Envio, Subsquid, The Graph, or a small custom event processor after evaluation
Validation: Zod or TypeBox schemas
Testing: Vitest
```

## Why TypeScript
- Strong web3/EVM tooling.
- Easy integration with wallets, indexers, and JSON schemas.
- Strong LLM/Codex support.
- Easier for the user to inspect and modify than Rust/Go backend code.

## API Boundary
The API should serve:
- latest approved manifests
- region/zone/chunk snapshots
- item/entity/skill registry views
- governance proposal summaries
- player canonical state views
- content verification metadata
- stale-client/version warnings

It must not become the source of truth.

---

# 6. Smart Contract Tooling

## Recommended Tooling
Use **Foundry** as the primary smart-contract development toolkit.

Reasons:
- fast Solidity tests
- good local chain workflow
- good script/deploy workflow
- common audit and developer familiarity
- easier to run deterministic contract tests in CI

Hardhat may be added later if needed for specific plugins, deployment dashboards, or front-end integration workflows.

---

# 7. Data / Content / Manifest Stack

## Data Formats
Use original schemas, not legacy DOS formats.

Recommended:
- JSON for manifests and client-consumed content
- JSON Schema or TypeBox/Zod for validation
- TOML/YAML only for human-authored config where readability matters
- binary bundles only after content pipeline matures

## Manifest Pattern
Every approved content bundle should include:
- manifest ID
- schema version
- protocol version compatibility
- content hash/CID
- file list and hashes
- dependency list
- author/proposer field
- governance proposal ID
- activation version
- deprecation/replacement fields

---

# 8. Testing Stack

## Engine Tests
- Godot unit/headless tests where practical.
- Deterministic replay fixture tests.
- Content manifest validation tests.
- Save/cache migration tests.

## Blockchain Tests
- Solidity unit tests.
- Local anvil chain tests.
- Base Sepolia deployment dry run.
- Governance proposal lifecycle tests.
- Pause/timelock/role-control tests.

## Indexer Tests
- Event ingestion fixtures.
- Rebuild-from-genesis or rebuild-from-checkpoint tests.
- Chain reorg/rollback simulation where possible.
- API schema snapshot tests.

---

# 9. Deployment Strategy

## MVP Development
```text
Local development chain -> Base Sepolia -> Base mainnet only after audit/review
```

## Client Releases
- Android: Google Play/internal testing track.
- iOS: TestFlight then App Store.
- Desktop: signed builds for Windows/macOS/Linux package targets.
- Web: static hosting/CDN with immutable build versioning.

## Protocol Releases
- Use testnet first.
- Use timelocked deployments and explicit version records.
- Keep upgrade authority governed and documented.
- Do not launch irreversible mainnet governance until the contracts are audited.

---

# 10. Key Tradeoffs

## Why Not Fully On-Chain Gameplay?
Putting every click, animation frame, movement preview, or combat step on-chain would be slow, costly, and bad for mobile UX.

Recommended model:
- deterministic off-chain gameplay
- signed command/replay logs
- validation for important outcomes
- on-chain settlement for ownership, rewards, ranked records, governance, and world expansion approvals

## Why Not a Custom Chain Now?
A custom chain creates heavy responsibilities:
- validators
- bridges
- security assumptions
- monitoring
- upgrades
- wallets
- indexers
- liquidity
- governance

This is too much for the MVP and conflicts with the instruction to evaluate existing popular/fast chains first.

## Why Not Rust-First Everything?
Rust is excellent for deterministic engines and security-critical services, but it increases project complexity. Use Rust only later if the deterministic core or performance profile justifies it.

---

# 11. Sources Checked

Sources were checked on 2026-05-20. Public documentation changes over time, so Codex should re-check before implementation.

- Godot Android export docs: https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_android.html
- Godot iOS export docs: https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_ios.html
- Godot web export docs: https://docs.godotengine.org/en/latest/tutorials/export/exporting_for_web.html
- Godot C# limitations: https://docs.godotengine.org/en/stable/tutorials/scripting/c_sharp/c_sharp_basics.html
- Unity platform overview: https://unity.com/
- Tauri 2.0 platform overview: https://v2.tauri.app/
- Base docs: https://docs.base.org/get-started/base
- Base deploy docs: https://docs.base.org/get-started/deploy-smart-contracts
- Base indexer docs: https://docs.base.org/get-started/data-indexers
- OP Stack docs: https://docs.optimism.io/op-stack/introduction/op-stack
- Arbitrum docs: https://docs.arbitrum.io/
- Solana docs: https://solana.com/docs
- Sui docs: https://docs.sui.io/
- Aptos docs: https://aptos.dev/
- Immutable docs: https://docs.immutable.com/docs/immutable
- Polygon CDK docs: https://docs.polygon.technology/chain-development/cdk
- Avalanche docs: https://www.avax.network/about/avalanche-avax
- Starknet docs: https://www.starknet.io/
- Cosmos SDK docs: https://docs.cosmos.network/
