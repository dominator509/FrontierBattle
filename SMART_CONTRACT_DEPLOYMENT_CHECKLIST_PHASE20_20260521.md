# SMART CONTRACT DEPLOYMENT CHECKLIST — PHASE 20 — 20260521

## Pre-Deployment
- [ ] Foundry installed and pinned.
- [ ] Solidity compiler version pinned.
- [ ] Unit tests written and passing.
- [ ] Fuzz/property tests for registries and access control.
- [ ] Event schema finalized for indexer.
- [ ] Access-control model reviewed.
- [ ] Upgrade/pause/deprecate/supersede rules reviewed.
- [ ] Gas review performed.
- [ ] External audit completed before mainnet.

## Testnet
- [ ] Deploy to local chain.
- [ ] Deploy to Base Sepolia or selected testnet.
- [ ] Verify contract source.
- [ ] Run indexer from genesis/deployment block.
- [ ] Register test canon manifests.
- [ ] Test pause/deprecate/supersede flows.

## Production
- [ ] Multisig/governance ownership configured.
- [ ] Timelocks configured.
- [ ] Emergency pause authority documented.
- [ ] Contract addresses recorded in release manifest.
- [ ] Post-deployment monitoring enabled.

## Non-Claim
Phase 20 does not deploy production contracts.
