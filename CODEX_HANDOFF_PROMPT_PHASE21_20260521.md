# CODEX HANDOFF PROMPT — ABANDONWARE RESURRECTION PROJECT — PHASE 21 — 20260521

You are Codex or another coding agent taking over implementation of the Abandonware Resurrection Project.

## 0. Operating Rule
Do not freestyle, rewrite the architecture, or change the selected stack unless explicitly instructed by the project owner and unless you update the required source-of-truth docs.

Use this patch loop for every change:

```text
SMALL PATCH → LOCAL VALIDATION → SECURITY CHECK → REGRESSION CHECK → DOCUMENTATION UPDATE → COMMIT-READY OUTPUT
```

Work in small, reviewable patches. Prefer boring correctness over cleverness.

---

## 1. Project Summary
This is a clean-room, canon-driven, blockchain-governed tactical/RPG universe protocol and game client. It is inspired by classic tactical RPG and loot-driven RPG systems, but must not copy proprietary code, assets, maps, names, dialogue, binary formats, unique expression, or protected data from abandoned games.

The project is a universe, not a single world. Many planets, realms, dungeons, cities, stations, tech levels, species, factions, land systems, shops, vehicles, mounts, ships, and creator expansions may coexist under a canonical blockchain registry.

Core pipeline:

```text
Canon Registry
→ Approved Manifest Hashes
→ Content-Addressed Canon Package
→ UDL / Manifest Interpretation
→ Godot Runtime Scene + Simulation
→ Player Actions
→ Replay / Validation / Anti-Cheat
→ On-Chain Settlement or Event Record
```

---

## 2. Chosen Stack

### Game / Client Engine
- Godot 4.x
- GDScript-first MVP implementation
- Deterministic systems isolated into small modules
- Optional Rust/WASM core only after MVP stability

### Blockchain Stack
- Base Sepolia for development
- Base mainnet as MVP production target after audits/readiness
- EVM/Solidity smart contracts
- Foundry-first contract tooling
- OpenZeppelin-style audited primitives where appropriate

### Backend / Indexer
- TypeScript + Node.js
- Fastify or Hono acceptable for APIs
- PostgreSQL for indexed canonical mirrors
- Redis optional for cache, never canonical

### Content / Manifest Stack
- JSON/TOML/YAML schemas
- Signed manifests
- Content-addressed package hashes/CIDs
- IPFS-compatible storage plus redundant mirrors

### Testing / CI
- Python validation scripts currently exist as scaffold tests
- Future: Godot headless tests, TypeScript tests, Foundry tests, deterministic replay fixtures, GitHub Actions

---

## 3. Selected Blockchain and Why
Selected chain: **Base / Base Sepolia**.

Reasoning:
- EVM/Solidity is the most Codex-friendly and non-programmer-manageable blockchain stack for MVP.
- Base has strong consumer/mobile ecosystem alignment.
- It works well for compact canonical records, registries, ownership, governance, and settlement summaries.
- Large assets and frequent gameplay actions should not all be on-chain; store hashes and settlement records instead.

### Rejected / Deferred Blockchain Options
- Solana: strong speed/cost, but more specialized runtime and lower non-programmer/Codex maintainability for this project.
- Sui/Aptos: promising object-oriented models, but Move ecosystem adds complexity.
- Immutable: strong gaming onboarding, but too vendor-specific for the core protocol at MVP.
- Arbitrum/Optimism: strong EVM alternatives, but Base was selected for MVP simplicity and consumer/mobile positioning.
- Cosmos/custom appchain: too complex before proven usage.

Do not change the selected blockchain stack unless you first update:

```text
BLOCKCHAIN_DECISION_REPORT.md
TECH_STACK_DECISION.md
ARCHITECTURE.md
DECISIONS.md
GAPS_FOR_CODEX.md
```

---

## 4. Non-Negotiable Product Rules
- Clean-room only.
- No purchasable credits.
- No protocol-sold power items.
- No pay-for-advantage economy.
- Credits are earned-only for MVP.
- Transferable assets exist, but competitive fairness is protected by requirements, risk, restrictions, anti-bot systems, and soulbound reputation.
- Lootable arena matches are consensual PvP rules, not gambling/wagering.
- Do not use gambling/wagering framing.
- High-consequence zones/actions require explicit warning and confirmation.
- Hosts, clients, telemetry, GUI manifests, caches, indexers, tests, and packaging systems are not canonical authorities.
- Creator uploads do not become canon without validation, governance/consensus approval, timelock, and on-chain activation.
- Canon is append-only and auditable; changes supersede/deprecate/migrate rather than silently overwrite history.

---

## 5. Repository Structure
Expected repo structure:

```text
/apps
  /godot-client
/engine
  /canon-runtime
  /combat-runtime
  /rpg-runtime
  /world-runtime
  /gui-runtime
  /visual-runtime
  /hosting-runtime
  /mod-runtime
  /telemetry-runtime
/chain
  /contracts
/indexer
/networking
/content
  /schemas
  /fixtures
/tools
  /editor
  /content-validator
  /proposal-builder
  /release
/telemetry
/security
/performance
/tests
/docs or root-level versioned docs
```

Do not flatten the repo into one giant folder.

---

## 6. Source-of-Truth Docs To Read First
Read these before changing code:

```text
ARCHITECTURE.md
ENGINE_DESIGN_SPEC.md
MECHANICS_SPEC.md
RPG_SYSTEM_SPEC.md
COMBAT_SYSTEM_SPEC.md
WORLD_DESIGN_SPEC.md
BLOCKCHAIN_WORLD_PROTOCOL.md
SMART_CONTRACT_SPEC.md
ON_CHAIN_DATA_SCHEMA.md
NETWORKING_MODEL_PHASE15_20260521.md
SESSION_VALIDATION_MODEL_PHASE15_20260521.md
DECENTRALIZED_HOSTING_SPEC_PHASE16_20260521.md
HOSTING_SECURITY_MODEL_PHASE16_20260521.md
GOVERNANCE_SPEC_PHASE13_20260521.md
EDITOR_AND_MODDING_SPEC_PHASE17_20260521.md
BUG_REPORTING_AND_CRASH_TELEMETRY_PHASE18_20260521.md
TEST_PLAN_PHASE19_20260521.md
SECURITY_PHASE19_20260521.md
PRODUCTION_PACKAGING_PLAN_PHASE20_20260521.md
ROADMAP_STATUS_PHASE21_20260521.md
DECISIONS_PHASE21_20260521.md
GAPS_FOR_CODEX_PHASE21_20260521.md
```

When versioned and unversioned files conflict, prefer the latest versioned file for current status/control state.

---

## 7. Completion Status
Planning/scaffold phases 00–21 are complete.

The project is **not production-ready**.

The current state is scaffold/specification/handoff-ready:
- many GDScript, TypeScript, Solidity, JSON, and Python scaffold files exist,
- Python validation scripts verify structure and source-boundary expectations,
- real runtime compilation/deployment is mostly not validated yet.

---

## 8. Known Expected Failures
Expect these to fail initially until you implement proper package/tooling:
- Godot editor/runtime may not load all scripts.
- GDScript may have parse/runtime issues.
- TypeScript may lack package.json/tsconfig/dependencies.
- Foundry may not be installed/configured or contracts may not compile.
- CI/CD workflow is scaffold only.
- Indexer/API services are not production runnable.
- Multiplayer/session/hosting systems are scaffold only.
- App exports are not configured.
- Smart-contract deployment is not safe for mainnet.

Do not hide these failures. Convert them into tracked implementation tasks.

---

## 9. Dependency Setup
Suggested local setup:

```bash
# Python validation baseline
python3 --version

# Godot
# Install Godot 4.x manually or through package manager for your platform.
# Later add a headless Godot binary to CI.

# Node/TypeScript
node --version
npm --version
# or pnpm/yarn once chosen

# Solidity/Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup
forge --version

# Git
 git --version
```

Add actual dependency manifests in the first implementation patches.

---

## 10. Baseline Validation Commands
Run from repo root where the latest bundle is extracted:

```bash
python3 tests/run_phase19_tests_20260521.py
python3 tests/run_phase20_tests_20260521.py
python3 tests/run_phase21_tests_20260521.py
```

Also run older validations as regressions when touching those areas:

```bash
python3 tests/run_phase10_tests_20260521.py
python3 tests/run_phase11_tests_20260521.py
python3 tests/run_phase12_tests_20260521.py
python3 tests/run_phase13_tests_20260521.py
python3 tests/run_phase14_tests_20260521.py
python3 tests/run_phase15_tests_20260521.py
python3 tests/run_phase16_tests_20260521.py
python3 tests/run_phase17_tests_20260521.py
python3 tests/run_phase18_tests_20260521.py
```

If these files are missing after repo import, restore them from the latest phase bundles.

---

## 11. Godot Validation Steps
1. Open `apps/godot-client/project/project.godot` in Godot 4.x.
2. Fix parse errors without changing architecture.
3. Register required autoloads in a controlled patch.
4. Add a headless smoke test.
5. Validate deterministic modules do not depend on frame delta for logic.
6. Add tests for:
   - command log hashing,
   - seeded RNG,
   - tactical board/pathfinding,
   - RPG progression candidate calculation,
   - manifest verification.

---

## 12. Mobile Export Steps
1. Configure Godot Android export templates.
2. Add Android package ID and signing placeholder docs.
3. Ensure wallet/account flows do not require unsafe embedded secrets.
4. Validate touch UI and warning screens.
5. Keep blockchain/NFT marketplace and lootable-risk UX platform-compliant.
6. For iOS, configure export templates, bundle ID, entitlements, signing, privacy strings, and app-store review constraints.

Do not commit signing keys.

---

## 13. Desktop Export Steps
1. Configure Windows/macOS/Linux export presets.
2. Validate deterministic simulation consistency across platforms.
3. Verify save/cache paths.
4. Validate crash logging opt-in/consent behavior.
5. Add release artifact checksums and signed manifest references.

---

## 14. Web Export Steps
1. Keep MVP Godot GDScript-first; avoid Godot C# web dependency.
2. Configure Web export.
3. Validate browser storage/cache behavior.
4. Validate wallet bridge/deep-link strategy separately.
5. Validate performance and memory budgets.

---

## 15. Local / Devnet / Testnet / Mainnet Deployment Flow

### Local
- Run local Python validations.
- Run Godot smoke tests.
- Run TypeScript unit tests once configured.
- Run Foundry local tests.

### Devnet / Local Chain
- Deploy registry contracts locally.
- Register dev manifest hashes.
- Run indexer against local events.
- Verify client sync reads from indexer and verifies hashes.

### Base Sepolia
- Deploy audited-or-test registry contracts only after local success.
- Use test keys only.
- Register dev/test canon packages.
- Validate indexer replay from chain events.

### Base Mainnet
- Do not deploy until:
  - Foundry tests pass,
  - gas/access control reviewed,
  - audit completed,
  - governance/timelock reviewed,
  - legal/privacy/app-store checks complete,
  - rollback/pause/deprecation flow documented.

---

## 16. Smart-Contract Deployment/Test Steps
```bash
cd chain/contracts
forge fmt
forge build
forge test -vvv
forge coverage
```

Before deployment:
- review access roles,
- verify events,
- verify status transitions,
- test manifest registration and supersession,
- test governance/timelock lifecycle,
- test pause/deprecate/supersede flows,
- document proxy/upgrade policy if used.

---

## 17. Indexer Setup Steps
1. Add TypeScript package manifest.
2. Add database migration folder.
3. Implement chain event ingestion from registry events.
4. Implement cursor persistence.
5. Implement rebuild-from-chain command.
6. Add API endpoints for verified canon sync.
7. Add tests proving indexer/cache is non-canonical.

---

## 18. World-State Sync Validation
Validate:
- active canon package hash matches on-chain registry,
- local package hash matches expected hash,
- stale package warning appears,
- cache repair does not invent authority,
- direct-chain fallback exists for high-risk records.

---

## 19. Governance Proposal Validation
Validate:
- package hash included,
- balance report hash included,
- validation report hash included,
- moderation/security status included,
- proposal lifecycle status transition checks,
- quorum/threshold/timelock modeled,
- activation only after approval and timelock.

---

## 20. GUI Manifest Update Validation
Validate GUI manifests can change presentation only:
- menus,
- warnings,
- localization keys,
- icons,
- layout descriptors.

They must not control:
- XP,
- loot,
- ownership,
- combat results,
- settlement,
- governance activation,
- randomness.

---

## 21. Bug Reporting / Crash Telemetry Validation
Validate:
- privacy redaction,
- no private keys or secrets,
- user consent/opt-out model,
- offline queue,
- duplicate grouping,
- retention policy,
- telemetry never settles outcomes.

---

## 22. Security Audit Steps
Review:
- clean-room compliance,
- key/secret handling,
- smart-contract access control,
- replay/desync attacks,
- botting/automation,
- market/economy abuse,
- governance capture,
- content-pack malicious payloads,
- telemetry privacy leakage,
- host/relay trust abuse.

---

## 23. Performance Profiling Steps
Profile:
- Godot frame time,
- chunk streaming,
- pathfinding,
- deterministic combat simulation,
- memory use,
- mobile battery/thermal behavior,
- network latency/desync rate,
- indexer query latency,
- package verification overhead.

---

## 24. Multiplayer / Desync Testing Steps
Test:
- command ordering,
- replay determinism,
- reconnect recovery,
- host migration,
- relay fallback,
- malicious command rejection,
- lootable PvP consent/risk gates,
- hardcore death evidence window,
- bounty PvP exception handling.

---

## 25. Exact Next Steps
Start with Patch 01:

```text
Repository hygiene and dependency baseline
```

Patch 01 tasks:
1. Import latest Phase 21 bundle into a clean Git repository.
2. Add root-level README/current status pointer.
3. Add dependency manifests for Python validation, TypeScript, Foundry, and Godot notes.
4. Confirm all phase validation scripts are runnable or explicitly mark missing historical scripts as restored-from-bundle tasks.
5. Run Phase 19–21 Python validations.
6. Update `GAPS_FOR_CODEX_PHASE21_20260521.md` with any newly discovered setup failures.
7. Produce commit-ready output.

Remember: small patch, local validation, security check, regression check, docs update, commit-ready output.
