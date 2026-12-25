# Private opening preview: art handoff

The approved direction is cel-shaded Mesopotamian relief, with lapis and selective gold accents. Many scenes should contain no gold. The private visual reference is concept-only and is not an asset.

The draft now connects candidate artwork to non-interactive role slots on the existing Ekur-Nibiru opening and first Archive encounter buttons. Captions and tooltips remain available. Review the 44 px renders, controller focus and exports before treating the visual slice as approved.

Deliver original source files plus transparent PNGs in apps/godot-client/project/assets/opening_preview/. Record the artist, creation method, source files, license and approval in a provenance manifest before integration. No protected references may be traced or shipped.

| File | Required canvas | Content |
| --- | --- | --- |
| terrain_floor.png | 128 x 128 px | Flat, seamless lapis/slate stone; restrained relief; no gold required. |
| terrain_floor_b.png, terrain_floor_c.png | 128 x 128 px each | Restrained variations from the same floor study. |
| terrain_blocker.png | 128 x 128 px | Flat blocked cover/stone distinct by shape, not color alone. |
| terrain_isometric.png | 128 x 96 px transparent | Isometric lapis tile with baked bevel and side faces. |
| water_backdrop.png | 256 x 256 px | Quiet dark water source retained for later use. |
| ekur_sanctuary_backdrop.png | 1024 x 576 px | Original moonlit sanctuary and waterfall backdrop. |
| hero.png | 256 x 256 px transparent | Still three-quarter hero silhouette; sparse gold optional. |
| companion.png | 256 x 256 px transparent | Still companion silhouette distinct from hero. |
| mentor.png | 256 x 256 px transparent | Still mentor silhouette; no gold required. |
| enemy.png | 256 x 256 px transparent | Still early opponent silhouette, distinct from allies without color alone. |
| highlight_move.png | 128 x 128 px transparent | Readable reachable-cell treatment preserving terrain and units. |
| highlight_target.png | 128 x 128 px transparent | Distinct target treatment, shape-coded, preserving terrain and units. |

The Ekur opening and first Archive encounter use 2D projected tiles with illustrated side faces. The opening is enlarged on desktop, but the surrounding layout and backdrop remain an early prototype. The projected button bounds are 56 x 44 px before desktop scaling, but the clickable top face is a 56 x 28 px diamond rather than a full 44 x 44 px rectangle; touch-target qualification remains open. Art must fit the 44 px minimum control height without clipping or obscuring labels and tooltips. The focus outline must remain visible with a controller. The origin map has a party marker; separate hero and companion sprites belong on the combat board.

OpeningBoardArtSlots.gd uses non-interactive TextureRect children for presentation only. The original board buttons remain responsible for focus, movement and targeting. Role metadata does not set game state.

The current private depth pass adds a decorative stone foundation, fixed background props and a foreground lamassu, plus an optional Archive unit-details disclosure. These are not yet integrated playable terraces, stairs, bridge or water channels. Character non-overlap at increased size, minimum projected 44 x 44 touch targets, and physical device/controller verification remain open. The 390 px board fits in the current scroll area, but full touch qualification is not established.
