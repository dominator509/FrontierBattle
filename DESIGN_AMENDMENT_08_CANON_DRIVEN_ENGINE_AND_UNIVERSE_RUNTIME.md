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
