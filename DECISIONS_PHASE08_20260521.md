# DECISIONS — PHASE 08 VERSION 20260521

## Version Identity
- Versioned filename: `DECISIONS_PHASE08_20260521.md`
- Created: 2026-05-21
- Current phase: Phase 08 complete
- Next phase: Phase 09

## Active Prior Decisions Preserved
- Clean-room rules remain active.
- The project is a blockchain-governed tactical/RPG universe protocol, not a single static world.
- Godot 4.x/GDScript-first is the MVP engine/client direction.
- Base/EVM/Solidity/Foundry is the MVP blockchain direction.
- TypeScript indexer/API is the MVP read/sync layer direction.
- Blockchain canon is append-only, auditable, and versioned.
- The engine is canon-driven and displays verified canon packages.
- Credits are earned-only and not purchasable.
- Full-loot/lootable PvP and hardcore systems require explicit warnings.
- Species/classes/avatars are manifest-driven and future expansions require consensus approval.

## Phase 08 Decisions
1. The Phase 08 world sync system treats the blockchain registry plus approved manifest hashes as the only canonical universe source.
2. The indexer is a rebuildable verified mirror and cannot become canonical authority.
3. The local Godot cache is a performance mirror and cannot mint, transfer, approve, or alter canon.
4. Clients must verify package hashes before displaying content as canonical.
5. Paused, deprecated, superseded, and rejected canon statuses must be visible to sync logic and cannot be silently ignored.
6. Stale clients must be blocked from dangerous or high-risk gameplay flows until updated.
7. Offline mode may show cached content and private previews, but cannot award canonical XP/credits/items or settle ownership.
8. Cache repair must block dangerous gameplay until affected records are refetched and verified.
9. Phase 08 scaffold files are versioned and must not overwrite unversioned control files.

## Decisions Deferred
- Production database selection for the indexer.
- RPC provider selection and reorg strategy.
- Contract ABI generation and Foundry integration.
- Production client sync transport.
- GUI presentation of sync warnings, which is Phase 09.
- Multiplayer/session desync enforcement, which is Phase 15.
- Telemetry integration, which is Phase 18.
- Security/performance hardening, which is Phase 19.
