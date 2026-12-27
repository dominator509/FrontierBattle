import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import Ajv2020, { type ErrorObject } from "ajv/dist/2020.js";
import type { AnySchema, ValidateFunction } from "ajv";

export const PHASE21_SCHEMA_FIXTURE_PAIRS = [
  {
    schemaPath: "content/schemas/canon_manifest_phase06.schema.json",
    fixturePath: "content/manifests/dev_seed_manifest_phase06.json",
    phase: "06",
  },
  {
    schemaPath: "content/schemas/on_chain_record_phase07.schema.json",
    fixturePath: "content/blockchain-fixtures/dev_on_chain_record_phase07.json",
    phase: "07",
  },
  {
    schemaPath: "content/schemas/world_sync_event_phase08_20260521.schema.json",
    fixturePath: "content/sync-fixtures/dev_world_sync_event_phase08_20260521.json",
    phase: "08",
  },
  {
    schemaPath: "content/schemas/gui_manifest_phase09_20260521.schema.json",
    fixturePath: "content/gui-manifests/dev_gui_manifest_phase09_20260521.json",
    phase: "09",
  },
  {
    schemaPath: "content/schemas/combat_result_phase10_20260521.schema.json",
    fixturePath: "content/combat-fixtures/dev_combat_result_phase10_20260521.json",
    phase: "10",
  },
  {
    schemaPath: "content/schemas/rpg_character_manifest_phase11_20260521.schema.json",
    fixturePath: "content/rpg-fixtures/dev_character_manifest_phase11_20260521.json",
    phase: "11",
  },
  {
    schemaPath: "content/schemas/progression_result_phase11_20260521.schema.json",
    fixturePath: "content/rpg-fixtures/dev_progression_result_phase11_20260521.json",
    phase: "11",
  },
  {
    schemaPath: "content/schemas/world_region_manifest_phase12_20260521.schema.json",
    fixturePath: "content/world-fixtures/dev_region_manifest_phase12_20260521.json",
    phase: "12",
  },
  {
    schemaPath: "content/schemas/world_chunk_phase12_20260521.schema.json",
    fixturePath: "content/world-fixtures/dev_chunk_phase12_20260521.json",
    phase: "12",
  },
  {
    schemaPath: "content/schemas/world_expansion_proposal_phase12_20260521.schema.json",
    fixturePath: "content/world-fixtures/dev_expansion_proposal_phase12_20260521.json",
    phase: "12",
  },
  {
    schemaPath: "content/schemas/governance_proposal_phase13_20260521.schema.json",
    fixturePath: "content/governance-fixtures/dev_governance_proposal_phase13_20260521.json",
    phase: "13",
  },
  {
    schemaPath: "content/schemas/visual_style_manifest_phase14_20260521.schema.json",
    fixturePath: "content/visual-fixtures/dev_visual_style_manifest_phase14_20260521.json",
    phase: "14",
  },
  {
    schemaPath: "content/schemas/network_session_phase15_20260521.schema.json",
    fixturePath: "content/network-fixtures/dev_network_session_phase15_20260521.json",
    phase: "15",
  },
  {
    schemaPath: "content/schemas/network_command_phase15_20260521.schema.json",
    fixturePath: "content/network-fixtures/dev_network_command_phase15_20260521.json",
    phase: "15",
  },
  {
    schemaPath: "content/schemas/network_match_result_phase15_20260521.schema.json",
    fixturePath: "content/network-fixtures/dev_network_match_result_phase15_20260521.json",
    phase: "15",
  },
  {
    schemaPath: "content/schemas/host_node_manifest_phase16_20260521.schema.json",
    fixturePath: "content/hosting-fixtures/dev_host_node_manifest_phase16_20260521.json",
    phase: "16",
  },
  {
    schemaPath: "content/schemas/host_session_checkpoint_phase16_20260521.schema.json",
    fixturePath: "content/hosting-fixtures/dev_host_session_checkpoint_phase16_20260521.json",
    phase: "16",
  },
  {
    schemaPath: "content/schemas/editor_content_pack_phase17_20260521.schema.json",
    fixturePath: "content/mod-fixtures/dev_editor_content_pack_phase17_20260521.json",
    phase: "17",
  },
  {
    schemaPath: "content/schemas/content_validation_report_phase17_20260521.schema.json",
    fixturePath: "content/mod-fixtures/dev_content_validation_report_phase17_20260521.json",
    phase: "17",
  },
  {
    schemaPath: "content/schemas/editor_fixture_library_phase17_20260606.schema.json",
    fixturePath: "content/mod-fixtures/phase17_editor_fixture_library_20260606.json",
    phase: "17",
  },
  {
    schemaPath: "content/schemas/telemetry_report_phase18_20260521.schema.json",
    fixturePath: "content/telemetry-fixtures/dev_telemetry_report_phase18_20260521.json",
    phase: "18",
  },
  {
    schemaPath: "content/schemas/loot_table_phase21_20260913.schema.json",
    fixturePath: "content/loot-fixtures/dev_ekur_cinder_scribe_loot_phase21_20260913.json",
    phase: "21",
  },
  {
    schemaPath: "content/schemas/mob_family_phase21_20260913.schema.json",
    fixturePath: "content/loot-fixtures/dev_ekur_cinder_scribes_phase21_20260913.json",
    phase: "21",
  },
  {
    schemaPath: "content/schemas/relic_set.schema.json",
    fixturePath: "content/relic-fixtures/holy_lance_v0.json",
    phase: "21",
  },
] as const;

export interface Phase21SchemaFixturePairInput {
  schemaPath: string;
  fixturePath: string;
  phase: string;
}

export interface Phase21SchemaFixtureCaseReport {
  schemaPath: string;
  fixturePath: string;
  phase: string;
  status: "passed" | "blocked";
  schemaHash?: string;
  fixtureHash?: string;
  validationErrorCount: number;
  validationErrors: string[];
  checks: string[];
}

export interface Phase21SchemaFixtureMatrixReport {
  schemaVersion: "phase21.schema_fixture_matrix.v1";
  authority: "non_canonical_repo_json_schema_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  status: "passed" | "blocked" | "failed";
  pairCount: number;
  passedCount: number;
  blockedCount: number;
  schemaInventoryCount: number;
  uncoveredSchemaPaths: string[];
  phasesCovered: string[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  cases: Phase21SchemaFixtureCaseReport[];
  matrixHash?: string;
  reportHash: string;
  externalEvidenceRequired: string[];
}

export function computePhase21SchemaFixtureMatrixReportHash(
  report: Phase21SchemaFixtureMatrixReport | Omit<Phase21SchemaFixtureMatrixReport, "reportHash">,
): string {
  const unsigned = { ...report } as Partial<Phase21SchemaFixtureMatrixReport>;
  delete unsigned.reportHash;
  return stableHash(unsigned);
}

export async function buildPhase21SchemaFixtureMatrixReport(
  input: {
    pairs?: readonly Phase21SchemaFixturePairInput[];
    schemaPaths?: readonly string[];
    readText?: (path: string) => Promise<string>;
  } = {},
): Promise<Phase21SchemaFixtureMatrixReport> {
  const pairs = input.pairs ?? PHASE21_SCHEMA_FIXTURE_PAIRS;
  const readText = input.readText ?? ((path) => readFile(path, "utf8"));
  const blockers: string[] = [];
  const checks: string[] = ["repo_json_schema_validation_uses_ajv_2020"];
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const cases: Phase21SchemaFixtureCaseReport[] = [];

  for (const pair of pairs) {
    cases.push(await evaluatePair(pair, ajv, readText));
  }

  const blockedCases = cases.filter((entry) => entry.status !== "passed");
  if (blockedCases.length > 0) {
    blockers.push(...blockedCases.map((entry) => `schema_fixture_pair_blocked:${entry.fixturePath}`));
  } else {
    checks.push("all_schema_fixture_pairs_valid");
  }

  const phaseSet = new Set(cases.map((entry) => entry.phase));
  for (const phase of ["06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18"]) {
    if (!phaseSet.has(phase)) blockers.push(`schema_fixture_phase_missing:${phase}`);
  }
  if (!blockedCases.length && !blockers.some((blocker) => blocker.startsWith("schema_fixture_phase_missing:"))) {
    checks.push("required_schema_fixture_phases_covered");
  }

  const schemaPaths = input.schemaPaths ?? (await discoverContentSchemaPaths());
  const pairSchemaPathSet = new Set(pairs.map((pair) => pair.schemaPath));
  const uncoveredSchemaPaths = schemaPaths.filter((path) => !pairSchemaPathSet.has(path)).sort();
  blockers.push(...uncoveredSchemaPaths.map((path) => `schema_fixture_schema_uncovered:${path}`));
  if (uncoveredSchemaPaths.length === 0) checks.push("all_content_schemas_have_fixture_pairs");

  const reportWithoutHash = {
    schemaVersion: "phase21.schema_fixture_matrix.v1" as const,
    authority: "non_canonical_repo_json_schema_validator" as const,
    canonicalAuthority: false as const,
    settlementAuthority: false as const,
    status: blockers.length === 0 ? ("passed" as const) : ("blocked" as const),
    pairCount: cases.length,
    passedCount: cases.filter((entry) => entry.status === "passed").length,
    blockedCount: blockedCases.length,
    schemaInventoryCount: schemaPaths.length,
    uncoveredSchemaPaths,
    phasesCovered: [...phaseSet].sort(),
    blockers: [...new Set(blockers)].sort(),
    warnings: ["schema_fixture_matrix_is_local_ci_validation_not_production_content_approval"],
    checks: [...new Set([...checks, ...cases.flatMap((entry) => entry.checks)])].sort(),
    cases,
    externalEvidenceRequired: [
      "production_content_review_required",
      "deployed_validator_schema_enforcement_required_for_live_services",
      "platform_approval_required_for_release_content",
    ],
  };

  return finalizePhase21SchemaFixtureMatrixReport({
    ...reportWithoutHash,
    matrixHash: stableHash(reportWithoutHash),
  });
}

function finalizePhase21SchemaFixtureMatrixReport(
  report: Omit<Phase21SchemaFixtureMatrixReport, "reportHash">,
): Phase21SchemaFixtureMatrixReport {
  return {
    ...report,
    reportHash: computePhase21SchemaFixtureMatrixReportHash(report),
  };
}

async function discoverContentSchemaPaths(): Promise<string[]> {
  const entries = await readdir("content/schemas", { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".schema.json"))
    .map((entry) => `content/schemas/${entry.name}`)
    .sort();
}

export async function runPhase21SchemaFixtureMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase21SchemaFixtureMatrixReport> {
  const input = parseArgs(argv);
  const report = await buildPhase21SchemaFixtureMatrixReport({ readText: io.readText });
  const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
  else stdout(`${rendered}\n`);
  if (report.status !== "passed") {
    stderr(`Phase 21 schema fixture matrix ${report.status}: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

async function evaluatePair(
  pair: Phase21SchemaFixturePairInput,
  ajv: Ajv2020,
  readText: (path: string) => Promise<string>,
): Promise<Phase21SchemaFixtureCaseReport> {
  const checks: string[] = [];
  try {
    const schemaText = await readText(pair.schemaPath);
    const fixtureText = await readText(pair.fixturePath);
    const schema = JSON.parse(schemaText) as AnySchema;
    const fixture = JSON.parse(fixtureText) as unknown;
    const validate = compileSchema(ajv, schema, pair.schemaPath);
    const ok = validate(fixture) === true;
    if (ok) checks.push(`schema_fixture_valid:${pair.phase}:${pair.fixturePath}`);
    return {
      schemaPath: pair.schemaPath,
      fixturePath: pair.fixturePath,
      phase: pair.phase,
      status: ok ? "passed" : "blocked",
      schemaHash: stableHash(schema),
      fixtureHash: stableHash(fixture),
      validationErrorCount: validate.errors?.length ?? 0,
      validationErrors: (validate.errors ?? []).map(formatAjvError),
      checks,
    };
  } catch (error) {
    return {
      schemaPath: pair.schemaPath,
      fixturePath: pair.fixturePath,
      phase: pair.phase,
      status: "blocked",
      validationErrorCount: 1,
      validationErrors: [`schema_fixture_exception:${messageFromError(error)}`],
      checks,
    };
  }
}

function compileSchema(ajv: Ajv2020, schema: AnySchema, schemaPath: string): ValidateFunction<unknown> {
  try {
    return ajv.compile(schema);
  } catch (error) {
    throw new Error(`schema_compile_failed:${schemaPath}:${messageFromError(error)}`);
  }
}

function parseArgs(argv: string[]): { outPath?: string; pretty: boolean } {
  const input: { outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run schema:validate -- [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function formatAjvError(error: ErrorObject): string {
  const path = error.instancePath || "/";
  return `${path}:${error.keyword}:${error.message ?? "schema validation failed"}`;
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(stableJson(value))).digest("hex")}`;
}

function stableJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => stableJson(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, stableJson(entry)]),
    );
  }
  return value;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value || value.startsWith("--")) throw new Error(`missing_value:${flag}`);
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21SchemaFixtureMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
