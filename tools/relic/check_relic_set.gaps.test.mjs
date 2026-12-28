// Invalid game data that check_relic_set.mjs must reject.
//
// Each case changes a copy of the real fixture and expects at least one error.
// Each case below was a known gap (PR #99). The gaps are closed (ops-hub #404),
// so every case now runs as a normal test and must be rejected by the checker.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { checkRelicSet } from "./check_relic_set.mjs";

const inVitest = Boolean(process.env.VITEST);
const { test } = inVitest ? await import("vitest") : await import("node:test");

const load = (path) => JSON.parse(readFileSync(new URL(`../../content/${path}`, import.meta.url), "utf8"));
const relics = () => load("relic-fixtures/holy_lance_v0.json");

const gaps = [
  {
    name: "a decoy also has a holder of the lance",
    make: relics,
    check: checkRelicSet,
    change: (set) => { set.relics[1].game_fiction.holder = { ...set.relics[0].game_fiction.holder }; },
  },
  {
    name: "the true lance is renamed, breaking the holy_lance_true links",
    make: relics,
    check: checkRelicSet,
    change: (set) => { set.relics[0].relic_id = "some_other_spear"; },
  },
  {
    name: "three of the four decoys are removed",
    make: relics,
    check: checkRelicSet,
    change: (set) => { set.relics.splice(2); },
  },
  {
    name: "the proposed holder of the true lance is removed",
    make: relics,
    check: checkRelicSet,
    change: (set) => { delete set.relics[0].game_fiction.holder; },
  },
  {
    name: "a history summary is only spaces",
    make: relics,
    check: checkRelicSet,
    change: (set) => { set.relics[1].history.summary = "   "; },
  },
];

function errorsFor({ make, change, check }) {
  const data = make();
  change(data);
  return check(data);
}

test("control: the unchanged fixtures pass", () => {
  for (const { make, check } of gaps) assert.deepEqual(check(make()), []);
});

// An expected failure would also swallow a crash, so rule that out here.
test("control: every gap input runs through the checker without throwing", () => {
  for (const gap of gaps) assert.doesNotThrow(() => errorsFor(gap), gap.name);
});

for (const gap of gaps) {
  const title = `rejects: ${gap.name}`;
  test(title, () => assert.ok(errorsFor(gap).length > 0, `checker accepted invalid data: ${gap.name}`));
}

// Regression cases for Bruno's PR #103 review (ops-hub #407): variants of the closed gaps.
test("regression (gap 25): rejects a whitespace-only proposed holder description on the true lance", () => {
  for (const blank of [" ", "   ", "\t", "\n"]) {
    const set = relics();
    set.relics[0].game_fiction.holder.description = blank;
    assert.ok(checkRelicSet(set).length > 0, `checker accepted holder.description ${JSON.stringify(blank)}`);
  }
});

test("regression (gap 25): rejects a missing proposed holder description on the true lance", () => {
  const set = relics();
  delete set.relics[0].game_fiction.holder.description;
  assert.ok(checkRelicSet(set).length > 0, "checker accepted a missing holder.description");
});
