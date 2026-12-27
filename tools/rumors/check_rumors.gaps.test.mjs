// Invalid game data that check_rumors.mjs should reject but currently accepts.
//
// Each case changes a copy of the real fixtures and expects a rejection.
// A rejection is at least one error from validateRumors.
// Default runs stay green: each gap is an expected failure (vitest `test.fails`,
// node:test `todo`). STRICT_GAPS=1 runs them as normal tests, so they fail.
// Once a gap is fixed, turn its case into a normal test.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { validateRumors } from "./check_rumors.mjs";

const inVitest = Boolean(process.env.VITEST);
const { test } = inVitest ? await import("vitest") : await import("node:test");

const load = (path) => JSON.parse(readFileSync(new URL(`../../content/${path}`, import.meta.url), "utf8"));
const make = () => load("quest-fixtures/holy_lance_rumors_v0.json");
const check = (data) => validateRumors(data);

const gaps = [
  {
    name: "relic_ids is empty while rumors still use the five ids",
    change: (d) => { d.relic_ids = []; },
  },
  {
    name: "relic_ids lists the same lance five times",
    change: (d) => { d.relic_ids = Array(5).fill(d.relic_ids[0]); },
  },
  {
    name: "every rumor points at one lance",
    change: (d) => { for (const r of d.rumors) r.relic_id = d.relic_ids[0]; },
  },
  {
    name: "the required status field is missing",
    change: (d) => { delete d.status; },
  },
  {
    name: "a rumor's text is only spaces",
    change: (d) => { d.rumors[0].text = "   "; },
  },
  {
    name: "a history source_url has no host",
    change: (d) => { d.rumors[0].source_url = "https:///lance"; },
  },
  {
    name: "a game_fiction source_url is a number",
    change: (d) => { d.rumors.find((r) => r.content_kind === "game_fiction").source_url = 5; },
  },
  {
    name: "a spawn chance sits at the top level",
    change: (d) => { d.spawn_chance = 0.05; },
  },
  {
    name: "a spawn chance is nested inside a rumor",
    change: (d) => { d.rumors[0].meta = { spawn_chance: 0.05 }; },
  },
  {
    name: "a rumor's text states spawn odds",
    change: (d) => { d.rumors[0].text += " The true lance has a 5% spawn chance."; },
  },
  {
    name: "a rumor carries an NFT field",
    change: (d) => { d.rumors[0].nft_token_id = "1"; },
  },
];

function errorsFor({ change }) {
  const data = make();
  change(data);
  return check(data);
}

test("control: the unchanged fixtures pass", () => {
  assert.deepEqual(check(make()), []);
});

// An expected failure would also swallow a crash, so rule that out here.
test("control: every gap input runs through the checker without crashing", () => {
  for (const gap of gaps) assert.doesNotThrow(() => errorsFor(gap), gap.name);
});

for (const gap of gaps) {
  const title = `GAP: ${gap.name}`;
  const body = () => assert.ok(errorsFor(gap).length > 0, `checker accepted invalid data: ${gap.name}`);
  if (process.env.STRICT_GAPS === "1") test(title, body);
  else if (inVitest) test.fails(title, body);
  else test(title, { todo: "known gap: the checker accepts this input" }, body);
}
