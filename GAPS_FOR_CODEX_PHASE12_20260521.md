# GAPS FOR CODEX â€” PHASE 12 VERSION 20260521

## Canonical Reconciliation - 2026-06-09

- Reconciliation status: this phase file is retained for historical context and is no longer the active executable backlog.
- Active authoritative backlog: GAPS_FOR_CODEX_PHASE21_20260521.md.
- Filled locally: many older phase items are now implemented (or their direct dependencies were removed) by later Phase 21 work where executable commands/tests/fixtures and evidence paths exist.
- Remaining internal work: see phase-specific sections in this file and prioritize items with executable local gates in the active Phase 21 backlog.
- External evidence still required when cited: hosted services, production credentials, legal/privacy/security approvals, and store/platform-signature approvals.

## 2026-06-09 Evidence Sweep

- Reconciled world/map/runtime coverage against current Phase 21 state; streaming/procedural/hand-off surfaces now have local executable evidence tracked in the active backlog.
- No additional local blockers introduced by this pass.
- Remaining non-local execution blockers remain production deployment, canonical location settlement, and platform approvals.


## Phase 21 Reconciliation - 2026-06-06

- Reconciliation status: partially filled locally by later Phase 21 work.
- Filled locally since this file was written: mounted world map view, minimap summaries, native minimap render controls with deterministic render snapshots, minimap legend/selected-cell/semantic-label polish, travel warnings, encounter anchors, content-addressed asset package checks, combat handoff previews, local combat-session launch/return lifecycle evidence, loaded-chunk estimates, local chunk file/catalog fetching, neighbor-ring chunk streaming, local content-addressed world asset fetch rehearsal with hash verification and mirror fallback evidence, Godot chunk-streaming stress snapshots with memory/minimap budget blockers, origin starting-area maps, world streaming stress fixtures, a Phase 12 region content breadth matrix for terrain/biome/POI/dungeon/city/base/ship/travel/encounter/event coverage, local deterministic procedural preview generation/validation, local coordinate registry hook validation, local rebuildable region/proposal event-indexer ingestion, local economy/title settlement review matrix coverage for land/base/shop/vehicle/mount/ship/locker/crafting boundaries, and presentation profiles.
- Still internally fillable: additional region content fixture breadth only when new authored map/layout formats or production tuning targets are added by the roadmap.
- External evidence required: durable content-addressed asset hosting, deployed client loading, device memory profiling, networked/canonical location settlement, and platform performance approval.
- Authoritative active backlog: `GAPS_FOR_CODEX_PHASE21_20260521.md`.

## Version Identity
- Versioned filename: `GAPS_FOR_CODEX_PHASE12_20260521.md`
- Current phase status: Phase 12 complete
- Next phase: Phase 13 â€” Governance + User-Created Expansion System

## Current Known Gaps

### Runtime / Godot
- Status update 2026-05-27: Godot headless runtime validation now includes `apps/godot-client/project/src/world/phase12_world_map_view_20260527.gd`.
- The mounted Phase 12 world map view loads region manifests, renders chunk/tile grids, projects minimap summaries, previews travel warnings for dangerous zone transitions, exposes validation-bound encounter anchors as non-canonical client cache state, verifies content-addressed asset package references for local client loading, builds non-canonical Phase 10 combat-session handoff previews, and estimates loaded-chunk memory budgets.
- Status update 2026-06-06 chunk streaming pass: `engine/world-runtime/phase12_chunk_streamer_20260521.gd` now fetches local chunk JSON files and in-memory chunk catalogs, validates schema/key/content-hash/authority boundaries, streams neighbor rings, emits non-canonical fetch/stream/snapshot reports, and is covered by Godot headless validation.
- Status update 2026-06-07 stress snapshot pass: `engine/world-runtime/phase12_chunk_streamer_20260521.gd` now emits `phase12.chunk_stream_stress_snapshot.v1` local headless evidence for origin/neighbor-ring loading, tile/anchor/minimap counts, memory estimates, deterministic stress hashes, non-canonical/procedural-preview authority boundaries, and explicit loaded-chunk/memory/minimap over-budget blockers.
- Remaining work: deployed durable CDN/content-addressed storage fetch evidence, exported-build/device chunk-streaming performance evidence, networked combat-session execution, networked/canonical location settlement, and platform/device memory-budget testing.
- No exported-build/device performance-tested chunk streaming; the stress snapshot is local headless evidence only.
- Status update 2026-06-06: `apps/godot-client/project/src/world/phase12_world_map_view_20260527.gd` now renders a native `MinimapGrid` with safety color tokens, text symbols, tooltips, deterministic `phase12.minimap_render.v1` snapshots, and explicit no-canonical/no-settlement authority.
- Status update 2026-06-07 minimap semantic polish pass: the world map view now emits deterministic minimap legend entries, `legend_hash`, grid bounds, selected-cell labels, and per-cell `semantic_label` text through `phase12.minimap_render.v1`, and renders a `MinimapLegendLabel` so the local minimap is not color-only.
- Status update 2026-06-07 combat lifecycle pass: the world map view now emits `phase12.combat_session_launch.v1`, `phase12.combat_session_return.v1`, and `phase12.combat_session_lifecycle.v1` local evidence, including encounter handoff hashes, return anchors, unvalidated Phase 10 result hashes, validator/indexer/on-chain review requirements, and no client reward/progression/location-settlement authority.
- No mobile/web memory budget testing beyond local loaded-chunk estimate coverage.

### Data / Content
- Region/chunk/proposal schemas remain first-pass scaffolds, but the reconciliation pass now requires content-addressed `sha256:<64 hex>` hashes for chunk, region, and proposal hash fields covered by the Phase 12 schemas and validation.
- Status update 2026-06-06 content breadth pass: `content/world-fixtures/phase12_region_content_breadth_matrix_20260606.json` and `tools/world/phase12_region_content_breadth_matrix_20260606.ts` now enforce local fixture coverage for terrain taxonomy, biome catalog, POI taxonomy, dungeon format, city layout, base layout, ship layout, travel routes, encounter anchors, and map events without client canon/location-settlement authority.
- Status update 2026-06-08 procedural preview pass: `content/world-fixtures/phase12_procedural_preview_plan_20260608.json`, `tools/world/phase12_procedural_preview_generator_20260608.ts`, and `engine/world-runtime/phase12_procedural_generation_hook_20260521.gd` now generate and validate a deterministic local procedural preview with bounded chunk/tile counts, anchor coverage, memory estimates, replay-stable preview hashes, and protocol-approval boundaries.
- Status update 2026-06-08 coordinate registry hook pass: `content/world-fixtures/phase12_coordinate_registry_hook_fixture_20260608.json` and `tools/world/phase12_coordinate_registry_hook_validator_20260608.ts` now validate local World/Region/Zone/Chunk coordinate bounds, content-addressed manifest hashes, governance approval references, and TitleRegistry location handoff review requirements without canon, activation, settlement, reward, or location-settlement authority.
- Status update 2026-06-08 title location handoff package pass: `tools/world/phase12_title_location_handoff_package_20260608.ts` and `npm run world:title-location-package` now convert validated coordinate-registry title-location handoffs into deterministic `TitleRegistry.setTitleLocation(bytes32,bytes32)` governance call packages with required validator/indexer/on-chain review checks, package hashes, and cast command templates. Governance signing, broadcast, chain confirmation, deployed indexer verification, and canonical location finality remain external evidence.
- Status update 2026-06-08 region proposal indexer pass: `content/world-fixtures/phase12_region_proposal_indexer_fixture_20260608.json` and `indexer/world-indexer/phase12_world_region_proposal_indexer_20260608.ts` now mirror Region/Zone canon registration events plus `REGION_EXPANSION` governance proposal events into a rebuildable, non-canonical indexer diff with no canon, activation, settlement, reward, or location-settlement authority.
- Local content-addressed world asset fetch rehearsal now exists through `content/world-fixtures/phase12_content_addressed_asset_package_manifest_20260608.json` and `tools/world/phase12_content_addressed_asset_fetcher_20260608.ts`, covering region manifest, chunk catalog, collision layer, and minimap tile package hashes plus mirror fallback and no client canon/location-settlement authority. Deployed CDN/storage fetch evidence remains external.
- No protocol-approved/canonical procedural generator implementation exists; local deterministic procedural preview generation now exists.

### Blockchain / Indexer
- World-coordinate registry hooks now have local executable fixture validation for nested Region/Zone/Chunk coordinate bounds and TitleRegistry location handoff review boundaries, but no deployed canonical registry hook.
- No live Base/Base Sepolia coordinate registry deployment.
- No live deployed event-indexer ingestion for map/region proposals; local fixture-backed rebuildable ingestion now exists for Region/Zone canon events and `REGION_EXPANSION` proposal events.
- No final land-claim, deed, shop, vehicle, ship, mount, base, locker, or crafting settlement. Local Phase 11 economy/title matrix coverage now validates review-ready handoff categories, but official settlement still requires deployed validator/indexer evidence and TitleRegistry/SettlementRegistry execution.

### Governance
- Region expansion proposals are draft structures only.
- Consensus/voting/timelock/curation rules are deferred to Phase 13.

### Gameplay
- World encounters are now surfaced by the mounted Phase 12 world map scene as validation-bound encounter anchors with non-canonical Phase 10 combat-session handoff previews and local launch/return lifecycle evidence; real networked combat-session execution, validator/indexer approval, and canonical settlement remain external.
- Travel previews now surface warning requirements, and validated title-location handoffs can now be packaged into governance-only `TitleRegistry.setTitleLocation` call evidence locally; actual networked/canonical location settlement still requires validator/indexer approval, governance execution, on-chain confirmation, and deployed services.
- Map events are runtime hints unless future validation requires settlement.

## Stale Gaps Removed
This version does not claim that the blockchain stack is unselected or that earlier phases are current. The selected stack remains Godot 4.x/GDScript-first plus Base/EVM/Solidity/Foundry plus TypeScript indexer/API.
