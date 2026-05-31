# Phase 21 Contract Gas Baseline

## Status
This is a scaffold-level gas drift baseline, not a production gas review.

The baseline lives in `.gas-snapshot` and is checked with:

```bash
forge snapshot --check .gas-snapshot --no-match-test "(testFuzz|invariant)" --fuzz-seed 0x515f7a5e20260523
```

From the repository root:

```bash
npm run test:contracts:gas
npm run test:contracts:gas-review
npm test
```

## Scope
- Covers the deterministic Foundry scaffold tests.
- Excludes fuzz and invariant tests from the gas snapshot because those summary rows can vary and are already covered by `forge test -vvv`.
- Includes the bootstrap governance proposal voting-window sampled-clock test plus invalid-window and zero-weight vote guard coverage.
- Includes SettlementRegistry final-balance settlement recording, duplicate-session replay guards, and settlement-operator title transfer coverage.
- Adds scaffold gas ceilings in `GAS_BUDGETS_PHASE21_20260524.json` for core write/deploy paths, checked by the TypeScript test suite.
- Adds a non-canonical formal gas-review readiness gate in `tools/contracts/phase21_contract_gas_budget_gate_20260524.ts` that blocks production readiness until Base Sepolia/Base mainnet fee assumptions, deployment/core write gas reports, reviewed budgets, reapproval evidence, and independent audit evidence are present.
- Uses the current `foundry.toml` compiler settings: Solidity 0.8.24, Cancun EVM, optimizer enabled, 200 runs, `via_ir = true`.

## Production Blockers
- Review gas against expected Base Sepolia and Base mainnet fee assumptions.
- Add gas reports for deployment and core write paths after contract APIs stabilize.
- Replace scaffold budget ceilings with reviewed Base Sepolia/Base mainnet budgets for canon registration, proposal voting, settlement recording, final-balance economy deltas, title transfer, pause, supersession, and deployment.
- Re-run and approve gas baselines after access-control, timelock, upgrade, or storage-layout changes.
- Complete independent audit before any mainnet deployment.
