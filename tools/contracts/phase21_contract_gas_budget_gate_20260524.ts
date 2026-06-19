import { createHash } from "node:crypto";

const NON_CANONICAL_AUTHORITY = "non_canonical_contract_gas_budget_gate";

export interface Phase21ContractGasBudget {
  budgetId: string;
  snapshotName: string;
  maxGas: number;
  category: "canon_registry" | "governance" | "title" | "settlement" | "economy" | "access_control" | "deployment";
  productionBlocker: string;
}

export interface Phase21ContractGasBudgetManifest {
  schemaVersion: "phase21.contract.gas_budget.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  budgets: Phase21ContractGasBudget[];
}

export interface Phase21ContractGasMeasurement {
  snapshotName: string;
  gasUsed: number;
  maxGas: number;
  budgetId: string;
  headroomGas: number;
  headroomPercent: number;
  category: Phase21ContractGasBudget["category"];
}

export interface Phase21ContractGasBudgetReport {
  schemaVersion: "phase21.contract.gas_budget_report.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  status: "passed" | "failed";
  checks: string[];
  warnings: string[];
  blockers: string[];
  measurements: Phase21ContractGasMeasurement[];
}

export interface Phase21ReviewedGasBudget {
  budgetId: string;
  reviewedMaxGas: number;
  baseSepoliaMaxFeeGwei: number;
  baseMainnetMaxFeeGwei: number;
  reviewer: string;
  approvedAtIso: string;
}

export interface Phase21FormalGasReviewEvidence {
  baseSepoliaFeeAssumptionGwei?: number;
  baseMainnetFeeAssumptionGwei?: number;
  deploymentGasReportPresent: boolean;
  coreWriteGasReportPresent: boolean;
  accessControlChangeReapproval: boolean;
  timelockOrStorageChangeReapproval: boolean;
  independentAuditComplete: boolean;
  reviewedBudgets: Phase21ReviewedGasBudget[];
}

export interface Phase21FormalGasReviewReadinessReport {
  schemaVersion: "phase21.contract.formal_gas_review_readiness.v1";
  authority: typeof NON_CANONICAL_AUTHORITY;
  reportHash: string;
  status: "ready_for_release_review" | "blocked";
  checks: string[];
  warnings: string[];
  blockers: string[];
  reviewedBudgetCount: number;
  scaffoldMeasurementCount: number;
  canonicalAuthority: false;
}

export function isPhase21ContractGasBudgetCanonicalAuthority(): boolean {
  return false;
}

export function computePhase21FormalGasReviewReadinessReportHash(
  report: Phase21FormalGasReviewReadinessReport | Omit<Phase21FormalGasReviewReadinessReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21FormalGasReviewReadinessReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

export function parseFoundryGasSnapshot(snapshotText: string): Map<string, number> {
  const measurements = new Map<string, number>();
  const linePattern = /^(.+?) \(gas: ([0-9]+)\)$/;

  for (const rawLine of snapshotText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const match = line.match(linePattern);
    if (!match) {
      throw new Error(`Invalid Foundry gas snapshot line: ${line}`);
    }

    const [, snapshotName, gasText] = match;
    if (!snapshotName || !gasText) {
      throw new Error(`Invalid Foundry gas snapshot line: ${line}`);
    }

    measurements.set(snapshotName, Number(gasText));
  }

  return measurements;
}

export function evaluatePhase21ContractGasBudgets(input: {
  manifest: Phase21ContractGasBudgetManifest;
  snapshotText: string;
}): Phase21ContractGasBudgetReport {
  const checks: string[] = [];
  const warnings = ["contract_gas_budget_gate_is_not_formal_gas_review"];
  const blockers: string[] = [];
  const measurements: Phase21ContractGasMeasurement[] = [];

  if (input.manifest.schemaVersion !== "phase21.contract.gas_budget.v1") {
    blockers.push("invalid_contract_gas_budget_manifest_schema");
  } else {
    checks.push("contract_gas_budget_manifest_schema_valid");
  }

  if (input.manifest.authority !== NON_CANONICAL_AUTHORITY) {
    blockers.push("contract_gas_budget_manifest_claims_canonical_authority");
  } else {
    checks.push("contract_gas_budget_manifest_non_canonical");
  }

  const snapshot = parseFoundryGasSnapshot(input.snapshotText);
  if (snapshot.size === 0) {
    blockers.push("contract_gas_snapshot_empty");
  } else {
    checks.push("contract_gas_snapshot_parsed");
  }

  const budgetIds = new Set<string>();
  const snapshotNames = new Set<string>();

  for (const budget of input.manifest.budgets) {
    if (budgetIds.has(budget.budgetId)) {
      blockers.push(`duplicate_contract_gas_budget_id:${budget.budgetId}`);
      continue;
    }
    budgetIds.add(budget.budgetId);

    if (snapshotNames.has(budget.snapshotName)) {
      blockers.push(`duplicate_contract_gas_snapshot_budget:${budget.snapshotName}`);
      continue;
    }
    snapshotNames.add(budget.snapshotName);

    if (!Number.isSafeInteger(budget.maxGas) || budget.maxGas <= 0) {
      blockers.push(`invalid_contract_gas_budget:${budget.budgetId}`);
      continue;
    }

    const gasUsed = snapshot.get(budget.snapshotName);
    if (gasUsed === undefined) {
      blockers.push(`missing_contract_gas_snapshot:${budget.snapshotName}`);
      continue;
    }

    const headroomGas = budget.maxGas - gasUsed;
    const headroomPercent = Math.round((headroomGas / budget.maxGas) * 10_000) / 100;
    measurements.push({
      snapshotName: budget.snapshotName,
      gasUsed,
      maxGas: budget.maxGas,
      budgetId: budget.budgetId,
      headroomGas,
      headroomPercent,
      category: budget.category,
    });

    if (gasUsed > budget.maxGas) {
      blockers.push(`contract_gas_budget_exceeded:${budget.budgetId}`);
    }
  }

  if (measurements.length === input.manifest.budgets.length && measurements.length > 0) {
    checks.push("contract_gas_budget_measurements_complete");
  }

  if (blockers.length === 0) {
    checks.push("contract_gas_budgets_within_scaffold_limits");
  }

  return {
    schemaVersion: "phase21.contract.gas_budget_report.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "passed" : "failed",
    checks,
    warnings,
    blockers,
    measurements,
  };
}

export function evaluatePhase21FormalGasReviewReadiness(input: {
  scaffoldReport: Phase21ContractGasBudgetReport;
  evidence: Phase21FormalGasReviewEvidence;
}): Phase21FormalGasReviewReadinessReport {
  const checks: string[] = [];
  const warnings = ["formal_gas_review_readiness_gate_is_not_audit_approval"];
  const blockers: string[] = [];

  if (input.scaffoldReport.status === "passed" && input.scaffoldReport.blockers.length === 0) {
    checks.push("scaffold_gas_budget_gate_passed");
  } else {
    blockers.push("scaffold_gas_budget_gate_not_passed");
  }

  if (positiveNumber(input.evidence.baseSepoliaFeeAssumptionGwei)) {
    checks.push("base_sepolia_fee_assumption_present");
  } else {
    blockers.push("missing_base_sepolia_fee_assumption");
  }

  if (positiveNumber(input.evidence.baseMainnetFeeAssumptionGwei)) {
    checks.push("base_mainnet_fee_assumption_present");
  } else {
    blockers.push("missing_base_mainnet_fee_assumption");
  }

  if (input.evidence.deploymentGasReportPresent) {
    checks.push("deployment_gas_report_present");
  } else {
    blockers.push("missing_deployment_gas_report");
  }

  if (input.evidence.coreWriteGasReportPresent) {
    checks.push("core_write_gas_report_present");
  } else {
    blockers.push("missing_core_write_gas_report");
  }

  const measuredBudgetIds = new Set(input.scaffoldReport.measurements.map((measurement) => measurement.budgetId));
  const reviewedBudgetIds = new Set<string>();
  for (const reviewedBudget of input.evidence.reviewedBudgets) {
    if (!measuredBudgetIds.has(reviewedBudget.budgetId)) {
      blockers.push(`reviewed_budget_without_scaffold_measurement:${reviewedBudget.budgetId}`);
      continue;
    }
    if (reviewedBudgetIds.has(reviewedBudget.budgetId)) {
      blockers.push(`duplicate_reviewed_gas_budget:${reviewedBudget.budgetId}`);
      continue;
    }
    reviewedBudgetIds.add(reviewedBudget.budgetId);

    if (!Number.isSafeInteger(reviewedBudget.reviewedMaxGas) || reviewedBudget.reviewedMaxGas <= 0) {
      blockers.push(`invalid_reviewed_gas_budget:${reviewedBudget.budgetId}`);
    }
    if (!positiveNumber(reviewedBudget.baseSepoliaMaxFeeGwei)) {
      blockers.push(`missing_reviewed_base_sepolia_fee:${reviewedBudget.budgetId}`);
    }
    if (!positiveNumber(reviewedBudget.baseMainnetMaxFeeGwei)) {
      blockers.push(`missing_reviewed_base_mainnet_fee:${reviewedBudget.budgetId}`);
    }
    if (!reviewedBudget.reviewer.trim()) {
      blockers.push(`missing_gas_budget_reviewer:${reviewedBudget.budgetId}`);
    }
    if (!reviewedBudget.approvedAtIso.trim()) {
      blockers.push(`missing_gas_budget_approval_timestamp:${reviewedBudget.budgetId}`);
    }
  }

  for (const budgetId of measuredBudgetIds) {
    if (!reviewedBudgetIds.has(budgetId)) {
      blockers.push(`missing_reviewed_gas_budget:${budgetId}`);
    }
  }
  if (measuredBudgetIds.size > 0 && reviewedBudgetIds.size === measuredBudgetIds.size) {
    checks.push("reviewed_gas_budgets_cover_scaffold_measurements");
  }

  if (input.evidence.accessControlChangeReapproval) {
    checks.push("access_control_change_reapproval_present");
  } else {
    blockers.push("missing_access_control_change_reapproval");
  }

  if (input.evidence.timelockOrStorageChangeReapproval) {
    checks.push("timelock_or_storage_change_reapproval_present");
  } else {
    blockers.push("missing_timelock_or_storage_change_reapproval");
  }

  if (input.evidence.independentAuditComplete) {
    checks.push("independent_audit_complete");
  } else {
    blockers.push("independent_audit_incomplete");
  }

  return finalizeFormalGasReviewReadinessReport({
    schemaVersion: "phase21.contract.formal_gas_review_readiness.v1",
    authority: NON_CANONICAL_AUTHORITY,
    status: blockers.length === 0 ? "ready_for_release_review" : "blocked",
    checks,
    warnings,
    blockers: Array.from(new Set(blockers)),
    reviewedBudgetCount: reviewedBudgetIds.size,
    scaffoldMeasurementCount: measuredBudgetIds.size,
    canonicalAuthority: false,
  });
}

function positiveNumber(value: number | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function finalizeFormalGasReviewReadinessReport(
  report: Omit<Phase21FormalGasReviewReadinessReport, "reportHash">,
): Phase21FormalGasReviewReadinessReport {
  return {
    ...report,
    reportHash: computePhase21FormalGasReviewReadinessReportHash(report),
  };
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
        .map(([key, entry]) => [key, canonicalize(entry)]),
    );
  }
  return value;
}
