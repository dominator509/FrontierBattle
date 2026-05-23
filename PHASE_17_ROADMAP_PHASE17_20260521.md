# PHASE 17 ROADMAP — Editor, Modding, Proposal Builder, and Content Pipeline

Version: PHASE17_20260521  
Status: Complete  
Source basis: uploaded project source files plus extracted `abandonware_resurrection_phase16_decentralized_hosting_versioned_20260521.zip`.

## Current Objective

Create the first scaffold for creator/editor tooling, local mod loading, content validation, asset pipeline, content-pack packaging, and governance proposal preparation while preserving the project rule that canonical universe changes require validation, consensus/governance approval, timelock, and blockchain-recognized activation.

## Authorized Phase 17 Tasks

1. Create a versioned Phase 17 roadmap.
2. Create a versioned editor/modding specification.
3. Create a versioned data schema specification.
4. Create a versioned asset pipeline specification.
5. Scaffold creator tool modules where practical.
6. Scaffold local mod/content-pack runtime models where practical.
7. Scaffold content validation and proposal packaging models where practical.
8. Add schemas and fixtures for editor content packs and validation reports.
9. Add validation tests for Phase 17 files and source-of-truth boundaries.
10. Update versioned control docs only.

## Explicit Non-Goals

- No production editor GUI.
- No production asset importer.
- No real governance submission transaction.
- No live chain deployment.
- No arbitrary creator script execution.
- No automatic canonization of local mods.
- No final mod marketplace, workshop, or revenue sharing.

## Required Authority Boundaries

- Local/private mods may exist for local/private play.
- Canonical universe content must pass validation, packaging, governance approval, timelock, and chain-recognized activation.
- Content packs are not canonical by themselves.
- Editor tools may generate manifests and proposals, but cannot mint items, finalize XP, alter ownership, activate canon, bypass warnings, or settle outcomes.

## Deliverables

- `EDITOR_AND_MODDING_SPEC_PHASE17_20260521.md`
- `DATA_SCHEMA_PHASE17_20260521.md`
- `ASSET_PIPELINE_PHASE17_20260521.md`
- editor/proposal-builder/content-validator scaffold files
- content-pack and validation-report schemas
- dev content-pack fixture
- Phase 17 validation test
- versioned control docs
