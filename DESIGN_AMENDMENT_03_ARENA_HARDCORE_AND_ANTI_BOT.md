# DESIGN AMENDMENT 03 — Lootable Arenas, Hardcore Rules, and Anti-Bot Integrity

## Purpose
Define opt-in lootable arena matches, hardcore/permadeath variants, and anti-bot/anti-cheat principles without using casino, wagering, or gambling framing.

## Language Rule
Do not describe, market, or implement arena systems as wagering or gambling.

Use:
- lootable arena match
- consensual full-loot arena
- match risk rules
- at-risk gear
- loot pool / match spoils
- victory claim
- coliseum / arena

Avoid:
- casino framing
- betting framing
- wagering framing
- spectator betting in MVP

## Lootable Arena Ruleset
A lootable arena match is an opt-in PvP ruleset where both sides confirm before combat that selected character equipment or carried items may become claimable after a validated match outcome.

## Arena Flow

```text
select lootable arena ruleset
→ show exact risk disclosure
→ choose character and gear
→ list at-risk items
→ both sides confirm/sign
→ deterministic tactical combat
→ replay/result validation
→ victory claim and ownership settlement
```

## Arena Modes

| Mode | Gear Risk | Character Death Risk | Purpose |
|---|---:|---:|---|
| Practice | None | None | Learning. |
| Ranked Normalized | None | None | Skill ladder. |
| Lootable Match | Selected at-risk items | No by default | High-stakes gear PvP. |
| Full-Kit Arena | Equipped/carrying at-risk items | No by default | Extreme gear-risk competition. |
| Hardcore Arena | Configured | Possible | Opt-in permanent consequence mode. |

## Hardcore / Permadeath
Hardcore realms, zones, and arena rulesets must be opt-in and clearly labeled.

Recommended flow:

```text
character dies
→ resurrection/recovery timer starts
→ allies may resurrect before 45-minute cutoff
→ if not resurrected by cutoff, character becomes Tombstone/Soul Echo state
```

The character should not silently disappear. A Tombstone/Soul Echo record preserves history, provenance, and emotional value while making the character unplayable under that ruleset.

## Anti-Bot / Anti-Cheat Rule
Never trust the client. The client displays, requests, and submits signed commands. It does not authoritatively decide XP, loot, kills, arena outcomes, rare drops, or ownership transfers.

## Anti-Bot Architecture
- deterministic command logs
- replay validation
- authoritative validators or servers for reward-sensitive outcomes
- suspiciousness scoring
- reward quarantine for high-value events
- repeated-route and repeated-kill detection
- market graph anomaly detection
- cooldowns and risk gates
- privacy-aware device/session risk signals
- progressive enforcement

## Active Decisions
- Lootable arena matches are deterministic opt-in PvP consequences, not chance-based betting systems.
- No spectator betting or real-money wagering mechanics in MVP.
- Hardcore death exists only in clearly labeled opt-in realms, zones, or arena formats.
- Hardcore death uses a 45-minute resurrection window unless the ruleset explicitly says otherwise.
- Expired hardcore characters become Tombstone/Soul Echo records, not silent deletions.
- High-value reward/loot settlement may use escrow and delayed finality.
