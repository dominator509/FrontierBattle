import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  evaluatePhase12CoordinateRegistryHookFixture,
  parsePhase12CoordinateRegistryHookFixture,
  PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH,
  type Phase12CoordinateRegistryHookFixture,
  type Phase12TitleLocationHandoff,
} from "./phase12_coordinate_registry_hook_validator_20260608";

export const PHASE12_TITLE_LOCATION_HANDOFF_PACKAGE_DEFAULT_OUT =
  "production-evidence/phase21/phase12-title-location-handoff-package.json";

const BYTES32_PATTERN = /^0x[a-f0-9]{64}$/i;
const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;
const REQUIRED_TITLE_LOCATION_REVIEWS = [
  "validator_review",
  "indexer_mirror_confirmation",
  "on_chain_title_registry_setTitleLocation",
] as const;

export interface Phase12TitleLocationHandoffPackageInput {
  fixture: Phase12CoordinateRegistryHookFixture;
  fixturePath?: string;
  titleRegistryAddress?: string;
}

export interface Phase12TitleLocationCallPackage {
  handoffId: string;
  titleKind: string;
  titleId: string;
  targetLocationId: string;
  targetLocationType: "Region" | "Zone" | "Chunk";
  contractName: "TitleRegistry";
  contractAddress?: string;
  functionSignature: "setTitleLocation(bytes32,bytes32)";
  requiredSigner: "governance";
  requiredReviews: string[];
  callArgs: {
    titleId: string;
    locationId: string;
  };
  castCalldataCommand: string;
  castSendCommandTemplate?: string;
  packageHash: string;
}

export interface Phase12TitleLocationHandoffPackageReport {
  schemaVersion: "phase12.title_location_handoff_package.v1";
  authority: "non_canonical_title_location_handoff_packager";
  canonicalAuthority: false;
  activationAuthority: false;
  settlementAuthority: false;
  locationSettlementAuthority: false;
  status: "ready" | "blocked" | "failed";
  fixturePath?: string;
  titleRegistryAddress?: string;
  coordinateRegistryHookHash?: string;
  handoffCount: number;
  callPackageCount: number;
  handoffIds: string[];
  callPackages: Phase12TitleLocationCallPackage[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  packageHash?: string;
  reportHash: string;
}

export interface Phase12TitleLocationCallPackageValidation {
  blockers: string[];
  checks: string[];
}

export function buildPhase12TitleLocationHandoffPackage(
  input: Phase12TitleLocationHandoffPackageInput,
): Phase12TitleLocationHandoffPackageReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const warnings = [
    "title_location_handoff_package_is_not_location_finality",
    "governance_signature_broadcast_and_chain_confirmation_remain_external",
    "validator_indexer_review_required_before_title_location_execution",
  ];
  const fixturePath = input.fixturePath ?? PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH;
  const fixtureReport = evaluatePhase12CoordinateRegistryHookFixture(input.fixture, fixturePath);
  if (fixtureReport.status !== "passed") {
    blockers.push(...fixtureReport.blockers.map((blocker) => `coordinate_fixture_blocked:${blocker}`));
  } else {
    checks.push("coordinate_fixture_validated");
  }

  const titleRegistryAddress = normalizeAddress(input.titleRegistryAddress);
  if (!titleRegistryAddress) blockers.push("title_registry_address_missing_or_invalid");
  else checks.push("title_registry_address_valid");

  const handoffs = Array.isArray(input.fixture.titleLocationHandoffs) ? input.fixture.titleLocationHandoffs : [];
  const validLocationIds = collectLocationIds(input.fixture);
  const duplicateHandoffIds = findDuplicates(handoffs.map((handoff) => handoff.handoffId));
  if (duplicateHandoffIds.length > 0) blockers.push(`duplicate_handoff_ids:${duplicateHandoffIds.join(",")}`);
  if (handoffs.length === 0) blockers.push("title_location_handoffs_missing");

  const callPackages: Phase12TitleLocationCallPackage[] = [];
  for (const handoff of handoffs) {
    const handoffBlockers = validateHandoff(handoff, validLocationIds);
    blockers.push(...handoffBlockers.map((blocker) => `handoff:${handoff.handoffId || "missing_id"}:${blocker}`));
    if (handoffBlockers.length === 0 && titleRegistryAddress) {
      callPackages.push(buildCallPackage(handoff, titleRegistryAddress));
    }
  }
  if (callPackages.length === handoffs.length && handoffs.length > 0) checks.push("all_title_location_handoffs_packaged");
  const callPackageHashValidation = validatePhase12TitleLocationCallPackages(callPackages);
  blockers.push(...callPackageHashValidation.blockers);
  checks.push(...callPackageHashValidation.checks);

  const uniqueBlockers = [...new Set(blockers)];
  const packageHash = stableHash({
    fixtureHash: fixtureReport.coordinateRegistryHookHash,
    titleRegistryAddress,
    callPackages,
  });
  return finalizePhase12TitleLocationHandoffPackageReport({
    schemaVersion: "phase12.title_location_handoff_package.v1",
    authority: "non_canonical_title_location_handoff_packager",
    canonicalAuthority: false,
    activationAuthority: false,
    settlementAuthority: false,
    locationSettlementAuthority: false,
    status: uniqueBlockers.length === 0 ? "ready" : "blocked",
    fixturePath,
    titleRegistryAddress,
    coordinateRegistryHookHash: fixtureReport.coordinateRegistryHookHash,
    handoffCount: handoffs.length,
    callPackageCount: callPackages.length,
    handoffIds: handoffs.map((handoff) => handoff.handoffId).sort(),
    callPackages,
    blockers: uniqueBlockers,
    warnings,
    checks: [...new Set(checks)],
    packageHash,
  });
}

export function computePhase12TitleLocationHandoffPackageReportHash(
  report:
    | Phase12TitleLocationHandoffPackageReport
    | Omit<Phase12TitleLocationHandoffPackageReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase12TitleLocationHandoffPackageReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase12TitleLocationHandoffPackageReport(
  report: Omit<Phase12TitleLocationHandoffPackageReport, "reportHash">,
): Phase12TitleLocationHandoffPackageReport {
  return {
    ...report,
    reportHash: computePhase12TitleLocationHandoffPackageReportHash(report),
  };
}

export function computePhase12TitleLocationCallPackageHash(
  callPackage: Omit<Phase12TitleLocationCallPackage, "packageHash"> | Phase12TitleLocationCallPackage,
): string {
  const { packageHash: _packageHash, ...unsignedCallPackage } = callPackage as Phase12TitleLocationCallPackage;
  return stableHash(unsignedCallPackage);
}

export function validatePhase12TitleLocationCallPackages(
  callPackages: readonly Phase12TitleLocationCallPackage[],
): Phase12TitleLocationCallPackageValidation {
  const blockers: string[] = [];
  for (const callPackage of callPackages) {
    const handoffId = callPackage.handoffId || "missing_handoff";
    if (!SHA256_PATTERN.test(callPackage.packageHash ?? "")) {
      blockers.push(`call_package_hash_invalid:${handoffId}`);
      continue;
    }
    if (callPackage.packageHash !== computePhase12TitleLocationCallPackageHash(callPackage)) {
      blockers.push(`call_package_hash_mismatch:${handoffId}`);
    }
  }
  if (callPackages.length === 0 || blockers.length > 0) return { blockers, checks: [] };
  return { blockers, checks: ["call_package_hashes_emitted", "call_package_hashes_verified"] };
}

export async function runPhase12TitleLocationHandoffPackageCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase12TitleLocationHandoffPackageReport> {
  const options = parseArgs(argv);
  const fixturePath = options.fixturePath ?? PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH;
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  try {
    const fixture = parsePhase12CoordinateRegistryHookFixture(await readText(fixturePath));
    const report = buildPhase12TitleLocationHandoffPackage({
      fixture,
      fixturePath,
      titleRegistryAddress: options.titleRegistryAddress ?? process.env.TITLE_REGISTRY_ADDRESS,
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "ready") stderr(`Phase 12 title location handoff package ${report.status}: ${report.blockers.join(", ")}\n`);
    return report;
  } catch (error) {
    const report = finalizePhase12TitleLocationHandoffPackageReport({
      schemaVersion: "phase12.title_location_handoff_package.v1",
      authority: "non_canonical_title_location_handoff_packager",
      canonicalAuthority: false,
      activationAuthority: false,
      settlementAuthority: false,
      locationSettlementAuthority: false,
      status: "failed",
      fixturePath,
      handoffCount: 0,
      callPackageCount: 0,
      handoffIds: [],
      callPackages: [],
      blockers: [`phase12_title_location_handoff_package_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, options.pretty ? 2 : 0);
    if (options.outPath) await writeText(options.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 12 title location handoff package failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function validateHandoff(handoff: Phase12TitleLocationHandoff, validLocationIds: Set<string>): string[] {
  const blockers: string[] = [];
  if (!handoff.handoffId?.trim()) blockers.push("handoff_id_missing");
  if (!handoff.titleKind?.trim()) blockers.push("title_kind_missing");
  if (!BYTES32_PATTERN.test(handoff.titleId ?? "")) blockers.push("title_id_invalid");
  if (!BYTES32_PATTERN.test(handoff.targetLocationId ?? "")) blockers.push("target_location_id_invalid");
  if (!validLocationIds.has((handoff.targetLocationId ?? "").toLowerCase())) blockers.push("target_location_not_in_coordinate_fixture");
  if (!["Region", "Zone", "Chunk"].includes(handoff.targetLocationType)) blockers.push("target_location_type_invalid");
  for (const review of REQUIRED_TITLE_LOCATION_REVIEWS) {
    if (!handoff.requiredReviews?.includes(review)) blockers.push(`required_review_missing:${review}`);
  }
  if (handoff.clientCanSettleLocation !== false) blockers.push("client_location_settlement_boundary_missing");
  if (handoff.settlementAuthority !== false) blockers.push("handoff_claims_settlement_authority");
  return blockers;
}

function buildCallPackage(handoff: Phase12TitleLocationHandoff, titleRegistryAddress: string): Phase12TitleLocationCallPackage {
  const base = {
    handoffId: handoff.handoffId,
    titleKind: handoff.titleKind,
    titleId: handoff.titleId,
    targetLocationId: handoff.targetLocationId,
    targetLocationType: handoff.targetLocationType,
    contractName: "TitleRegistry" as const,
    contractAddress: titleRegistryAddress,
    functionSignature: "setTitleLocation(bytes32,bytes32)" as const,
    requiredSigner: "governance" as const,
    requiredReviews: [...handoff.requiredReviews].sort(),
    callArgs: {
      titleId: handoff.titleId,
      locationId: handoff.targetLocationId,
    },
    castCalldataCommand: `cast calldata "setTitleLocation(bytes32,bytes32)" ${handoff.titleId} ${handoff.targetLocationId}`,
    castSendCommandTemplate:
      `cast send ${titleRegistryAddress} "setTitleLocation(bytes32,bytes32)" ${handoff.titleId} ${handoff.targetLocationId} --rpc-url <rpc-url> --account <governance-signer-profile>`,
  };
  return {
    ...base,
    packageHash: computePhase12TitleLocationCallPackageHash(base),
  };
}

function collectLocationIds(fixture: Phase12CoordinateRegistryHookFixture): Set<string> {
  const ids = new Set<string>();
  for (const region of fixture.regions ?? []) ids.add(region.recordId.toLowerCase());
  for (const zone of fixture.zones ?? []) ids.add(zone.recordId.toLowerCase());
  for (const chunk of fixture.chunks ?? []) ids.add(`0x${createHash("sha256").update(chunk.chunkKey).digest("hex")}`);
  return ids;
}

function normalizeAddress(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  return ADDRESS_PATTERN.test(trimmed) ? trimmed : undefined;
}

function parseArgs(argv: string[]): {
  fixturePath?: string;
  titleRegistryAddress?: string;
  outPath?: string;
  pretty: boolean;
} {
  const input: { fixturePath?: string; titleRegistryAddress?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--fixture") input.fixturePath = requireValue(argv, ++index, arg);
    else if (arg === "--title-registry") input.titleRegistryAddress = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error(
        "usage: npm run world:title-location-package -- [--fixture fixture.json] --title-registry <0x...> [--out report.json] [--pretty]",
      );
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return input;
}

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (!value) continue;
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return Array.from(duplicates).sort();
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
  runPhase12TitleLocationHandoffPackageCli().then((report) => {
    process.exitCode = report.status === "ready" ? 0 : 2;
  });
}
