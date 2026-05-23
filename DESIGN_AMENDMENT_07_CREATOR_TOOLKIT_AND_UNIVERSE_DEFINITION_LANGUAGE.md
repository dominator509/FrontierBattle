# DESIGN AMENDMENT 07 — Creator Toolkit and Universe Definition Language

## Purpose
Define how outside creators and developers can expand the universe safely without uploading arbitrary executable code or bypassing canon governance.

## Core Rule
The universe should be expandable through a creator toolkit, validated manifests, and a restricted deterministic Universe Definition Language rather than arbitrary creator code.

## Creator Toolkit Modules

```text
/tools
  /universe-editor
  /map-editor
  /item-editor
  /npc-editor
  /quest-editor
  /land-claim-editor
  /vehicle-editor
  /shop-editor
  /law-and-bounty-editor
  /balance-simulator
  /content-validator
  /proposal-builder
  /manifest-signer
  /test-runner
```

## Universe Definition Language
UDL describes content and rules such as:
- sectors/worlds/planets/zones
- tech policies
- laws and bounty rules
- PvP/full-loot/hardcore rules
- items, classes, species, NPCs, quests, shops
- land parcels and claim events
- vehicles and travel routes
- loot tables and reward rules

UDL should be:
- deterministic
- restricted
- schema-validated
- balance-checked
- safe for client loading
- governance-approved before canon activation

## Canonical Expansion Flow

```text
creator builds content
→ local validation
→ balance/security/anti-bot checks
→ signed manifest/package
→ on-chain proposal
→ consensus review/vote
→ timelock
→ active canon record
→ client sync
```

## Canon Rule
No expansion becomes canonical through upload alone. New worlds, planets, zones, dungeons, species, items, quests, land parcels, vehicles, shops, laws, or rulesets require validation and consensus approval before the protocol recognizes them as canon.

## Active Decisions
- Build creator toolkit first; custom general-purpose programming language later only if justified.
- UDL is a safe domain-specific language, not arbitrary executable creator code.
- Unofficial/private mods may exist locally but cannot affect official canon, economy, XP, items, land, or ownership.
- Canonical expansion requires validation, review, consensus approval, and on-chain manifest hashes.
