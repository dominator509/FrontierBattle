import { describe, expect, it } from "vitest";
import {
  buildGapReconciliationReport,
  computePhase21GapReconciliationReportHash,
} from "../tools/gaps/phase21_gap_reconciliation_validator_20260613";
import {
  buildPhase21TrinityRetrofitValidationReport,
  computePhase21TrinityRetrofitValidationReportHash,
} from "../tools/retrofit/phase21_trinity_retrofit_validator_20260612";

describe("Gap reconciliation validation", () => {
  it("passes for current repository state", () => {
    const report = buildGapReconciliationReport();
    expect(report.status).toBe("passed");
    expect(report.authority).toBe("non_canonical_gap_reconciliation_validator");
    expect(report.requiredActiveBacklog).toBe("GAPS_FOR_CODEX_PHASE21_20260521.md");
    expect(report.checks.length).toBeGreaterThan(0);
    expect(report.blockers).toEqual([]);
    expect(report.reportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.reportHash).toBe(computePhase21GapReconciliationReportHash(report));
    expect(report.reportHash).not.toBe(
      computePhase21GapReconciliationReportHash({
        ...report,
        gapFileCount: report.gapFileCount + 1,
      }),
    );
  });

  it("passes and self-hashes the current trinity retrofit overlay state", () => {
    const report = buildPhase21TrinityRetrofitValidationReport();
    expect(report.status).toBe("passed");
    expect(report.authority).toBe("non_canonical_trinity_retrofit_overlay_validator");
    expect(report.canonicalAuthority).toBe(false);
    expect(report.settlementAuthority).toBe(false);
    expect(report.blockers).toEqual([]);
    expect(report.reportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.reportHash).toBe(computePhase21TrinityRetrofitValidationReportHash(report));
    expect(report.reportHash).not.toBe(
      computePhase21TrinityRetrofitValidationReportHash({
        ...report,
        queueEntryCount: report.queueEntryCount + 1,
      }),
    );
  });
});
