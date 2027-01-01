// Invalid game data that check_rumors.mjs should reject but currently accepts.
//
// Each case changes a copy of the real fixtures and expects a rejection.
// A rejection is at least one error from validateRumors.
// Default runs stay green: each gap is an expected failure (vitest `test.fails`,
// node:test `todo`). STRICT_GAPS=1 runs them as normal tests, so they fail.
// Once a gap is fixed, turn its case into a normal test.
// ops-hub #411: 10 of the 11 gaps from PR #102 are closed and moved to check_rumors.test.mjs.
//
// KEPT GAP: a rumor's text states spawn odds. Detecting spawn odds in free text needs a
// wording heuristic (which phrases and number formats count), which is an open design choice.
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
    name: "a rumor's text states spawn odds",
    change: (d) => { d.rumors[0].text += " The true lance has a 5% spawn chance."; },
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
