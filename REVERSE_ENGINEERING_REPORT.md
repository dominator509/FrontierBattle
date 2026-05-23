# REVERSE_ENGINEERING_REPORT.md

## Phase
PHASE 01 — DOS Repo Forensic Analysis

## Purpose
This report summarizes a clean-room, high-level forensic analysis of the two attached DOS game archives. It is meant to identify broad architecture, system categories, and modernization lessons for a new original tactical/RPG engine and separate blockchain world protocol.

This report is not a decompilation, source translation, asset extraction, map reproduction, stat-table clone, or drop-in compatibility plan.

## Inputs Analyzed
- `Buck-Rogers-Countdown-to-Doomsday_DOS_EN.zip`
- `Buck-Rogers-Matrix-Cubed_DOS_EN.zip`
- Phase 00 project-control docs

## Analysis Method
The analysis used only safe metadata/static inspection:
- ZIP manifest review
- file-size and extension grouping
- file-type identification
- first-byte/signature checks
- limited generic string searches for platform/system categories

The analysis did not:
- execute DOS binaries
- decompile executables or overlays
- decode original proprietary data formats for reuse
- extract or reproduce original art/audio/maps/text
- copy original gameplay tables, story, dialogue, names, or lore

## Executive Summary
The attached material appears to be compiled DOS game distributions, not source-code repositories. The archives contain:
- MS-DOS startup executables
- large overlay files
- many `.DAX` binary resource/data bundles
- music/audio-driver files
- save/runtime data
- graphics, sprite, map/wall, item/entity, and event/script-like resource families inferred from filenames

The likely architecture is a classic DOS-era data-driven RPG engine: a compact executable launches the game, loads an overlay, reads many binary resource packs, supports multiple display/audio/input configurations, and runs party-based exploration, tactical combat, character management, shops/training, and save/load flows.

For the new project, the useful lessons are conceptual only:
- keep engine systems modular
- separate core simulation from rendering/input adapters
- keep content data outside engine logic
- support resource manifests/chunked loading
- make combat deterministic and data-driven
- maintain clear save/state boundaries

The old implementation style itself should not be reused. It is constrained by 16-bit DOS memory, local files, fixed display modes, proprietary binary formats, and non-networked single-player assumptions.

## High-Level Archive Findings

### Countdown Archive
Phase 00 identified 79 ZIP entries with approximately 1.78 MB of uncompressed content. The archive includes:
- `START.EXE` — MS-DOS executable
- `GAME.OVR` — overlay/runtime program data
- many numbered `.DAX` files such as `ECL*`, `GEO*`, `PIC*`, `SPRIT*`, `WALLDEF*`, `BACK*`, and `BIGPIC*`
- item/entity-looking data such as `ITEM0.DAX`, `ITEMS`, `MON0CHA.DAX`, `MON0ITM.DAX`, and `MON0SPC.DAX`
- audio/music-looking data such as `MUSIC.DAX`
- save/runtime data such as `SAVGAMA.DAT` and a `SAVE/` folder

### Matrix Archive
Phase 00 identified 45 ZIP entries with approximately 1.99 MB of uncompressed content. The archive includes:
- `START.EXE` — MS-DOS executable
- `GAME.OVR` — overlay/runtime program data
- many `.DAX` files with similar families to the Countdown archive
- `.ADV` audio driver files
- `.XMI` music files
- AdLib bank/catalog-style files
- small segment-looking files such as `SEG00036.001` and `SEG00036.002`

## Programming Language / Runtime Inference

### Finding
The startup files are MS-DOS MZ executables. The large runtime files use `.OVR`, a common overlay concept in DOS-era games. One visible generic copyright/runtime string in the Matrix startup executable references Borland, and the overlay structure resembles a Borland/Turbo Pascal-style runtime/overlay model.

### Confidence
Medium.

### Reasoning
- `START.EXE` files are detected as MS-DOS MZ executables.
- `GAME.OVR` files are large overlay/runtime companions.
- Generic runtime/error strings are visible in executable/overlay files.
- Matrix contains a visible Borland runtime/copyright reference.

### Clean-Room Boundary
This project will not depend on the original language, compiler, overlay format, or runtime behavior. The new engine will be specified and implemented from scratch in a later phase.

## Likely Engine Structure

The old game likely used this broad structure:

```text
START.EXE
  -> setup/configuration flow
  -> graphics/audio/input selection
  -> save-path setup
  -> memory/overlay checks
  -> loads GAME.OVR

GAME.OVR
  -> main game runtime
  -> party/character management
  -> exploration views
  -> tactical combat
  -> shops/training/rest/save menus
  -> resource loading from .DAX bundles
  -> local save/load handling
```

The new project should copy none of this implementation. The useful abstraction is:

```text
bootstrap
  -> platform services
  -> engine core
  -> content/world adapter
  -> deterministic simulation
  -> renderer/input/audio adapters
  -> save/cache/sync services
```

## Rendering Approach

### Observed / Inferred
The archives show support for multiple DOS display families. The Countdown startup path references CGA/EGA/Tandy/VGA-style options. Matrix appears to focus on EGA/Tandy/VGA-style options. Resource filenames suggest separate data families for:
- portraits or large illustrations
- background screens
- sprites/combat sprites
- borders/cursors/UI pieces
- wall/geometry definitions
- map or encounter visuals

### Likely Rendering Model
The old engine probably mixed:
- tile/sprite-based tactical views
- first-person or pseudo-3D exploration views using wall/geometry data
- static illustrated scenes/portraits
- fixed-resolution UI frames and menus

### Modernization Direction
For the new engine:
- use an original renderer abstraction, not old resource formats
- support HD-retro/pixel-compatible art
- separate render data from simulation data
- support mobile-first scaling, zoom, pan, safe areas, accessibility, and controller/mouse/touch input
- use signed/verified manifests for approved content packs

## Input Model

### Observed / Inferred
Generic strings indicate keyboard/cursor operation with optional joystick and mouse initialization. This suggests an input abstraction layer even in the DOS-era implementation.

### Modernization Direction
The new engine should define a platform-neutral input layer:
- touch gestures
- keyboard/mouse
- controller
- accessibility remapping
- deterministic command objects for combat/replay/network validation

## Audio Model

### Observed / Inferred
Matrix contains `.ADV` files, `.XMI` music files, and AdLib bank/catalog-style files. Both games contain music/audio-looking resource data. The startup flow includes selectable sound backends.

### Modernization Direction
The new engine should use:
- original audio only
- platform-native audio adapters
- content-addressed audio bundles where needed
- manifest verification for approved audio packs
- no reuse of original music, drivers, sound effects, or audio data

## Combat Flow

### Observed / Inferred
Limited generic strings and file categories indicate:
- party-based tactical combat
- movement and attack actions
- range checks
- targeting flow
- weapons/ammunition/reloading concepts
- hit/miss/damage/downed-state resolution
- enemy turns/actions
- possibly vehicle/ship-style combat as a separate combat mode

### New-System Lessons
The new combat engine should be original but can preserve broad tactical/RPG ideas:
- deterministic turn order
- grid/hex tactical movement
- range/line-of-sight checks
- data-driven abilities and weapons
- status effects
- replayable command logs
- PvE and PvP validation boundaries

### Clean-Room Boundary
Do not copy original formulas, exact action text, exact item/weapon lists, enemy lists, balance tables, maps, encounters, or combat messages.

## Map / World Model

### Observed / Inferred
The file families strongly suggest separated map/world resources:
- `GEO*` likely geometry/map data
- `WALLDEF*` likely wall/first-person view definitions
- `ECL*` likely event/control/script-like data
- `PIC*`, `BACK*`, `BIGPIC*`, `SPRIT*`, and `CPIC*` likely graphics/resource families

Countdown uses multiple numbered resource groups, suggesting region/episode/chapter segmentation. Matrix consolidates some file groups into fewer, larger files, suggesting a later packaging strategy.

### New-System Lessons
The new world system should use:
- original chunk/zone schemas
- content manifests
- world-coordinate registries
- deterministic encounter/event data
- blockchain-approved region expansions
- local caches as performance mirrors only

## RPG Systems

### Observed / Inferred
Generic menu/system strings and file families indicate:
- party/character creation and management
- character viewing/modification/training
- skills/stats
- items/equipment/ammunition
- shops or buy/sell flows
- pooling/shared party resources
- save/load of party/world progress
- enemy/monster/entity records

### New-System Lessons
The new RPG layer should define original systems for:
- stats
- archetypes/classes
- skills
- progression
- inventory/equipment
- economy
- quests/factions
- on-chain/off-chain progression boundaries

### Clean-Room Boundary
Do not copy exact character classes, skill names, item names, enemy names, stat values, level curves, dialogue, or economy tables from the originals.

## Save / Load Design

### Observed / Inferred
The archives include save/runtime data and generic save/load strings. The DOS games likely stored local save files under a configured path or save folder.

### Modernization Direction
The new system needs a stricter state model:

```text
Canonical world state:
  blockchain protocol and governance-approved manifests

Verified local cache:
  indexed mirror for performance and offline reading

Local player/session data:
  settings, temporary input/UI state, offline solo saves where allowed

Validated progression/session settlement:
  submitted to protocol or validator layer when canonical state changes
```

The engine must never treat local cache as canonical world truth.

## Data Format Model

### Observed / Inferred
Most game resources use proprietary-looking binary bundles. Several `.DAX` files are misidentified by the `file` utility as unrelated legacy formats because their first bytes collide with old signatures. This should not be treated as evidence that they are spreadsheets or public formats.

### New-System Lessons
The new project should not reuse `.DAX`, `.ECL`, `.OVR`, or other legacy formats. It should create original, documented schemas such as:
- JSON/TOML/YAML for human-authored content where practical
- compact binary or packed manifests for runtime distribution where needed
- content-addressed bundles for heavy assets
- on-chain hashes/manifests for canonical verification

## AI Logic

### Observed / Inferred
Only limited high-level inference is possible. Generic combat strings indicate enemies can select actions and perform combat behavior. No AI source was available.

### Modernization Direction
The new AI system should be original and data-driven:
- deterministic tactical behavior for replay/validation
- simple MVP behavior trees or utility scoring
- separated PvE AI from PvP validation
- testable decision logs

## Networking / Multiplayer

### Observed / Inferred
No obvious networking/modem/IPX/multiplayer indicators were found during limited generic string inspection. The old archives should be treated as local single-player DOS games unless future evidence proves otherwise.

### Modernization Direction
The new system must add multiplayer from scratch:
- PvE solo/local mode
- optional co-op/session hosting later
- PvP deterministic simulation with authoritative validation
- on-chain settlement or recordkeeping where practical
- off-chain fast session execution for playability

## Performance Techniques

### Observed / Inferred DOS-Era Techniques
- overlays to fit runtime code into memory-limited DOS environments
- segmented resource packs
- compressed/proprietary binary data bundles
- fixed display/sound/input options
- local disk-based save/resource loading
- likely deterministic/small-state simulation due hardware limits

### Modern Equivalent
- asset bundles and streaming
- chunked world loading
- deterministic simulation core
- renderer adapters
- verified local cache
- content-addressed storage for heavy assets
- chain indexer for fast reads
- platform-specific performance budgets

## Major Limitations of the Old Architecture
- 16-bit DOS runtime assumptions
- local files only
- no modern networking or account system
- no blockchain/governance/world protocol
- no safe automatic content/GUI update system
- no mobile UI model
- no modern accessibility layer
- no modern crash telemetry
- fixed/low-resolution graphics assumptions
- proprietary binary data formats
- hard-to-maintain compiled overlay structure

## What Is Worth Preserving Conceptually
These are broad ideas only, not copied implementations:
- party-based RPG management
- tactical movement and turn-based combat
- data-driven content packs
- region/resource segmentation
- clear separation between startup/configuration and runtime
- multiple input/audio/display adapters
- local save/cache idea, reinterpreted as non-canonical cache where appropriate
- deterministic combat-friendly state transitions

## What Should Be Modernized
- renderer and asset pipeline
- content/data schemas
- deterministic simulation architecture
- map/chunk streaming
- input abstraction
- save/cache/sync model
- networking/PvP validation
- world-state authority model
- bug/crash reporting
- testing/security/performance discipline
- build/deployment pipelines
- mobile-first UI and accessibility

## What Should Be Discarded
- original source/binary/runtime implementation
- original proprietary data formats as production formats
- original IP, lore, character names, dialogue, maps, sprites, audio, UI art, and story
- floppy/disk-era resource assumptions
- hard-coded display/audio/menu limitations
- any exact balance tables, formulas, enemy/item lists, or encounter layouts

## Clean-Room Findings for Phase 02
Phase 02 should convert these broad observations into an original mechanics specification. It should not reference or recreate original content. Recommended Phase 02 abstractions:
- original party/entity model
- original tactical action system
- original movement/range/LOS model
- original stats/progression/inventory model
- original map/zone/event model
- original economy/quest/faction concepts
- original save/cache/sync boundaries

## Unverified Items
The following remain unverified:
- exact original programming language/compiler
- exact internal `.DAX` structure
- exact `ECL` semantics
- exact map encoding
- exact combat formulas
- exact AI behavior
- exact save-file schema
- exact overlay/runtime structure

These do not need to be resolved to proceed cleanly. The new project should define original systems rather than clone any of these internals.

## Phase 01 Conclusion
Phase 01 confirms that the attached archives are useful as historical design references only. They do not provide readable source code and should not be treated as a reusable codebase. The next correct move is Phase 02: write a clean-room mechanics abstraction that captures broad tactical/RPG design goals without copying protected expression.
