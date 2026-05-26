# DESIGN AMENDMENT 08 — Canon-Driven Engine and Universe Runtime

## Purpose
Define how the engine, UDL, manifests, and blockchain canon fit together so the engine knows what exists and what appears.

## Core Rule
The blockchain does not run the game engine. The blockchain publishes canonical universe truth. The engine reads that truth, verifies it, and renders/simulates only what canon allows.

## Core Pipeline

```text
Canon Registry
→ Approved Manifest Hash
→ Verified Canon Package
→ Engine Runtime Assembly
→ Player Action
→ Validation
→ Canon Settlement / Event Record
```

## What Exists vs What Appears

### What Exists
Canonical protocol truth:
- this planet exists
- this zone exists
- this deed belongs to this owner
- this item exists and is held by this character/vault/corpse/shop
- this law/ruleset is active
- this expansion is approved

### What Appears
Engine runtime presentation:
- render the planet on the map
- assemble the zone scene
- show the house, vendor, NPC, vehicle, gate, dungeon, or corpse
- display warnings
- spawn valid encounters from approved tables
- apply local legality and consequence rules

## Engine Runtime Flow

```text
enter zone
→ request indexed canon view
→ verify manifest hash against chain
→ load content-addressed package/assets
→ check client capability and ruleset version
→ assemble scene from UDL/manifest
→ apply law, PvP, loot, tech, species, class, and land rules
→ run local deterministic simulation
→ submit meaningful signed commands/results for validation
```

## Current Local Scaffold - 2026-05-25

`npm run test:canon-package` validates a local non-canonical Phase 06 package-flow gate. The gate verifies the dev manifest/package hash, stages the package in temporary content-addressed storage, serves a mirror record through the Phase 08 verified canon sync endpoint, and mirrors client hash verification.

## Current Runtime Implementation - 2026-05-26

`indexer/content/phase08_content_addressed_package_fetcher_20260526.ts` implements content-addressed package fetching with SHA-256 verification before bytes or JSON are returned. It supports local CAS, file URLs, HTTP(S) mirrors, IPFS gateway resolution, Arweave gateway resolution, and S3-compatible HTTP base URLs.

Durable production content-addressed storage, live chain registration, deployed indexer/API hosting, CDN/mirror operations, real Godot scene loading, and promotion approvals remain open.

## Canon Runtime Modules

```text
/engine/canon_runtime
  CanonClient
  ManifestVerifier
  UniverseLoader
  ZoneAssembler
  EntityFactory
  ItemFactory
  SpeciesFactory
  ClassFactory
  LawRuntime
  BountyRuntime
  PvPRulesRuntime
  LootRulesRuntime
  TechPolicyRuntime
  LandRuntime
  ShopRuntime
  VehicleRuntime
  WarningRuntime
```

## Active Decisions
- The engine is canon-driven and content-manifest-driven.
- The engine must not hardcode official universe content as final truth.
- UDL/manifests define what exists, what appears, what rules apply, and what consequences occur.
- Clients may cache and display, but verified protocol state wins when there is conflict.
