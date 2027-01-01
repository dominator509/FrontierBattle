// Gap tests for check_era_balance.mjs.
//
// All 12 gaps from PR #102 are closed (ops-hub #411); their cases moved to
// check_era_balance.test.mjs as normal "rejects:" tests. No known gaps remain.
// The controls below stay so the real fixtures are still checked here.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { analyze } from "./check_era_balance.mjs";

const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");

const load = (path) => JSON.parse(readFileSync(new URL(`../../content/${path}`, import.meta.url), "utf8"));

function check() {
  try {
    analyze(load("enemy-fixtures/era_enemies_v0.json"), load("item-fixtures/era_items_v0.json"));
    return [];
  } catch (error) {
    if (error.name !== "InputError") throw error;
    return [error.message];
  }
}

test("control: the unchanged fixtures pass", () => {
  assert.deepEqual(check(), []);
});
