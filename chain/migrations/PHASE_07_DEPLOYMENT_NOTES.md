# PHASE_07_DEPLOYMENT_NOTES.md

## Deployment Status
No contracts were deployed in Phase 07.

## Intended Local Flow
```bash
cd chain/contracts
forge install foundry-rs/forge-std
forge build
forge test
forge script script/DeployPhase07Local.s.sol:DeployPhase07Local
forge script script/DeployPhase07Local.s.sol:DeployPhase07Local --rpc-url http://127.0.0.1:8545 --broadcast
```

## Intended Testnet Flow
Base Sepolia deployment must wait until:
- Foundry tests pass.
- Storage layout is reviewed.
- Governance/guardian addresses are selected safely.
- Deployment script dry-run is reviewed with environment variables.
- Secrets are stored outside the repo.

Guarded dry-run command after readiness approval:

```bash
cd chain/contracts
forge script script/DeployPhase07BaseSepolia.s.sol:DeployPhase07BaseSepolia --rpc-url $BASE_SEPOLIA_RPC_URL
```

Required environment variables:
- `DEPLOYER_PRIVATE_KEY`
- `BASE_SEPOLIA_RPC_URL`
- `GOVERNANCE_ADDRESS` optional; defaults to deployer for dry runs.
- `GUARDIAN_ADDRESS` optional; defaults to governance for dry runs.

## Never Commit
- Private keys
- Seed phrases
- RPC credentials with write/admin privileges
- Block explorer API keys
- Wallet mnemonics
