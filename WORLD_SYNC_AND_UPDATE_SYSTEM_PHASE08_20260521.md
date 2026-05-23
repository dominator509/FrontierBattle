# WORLD SYNC AND UPDATE SYSTEM — VERSIONED PHASE08_20260521

## Version Identity
- Versioned filename: `WORLD_SYNC_AND_UPDATE_SYSTEM_PHASE08_20260521.md`
- Created: 2026-05-21
- Current phase: PHASE 08 complete
- Prior phase: PHASE 07 blockchain protocol scaffold complete
- Next phase: PHASE 09 Automatic GUI Update System

## Current Objective
Define the canonical universe synchronization system that connects the Base/EVM chain registries, rebuildable indexer mirror, verified content-addressed canon packages, local Godot cache, and client update flow.

The design rule is simple:

```text
The blockchain records canon.
The indexer mirrors canon for fast reads.
The engine verifies and displays canon.
The local cache accelerates display but is never canonical.
```

## Plain-English Model
When a new canon record is approved, paused, deprecated, superseded, or activated on-chain, the indexer listens for the event, verifies the manifest hash and status, stores a rebuildable mirror, computes a client diff, and exposes that diff to clients. The Godot client verifies package hashes, updates local display/cache, and warns users if the client is stale, offline, desynced, or missing required capabilities.

## Phase 08 Scope
Included:
- chain event listener scaffold
- event cursor model
- verified local/indexer cache concept
- client sync service concept
- state diffing model
- content manifest verification model
- safe migration and rollback model
- stale-client warnings
- offline limitations
- desync detection
- cache repair/rebuild process

Not included:
- production RPC connection
- real contract ABI compilation
- live Base Sepolia deployment
- production database migrations
- production Godot UI screens
- GUI manifest updates
- real crash telemetry
- PvP settlement
- final NFT transfer logic

## Sync Architecture

```text
Base / EVM Chain
  CanonManifestRegistry events
  UniverseRegistry events
  DefinitionRegistry events
  TitleRegistry events
  GovernanceProposalRegistry events
        ↓
Phase 08 Chain Event Listener
        ↓
Event Cursor Store
        ↓
Manifest + Canon Record Verifier
        ↓
Verified Indexer Mirror
        ↓
Client Sync API / Diff Service
        ↓
Godot World Sync Client
        ↓
Local Verified Cache
        ↓
Canon Runtime / Scene Assembly
```

## Canon Event Types
Phase 08 models these events at the sync layer:
- `CANON_REGISTERED`
- `CANON_STATUS_CHANGED`
- `CANON_SUPERSEDED`
- `DEFINITION_REGISTERED`
- `TITLE_REGISTERED`
- `GOVERNANCE_PROPOSAL_REGISTERED`
- `GOVERNANCE_PROPOSAL_APPROVED`
- `SCHEMA_VERSION_ACTIVATED`
- `CLIENT_MIN_VERSION_CHANGED`

## Canon Status Handling

| Canon Status | Client Behavior |
|---|---|
| `PENDING` | Do not display as active canon. May show only in proposal/review tools. |
| `ACTIVE` | Display and load after verification. |
| `PAUSED` | Hide from gameplay or restrict interaction; show warning if already cached. |
| `DEPRECATED` | Do not use for new sessions; may preserve historical display. |
| `SUPERSEDED` | Replace with successor record after safe migration. |
| `REJECTED` | Do not load as canonical content. |

## Manifest Verification Flow

```text
1. Receive canon event.
2. Read manifest URI and expected hash from chain/indexer record.
3. Fetch content-addressed package.
4. Hash package bytes/canonical JSON.
5. Compare computed hash to on-chain hash.
6. Validate schema version and package shape.
7. Validate status and activation rules.
8. Write verified mirror entry.
9. Expose diff to clients.
```

If verification fails, the indexer must quarantine the record and clients must not load it as canon.

## Client Sync Flow

```text
1. Client starts or enters a zone.
2. Client asks sync API for latest universe state diff.
3. Client compares local cache version against verified indexer version.
4. Client downloads required packages.
5. Client verifies package hashes.
6. Client updates local verified cache.
7. Canon runtime assembles scenes from verified packages.
8. Client warns if stale, offline, unsupported, or desynced.
```

## Local Cache Rule
Local cache exists only for performance, offline viewing, and faster scene assembly. It cannot mint items, approve expansions, change ownership, create law status, alter bounties, transfer titles, or create canon.

## State Diff Model
A client sync diff should include:
- `from_version`
- `to_version`
- `chain_id`
- `block_range`
- `changed_records`
- `required_packages`
- `removed_or_paused_records`
- `minimum_client_version`
- `schema_version`
- `warnings`
- `repair_required`

## Safe Migration Flow
Schema or ruleset upgrades should follow:

```text
proposal → validation → approval → timelock → activation → indexer mirror → client warning/update → cache migration → post-migration verification
```

Clients that cannot support the new schema must block dangerous gameplay and present a stale-client warning.

## Rollback and Supersession
The project uses append-only canon, not silent overwrites. Bad content can be paused, deprecated, or superseded, but the historical chain record remains. The sync system must expose the active replacement and preserve audit trail references.

## Offline Mode Limitations
Offline mode may allow:
- viewing cached profiles
- reading cached canon packages
- local private practice/sandbox previews

Offline mode may not allow:
- earning canonical XP or credits
- minting items
- looting PvP corpses
- transferring titles
- participating in canonical arena outcomes
- submitting governance proposals
- claiming land

## Desync Detection
Desync is detected when:
- local manifest hash differs from on-chain hash
- local canon version is older than required minimum
- schema version unsupported
- package verification fails
- event cursor gap is detected
- indexer mirror conflicts with chain query

## Cache Repair/Rebuild
Repair steps:
1. stop gameplay interactions that require canon certainty
2. mark local cache as suspect
3. delete affected records or full cache
4. refetch verified canon records
5. verify package hashes
6. rebuild local cache
7. re-run state hash check
8. resume only after status is clean

## Security Principles
- Never trust the client for canonical state.
- Never trust the indexer as authority.
- Never load unapproved content as canon.
- Never hide a paused/deprecated/superseded status from the client.
- Never let stale clients participate in high-risk settlement flows.
- Never store private keys, seed phrases, or wallet secrets in sync logs.

## Phase 08 Scaffold Files
- `phase08_chain_event_listener_20260521.ts`
- `phase08_event_cursor_store_20260521.ts`
- `phase08_verified_universe_cache_20260521.ts`
- `phase08_client_sync_api_20260521.ts`
- `phase08_world_sync_client_20260521.gd`
- `phase08_cache_repair_service_20260521.gd`
- `world_sync_event_phase08_20260521.schema.json`

## Deferred to Later Phases
- Phase 09: GUI warning/display layer
- Phase 13: production governance workflows
- Phase 15: multiplayer/session sync and desync enforcement
- Phase 18: telemetry and crash/bug report integration
- Phase 19: security/performance validation and fuzz tests
- Phase 21: Codex handoff with validation commands
