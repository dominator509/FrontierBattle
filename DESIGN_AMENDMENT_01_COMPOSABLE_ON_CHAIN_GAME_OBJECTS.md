# DESIGN AMENDMENT 01 — Composable On-Chain Game Objects

## Purpose
Capture the project decision that characters, equipment, inventory, and other high-value game objects should be ownable, composable, transferable where appropriate, and recognized by the canonical universe protocol.

## Core Rule
The protocol supports wallet-owned game objects, but not every form of progression or status should be freely transferable. Ownership, fairness, and competitive integrity must be designed together.

## Object Model

| Object | Recommended Model | Transferable | Notes |
|---|---|---:|---|
| Character | Unique character token/deed | Yes, with mode restrictions | Represents identity, progression summary, build history, cosmetics, and ownership. |
| Character Inventory | Character-bound vault/account abstraction | Partially | Lets a character hold gear and trophies while still allowing lockers/vaults. |
| Weapons / Armor / Gear | Multi-token item registry | Yes, if not soulbound/locked | Items can be traded, looted, equipped, stored, or escrowed. |
| Legendary Relics | Unique or limited item record | Yes, governed | Strong provenance; may be format-restricted. |
| Consumables / Materials | Stackable item records | Usually yes | Should not require one token per potion/resource unless necessary. |
| Credits | Earned-only utility currency for MVP | No in MVP | Not purchasable and not freely tradeable at launch. |
| Achievements / Reputation | Soulbound status records | No | Cannot be bought or transferred. |

## Character Composition
A character should be composed from separate modules:

```text
Character Identity
+ Species / origin
+ Class / specialization
+ Build state
+ Equipment loadout
+ Inventory/vault references
+ Reputation/law state
+ Cosmetic/avatar state
+ Ownership record
```

## Fairness Rule
Rarity does not mean unlimited power. Rare items should have power budgets, requirements, drawbacks, and format restrictions.

## Active Decisions
- Characters are intended to become ownable composable game objects.
- Weapons, armor, items, mounts, vehicles, deeds, titles, and shop rights can be transferable when rules allow.
- Reputation, ranked standing, moderation history, anti-cheat trust, and selected achievements should be soulbound/non-transferable.
- Competitive formats may restrict, normalize, or ban certain items without deleting ownership.
- The game protocol must never sell power items directly as a pay-for-advantage mechanic.
