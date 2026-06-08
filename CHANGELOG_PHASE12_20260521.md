# CHANGELOG — PHASE 12 VERSION 20260521

## Version Identity
- Versioned filename: `CHANGELOG_PHASE12_20260521.md`
- Current phase status: Phase 12 complete
- Next phase: Phase 13 — Governance + User-Created Expansion System

## Added
- 2026-06-08 follow-up: Phase 12 title location handoff package CLI for deterministic governance-only `TitleRegistry.setTitleLocation(bytes32,bytes32)` call packages from validated coordinate-registry handoffs.
- Phase 12 roadmap and source-review log.
- Large World + Map System specification.
- World Region Format specification.
- Versioned Phase 12 world design spec update.
- Region/chunk/expansion JSON schemas and development fixtures.
- World runtime GDScript scaffolds for coordinates, manifests, chunk streaming, tile metadata, collision, encounters, travel, map events, minimap projection, procedural hooks, and expansion proposal modeling.
- Phase 12 validation script and report.

## Preserved
- Clean-room boundary.
- Canon-driven engine rule.
- Blockchain registry as canonical authority.
- Indexer/client/cache as non-canonical mirrors.
- Versioned-file-only artifact rule.

## 2026-06-08 - Local Content-Addressed World Asset Fetch
- Added `content/world-fixtures/phase12_content_addressed_asset_package_manifest_20260608.json` and `tools/world/phase12_content_addressed_asset_fetcher_20260608.ts`.
- The fetcher rehearses local CAS and mirror fallback for region manifest, chunk catalog, collision layer, and minimap tile packages with SHA-256 verification, byte budgets, required world-manifest review, redacted local paths, and no canon/location-settlement authority.
- Kept deployed durable CDN/storage fetch, exported-build/device streaming performance, networked/canonical location settlement, and platform memory/performance approval external.

## 2026-06-08 - Local Coordinate Registry Hook
- Added `content/world-fixtures/phase12_coordinate_registry_hook_fixture_20260608.json` and `tools/world/phase12_coordinate_registry_hook_validator_20260608.ts`.
- The validator checks nested Region/Zone/Chunk coordinate bounds, chunk placement, content-addressed manifest hashes, governance approval references, and TitleRegistry location handoff review boundaries without granting canon, activation, settlement, or location-settlement authority.
- Kept live deployed coordinate registry hooks, Base/Base Sepolia registry deployment, on-chain title-location execution, production database persistence, and platform approval external.

## 2026-06-08 - Local Region Proposal Event Indexer
- Added `content/world-fixtures/phase12_region_proposal_indexer_fixture_20260608.json` and `indexer/world-indexer/phase12_world_region_proposal_indexer_20260608.ts`.
- The indexer mirrors Region/Zone canon registration events and `REGION_EXPANSION` governance proposal events into deterministic rebuildable diffs without canon, activation, settlement, reward, or location-settlement authority.
- Kept live deployed coordinate registry/indexer ingestion, Base/Base Sepolia deployment, on-chain activation, production database persistence, and platform approval external.

## 2026-06-08 - Local Procedural Preview Generator
- Added `content/world-fixtures/phase12_procedural_preview_plan_20260608.json` and `tools/world/phase12_procedural_preview_generator_20260608.ts`.
- Extended `engine/world-runtime/phase12_procedural_generation_hook_20260521.gd` with local preview generation and validation snapshots for deterministic chunk/tile/anchor output.
- Kept canonical procedural region activation, protocol-approved generator versions, deployed content hosting, device performance proof, and location settlement external.

## 2026-06-07 - Local Combat Session Lifecycle
- Extended `apps/godot-client/project/src/world/phase12_world_map_view_20260527.gd` with local combat-session launch, return, and lifecycle snapshots for encounter anchors.
- Added deterministic handoff, launch, return, and lifecycle hashes while preserving validator/indexer/on-chain review requirements before rewards, progression, or location settlement can become official.
- Kept networked combat-session execution, canonical location settlement, exported-build/device performance proof, and platform approval external.

## 2026-06-07 - Local Minimap Semantic Polish
- Extended `apps/godot-client/project/src/world/phase12_world_map_view_20260527.gd` so `phase12.minimap_render.v1` snapshots include grid bounds, selected-cell labels, a deterministic legend, semantic cell labels, and `legend_hash`.
- Added `MinimapLegendLabel` and Godot scaffold/static validation markers for symbol-plus-text minimap semantics without granting canon, settlement, or location authority.
- Kept durable CDN/content-addressed chunk hosting, exported-build/device streaming performance, real device QA, canonical location settlement, and platform approval external.

## Deferred
- Production map rendering.
- Live region governance approval.
- Live blockchain coordinate registry deployment.
- Protocol-approved production procedural generation.
- Production minimap UI.
- Real land-claim, shop, vehicle, ship, base, and storage settlement.
