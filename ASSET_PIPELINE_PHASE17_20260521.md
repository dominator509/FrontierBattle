# ASSET PIPELINE — PHASE17_20260521

## Current Objective

Define how creator/editor assets move from local authoring to validated content packages while preserving canon, platform, and clean-room boundaries.

## Pipeline

```text
raw creator assets
→ import staging
→ normalization
→ metadata extraction
→ prohibited-content scan placeholder
→ format compatibility check
→ content-addressed package hash
→ editor content-pack reference
→ validation report
→ proposal package
→ governance review
→ canonical manifest reference if approved
```

## Asset Types

Phase 17 recognizes placeholders for:

- 2D sprites/tiles/icons;
- UI layouts and visual tokens;
- maps/chunks;
- dialogue/localization text;
- audio references;
- animation descriptors;
- avatar/species preview descriptors;
- item/equipment icons;
- lore/quest documents;
- proposal screenshots or preview media.

## Clean-Room Rule

Creator assets must be original, licensed, or otherwise cleared. Abandonware inspiration may inform abstract design goals, but copied assets, names, maps, code, or proprietary content must not enter the canonical pipeline.

## Canonical Asset Rule

The blockchain stores approved content/package hashes and status. Heavy assets live off-chain in content-addressed storage or equivalent storage, but clients must verify hashes before loading them as approved content.

## Platform Rule

Platform clients may expose different authoring/submission features according to platform rules, but platform limitations must not change canonical universe truth.

## Phase 17 Limits

This is a scaffold. No actual image/audio transcoding, IP scanning, CDN publishing, content-addressed storage gateway, or marketplace publishing is implemented in this phase.
