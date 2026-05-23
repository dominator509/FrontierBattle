# EDITOR AND MODDING SPEC — PHASE17_20260521

## Current Objective

Define the first creator-tooling architecture for the universe protocol without weakening clean-room, governance, canon, anti-cheat, or balance boundaries.

## Core Design Rule

```text
Easy creation. Hard canonization.
```

Creators may build maps, zones, items, enemies, skills, quests, dialogue, localization, visual packages, balance patches, and content packs. None of those become canonical just because they exist locally. Canonical universe content requires validation, governance approval, timelock, and chain-recognized activation.

## Content Modes

| Mode | Canonical? | Economy Impact? | Use |
|---|---:|---:|---|
| Local Draft | No | No | Creator editing and private iteration |
| Local Playtest Mod | No | No | Single-player/private testing |
| Private Server Pack | No | No official economy impact | Community/private hosting |
| Submitted Proposal | No | No | Candidate for validation/review |
| Validated Proposal | No | No | Passed automated checks |
| Approved Expansion | Pending | No until activated | Passed governance/consensus |
| Canonical Active Content | Yes | Yes, if rules permit | Chain-recognized universe content |
| Deprecated/Superseded Content | Historical | Controlled | Append-only record remains |

## Editor Toolkit Modules

```text
Universe Editor Toolkit
├── map editor
├── zone editor
├── tile/chunk editor
├── item editor
├── enemy/NPC editor
├── skill/ability editor
├── quest/event editor
├── dialogue editor
├── faction/law/bounty editor
├── land/parcel/claim editor
├── vehicle/mount/shop editor
├── localization editor
├── asset-pack manager
├── content validator
├── balance simulator hook
├── proposal packager
├── governance submission adapter
└── local mod loader/test runner
```

## Content Pack Lifecycle

```text
Draft content pack
→ schema validation
→ asset reference validation
→ balance/economy linting
→ anti-bot/farmability linting
→ local/private playtest
→ proposal packaging
→ manifest hash generation
→ governance submission
→ consensus/vote/timelock
→ canon registry activation
```

## Local Mod Rules

Local/private mods may exist for private/local play.

Local mods may:

- add private maps, private encounters, local test items, dialogue, NPCs, and UI/localization overlays;
- run in local/offline/private contexts;
- use explicit non-canonical labels;
- export proposal packages.

Local mods may not:

- mint official NFTs;
- create official XP, credits, or progression;
- bypass warnings for hostile, lootable, bounty, or hardcore states;
- impersonate canonical content;
- alter official ownership, settlement, governance, or chain state;
- silently replace approved canon packages.

## Canon Safety UX

Every non-canonical content pack must be visibly labeled:

```text
LOCAL / NON-CANONICAL CONTENT
No official XP, loot, ownership, bounty, hardcore, governance, or economy settlement will occur.
```

## Editor Authority Boundary

Editor tools are content-authoring tools, not universe authorities. The blockchain canon registry, approved manifest hashes, validator/indexer review, and governance/timelock activation remain the official authority path.

## Phase 17 Deliverable Status

This phase creates scaffolds and specifications only. It does not create a production editor, live mod portal, creator marketplace, or real governance transaction flow.
