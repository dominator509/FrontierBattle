# Private opening preview: art handoff

The approved direction is cel-shaded Mesopotamian relief, with lapis and selective gold accents. Many scenes should contain no gold. The private visual reference is concept-only and is not an asset.

The current change creates hidden, non-interactive role slots on the existing Ekur-Nibiru opening and first Archive encounter buttons. It contains no new rendered art. The existing captions, tooltips, movement and focus remain the fallback. Do not enable the slots until the assets below have passed rendered review at 44 px, controller focus review, and export tests.

Deliver original source files plus transparent PNGs in apps/godot-client/project/assets/opening_preview/. Record the artist, creation method, source files, license and approval in a provenance manifest before integration. No protected references may be traced or shipped.

| File | Required canvas | Content |
| --- | --- | --- |
| terrain_floor.png | 128 x 128 px | Flat, seamless lapis/slate stone; restrained relief; no gold required. |
| terrain_blocker.png | 128 x 128 px | Flat blocked cover/stone distinct by shape, not color alone. |
| hero.png | 256 x 256 px transparent | Still three-quarter hero silhouette; sparse gold optional. |
| companion.png | 256 x 256 px transparent | Still companion silhouette distinct from hero. |
| mentor.png | 256 x 256 px transparent | Still mentor silhouette; no gold required. |
| enemy.png | 256 x 256 px transparent | Still early opponent silhouette, distinct from allies without color alone. |
| highlight_move.png | 128 x 128 px transparent | Readable reachable-cell treatment preserving terrain and units. |
| highlight_target.png | 128 x 128 px transparent | Distinct target treatment, shape-coded, preserving terrain and units. |

Keep terrain flat: raised/angled geometry and a new board renderer are outside this slice. Art must fit the existing 44 px minimum controls without clipping or obscuring labels and tooltips. The focus outline must remain visible with a controller. The origin map has a party marker; separate hero and companion sprites belong on the combat board.

OpeningBoardArtSlots.gd stores semantic roles on hidden TextureRect children and deliberately loads no artwork. Connecting the PNGs and showing them is a later reviewed increment, not an automatic file-drop behavior. Role metadata is presentation-only and does not set game state.
