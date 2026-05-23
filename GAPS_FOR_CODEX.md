# GAPS_FOR_CODEX.md

## Phase 00 Gaps

### Gap: No executable/source-level analysis performed
- Why it cannot be completed here: Phase 00 is limited to intake and inventory. Executing or decompiling DOS binaries would increase legal/safety risk and belongs outside this clean-room planning pass.
- Files affected: `SOURCE_INVENTORY.md`, future `REVERSE_ENGINEERING_REPORT.md`
- Recommended Codex action: Do not execute or decompile binaries by default. If later approved, perform only safe metadata/static inspection and summarize concepts without copying expression.
- Validation command/test: N/A for this phase.
- Priority: High

### Gap: File roles are inferred, not verified
- Why it cannot be completed here: Binary formats were not decoded in Phase 00.
- Files affected: `SOURCE_INVENTORY.md`
- Recommended Codex action: In Phase 01, inspect headers and known format references only enough to classify data categories at a high level.
- Validation command/test: Compare file-category guesses against safe metadata and documentation; do not extract proprietary content for reuse.
- Priority: Medium

### Gap: License status unknown
- Why it cannot be completed here: No license file was present in the archives.
- Files affected: `CLEAN_ROOM_POLICY.md`, all future deliverables
- Recommended Codex action: Treat all original content as restrictive. Do not reuse code/assets/text/data.
- Validation command/test: Confirm any future source has explicit license before reuse.
- Priority: High

### Gap: Blockchain stack not selected
- Why it cannot be completed here: Chain selection is reserved for Phase 04 and requires current ecosystem research.
- Files affected: `BLOCKCHAIN_DECISION_REPORT.md`, `TECH_STACK_DECISION.md`, `SMART_CONTRACT_SPEC.md`
- Recommended Codex action: In Phase 04, compare current chain options using fresh data.
- Validation command/test: Decision report completed with scoring table and cited sources.
- Priority: High
