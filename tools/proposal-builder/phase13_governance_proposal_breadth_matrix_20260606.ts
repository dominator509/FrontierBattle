import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { packageProposal } from "./phase13_proposal_packager_20260521";
import {
  computePhase13GovernanceProposalContentPackageHash,
  computePhase13GovernanceProposalManifestHash,
  computePhase13GovernanceProposalValidationReportHash,
  PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH,
  validatePhase13ProposalSchema,
} from "./phase13_proposal_validator_20260521";
import type { Phase13ProposalType } from "./phase13_proposal_manifest_builder_20260521";

export const PHASE13_GOVERNANCE_PROPOSAL_BREADTH_MATRIX_PATH =
  "content/governance-fixtures/phase13_governance_proposal_breadth_matrix_20260606.json";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export const PHASE13_REQUIRED_PROPOSAL_TYPES: Phase13ProposalType[] = [
  "region_expansion",
  "dungeon_expansion",
  "item_set",
  "questline",
  "faction_lore",
  "law_ruleset",
  "combat_ruleset",
  "rpg_ruleset",
  "species_or_class",
  "vehicle_mount_ship_set",
  "land_claim_event",
  "shop_vendor_economy",
  "gui_content_pack",
  "balance_patch",
  "emergency_pause",
  "deprecation_or_supersession",
];

export interface Phase13GovernanceProposalBreadthMatrix {
  schemaVersion: "phase13.governance_proposal_breadth_matrix.v1";
  matrixId: string;
  authority: "LOCAL_GOVERNANCE_PROPOSAL_BREADTH_NOT_ACTIVATION";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  schemaRef: string;
  requiredProposalTypes: Phase13ProposalType[];
  validationPolicy: {
    requiresJsonSchemaValidation: boolean;
    requiresGovernanceThresholds: boolean;
    requiresRolloutPlan: boolean;
    requiresRollbackPlan: boolean;
    requiresNoActiveCanonClaimDisclosure: boolean;
    requiresRiskDisclosures: boolean;
    clientCanCanonizeProposal: false;
    clientCanActivateProposal: false;
    clientCanSettleProposal: false;
  };
  cases: [Phase13ProposalType, string, string, string][];
}

export interface Phase13GovernanceProposalBreadthCaseReport {
  proposalType: Phase13ProposalType;
  proposalId: string;
  status: "ready_for_governance_review" | "blocked";
  proposalHash: string;
  packageHash: string;
  blockers: string[];
  warnings: string[];
}

export interface Phase13GovernanceProposalBreadthReport {
  schemaVersion: "phase13.governance_proposal_breadth_matrix_report.v1";
  authority: "non_canonical_governance_proposal_breadth_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  activationAuthority: false;
  status: "passed" | "blocked" | "failed";
  matrixPath?: string;
  matrixId?: string;
  schemaPath: string;
  caseCount: number;
  coveredProposalTypes: string[];
  missingProposalTypes: string[];
  duplicateProposalTypes: string[];
  cases: Phase13GovernanceProposalBreadthCaseReport[];
  matrixHash?: string;
  blockers: string[];
  warnings: string[];
  checks: string[];
}

export function parsePhase13GovernanceProposalBreadthMatrix(text: string): Phase13GovernanceProposalBreadthMatrix {
  const parsed = JSON.parse(text) as Phase13GovernanceProposalBreadthMatrix;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("phase13_governance_proposal_breadth_matrix_json_not_object");
  }
  return parsed;
}

export function evaluatePhase13GovernanceProposalBreadthMatrix(
  matrix: Phase13GovernanceProposalBreadthMatrix,
  schema: unknown,
  matrixPath = PHASE13_GOVERNANCE_PROPOSAL_BREADTH_MATRIX_PATH,
): Phase13GovernanceProposalBreadthReport {
  const blockers: string[] = [];
  const warnings = ["governance_proposal_breadth_matrix_is_preview_only"];
  const checks: string[] = [];
  const cases = Array.isArray(matrix.cases) ? matrix.cases : [];

  if (matrix.schemaVersion !== "phase13.governance_proposal_breadth_matrix.v1") blockers.push("matrix_schema_invalid");
  else checks.push("matrix_schema_valid");
  if (matrix.authority !== "LOCAL_GOVERNANCE_PROPOSAL_BREADTH_NOT_ACTIVATION") {
    blockers.push("matrix_authority_invalid");
  } else checks.push("matrix_authority_non_activation");
  if (matrix.canonicalAuthority !== false) blockers.push("matrix_claims_canonical_authority");
  else checks.push("matrix_non_canonical");
  if (matrix.settlementAuthority !== false) blockers.push("matrix_claims_settlement_authority");
  else checks.push("matrix_non_settlement");
  if (matrix.activationAuthority !== false) blockers.push("matrix_claims_activation_authority");
  else checks.push("matrix_non_activation");
  if (matrix.schemaRef !== PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH) blockers.push("matrix_schema_ref_invalid");

  const declaredMissing = PHASE13_REQUIRED_PROPOSAL_TYPES.filter(
    (proposalType) => !matrix.requiredProposalTypes?.includes(proposalType),
  );
  if (declaredMissing.length > 0) blockers.push("matrix_missing_required_type_declarations");
  else checks.push("matrix_required_type_declarations_present");

  if (matrix.validationPolicy?.requiresJsonSchemaValidation !== true) blockers.push("policy_missing_schema_validation");
  if (matrix.validationPolicy?.requiresGovernanceThresholds !== true) blockers.push("policy_missing_governance_thresholds");
  if (matrix.validationPolicy?.requiresRolloutPlan !== true) blockers.push("policy_missing_rollout_plan");
  if (matrix.validationPolicy?.requiresRollbackPlan !== true) blockers.push("policy_missing_rollback_plan");
  if (matrix.validationPolicy?.requiresNoActiveCanonClaimDisclosure !== true) {
    blockers.push("policy_missing_no_active_canon_claim");
  }
  if (matrix.validationPolicy?.requiresRiskDisclosures !== true) blockers.push("policy_missing_risk_disclosures");
  if (matrix.validationPolicy?.clientCanCanonizeProposal !== false) blockers.push("policy_allows_client_canon");
  if (matrix.validationPolicy?.clientCanActivateProposal !== false) blockers.push("policy_allows_client_activation");
  if (matrix.validationPolicy?.clientCanSettleProposal !== false) blockers.push("policy_allows_client_settlement");

  const coveredProposalTypes = cases.map(([proposalType]) => proposalType).filter(Boolean).sort();
  const duplicateProposalTypes = findDuplicates(coveredProposalTypes);
  if (duplicateProposalTypes.length > 0) blockers.push("matrix_duplicate_proposal_types");
  const missingProposalTypes = PHASE13_REQUIRED_PROPOSAL_TYPES.filter(
    (proposalType) => !coveredProposalTypes.includes(proposalType),
  );
  if (missingProposalTypes.length > 0) blockers.push("matrix_missing_required_proposal_types");
  else checks.push("matrix_required_proposal_types_present");

  const caseReports: Phase13GovernanceProposalBreadthCaseReport[] = [];
  for (const row of cases) {
    const [proposalType, title, dependency, riskDisclosure] = row;
    const prefix = `proposal_breadth_case:${proposalType || "missing_type"}`;
    if (!PHASE13_REQUIRED_PROPOSAL_TYPES.includes(proposalType)) blockers.push(`${prefix}:proposal_type_invalid`);
    if (!title?.trim()) blockers.push(`${prefix}:title_missing`);
    if (!dependency?.trim()) blockers.push(`${prefix}:dependency_missing`);
    if (!riskDisclosure?.trim()) blockers.push(`${prefix}:risk_disclosure_missing`);

    const proposal = buildProposalFixture(proposalType, title, dependency, riskDisclosure);
    const schemaValidation = validatePhase13ProposalSchema(proposal, schema);
    const packaged = packageProposal(proposal, schema);
    if (!schemaValidation.ok) blockers.push(`${prefix}:schema_validation_failed`);
    if (packaged.status !== "ready_for_governance_review") blockers.push(`${prefix}:packaging_blocked`);
    if (packaged.canonicalAuthority !== false) blockers.push(`${prefix}:package_claims_canon`);
    if (packaged.settlementAuthority !== false) blockers.push(`${prefix}:package_claims_settlement`);
    if (packaged.activationAuthority !== false) blockers.push(`${prefix}:package_claims_activation`);
    if (!SHA256_PATTERN.test(packaged.canonical_payload_hash)) blockers.push(`${prefix}:proposal_hash_invalid`);
    if (!SHA256_PATTERN.test(packaged.package_hash)) blockers.push(`${prefix}:package_hash_invalid`);

    caseReports.push({
      proposalType,
      proposalId: String(proposal.proposal_id),
      status: packaged.status,
      proposalHash: packaged.canonical_payload_hash,
      packageHash: packaged.package_hash,
      blockers: packaged.blockers,
      warnings: packaged.warnings,
    });
  }

  if (caseReports.length > 0) checks.push("governance_proposal_cases_packaged");

  return {
    schemaVersion: "phase13.governance_proposal_breadth_matrix_report.v1",
    authority: "non_canonical_governance_proposal_breadth_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    activationAuthority: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    matrixPath,
    matrixId: matrix.matrixId,
    schemaPath: PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH,
    caseCount: cases.length,
    coveredProposalTypes,
    missingProposalTypes,
    duplicateProposalTypes,
    cases: caseReports,
    matrixHash: stableHash(matrix),
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
  };
}

export async function runPhase13GovernanceProposalBreadthMatrixCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase13GovernanceProposalBreadthReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const matrixPath = input.matrixPath ?? PHASE13_GOVERNANCE_PROPOSAL_BREADTH_MATRIX_PATH;
  const schemaPath = input.schemaPath ?? PHASE13_GOVERNANCE_PROPOSAL_SCHEMA_PATH;
  try {
    const [matrixText, schemaText] = await Promise.all([readText(matrixPath), readText(schemaPath)]);
    const matrix = parsePhase13GovernanceProposalBreadthMatrix(matrixText);
    const report = evaluatePhase13GovernanceProposalBreadthMatrix(matrix, JSON.parse(schemaText), matrixPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") {
      stderr(`Phase 13 governance proposal breadth ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report: Phase13GovernanceProposalBreadthReport = {
      schemaVersion: "phase13.governance_proposal_breadth_matrix_report.v1",
      authority: "non_canonical_governance_proposal_breadth_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: "failed",
      matrixPath,
      schemaPath,
      caseCount: 0,
      coveredProposalTypes: [],
      missingProposalTypes: [...PHASE13_REQUIRED_PROPOSAL_TYPES],
      duplicateProposalTypes: [],
      cases: [],
      blockers: [`phase13_governance_proposal_breadth_matrix_failed:${messageFromError(error)}`],
      warnings: ["governance_proposal_breadth_matrix_is_preview_only"],
      checks: [],
    };
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 13 governance proposal breadth failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function buildProposalFixture(
  proposalType: Phase13ProposalType,
  title: string,
  dependency: string,
  riskDisclosure: string,
): Record<string, unknown> {
  const safeType = proposalType.replace(/_/g, "-");
  const proposal = {
    schema_version: "phase13.20260521",
    proposal_id: `proposal_${proposalType}_breadth_20260606`,
    proposal_type: proposalType,
    title,
    summary: `Local non-canonical governance breadth fixture for ${title}.`,
    proposer_wallet: "0x0000000000000000000000000000000000000000",
    proposer_reputation_ref: "local-fixture-reputation",
    target_scope: {
      universe: "frontierbattle_dev_universe",
      lane: "phase13_breadth",
      proposal_type: safeType,
    },
    content_package_hash: "",
    manifest_hashes: ["", ""],
    dependencies: [dependency],
    validation_reports: {
      schema: "",
      clean_room: "",
      moderation: "",
      duplicate_detection: "",
    },
    risk_disclosures: [riskDisclosure, "no_active_canon_claim", "proposal_builder_preview_only"],
    rollout_plan: ["preview_only", "test_realm", "limited_review", "timelocked_release_candidate"],
    rollback_plan: ["pause_content", "deprecate_manifest", "supersede_with_fixed_manifest", "migrate_references_if_needed"],
    governance: {
      quorum_percent: proposalType === "emergency_pause" ? 20 : 10,
      approval_threshold_percent: proposalType === "emergency_pause" ? 67 : 60,
      voting_period_seconds: proposalType === "emergency_pause" ? 86400 : 604800,
      timelock_seconds: proposalType === "emergency_pause" ? 3600 : 172800,
    },
    status: "draft",
  };
  proposal.content_package_hash = computePhase13GovernanceProposalContentPackageHash(proposal);
  proposal.manifest_hashes = proposal.manifest_hashes.map((_, index) =>
    computePhase13GovernanceProposalManifestHash(proposal, index),
  );
  proposal.validation_reports = {
    schema: computePhase13GovernanceProposalValidationReportHash(proposal, "schema"),
    clean_room: computePhase13GovernanceProposalValidationReportHash(proposal, "clean_room"),
    moderation: computePhase13GovernanceProposalValidationReportHash(proposal, "moderation"),
    duplicate_detection: computePhase13GovernanceProposalValidationReportHash(proposal, "duplicate_detection"),
  };
  return proposal;
}

function parseArgs(argv: string[]): { matrixPath?: string; schemaPath?: string; outPath?: string; pretty: boolean } {
  const input: { matrixPath?: string; schemaPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--matrix") input.matrixPath = requireValue(argv, ++index, arg);
    else if (arg === "--schema") input.schemaPath = requireValue(argv, ++index, arg);
    else if (arg === "--out") input.outPath = requireValue(argv, ++index, arg);
    else if (arg === "--pretty") input.pretty = true;
    else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run governance:proposal-breadth -- [--matrix matrix.json] [--schema schema.json] [--out report.json] [--pretty]");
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
  runPhase13GovernanceProposalBreadthMatrixCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
