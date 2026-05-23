# ENGINE_DESIGN_SPEC.md

## Phase
PHASE 03 — New Engine + Blockchain World Vision

## Purpose
Define the first product-level design for the new tactical/RPG engine. This is a clean-room, original architecture. It does not copy or translate any old DOS code, formats, maps, names, assets, formulas, text, or proprietary data.

## Plain-English Summary
The engine is the software players actually use. It draws the game, accepts input, runs deterministic tactical battles, shows menus, plays sounds, loads verified content, and syncs with the blockchain world protocol.

The engine is **not** the world authority. It is a verified viewer/simulator/client for the canonical blockchain world.

```text
Blockchain World Protocol
  canonical registries, approved manifests, governance records, protocol versions, world state
        ↓ verified reads
Indexer / Read API
  fast searchable mirror of chain events and content manifest metadata
        ↓ verified sync
Local Verified Cache
  performance copy with hashes, versions, signatures, and stale-state checks
        ↓ runtime load
Engine Core
  deterministic simulation, rules, map loading, combat, RPG state, command logs
        ↓ presentation adapters
Platform Clients / GUIs
  iOS, Android, desktop, web, controller/touch/keyboard UI
```

## Design Rule
The engine displays and simulates. The blockchain protocol defines what is canonical.

If the engine and blockchain disagree, the blockchain/protocol/indexed verified state wins.

---

# 1. System Boundaries

## 1.1 Engine Responsibilities
The engine is responsible for:
- loading approved world/content manifests
- verifying hashes, signatures, schema versions, and protocol versions
- maintaining a local cache for fast loading
- presenting maps, units, UI, combat previews, inventory, quests, shops, and world screens
- running deterministic simulation for tactical encounters
- recording command logs for replay/debug/PvP validation
- handling player input from touch, mouse/keyboard, and controller
- managing local settings and accessibility options
- surfacing sync errors, stale-client warnings, and missing-content errors
- submitting allowed transactions or signed commands to protocol/indexer/validator services
- recording logs and crash/bug reports safely

## 1.2 Engine Non-Responsibilities
The engine must not:
- permanently invent canonical world regions, items, quests, factions, or rewards
- bypass governance approval for canonical content
- trust local files as authoritative world truth
- execute arbitrary downloaded code as a GUI/content update
- store wallet seed phrases or private keys
- directly reuse old DOS files as production content
- claim authoritative PvP outcomes without validation

## 1.3 Protocol Responsibilities
The blockchain world protocol is responsible for:
- canonical world and registry records
- rule-set version references
- content manifest approval records
- ownership/permission records where relevant
- governance proposals and votes
- expansion activation
- immutable or versioned audit trail
- canonical settlement for economy-sensitive actions

## 1.4 Indexer Responsibilities
The indexer/read API is not the source of truth, but it is critical for usable clients.

It should:
- listen to chain events
- build queryable world views
- expose fast reads for mobile/desktop/web clients
- serve manifest metadata and content-addressed references
- provide state snapshots and diffs
- expose integrity proofs or enough data for clients to verify records
- support cache rebuilds

---

# 2. Engine Architecture Layers

## 2.1 Platform App Shell
Platform-specific wrapper for:
- app lifecycle
- permissions
- file storage
- graphics backend initialization
- crash hooks
- notifications, if used
- wallet/deep-link integrations
- app-store/platform update compliance

MVP assumption: one stack should support iOS, Android, desktop, and web where practical, but final stack selection is deferred to Phase 04.

## 2.2 GUI Layer
The GUI layer displays menus, HUDs, inventory, character screens, map screens, combat UI, dialogs, proposal screens, and bug-report forms.

Design rule:
- GUI data/layout may be updated through signed manifests.
- Executable GUI logic updates must follow platform rules and normal app update channels.

## 2.3 Rendering Adapter
Rendering should be separate from simulation. The tactical simulation should not care whether the game is drawn with Godot, Unity, custom Rust, web canvas/WebGPU, or another renderer.

Rendering adapter responsibilities:
- draw tile maps and tactical boards
- draw actors, effects, ranges, highlights, UI overlays
- animate movements/attacks without changing deterministic simulation state
- support camera pan/zoom
- support 2D retro-HD art style
- keep mobile performance readable and efficient

## 2.4 Engine Core
Core engine modules should be platform-agnostic where possible:
- application state manager
- deterministic simulation loop
- command queue
- rule-set loader
- content manifest loader
- world loader
- tactical combat service
- RPG progression service
- inventory/equipment service
- quest/event service
- AI decision service
- save/cache service
- blockchain adapter interface
- telemetry/logger interface

## 2.5 Blockchain Adapter
The blockchain adapter hides chain-specific details from the engine core.

It should provide generic methods such as:
- fetch latest protocol version
- fetch approved manifest list
- fetch world region/zone/chunk records
- fetch item/entity/skill registries
- verify manifest hashes/signatures
- fetch player canonical state where applicable
- submit signed command/transaction request
- check transaction status
- detect stale local state

The adapter must be replaced or specialized after Phase 04 selects the chain stack.

## 2.6 Local Verified Cache
The cache exists for performance only.

It stores:
- approved manifests
- content-addressed asset references
- downloaded asset bundles
- indexed world snapshots
- schema versions
- chain block/slot/checkpoint references
- local replay files
- local settings

It must support:
- checksum verification
- cache repair/rebuild
- stale-state detection
- schema migration
- offline read mode with clear limitations

## 2.7 Deterministic Simulation Layer
Tactical gameplay must be reproducible from:
- rule-set version
- content manifest version
- starting state hash
- random seed
- ordered command log

Simulation must not depend on frame rate, device speed, render timing, animation timing, or network timing.

---

# 3. Game State Model

## 3.1 State Categories

| State Category | Authority | Examples | Notes |
|---|---|---|---|
| Canonical protocol state | Blockchain protocol | approved regions, item registries, content manifests, ownership, governance records | highest authority |
| Indexed read state | Indexer/read API | queryable snapshots, event-derived world views | rebuildable mirror |
| Verified local cache | Client | downloaded manifests/assets/world snapshots | performance only |
| Deterministic runtime state | Engine | current battle positions, HP, statuses, command log | authoritative only within local simulation until validated/settled |
| Local preferences | Client | controls, accessibility, graphics options | not canonical |
| Draft/editor state | Tools/client | unapproved maps/items/quests | not canonical until governance-approved |

## 3.2 Save/Load Direction
Solo saves may exist locally, but anything economy-sensitive, ownership-sensitive, governance-sensitive, or PvP/ranked must be verified and/or settled through the selected protocol architecture.

Recommended design until Phase 04/07:
- local save for solo convenience
- protocol records for ownership, rare items, governance, approved world changes, and ranked outcomes
- signed command/replay logs for validation-sensitive sessions

---

# 4. Gameplay Support Requirements

## 4.1 Tactical/RPG Core
The engine must support:
- square-grid tactical MVP
- future hex-grid option at rules layer
- tile maps
- large overworlds split into regions/zones/chunks
- deterministic turn-based combat
- optional real-time exploration mode
- seedable randomness
- replay support
- PvE campaign encounters
- PvP tactical matches
- AI-controlled enemies
- multiplayer session hooks
- mobile-friendly controls
- desktop and controller controls
- accessibility options

## 4.2 Data-Driven Content
The engine must load content from original schemas, not hard-coded tables.

Data domains:
- regions
- zones
- chunks
- maps
- tiles
- actor archetypes
- skills
- items
- equipment
- quests
- encounters
- factions
- shops
- loot tables
- GUI manifests

Canonical versions of these records must be approved through the protocol/governance process when they affect the shared world.

---

# 5. MVP Engine Shape

## 5.1 MVP Feature Set
The smallest useful engine prototype should include:
- boot screen
- local dev manifest loader
- mock blockchain adapter
- verified cache interface
- square-grid tactical board
- player/enemy actor instances
- turn order
- movement range preview
- one basic attack
- one skill action
- HP/status tracking
- deterministic command log
- replay test harness
- placeholder art
- error/logging hooks

This should not be built until Phase 06.

## 5.2 MVP Exclusions
MVP should exclude:
- real-money economy
- fully decentralized hosting
- full governance UI
- professional assets
- complex multiplayer
- arbitrary user-generated content activation
- production smart-contract deployment

These belong to later phases.

---

# 6. Platform Vision

## 6.1 Mobile First
Mobile is a primary target. Combat UI must support:
- tap-to-select
- tap/drag path preview
- large readable buttons
- confirm/cancel affordances
- undo before commit when legal
- readable combat forecast
- battery/performance budget
- offline cache behavior

## 6.2 Desktop/Web Later
Desktop and web clients should reuse the same engine core where practical but may have different input and GUI adapters.

## 6.3 Accessibility
Plan early for:
- scalable text
- color-blind safe tactical indicators
- reduced motion
- input remapping
- readable contrast
- controller navigation
- combat log clarity

---

# 7. Crash/Bug Reporting Hooks

The engine should eventually report:
- app version
- engine version
- protocol version
- chain/network identifier
- content manifest version
- GUI manifest version
- world-state checkpoint
- recent command log hash
- last loaded map/zone
- last sync status
- recent error log

Security rule:
- never collect seed phrases, private keys, auth tokens, or unnecessary personal data.

Full design is deferred to Phase 18.

---

# 8. Security Principles

- Treat clients as untrusted for canonical outcomes.
- Validate manifests before loading.
- Validate content schemas before using.
- Keep deterministic simulation separate from rendering.
- Do not run downloaded executable code.
- Keep wallet secret handling outside the engine core.
- Add transaction previews before wallet signing.
- Add stale-state warnings before submitting state-changing actions.
- Do not put private crash logs on-chain.

---

# 9. Open Questions Deferred

- Final engine technology stack: Phase 04.
- Final blockchain/L2/programming model: Phase 04.
- Repo layout: Phase 05.
- Initial source scaffolding: Phase 06.
- Smart-contract/program scaffolding: Phase 07.
- Sync/indexer implementation: Phase 08.
- GUI manifest implementation: Phase 09.

---

# 10. Phase 03 Design Decision
The engine will be designed as a modular, deterministic, data-driven tactical/RPG runtime with strict separation between:

```text
simulation logic
rendering/presentation
platform input/output
verified content/cache
blockchain protocol access
```

This is the safest architecture for cross-platform clients, PvP validation, blockchain-governed content, and future LLM-assisted development.
