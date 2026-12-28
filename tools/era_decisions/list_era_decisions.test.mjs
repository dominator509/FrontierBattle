import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  collectDecisionsFromData,
  collectEraDecisions,
  DEFAULT_FIXTURE_REL_PATHS,
  DEFAULT_PATHS,
  formatTextReport,
} from "./list_era_decisions.mjs";

// Runs under vitest (npm test) or node --test.
const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");

const CLI = fileURLToPath(new URL("./list_era_decisions.mjs", import.meta.url));

test("scans all 6 unchanged era, relic, boss, and rumor fixtures cleanly", () => {
  const report = collectEraDecisions(DEFAULT_PATHS);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.files, DEFAULT_FIXTURE_REL_PATHS);
  assert.ok(report.summary.total > 0);
  assert.ok(report.summary.proposed > 0);
  assert.ok(report.summary.undecided > 0);
  assert.equal(report.summary.proposed + report.summary.undecided, report.summary.total);

  // Verify every fixture contributes at least one decision entry
  for (const relPath of DEFAULT_FIXTURE_REL_PATHS) {
    assert.ok(
      report.summary.by_file[relPath] && report.summary.by_file[relPath].total > 0,
      `Expected decisions in ${relPath}`
    );
  }

  // Verify key known undecided fields in era_layers, era_enemies, era_items, holy_lance
  const paths = new Set(report.decisions.map((d) => `${d.file}::${d.path}=${d.status}`));
  assert.ok(paths.has("content/world-fixtures/era_layers_v0.json::decision_status.cross_layer_effects=undecided"));
  assert.ok(paths.has("content/world-fixtures/era_layers_v0.json::decision_status.final_numbers=undecided"));
  assert.ok(paths.has("content/relic-fixtures/holy_lance_v0.json::relics[0].spawn.status=undecided"));
  assert.ok(paths.has("content/relic-fixtures/holy_lance_v0.json::relics[0].game_fiction.holder.status=proposed"));
  assert.ok(paths.has("content/item-fixtures/era_items_v0.json::items[0].layer_placement_status=undecided"));
  assert.ok(paths.has("content/quest-fixtures/holy_lance_rumors_v0.json::status=proposed"));
});

test("keys off status fields rather than any hardcoded boss name or id", () => {
  const renamedBossFixture = {
    status: "canon",
    enemies: [
      {
        enemy_id: "boss_cursed_spear_thief_v1",
        display_name: "Undead Cursed Thief",
        status: "proposed",
        boss_framing: "proposed",
        layer_assignment_status: "undecided",
        encounter: {
          spawn_chance: "undecided",
          relic_id: "holy_lance_true",
        },
      },
      {
        enemy_id: "boss_undead_longinus_proposed",
        display_name: "Canonized Boss (proposed in prose only)",
        status: "canon",
        boss_framing: "canon",
        layer_assignment_status: "canon",
        encounter: {
          spawn_chance: "fixed_0.05",
        },
        note: "Previously proposed, now finalized.",
      },
    ],
  };

  const decisions = collectDecisionsFromData(renamedBossFixture, "synthetic_enemies.json");
  assert.equal(decisions.length, 4);
  for (const entry of decisions) {
    assert.equal(entry.record_id, "boss_cursed_spear_thief_v1");
    assert.equal(entry.record_type, "enemy");
  }
  assert.deepEqual(
    decisions.map((d) => `${d.path}=${d.status}`),
    [
      "enemies[0].status=proposed",
      "enemies[0].boss_framing=proposed",
      "enemies[0].layer_assignment_status=undecided",
      "enemies[0].encounter.spawn_chance=undecided",
    ]
  );
});

test("does not match prose fields or id fields that happen to say proposed or undecided", () => {
  const data = {
    id: "proposed",
    item_id: "undecided",
    display_name: "proposed",
    description: "proposed",
    summary: "undecided",
    notes: "proposed",
    special_effect: "undecided",
    rule: "proposed",
    status: "canon",
    nested: {
      layer_placement_status: "  UNDECIDED  ",
    },
  };
  const decisions = collectDecisionsFromData(data, "prose_guard.json");
  assert.equal(decisions.length, 1);
  assert.equal(decisions[0].path, "nested.layer_placement_status");
  assert.equal(decisions[0].status, "undecided");
});

test("does not mutate input objects or fill in decisions", () => {
  const fixture = {
    decision_status: {
      final_numbers: "undecided",
      gating_levels: "proposed",
    },
  };
  const before = JSON.stringify(fixture);
  const decisions = collectDecisionsFromData(fixture, "immutability.json");
  assert.equal(decisions.length, 2);
  assert.equal(JSON.stringify(fixture), before);
});

test("supports status filtering for undecided and proposed", () => {
  const all = collectEraDecisions(DEFAULT_PATHS);
  const onlyUndecided = collectEraDecisions(DEFAULT_PATHS, { statusFilter: "undecided" });
  const onlyProposed = collectEraDecisions(DEFAULT_PATHS, { statusFilter: "proposed" });

  assert.equal(onlyUndecided.summary.proposed, 0);
  assert.equal(onlyUndecided.summary.undecided, all.summary.undecided);
  assert.equal(onlyProposed.summary.undecided, 0);
  assert.equal(onlyProposed.summary.proposed, all.summary.proposed);
  assert.equal(onlyUndecided.decisions.length + onlyProposed.decisions.length, all.decisions.length);
});

test("CLI outputs text and --json cleanly and exits 1 on missing or invalid JSON files", () => {
  const textRun = spawnSync(process.execPath, [CLI], { encoding: "utf8" });
  assert.equal(textRun.status, 0, textRun.stderr);
  assert.match(textRun.stdout, /Era\/Relic\/Boss Decision Inventory:/);
  assert.match(textRun.stdout, /\[undecided\]/);

  const jsonRun = spawnSync(process.execPath, [CLI, "--json", "--status=undecided"], {
    encoding: "utf8",
  });
  assert.equal(jsonRun.status, 0, jsonRun.stderr);
  const parsed = JSON.parse(jsonRun.stdout);
  assert.equal(parsed.summary.proposed, 0);
  assert.ok(parsed.summary.undecided > 0);
  assert.ok(formatTextReport(parsed).includes("undecided"));

  const missingRun = spawnSync(process.execPath, [CLI, "/nonexistent/file.json"], {
    encoding: "utf8",
  });
  assert.equal(missingRun.status, 1);

  const dir = mkdtempSync(join(tmpdir(), "era-decisions-test-"));
  try {
    const badJson = join(dir, "bad.json");
    writeFileSync(badJson, "{not valid json", "utf8");
    const badRun = spawnSync(process.execPath, [CLI, badJson], { encoding: "utf8" });
    assert.equal(badRun.status, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  const badFlag = spawnSync(process.execPath, [CLI, "--status=canon"], { encoding: "utf8" });
  assert.equal(badFlag.status, 1);
});
