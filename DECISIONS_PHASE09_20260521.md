# DECISIONS — PHASE 09 VERSION 20260521

## Version Identity
- Versioned filename: `DECISIONS_PHASE09_20260521.md`
- Created: 2026-05-21
- Current phase status: Phase 09 complete
- Next phase: Phase 10 — Tactical Combat Engine

## Active Decisions Added or Reaffirmed

### Decision: GUI manifests are presentation-only
GUI manifests can update layout descriptors, menus, text, localization keys, icon/content references, warning templates, and supported presentation config. They cannot control XP, loot, ownership, combat result authority, chain settlement, or item transfer authority.

### Decision: No arbitrary executable-code GUI self-updates
The project will not use GUI manifests to download and execute arbitrary scripts or executable code, especially on mobile platforms. Executable client updates must use platform-approved update channels.

### Decision: GUI manifests require verification and compatibility checks
A GUI manifest must pass schema, hash, canon status, minimum client version, and capability checks before it can be applied.

### Decision: Offline GUI mode is limited
Clients may use previously verified cached GUI definitions offline, but high-risk actions requiring fresh canon state must be blocked or warned.

### Decision: High-consequence warnings are first-class GUI templates
The GUI system must support warning templates for hostile zones, lootable PvP, hardcore death, contraband, bounty triggers, protected NPC violence, full-loot arenas, stale clients, cache repair, and manifest verification failure.

### Decision: Phase 10 owns tactical combat
Phase 09 does not implement tactical combat. Phase 10 must begin with a versioned roadmap and build combat scaffolding from the existing mechanics and combat specs.
