import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const PHASE21_EXTERNAL_EVIDENCE_OPERATOR_CHECKLIST_PATH =
  "production-evidence/phase21/phase21_external_evidence_operator_checklist_20260606.json";

export const PHASE21_REQUIRED_EXTERNAL_EVIDENCE_SECTIONS = [
  "managed_secrets_and_rpc",
  "production_database_and_restore",
  "hosted_indexer_validator_monitoring",
  "base_sepolia_settlement_execution",
  "signed_platform_exports",
  "audits_legal_privacy_platform_approvals",
] as const;

export interface Phase21ExternalEvidenceOperatorChecklist {
  schemaVersion: "phase21.external_evidence_operator_checklist.v1";
  checklistId: string;
  authority: "OPERATOR_EXTERNAL_EVIDENCE_CHECKLIST_NOT_APPROVAL";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  productionComplete: false;
  globalRules: {
    doNotCommitSecrets: boolean;
    redactSecretsInReports: boolean;
    externalEvidenceCannotBeFabricated: boolean;
    clientCannotSelfCertify: boolean;
    chainFinalityRequiresConfirmedTransaction: boolean;
  };
  requiredSections: Phase21ExternalEvidenceSection[];
}

export interface Phase21ExternalEvidenceSection {
  sectionId: string;
  title: string;
  externalOwnerRequired: boolean;
  requiredCredentials: string[];
  commands: string[];
  expectedArtifacts: string[];
  blockerBehavior: string[];
}

export interface Phase21ExternalEvidenceSectionReport {
  sectionId: string;
  commandCount: number;
  requiredCredentialCount: number;
  expectedArtifactCount: number;
  blockerBehaviorCount: number;
  blockers: string[];
  checks: string[];
  sectionHash: string;
}

export interface Phase21ExternalEvidenceChecklistReport {
  schemaVersion: "phase21.external_evidence_operator_checklist_check.v1";
  authority: "non_canonical_external_evidence_operator_checklist_validator";
  canonicalAuthority: false;
  settlementAuthority: false;
  releaseApprovalAuthority: false;
  productionComplete: false;
  status: "passed" | "blocked" | "failed";
  checklistPath?: string;
  checklistId?: string;
  requiredSectionIds: string[];
  coveredSectionIds: string[];
  missingSectionIds: string[];
  duplicateSectionIds: string[];
  sectionReports: Phase21ExternalEvidenceSectionReport[];
  blockers: string[];
  warnings: string[];
  checks: string[];
  checklistHash?: string;
  reportHash: string;
}

export function parsePhase21ExternalEvidenceOperatorChecklist(text: string): Phase21ExternalEvidenceOperatorChecklist {
  const parsed = JSON.parse(text) as Phase21ExternalEvidenceOperatorChecklist;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("external_evidence_operator_checklist_json_not_object");
  }
  return parsed;
}

export function computePhase21ExternalEvidenceChecklistReportHash(
  report: Phase21ExternalEvidenceChecklistReport | Omit<Phase21ExternalEvidenceChecklistReport, "reportHash">,
): string {
  const { reportHash: _reportHash, ...payload } = report as Phase21ExternalEvidenceChecklistReport;
  return stableHash(payload);
}

export function evaluatePhase21ExternalEvidenceOperatorChecklist(
  checklist: Phase21ExternalEvidenceOperatorChecklist,
  checklistPath = PHASE21_EXTERNAL_EVIDENCE_OPERATOR_CHECKLIST_PATH,
): Phase21ExternalEvidenceChecklistReport {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const checks: string[] = [];

  if (checklist.schemaVersion !== "phase21.external_evidence_operator_checklist.v1") blockers.push("checklist_schema_invalid");
  else checks.push("checklist_schema_valid");
  if (checklist.authority !== "OPERATOR_EXTERNAL_EVIDENCE_CHECKLIST_NOT_APPROVAL") blockers.push("checklist_authority_invalid");
  else checks.push("checklist_authority_not_approval");
  if (checklist.canonicalAuthority !== false) blockers.push("checklist_claims_canonical_authority");
  else checks.push("checklist_non_canonical");
  if (checklist.settlementAuthority !== false) blockers.push("checklist_claims_settlement_authority");
  else checks.push("checklist_non_settlement");
  if (checklist.releaseApprovalAuthority !== false) blockers.push("checklist_claims_release_approval_authority");
  else checks.push("checklist_not_release_approval");
  if (checklist.productionComplete !== false) blockers.push("checklist_claims_production_complete");
  else checks.push("checklist_not_production_complete");

  if (checklist.globalRules?.doNotCommitSecrets !== true) blockers.push("global_rule_do_not_commit_secrets_missing");
  if (checklist.globalRules?.redactSecretsInReports !== true) blockers.push("global_rule_redact_secrets_missing");
  if (checklist.globalRules?.externalEvidenceCannotBeFabricated !== true) blockers.push("global_rule_no_fabricated_evidence_missing");
  if (checklist.globalRules?.clientCannotSelfCertify !== true) blockers.push("global_rule_client_cannot_self_certify_missing");
  if (checklist.globalRules?.chainFinalityRequiresConfirmedTransaction !== true) blockers.push("global_rule_chain_finality_missing");
  if (blockers.every((blocker) => !blocker.startsWith("global_rule_"))) checks.push("global_rules_present");

  const sections = Array.isArray(checklist.requiredSections) ? checklist.requiredSections : [];
  const coveredSectionIds = sections.map((section) => section.sectionId);
  const missingSectionIds = PHASE21_REQUIRED_EXTERNAL_EVIDENCE_SECTIONS.filter(
    (sectionId) => !coveredSectionIds.includes(sectionId),
  );
  const duplicateSectionIds = findDuplicates(coveredSectionIds);
  if (missingSectionIds.length > 0) blockers.push("checklist_missing_required_sections");
  else checks.push("checklist_required_sections_present");
  if (duplicateSectionIds.length > 0) blockers.push("checklist_duplicate_sections");
  else checks.push("checklist_section_ids_unique");

  const sectionReports = sections.map(evaluateSection);
  if (sectionReports.some((report) => report.blockers.length > 0)) blockers.push("checklist_section_blockers_present");
  else checks.push("checklist_sections_validated");

  return finalizeReport({
    schemaVersion: "phase21.external_evidence_operator_checklist_check.v1",
    authority: "non_canonical_external_evidence_operator_checklist_validator",
    canonicalAuthority: false,
    settlementAuthority: false,
    releaseApprovalAuthority: false,
    productionComplete: false,
    status: blockers.length === 0 ? "passed" : "blocked",
    checklistPath,
    checklistId: checklist.checklistId,
    requiredSectionIds: [...PHASE21_REQUIRED_EXTERNAL_EVIDENCE_SECTIONS],
    coveredSectionIds,
    missingSectionIds,
    duplicateSectionIds,
    sectionReports,
    blockers: Array.from(new Set(blockers)),
    warnings,
    checks,
    checklistHash: stableHash(checklist),
  });
}

export async function runPhase21ExternalEvidenceOperatorChecklistCli(
  argv = process.argv.slice(2),
  io: {
    readText?: (path: string) => Promise<string>;
    writeText?: (path: string, text: string) => Promise<void>;
    stdout?: (text: string) => void;
    stderr?: (text: string) => void;
  } = {},
): Promise<Phase21ExternalEvidenceChecklistReport> {
  const input = parseArgs(argv);
  const readText = io.readText ?? ((path) => readFile(path, "utf8"));
  const writeText = io.writeText ?? ((path, text) => writeFile(path, text, "utf8"));
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const checklistPath = input.checklistPath ?? PHASE21_EXTERNAL_EVIDENCE_OPERATOR_CHECKLIST_PATH;
  try {
    const checklist = parsePhase21ExternalEvidenceOperatorChecklist(await readText(checklistPath));
    const report = evaluatePhase21ExternalEvidenceOperatorChecklist(checklist, checklistPath);
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    if (report.status !== "passed") {
      stderr(`Phase 21 external evidence checklist ${report.status}: ${report.blockers.join(", ")}\n`);
    }
    return report;
  } catch (error) {
    const report = finalizeReport({
      schemaVersion: "phase21.external_evidence_operator_checklist_check.v1",
      authority: "non_canonical_external_evidence_operator_checklist_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      releaseApprovalAuthority: false,
      productionComplete: false,
      status: "failed",
      checklistPath,
      requiredSectionIds: [...PHASE21_REQUIRED_EXTERNAL_EVIDENCE_SECTIONS],
      coveredSectionIds: [],
      missingSectionIds: [...PHASE21_REQUIRED_EXTERNAL_EVIDENCE_SECTIONS],
      duplicateSectionIds: [],
      sectionReports: [],
      blockers: [`external_evidence_operator_checklist_failed:${messageFromError(error)}`],
      warnings: [],
      checks: [],
    });
    const rendered = JSON.stringify(report, null, input.pretty ? 2 : 0);
    if (input.outPath) await writeText(input.outPath, `${rendered}\n`);
    else stdout(`${rendered}\n`);
    stderr(`Phase 21 external evidence checklist failed: ${messageFromError(error)}\n`);
    return report;
  }
}

function finalizeReport(
  report: Omit<Phase21ExternalEvidenceChecklistReport, "reportHash">,
): Phase21ExternalEvidenceChecklistReport {
  return {
    ...report,
    reportHash: computePhase21ExternalEvidenceChecklistReportHash(report),
  };
}

function evaluateSection(section: Phase21ExternalEvidenceSection): Phase21ExternalEvidenceSectionReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const commands = Array.isArray(section.commands) ? section.commands : [];
  const credentials = Array.isArray(section.requiredCredentials) ? section.requiredCredentials : [];
  const artifacts = Array.isArray(section.expectedArtifacts) ? section.expectedArtifacts : [];
  const blockerBehavior = Array.isArray(section.blockerBehavior) ? section.blockerBehavior : [];

  if (!section.sectionId) blockers.push("section_id_missing");
  if (!section.title) blockers.push("section_title_missing");
  if (section.externalOwnerRequired !== true) blockers.push("section_external_owner_not_required");
  else checks.push("section_external_owner_required");
  if (credentials.length === 0) blockers.push("section_required_credentials_missing");
  else checks.push("section_required_credentials_present");
  if (commands.length === 0) blockers.push("section_commands_missing");
  else checks.push("section_commands_present");
  if (artifacts.length === 0) blockers.push("section_expected_artifacts_missing");
  else checks.push("section_expected_artifacts_present");
  if (blockerBehavior.length === 0) blockers.push("section_blocker_behavior_missing");
  else checks.push("section_blocker_behavior_present");
  if (!commands.every((command) => command.startsWith("rtk "))) blockers.push("section_command_missing_rtk_prefix");
  else checks.push("section_commands_use_rtk");
  if (!commands.some((command) => command.includes("--out ") || command.includes("test:"))) {
    blockers.push("section_no_report_or_test_command");
  } else checks.push("section_report_or_test_command_present");
  if (!blockerBehavior.some((behavior) => behavior.toLowerCase().includes("block"))) {
    blockers.push("section_blocker_behavior_lacks_blocking_rule");
  } else checks.push("section_blocker_behavior_has_blocking_rule");

  return {
    sectionId: section.sectionId,
    commandCount: commands.length,
    requiredCredentialCount: credentials.length,
    expectedArtifactCount: artifacts.length,
    blockerBehaviorCount: blockerBehavior.length,
    blockers,
    checks,
    sectionHash: stableHash(section),
  };
}

function parseArgs(argv: string[]): { checklistPath?: string; outPath?: string; pretty: boolean } {
  const parsed: { checklistPath?: string; outPath?: string; pretty: boolean } = { pretty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--checklist") {
      parsed.checklistPath = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error("usage: npm run evidence:external-checklist -- --checklist <checklist.json> [--out report.json] [--pretty]");
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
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
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex")}`;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21ExternalEvidenceOperatorChecklistCli().then((report) => {
    process.exitCode = report.status === "passed" ? 0 : 2;
  });
}
