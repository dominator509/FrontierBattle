# DATA SCHEMA — PHASE17_20260521

## Current Objective

Define the first creator-content data model for editor-generated content packs and validation reports.

## Schema Families

```text
/content/schemas
├── editor_content_pack_phase17_20260521.schema.json
├── content_validation_report_phase17_20260521.schema.json
├── world_region_manifest_phase12_20260521.schema.json
├── governance_proposal_phase13_20260521.schema.json
├── visual_style_manifest_phase14_20260521.schema.json
├── combat_result_phase10_20260521.schema.json
└── progression_result_phase11_20260521.schema.json
```

## Content Pack Envelope

Every editor content pack should include:

```text
content_pack_id
content_pack_version
creator_id
content_mode
required_engine_version
required_protocol_version
required_capabilities
canon_status
manifest_hash
asset_manifest_hash
schema_version
content_modules
validation_requirements
warnings
```

## Content Modules

Phase 17 supports placeholders for:

- maps and chunks;
- zones and safety rules;
- items and equipment;
- enemies and NPCs;
- skills and abilities;
- quests and events;
- dialogue;
- localization;
- visual/style references;
- law/bounty/contraband rules;
- land/claims/bases/shops/vehicles references.

## Required Canon Fields

All proposal-ready content must identify:

```text
source content hash
asset package hash
schema version
ruleset version
creator wallet or identity reference
validation report hash
governance proposal target, if submitted
activation status
supersession/migration metadata, if applicable
```

## Data Authority Rule

Schemas validate shape. They do not create canon. Passing a schema is necessary but not sufficient for canonical activation.

## Versioning Rule

All schema changes must be versioned, append-only, and compatibility-checked against prior content packs.
