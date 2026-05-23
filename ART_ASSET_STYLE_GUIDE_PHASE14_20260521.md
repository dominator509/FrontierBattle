# ART ASSET STYLE GUIDE — PHASE 14 VERSION 20260521

## Version Identity
- Versioned filename: `ART_ASSET_STYLE_GUIDE_PHASE14_20260521.md`
- Phase status: Phase 14 deliverable
- Next phase: Phase 15 — PvE/PvP/multiplayer networking

## Purpose
Define clean-room asset style guidance for future artists, UI designers, and creator-tool contributors.

## Originality Rule
Assets must be original. Do not trace, extract, recolor, upscale, or imitate protected commercial game assets.

## Recommended Baseline Style
A practical MVP style should prioritize speed and readability:

```text
2D tactical board presentation
+ modular tile sets
+ expressive item/character cards
+ stylized portraits or avatar busts
+ original icon system
+ readable maps
+ optional retro display filters
```

## Tactical Assets
- terrain tiles: simple silhouette, clear movement/collision meaning
- cover: visibly directional or height-coded
- hazards: animated or marked with strong icon labels
- zone overlays: transparent enough to preserve unit readability
- corpse/ghost markers: obvious but not grotesque

## Character / Species Presentation
- humans/Terrans should be the baseline readability reference.
- alien/theoretical being-type inspiration must be fictionalized and original.
- species silhouettes may vary, but combat readability and equipment-slot clarity must remain.
- avatar customization cannot obscure armor class, weapon family, bounty state, or faction/hostility.

## Item Presentation
Every item card should have:

- name
- type
- rarity
- risk state
- transfer state
- equip legality summary
- jurisdiction/contraband warnings when applicable
- storage state: carried, equipped, vault, shop, escrow, corpse

## Rarity Visual Treatment
Rarity visuals should communicate identity without implying pay-to-win.

| Rarity | Treatment |
|---|---|
| Common | plain border, neutral marker |
| Uncommon | subtle accent notch |
| Rare | distinct geometry marker |
| Epic | animated or highlighted edge, restrained |
| Legendary | unique silhouette/card frame |
| Relic | lore plaque + restrictions/format flags |

## Map Assets
- planet/world/region markers must support tech level, safety, jurisdiction, claimability, route type, and canon/proposal status.
- land parcels, bases, shops, docks, hangars, and travel gates should use consistent map grammar.

## Governance Assets
- proposals should look like drafts until approved.
- canonical active content should use verified/canon markers.
- paused/deprecated/superseded content must not look active.

## Accessibility Baseline
- no color-only indicators
- icons with labels
- scalable text
- high contrast fallback
- reduced motion fallback
- readable warning panels
- obvious confirmation controls
