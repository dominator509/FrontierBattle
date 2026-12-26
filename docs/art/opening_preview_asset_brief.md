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

The Ekur origin opening uses original painted ground, terrace and foreground layers with thirty non-overlapping 44 x 44 px local hit rectangles. At compact width a straight grid keeps all targets visible without horizontal scrolling. The first Archive encounter uses painted layers with twenty non-overlapping 44 x 44 px local hit rectangles. Tests cover synthetic pointer, globally injected touch and keyboard input and Resume; physical touch and controller verification remain open.

OpeningBoardArtSlots.gd uses non-interactive TextureRect children for presentation only. Board buttons remain responsible for focus and commands. Role metadata does not set game state.

The painted Archive terrace and bridge are scenery; the existing combat map has no height or water mechanics. Six back cells are visually raised; the game does not model tactical height. The art remains a draft and should not be represented as the approved mockup or a completed production surface. Other origin maps retain their prior presentation.

The Archive depth experiment projects the six back cells at a higher visual elevation and anchors figures and shadows to the cell center. Elevation is presentation only: existing movement, collision, combat and checkpoint rules are unchanged. Figures grow by about 30% where their outlined silhouettes can remain separate; same-column close neighbors stay compact. Synthetic tests check all 190 pairs of cells using the widest sprite with an outline margin. Physical input and visual approval are still required.

On wide native windows, the Archive reuses its live title, description, turn, details and action controls in scrollable side overlays outside the cell hit rectangles. Compact windows retain the original stacked controls. Synthetic keyboard, pointer, focus and wide/narrow restoration checks cover this presentation; physical controller and touch-device review remain open.
