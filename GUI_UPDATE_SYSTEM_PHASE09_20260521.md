# GUI_UPDATE_SYSTEM — PHASE 09 VERSION 20260521

## Version Identity
- Versioned filename: `GUI_UPDATE_SYSTEM_PHASE09_20260521.md`
- Created: 2026-05-21
- Current phase: Phase 09 — Automatic GUI Update System
- Prior completed phase: Phase 08 — World Sync and Update System
- Next phase: Phase 10 — Tactical Combat Engine

## Current Objective
Define a safe automatic GUI update system for the canon-driven universe client. The system updates presentation data, menus, warning templates, UI layout descriptors, localization keys, icon references, content views, and compatibility metadata from approved manifests. It does not update executable code through unsafe remote execution.

## Core Rule
```text
GUI manifests may update what the client displays.
GUI manifests may not become executable code.
Canon determines which GUI manifests are official.
The engine verifies and interprets approved GUI manifests.
```

## Architecture
```text
On-chain Canon / Manifest Registry
  approved GUI manifest hash + status + version
        ↓
Phase 08 World Sync API
  exposes canonical GUI manifest metadata and package references
        ↓
Phase 09 GUI Manifest Verifier
  checks manifest hash, schema, compatibility, and required capabilities
        ↓
GUI Manifest Loader
  loads cached or fetched GUI definitions
        ↓
GUI Update Service
  decides whether to apply, warn, repair, or require app update
        ↓
Platform GUI Adapter
  Godot/mobile/desktop/web presentation layer renders supported data
```

## Allowed GUI Update Data
A GUI manifest may define:
- screen IDs
- menu labels
- HUD region descriptors
- warning templates
- localization keys
- icon/content-address references
- accessibility defaults
- control hints
- mobile/desktop/web layout variants
- minimum client version
- required feature flags
- safe presentation states for sync and canon status

## Disallowed GUI Update Data
A GUI manifest must not contain:
- arbitrary scripts
- downloaded executable code
- dynamic eval payloads
- private keys or wallet secrets
- reward authority
- loot authority
- XP authority
- transfer authority
- combat result authority
- hidden monetization prompts
- bypasses for warning confirmations

## Warning Taxonomy
Phase 09 GUI manifests must support warning templates for these state families:

### Sync / Client Health Warnings
- `STALE_CLIENT`
- `OFFLINE_LIMITED_MODE`
- `CACHE_REPAIR_REQUIRED`
- `MANIFEST_VERIFICATION_FAILED`
- `CANON_STATUS_CHANGED`
- `MINIMUM_CLIENT_VERSION_UNSUPPORTED`
- `PLATFORM_CAPABILITY_MISSING`
- `CONTENT_PACKAGE_UNAVAILABLE`

### High-Consequence Gameplay Warnings
These are template scaffolds only in Phase 09; gameplay implementation is later.
- `HOSTILE_ZONE_ENTRY`
- `LOOTABLE_PVP_ZONE_ENTRY`
- `HARDCORE_ZONE_ENTRY`
- `FULL_LOOT_ARENA_ENTRY`
- `CONTRABAND_WARNING`
- `PROTECTED_NPC_ATTACK_WARNING`
- `BOUNTY_TRIGGER_WARNING`
- `ITEM_AT_RISK_WARNING`

## Warning Confirmation Requirements
High-consequence warning manifests must support:
- clear title
- plain-English consequences
- risk item summary placeholder
- zone/ruleset version display
- explicit accept/cancel action names
- optional hold-to-confirm flag
- optional wallet/game signature requirement flag
- cooldown or re-entry prompt hints
- accessibility-friendly body text

## Platform Capability Model
A client reports capabilities such as:
- `touch_controls`
- `keyboard_mouse`
- `controller`
- `safe_area_layout`
- `small_screen_layout`
- `desktop_window_layout`
- `localization_v1`
- `warning_templates_v1`
- `offline_cached_gui_v1`
- `manifest_hash_verification_v1`

If a manifest requires unsupported capabilities, the GUI update service must refuse the update and show a supported fallback warning.

## Offline Mode
Offline cached GUI definitions are allowed only when:
- the manifest hash was previously verified;
- the client can show the cached manifest version;
- the client clearly marks offline/limited mode;
- the client prevents high-risk actions that require fresh canon state.

## Backward Compatibility
Every GUI manifest includes:
- `manifest_version`
- `ruleset_version`
- `minimum_client_version`
- `required_capabilities`
- `optional_capabilities`
- `fallback_manifest_id`
- `deprecation_status`

## Failure Handling
| Failure | Required GUI Behavior |
|---|---|
| Manifest hash mismatch | Refuse update; show verification failure. |
| Unsupported minimum client version | Require app/client update. |
| Missing required capability | Refuse update; show capability warning. |
| Offline no cached manifest | Use embedded safe fallback GUI. |
| Canon manifest paused/deprecated | Warn and request resync/repair. |
| Cache corrupt | Enter repair required state. |

## Security Boundary
The GUI update system is presentation-only. It does not decide ownership, loot, XP, combat results, kill validity, bounty validity, item transfer, arena outcome, or canonical universe truth.

## Phase 09 Deliverables
- Versioned GUI update system spec.
- Versioned GUI manifest schema.
- Versioned development GUI manifest fixture.
- Versioned Godot/GDScript scaffold files.
- Versioned static validation tests.

## Deferred to Later Phases
- Real UI screens and visual polish.
- Real asset downloads and CID verification.
- Real app-store update flows.
- Production localization.
- Full accessibility QA.
- Combat UI implementation.
- Inventory/loot UI implementation.
- Wallet transaction UI implementation.
