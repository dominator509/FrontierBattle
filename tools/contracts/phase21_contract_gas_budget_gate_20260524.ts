const NON_CANONICAL_AUTHORITY = "non_canonical_contract_gas_budget_gate";

export interface Phase21ContractGasBudget {
  budgetId: string;
  snapshotName: string;
  maxGas: number;
  category: "canon_registry" | "governance" | "title" | "access_control" | "deployment";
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

export function isPhase21ContractGasBudgetCanonicalAuthority(): boolean {
  return false;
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
