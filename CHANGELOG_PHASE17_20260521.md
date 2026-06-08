# CHANGELOG — PHASE17_20260521

## Added

- Phase 17 editor/modding roadmap.
- Editor and modding specification.
- Data schema specification.
- Asset pipeline specification.
- Creator content-pack schema.
- Content validation report schema.
- Local mod loader scaffold.
- Content pack registry scaffold.
- Editor tool scaffolds for maps, items, quests, dialogue, packs, validation, and proposal handoff.
- Phase 21 local implementation adds `phase17.editor_authoring_workflow.v1` in the Godot creator proposal view for local project start, module drafting, submitted-review staging, proposal-preview packaging, deterministic workflow hashes, and executable/authority blocker coverage.
- 2026-06-08 follow-up: `creator:governance-handoff` packages ready creator content reports into deterministic non-canonical governance-submission handoff actions for Phase 13 packaging/custody review, identity-wallet review, moderation/legal/IP review, and external governance submission.
- 2026-06-08 follow-up: `creator:sign-manifest` signs and verifies Phase 17 creator governance handoff hashes with local Ed25519 key files, redacted key reporting, detached signature output, and no canon/settlement/activation authority.
- 2026-06-08 follow-up: `creator:asset-import` imports and normalizes local safe SVG, JSON, and UTF-8 text creator assets, blocks executable SVG payloads and production-upload authority claims, writes optional staged outputs, and binds content-addressed hashes without canon activation.
- 2026-06-08 follow-up: `creator:asset-cas` uploads imported normalized creator assets into a local content-addressed store, fetches them back by hash, redacts local CAS paths, and binds a deterministic CAS manifest hash without production storage authority.
- 2026-06-08 follow-up: `creator:submission-bundle` composes content validation, local asset import rehearsal, and governance handoff into one deterministic local operator bundle with report hashes, external review boundaries, and no canon/settlement/activation/marketplace authority.
- Phase 17 tests and validation report.

## Clarified

- Local/private mods are allowed for local/private play.
- Local/private mods are never canonical by default.
- Canonical content requires validation, governance, timelock, and chain-recognized activation.
- Editor tools cannot mint NFTs, finalize XP/loot, override settlement, or bypass risk warnings.

## Deferred

- Production editor GUI.
- Production mod portal/workshop.
- Production content-addressed storage gateway beyond local CAS upload/fetch rehearsal.
- Real governance transaction submission.
- Production asset moderation/legal/IP approval and durable storage upload.
- Live creator identity custody, moderation/legal/IP approval, on-chain activation, and indexer confirmation for creator content.
- Production creator signing-key custody and production signature approval.
- Live creator portal submission, marketplace publishing, and revenue operations.
- Final creator marketplace/revenue sharing.
- Advanced sandboxed scripting/WASM modules.
