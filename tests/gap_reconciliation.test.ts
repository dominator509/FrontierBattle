import { describe, expect, it } from "vitest";
import { buildGapReconciliationReport } from "../tools/gaps/phase21_gap_reconciliation_validator_20260613";

describe("Gap reconciliation validation", () => {
  it("passes for current repository state", () => {
    const report = buildGapReconciliationReport();
    expect(report.status).toBe("passed");
    expect(report.authority).toBe("non_canonical_gap_reconciliation_validator");
    expect(report.requiredActiveBacklog).toBe("GAPS_FOR_CODEX_PHASE21_20260521.md");
    expect(report.checks.length).toBeGreaterThan(0);
    expect(report.blockers).toEqual([]);
  });
});
