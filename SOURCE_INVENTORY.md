# SOURCE_INVENTORY.md

## Scope
This file records the Phase 00 intake inventory for the attached project material. It is an archive/file inventory only, not a reverse-engineering report.

## Attached Files

### `clean_room_blockchain_tactical_rpg_master_prompt.md`
- Purpose: Governing project prompt and workflow.
- Role: Starter prompt for this chat and project.
- Clean-room impact: Establishes mandatory clean-room rules, phase workflow, required docs, and blockchain/engine separation.

### `Buck-Rogers-Countdown-to-Doomsday_DOS_EN.zip`
- ZIP size: 938,894 bytes
- Uncompressed file bytes: 1,780,351
- Entries: 79 total / 77 files / 2 directories
- SHA-256: `4a80683838dfd99ed8a3334eeabe0a76c87cad7cdba45198ec8a37ea035f0da3`

Buck-Rogers-Countdown-to-Doomsday_DOS_EN.zip extension summary:

| Extension | Count |
|---:|---:|
| `.DAT` | 1 |
| `.DAX` | 73 |
| `.EXE` | 1 |
| `.OVR` | 1 |
| `[NO EXT]` | 1 |
### `Buck-Rogers-Matrix-Cubed_DOS_EN.zip`
- ZIP size: 1,056,446 bytes
- Uncompressed file bytes: 1,990,258
- Entries: 45 total / 43 files / 2 directories
- SHA-256: `063c124fcf39151f81cbdfaf4497f9236b082bd30d87e873a1762682a29561c7`

Buck-Rogers-Matrix-Cubed_DOS_EN.zip extension summary:

| Extension | Count |
|---:|---:|
| `.001` | 1 |
| `.002` | 1 |
| `.AD` | 1 |
| `.ADV` | 5 |
| `.BNK` | 1 |
| `.CAT` | 1 |
| `.DAX` | 27 |
| `.EXE` | 1 |
| `.OVR` | 1 |
| `.XMI` | 3 |
| `[NO EXT]` | 1 |


## High-Level Classification

### Source Files
No readable source-code files were identified in Phase 00. The attached game archives appear to contain compiled DOS executables/overlays and binary game/resource data.

### Compiled Program Files
Likely compiled or executable runtime files:
- `START.EXE`
- `GAME.OVR`

These must not be executed or decompiled for copied implementation. Future analysis should remain conceptual.

### Likely Asset/Resource Files
Likely graphics/UI/resource families based on names only:
- `PIC*.DAX`
- `BIGPIC*.DAX`
- `CPIC*.DAX`
- `SPRIT*.DAX`
- `BACK*.DAX`
- `WALLDEF*.DAX`
- `8X8D*.DAX`
- `BORDERS.DAX`
- `CURSOR.DAX`
- `CHARS.DAX`
- `COMSPR.DAX`
- `TITLE.DAX`
- `SHIPS.DAX`
- `GEO*.DAX`

These are proprietary reference assets and must not be reused in the new project.

### Likely Audio/Music/Driver Files
Likely music/audio or DOS sound driver support:
- `MUSIC.DAX`
- `*.XMI`
- `*.ADV`
- `*.AD`
- `*.BNK`
- `*.CAT`

These are proprietary reference material and must not be reused.

### Likely Gameplay/Data Files
Potential gameplay/resource data based on filenames only:
- `ITEMS`
- `ITEM0.DAX`
- `MON0CHA.DAX`
- `MON0ITM.DAX`
- `MON0SPC.DAX`
- `ECL*.DAX`

These may inform high-level categories only after clean-room abstraction. Exact tables, text, item names, stat blocks, and encounter data must not be copied.

### Save/Runtime Files
Likely save/runtime files:
- `SAVGAMA.DAT`
- `SAVE/` directory

These may be useful only for understanding that save/load behavior exists. Do not preserve exact save formats.

### Unknown Formats
Unknown or proprietary binary formats requiring caution:
- `.DAX`
- `.OVR`
- no-extension files such as `ITEMS`
- `.001` / `.002`
- DOS audio-driver support formats

## Archive-Level File Manifest
A full machine-readable manifest was generated at:

`ARCHIVE_MANIFEST.csv`

## Full File Lists

## Countdown to Doomsday Archive

| Path | Size | Category |
|---|---:|---|
| `buck-rogers-countdown-to-doomsday/8X8D0.DAX` | 4,571 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/8X8D1.DAX` | 16,016 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/8X8D2.DAX` | 14,360 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/8X8D3.DAX` | 30,102 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/8X8D4.DAX` | 30,720 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/8X8D5.DAX` | 31,704 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/8X8D6.DAX` | 15,077 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BACK1.DAX` | 11,510 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BACK2.DAX` | 7,847 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BACK3.DAX` | 18,651 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BACK4.DAX` | 21,907 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BACK5.DAX` | 22,995 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BACK6.DAX` | 7,834 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BIGPIC1.DAX` | 60,190 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BIGPIC2.DAX` | 35,669 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BIGPIC3.DAX` | 24,876 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BIGPIC4.DAX` | 71,190 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BIGPIC5.DAX` | 37,159 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BIGPIC6.DAX` | 31,665 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/BORDERS.DAX` | 671 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/CHARS.DAX` | 32,070 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/COMSPR.DAX` | 16,980 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/CPIC1.DAX` | 2,436 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/CPIC2.DAX` | 8,115 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/CPIC3.DAX` | 22,507 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/CPIC4.DAX` | 20,777 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/CPIC5.DAX` | 18,797 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/CPIC6.DAX` | 11,716 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/CURSOR.DAX` | 132 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/ECL1.DAX` | 14,811 | likely event/script/compressed game logic data |
| `buck-rogers-countdown-to-doomsday/ECL2.DAX` | 26,322 | likely event/script/compressed game logic data |
| `buck-rogers-countdown-to-doomsday/ECL3.DAX` | 31,643 | likely event/script/compressed game logic data |
| `buck-rogers-countdown-to-doomsday/ECL4.DAX` | 35,849 | likely event/script/compressed game logic data |
| `buck-rogers-countdown-to-doomsday/ECL5.DAX` | 31,049 | likely event/script/compressed game logic data |
| `buck-rogers-countdown-to-doomsday/ECL6.DAX` | 39,523 | likely event/script/compressed game logic data |
| `buck-rogers-countdown-to-doomsday/GAME.OVR` | 210,071 | compiled DOS program / overlay |
| `buck-rogers-countdown-to-doomsday/GEO1.DAX` | 629 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/GEO2.DAX` | 1,170 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/GEO3.DAX` | 4,442 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/GEO4.DAX` | 2,983 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/GEO5.DAX` | 1,802 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/GEO6.DAX` | 2,904 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/HITEK.DAX` | 16,523 | unknown proprietary/compressed game data archive |
| `buck-rogers-countdown-to-doomsday/ITEM0.DAX` | 1,534 | likely item/monster/entity gameplay data |
| `buck-rogers-countdown-to-doomsday/ITEMS` | 351 | likely item/monster/entity gameplay data |
| `buck-rogers-countdown-to-doomsday/LOTEK.DAX` | 16,267 | unknown proprietary/compressed game data archive |
| `buck-rogers-countdown-to-doomsday/MARSCOM.DAX` | 15,741 | unknown proprietary/compressed game data archive |
| `buck-rogers-countdown-to-doomsday/MON0CHA.DAX` | 6,134 | likely item/monster/entity gameplay data |
| `buck-rogers-countdown-to-doomsday/MON0ITM.DAX` | 4,650 | likely item/monster/entity gameplay data |
| `buck-rogers-countdown-to-doomsday/MON0SPC.DAX` | 1,198 | likely item/monster/entity gameplay data |
| `buck-rogers-countdown-to-doomsday/MUSIC.DAX` | 19,441 | likely audio/music/driver resource |
| `buck-rogers-countdown-to-doomsday/PIC1.DAX` | 50,856 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/PIC2.DAX` | 58,957 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/PIC3.DAX` | 39,309 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/PIC4.DAX` | 36,612 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/PIC5.DAX` | 93,566 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/PIC6.DAX` | 73,924 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/PIC7.DAX` | 15,256 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/PIC8.DAX` | 20,238 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/PIC9.DAX` | 7,802 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/SAVGAMA.DAT` | 2,901 | save/load or runtime data |
| `buck-rogers-countdown-to-doomsday/SHIPS.DAX` | 50,761 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/SPRIT1.DAX` | 2,333 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/SPRIT2.DAX` | 9,087 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/SPRIT3.DAX` | 27,650 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/SPRIT4.DAX` | 19,245 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/SPRIT5.DAX` | 18,719 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/SPRIT6.DAX` | 14,076 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/START.EXE` | 67,619 | compiled DOS program / overlay |
| `buck-rogers-countdown-to-doomsday/TITLE.DAX` | 27,058 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/VENUSCOM.DAX` | 16,259 | unknown proprietary/compressed game data archive |
| `buck-rogers-countdown-to-doomsday/WALLDEF1.DAX` | 1,342 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/WALLDEF2.DAX` | 1,526 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/WALLDEF3.DAX` | 2,942 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/WALLDEF4.DAX` | 3,930 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/WALLDEF5.DAX` | 3,478 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-countdown-to-doomsday/WALLDEF6.DAX` | 1,624 | likely graphics/map/sprite/UI resource data |

## Matrix Cubed Archive

| Path | Size | Category |
|---|---:|---|
| `buck-rogers-matrix-cubed/8X8D0.DAX` | 4,571 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/8X8D1.DAX` | 168,896 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/ADLIB.ADV` | 13,888 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/BACK1.DAX` | 104,960 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/BIGPIC1.DAX` | 203,483 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/BORDERS.DAX` | 671 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/BUCKA.XMI` | 12,178 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/BUCKB.XMI` | 11,578 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/BUCKC.XMI` | 2,242 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/CHARS.DAX` | 32,070 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/COMSPR.DAX` | 16,980 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/CPIC1.DAX` | 92,265 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/CURSOR.DAX` | 132 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/ECL1.DAX` | 254,032 | likely event/script/compressed game logic data |
| `buck-rogers-matrix-cubed/FATV9.AD` | 3,042 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/FATV9.BNK` | 8,350 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/FATV9.CAT` | 10,336 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/GAME.OVR` | 212,529 | compiled DOS program / overlay |
| `buck-rogers-matrix-cubed/GEO1.DAX` | 21,280 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/HITEK.DAX` | 16,523 | unknown proprietary/compressed game data archive |
| `buck-rogers-matrix-cubed/ITEM0.DAX` | 1,534 | likely item/monster/entity gameplay data |
| `buck-rogers-matrix-cubed/ITEMS` | 351 | likely item/monster/entity gameplay data |
| `buck-rogers-matrix-cubed/LOTEK.DAX` | 16,267 | unknown proprietary/compressed game data archive |
| `buck-rogers-matrix-cubed/MARSCOM.DAX` | 15,741 | unknown proprietary/compressed game data archive |
| `buck-rogers-matrix-cubed/MON0CHA.DAX` | 7,455 | likely item/monster/entity gameplay data |
| `buck-rogers-matrix-cubed/MON0ITM.DAX` | 8,636 | likely item/monster/entity gameplay data |
| `buck-rogers-matrix-cubed/MON0SPC.DAX` | 1,427 | likely item/monster/entity gameplay data |
| `buck-rogers-matrix-cubed/MT32MPU.ADV` | 10,401 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/MUSIC.DAX` | 19,441 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/PCSPKR.ADV` | 7,855 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/PIC1.DAX` | 396,930 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/PIC7.DAX` | 7,705 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/PIC8.DAX` | 6,189 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/SBFM.ADV` | 13,937 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/SEG00036.001` | 30 | unknown binary/support file |
| `buck-rogers-matrix-cubed/SEG00036.002` | 202 | unknown binary/support file |
| `buck-rogers-matrix-cubed/SHIPS.DAX` | 50,761 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/SPRIT1.DAX` | 60,770 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/START.EXE` | 70,277 | compiled DOS program / overlay |
| `buck-rogers-matrix-cubed/TANDY.ADV` | 8,125 | likely audio/music/driver resource |
| `buck-rogers-matrix-cubed/TITLE.DAX` | 62,042 | likely graphics/map/sprite/UI resource data |
| `buck-rogers-matrix-cubed/VENUSCOM.DAX` | 16,259 | unknown proprietary/compressed game data archive |
| `buck-rogers-matrix-cubed/WALLDEF1.DAX` | 17,917 | likely graphics/map/sprite/UI resource data |

## Phase 00 Conclusion
The attached material is sufficient to begin clean-room project intake and later high-level forensic analysis. It is not sufficient to begin coding the new engine because no source has been abstracted into original mechanics/specifications yet.
