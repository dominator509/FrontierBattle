# CLEAN_ROOM_POLICY.md

## Purpose
This project uses old DOS tactical/RPG game archives only as historical reference material for high-level mechanics, architecture patterns, and file-organization research. The new engine, world protocol, data schemas, names, assets, story, UI, and code must be original.

## Non-Negotiable Rules
- Do not copy source code verbatim.
- Do not translate old binary/code behavior line-by-line into a new language.
- Do not reuse original copyrighted assets, sprites, sounds, maps, dialogue, prose, names, characters, factions, or lore.
- Do not preserve proprietary function/class names unless they are generic technical terms.
- Do not claim production readiness until external builds/tests verify it.
- Assume restrictive copyright unless a clear permissive license is proven.

## Allowed Analysis
Allowed clean-room analysis includes:
- broad gameplay systems
- tactical turn structure
- conceptual combat flow
- general map/world organization
- abstract RPG progression patterns
- high-level save/load behavior
- file category inventory
- coarse data-format identification
- platform limitations and modernization opportunities

## Forbidden Outputs
The project must not output:
- reconstructed original maps
- original dialogue, text, or story
- ripped sprites, portraits, music, or UI assets
- cloned exact item/enemy/stat tables
- decompiled or translated source
- drop-in compatible replacement files for the original games

## Working Method
1. Inventory source material.
2. Produce high-level reverse-engineering notes.
3. Abstract mechanics into original system specs.
4. Build new data schemas and code from scratch.
5. Use placeholder assets only.
6. Record uncertain or unverified items in `GAPS_FOR_CODEX.md`.

## Separation of Concerns
The original archives are research inputs only. The new deliverables are:
- a clean tactical/RPG engine
- a separate blockchain world protocol
- original schemas, content, assets, and UI systems
- governance-approved content flow
