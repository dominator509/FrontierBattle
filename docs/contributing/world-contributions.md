# Contributing a world zone

Start small: one proposed zone in one existing world and era. This is a design contribution, not a change to approved canon or a playable-content release.

1. Fork FrontierBattle, sync with `main`, and create a branch for your proposal.
2. Choose a `world_id` and a `layer_id` that belong together in [`era_layers_v0.json`](../../content/world-fixtures/era_layers_v0.json). Use the exact IDs; do not create a new world, timeline, or travel rule in this proposal.
3. Copy the [one-file zone template](world-zone-template.md) to `docs/contributing/proposals/<zone-slug>.md`. Fill it in with original content for that one zone. Include three to five landmarks, two enemy concepts, one or two repeatable reward concepts, and a short lore section. Remove the placeholder text. Do not edit the existing content fixtures to make the proposal fit.
4. Keep game fiction separate from real history or living religious traditions. Mark invented lore as game fiction. For real-world claims, use respectful language, distinguish documented history from tradition or belief, and cite reliable sources. Do not represent real faiths or their adherents as inherently evil or hostile.
5. Rewards must be repeatable and must not create, duplicate, or relocate any one-of-a-kind item. Do not propose token, minting, chain, or settlement changes. Existing canon and progression rules remain authoritative; leave unknown levels, stats, and gating as proposed/undecided rather than inventing final values.
6. From the repository root, run the local checks (Node 24, no dependencies required):

   ```sh
   node --test tools/world_crossref/*.test.mjs
   node tools/world_crossref/check_world_crossref.mjs
   ```

   These check the committed era fixture references, not prose or the proposed zone's gameplay balance. If they report a pre-existing mismatch, include its output in the PR; do not silently fix unrelated fixtures.
7. Open a PR against `main` containing the one proposal file. In its description, include the world/layer IDs, the check output, any historical sources, and questions for the canon reviewer. Reviewers decide whether the proposal can enter canon and how it may be implemented.

No runtime code, art assets, new schemas in `content/schemas`, or existing-file edits are needed for a first zone proposal.
