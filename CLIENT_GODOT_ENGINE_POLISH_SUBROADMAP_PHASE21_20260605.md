# CLIENT / GODOT ENGINE POLISH SUB-ROADMAP - PHASE 21 - 20260605

## Source Alignment

This sub-roadmap implements the client lane from `ARCHITECTURE.md` sections 5.1-5.3 and the remaining Godot/client gaps in `GAPS_FOR_CODEX_PHASE21_20260521.md`.

The target runtime path is:

```text
indexed canon/world view
-> local scene assembly
-> deterministic combat
-> RPG progression preview
-> world return/handoff
-> validator/indexer settlement handoff
```

The client must remain non-canonical. It may preview, simulate, and package evidence. It must not apply official progression, settle economy, or mutate canonical world state.

## Numbered Coding System

### 1. Broader Production Gameplay Scene Integration

1.1. Add an integrated Phase 21 gameplay flow controller that composes the existing Phase 10 combat view, Phase 11 progression view, Phase 12 world map view, and Phase 15 settlement pipeline client.

1.2. Expose deterministic summary APIs from the integrated controller so tests can assert gameplay state without relying on visual rendering only.

1.3. Add a fixture-backed happy path for entering a frontier zone, starting combat, resolving an attack, previewing progression, returning to world context, and creating a settlement candidate recommendation.

1.4. Extend this into richer production scenes with more real controls, UI composition, and navigation once the integrated controller path is stable.

Status: 1.1-1.4 implemented locally by `apps/godot-client/project/src/runtime/phase21_gameplay_flow_view_20260605.gd`, including deterministic production-navigation controls, real Godot button signal wiring for navigation/action/high-risk controls, active navigation control-state synchronization, stateful section navigation/actions, scene-facing production sections for world, combat, progression, settlement, and variant workflows, and a verified Phase 21 scene content manifest with a local production panel asset. External art approval remains outside this local scaffold.

### 2. Combat -> RPG -> World -> Settlement Runtime Flow

2.1. Feed Phase 10 combat result summaries into Phase 11 progression preview using stable combat result hashes.

2.2. Build validator/indexer review handoff from the progression result and session evidence hashes.

2.3. Carry Phase 12 world encounter handoff and warning context into the flow summary.

2.4. Run the Phase 15 settlement pipeline client and preserve that the output is a settlement candidate recommendation, not finality.

2.5. Expand beyond the happy path with lootable, hardcore, bounty, corpse/ghost, land/storage/shop/title, and unsafe-client-request scenarios.

Status: 2.1-2.5 implemented locally in the integrated flow controller, including lootable, hostile, bounty, hardcore confirmation handoffs; corpse/ghost, land/storage, shop/title, and vehicle/title settlement-variant handoff cases; a four-case runtime fixture matrix for lootable level gain, hostile-zone progression hold, bounty review, and hardcore death review-hold flows; and Phase 21 Godot indexer handoffs that prepare executable-safe Phase 08 canon sync plus Phase 21 settlement, economy, and title HTTP POST request plans, expose a Godot `HTTPRequest` runtime client for those safe plans, and validate HTTP transport success plus HTTP-style non-canonical mirror response authority. These remain non-canonical client evidence packages until validator/indexer review and on-chain confirmation.

### 3. Deterministic Runtime Tests Beyond Scaffold Smoke

3.1. Add a Godot scaffold test that runs the integrated flow twice and requires identical flow hashes.

3.2. Assert stable combat, progression, and world-return hashes.

3.3. Assert client authority boundaries for combat result validation, official progression application, canonical authority, and settlement finality.

3.4. Add negative tests for reordered commands, tampered progression payloads, unsafe settlement requests, and mismatched world handoffs.

Status: 3.1-3.4 implemented in `apps/godot-client/project/tests/PhaseScaffoldTestRunner.gd`, including repeated flow hashing, negative/tamper rejection, production workflow matrix checks, stateful section navigation/action assertions, runtime fixture matrix checks for level-gain/no-level progression variance, high-risk blocking variance, settlement handoff review boundaries, and production content manifest/asset validation.

### 4. UI / Accessibility / Localization Polish

4.1. Add actual scene-facing UI labels for the integrated flow and expose named controls for testability.

4.2. Use localization-key shaped text for the integrated flow labels instead of prose-only hardcoded strings.

4.3. Expose accessibility smoke metadata for named labels, authority warnings, focus behavior, and minimum touch target assumptions.

4.4. Replace smoke metadata with deeper rendered layout/accessibility checks for the final production scenes.

4.5. Add high-risk confirmation UI checks for lootable, hardcore, bounty, and settlement-affecting actions.

Status: 4.1-4.5 implemented locally for the integrated scene, including rendered layout/accessibility smoke across mobile, desktop, web, high-risk controls, production-navigation controls, scrollable production section panels, section/action localization keys, a deterministic `en_US` display catalog that fails tests on missing or empty required UI text, a verified scene content manifest with accessibility/theme tokens plus a local production panel asset, deterministic WCAG-style contrast validation for production and high-contrast theme pairs, 1.3x scaled-text rendered layout coverage for the manifest's scalable-text claim, and runtime application of that manifest's production theme, touch-target, focus-chain, resolved focus-link, pressed-signal action binding, active navigation toggle state, and review-bound tooltip settings to the live scene controls. External art/platform approval remains outside this scaffold.

### 5. Mobile / Desktop / Web Smoke Coverage

5.1. Add local viewport profile smoke checks for mobile portrait, desktop, and web dimensions.

5.2. Assert the integrated flow summary is available across those viewport profiles.

5.3. Extend smoke checks into real rendered layout checks for key controls and text overlap.

5.4. Wire the integrated flow scene into export or boot-route smoke once a production scene entry path is selected.

Status: 5.1-5.4 implemented locally for the integrated scene, including bootstrap main-scene boot-route smoke, all-resources export packaging detection, portrait-mobile, landscape-mobile, desktop, and web platform profiles, safe-area/input-mode checks, manifest-applied focus navigation evidence, export-route evidence for production navigation, production scene sections, settlement-variant handoffs, non-canonical indexer-readiness request and HTTP-response validation evidence, scrollable mobile/desktop/web layout profiles, and scaled-text layout profiles, plus `release:godot-export` pre-export Godot phase/bootstrap smoke binding and current non-iOS dev/unsigned export evidence in `production-evidence/phase21/20260605/godot-export-current-scene.json` with primary artifact hash/byte-size evidence, production-scene boot/content-manifest/asset hash binding, hashed Phase 21 indexer adapter/client runtime dependencies, hashed export-packaged Phase 11/15 helper scripts for the Web production scene, raw source hashes and normalized source-logic drift checks for those exported helpers, standalone `release:godot-exported-runtime-drift` operator evidence in `production-evidence/phase21/20260605/godot-exported-runtime-drift-current-scene.json`, complete generated Web bundle sidecar hashes, Web loader static smoke for runtime/package/wasm/icon/splash references and unsafe dev endpoint/secret markers, `release:godot-web-smoke` local HTTP smoke evidence in `production-evidence/phase21/20260605/godot-web-smoke-current-scene.json` for required Web files plus COOP/COEP headers, passed local Chrome browser smoke evidence in `production-evidence/phase21/20260605/godot-web-browser-smoke-current-scene.json` with no browser console or page errors, `release:manifest-from-godot-export` bridging into the signed release-manifest path while requiring passed Web smoke evidence for Web artifacts and blocking unsigned or missing iOS evidence, `release:signed-artifacts-from-manifest` generating signed-artifact evidence from a release manifest plus explicit operator signature metadata without inventing signatures or approvals, `release:godot-platform-promotion` proving export, Web smoke, optional Web browser smoke, release manifest, signed evidence, and public verification bundle consistency before platform-review handoff, and `release:godot-promotion-pipeline` orchestrating the manifest, signed-evidence generation/signed-artifact validation/binding, verification-bundle, optional browser-smoke generation or binding, and platform-promotion stages into one operator command once external signature metadata exists and a local browser executable is supplied for generated browser smoke.

### 6. Origin-To-Export Production Content Pass

6.1. Mount a Halls of The Creator character creation/origin resolver controller from the integrated Phase 21 scene.

6.2. Load canon species, resolver, worlds, and starting areas from the dev seed canon package instead of duplicating origin logic in the client.

6.3. Add reusable starting-area map metadata and spawn anchors for The First Hall plus every distinctive origin start.

6.4. Add Act I first-origin content seeds, NPC/faction records, local-law warning records, and The Convergence Equation unlock-preview model.

6.5. Bind the origin content hashes into Godot export evidence without claiming signed/platform-approved exports.

Status: 6.1-6.5 implemented locally. `phase21_origin_production_view_20260606.gd` exposes the required origin resolver, starting-area, Act I, local-law, Convergence Equation, reusable origin-start renderer, tutorial interaction, first-conflict encounter, and full-pipeline snapshot APIs; Phase 06 validates all origin content and tutorial-script records; the Godot scaffold runner is expanded to 33 checks; and `release:godot-export` hashes the resolver, starting-area, quest, tutorial-script, NPC/faction/law, Convergence Equation, and native-origin asset records. The client remains preview-only and cannot grant official rewards, XP, ownership, reputation, travel finality, or world-state changes.

### 7. Reusable Origin-Start Renderer And Tutorial Scripting

7.1. Add canonical data records for every world-backed origin start that describe tutorial steps, required player actions, first-conflict encounter scripts, local-law preview bindings, and preview-only outcomes.

7.2. Add a reusable Godot origin-start renderer snapshot path that renders map controls, tracks arrival/mentor/exploration/conflict/safe-return tutorial progression, previews local-law warnings, and resolves the first-conflict tutorial encounter only when required actions are supplied.

7.3. Include origin-start renderer hashes in the full origin pipeline and boot-route export smoke.

Status: 7.1-7.3 implemented locally. The renderer is data-driven from `origin_start_tutorial_scripts`, exposes named map/action controls, emits deterministic hashes, preserves Phase 09/15 warning/confirmation boundaries, and remains non-canonical preview evidence until validator/indexer/on-chain authority confirms official completion.

### 8. Per-Origin Presentation Profiles

8.1. Add per-origin visual composition profiles for native tile styling, motif tokens, layout zones, focus order, and original asset policy.

8.2. Add per-origin encounter variants beyond the base tutorial script so starts can preview safe approach, mentor parley, and first-conflict risk beats.

8.3. Add native/procedural audio cue metadata for ambience, mentor, and conflict beats without requiring external audio assets.

8.4. Bind presentation hashes into the origin pipeline, boot-route smoke, and Godot export evidence.

Status: 8.1-8.4 implemented locally. `origin_start_presentation_profiles` are canon package records for every world-backed origin start; `origin_start_presentation_snapshot()` validates renderer controls, visual styles, encounter variants, native audio cues, and non-authority boundaries; Phase 06, Godot scaffold, boot-route smoke, and `release:godot-export` now bind the presentation hashes. Final externally approved art/audio replacement remains outside this local code pass.

## Next Coding Steps

1. Promote current dev/unsigned export evidence into signed/platform-approved all-target export evidence when signing/platform credentials and platform accounts exist.
2. Continue deployed validator/indexer/client read integration when hosted endpoints exist.
3. Replace local stylized/native presentation metadata only when approved external final art/audio direction exists.

## External Boundaries

The following are not complete from local code alone:

- Signed/platform-approved exports.
- iOS export execution with real Apple credentials.
- App-store/platform approval.
- Deployed validator/indexer service proof.
- Live production anti-cheat/risk feeds.
- Production settlement finality.
