// Invalid game data that check_relic_set.mjs should reject but currently accepts.
//
// Each case changes a copy of the real fixture and expects at least one error.
// Default runs stay green: each gap is an expected failure (vitest `test.fails`,
// node:test `todo`). STRICT_GAPS=1 runs them as normal tests, so they fail.
// Once a gap is fixed, turn its case into a normal test.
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
  const title = `GAP: ${gap.name}`;
  const body = () => assert.ok(errorsFor(gap).length > 0, `checker accepted invalid data: ${gap.name}`);
  if (process.env.STRICT_GAPS === "1") test(title, body);
  else if (inVitest) test.fails(title, body);
  else test(title, { todo: "known gap: the checker accepts this input" }, body);
}
