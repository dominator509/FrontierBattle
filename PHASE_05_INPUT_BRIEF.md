# PHASE_05_INPUT_BRIEF.md

## Purpose
Summarize the required architecture inputs that must be honored when Phase 05 creates `ARCHITECTURE.md`, repo structure, and updated roadmap files.

## Required Starting Assumptions
- The project is a blockchain-governed tactical/RPG universe protocol, not a single world.
- Godot 4.x/GDScript-first remains the MVP client stack.
- Base/EVM/Solidity/Foundry plus TypeScript indexer/API remains the MVP blockchain/backend stack unless a formal decision update changes it.
- The engine is canon-driven: it loads verified on-chain-approved manifests and does not invent canonical universe truth.
- Universe Definition Language and manifest tooling are long-term first-class systems.
- New content becomes canon only after validation, review, consensus approval, and on-chain manifest/hash records.
- Credits are not purchasable and are earned-only for MVP.
- Lootable PvP zones and lootable arena matches require explicit risk disclosure and consent.
- Full-loot corpse/ghost mechanics, secure lockers, land deeds, vehicles, shops, bounty systems, and class/species systems must be represented in architecture.

## Architecture Modules Required
`ARCHITECTURE.md` should include at minimum:
- Canonical Universe Registry
- Manifest/Package Registry
- Ruleset Version Registry
- Character/Species/Class Registry
- Item/Gear Registry
- Land/Base/Locker Registry
- Vehicle/Mount/Ship Registry
- Shop/Business Registry
- Law/Bounty/Reputation Registry
- PvP/Loot/Corpse/Ghost Rules Runtime
- Arena/Hardcore Rules Runtime
- Creator Toolkit and UDL Pipeline
- Validator/Consensus/Governance Pipeline
- Anti-Bot/Anti-Cheat Integrity Layer
- Indexer/Read API
- Godot Canon Runtime
- Secure Storage and Escrow Layer

## Do Not Do in Phase 05
- Do not start combat implementation.
- Do not deploy smart contracts.
- Do not build the full creator toolkit yet.
- Do not create arbitrary executable mod scripting.
- Do not allow cash-shop/purchasable power assumptions into the architecture.
