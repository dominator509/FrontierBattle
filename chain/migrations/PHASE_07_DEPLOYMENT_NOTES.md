# PHASE_07_DEPLOYMENT_NOTES.md

## Deployment Status
No contracts were deployed in Phase 07.

## Intended Local Flow
```bash
cd chain/contracts
forge install foundry-rs/forge-std
forge build
forge test
forge script script/DeployPhase07Local.s.sol --fork-url http://127.0.0.1:8545 --broadcast
```

## Intended Testnet Flow
Base Sepolia deployment must wait until:
- Foundry tests pass.
- Storage layout is reviewed.
- Governance/guardian addresses are selected safely.
- Deployment script is updated for environment variables.
- Secrets are stored outside the repo.

## Never Commit
- Private keys
- Seed phrases
- RPC credentials with write/admin privileges
- Block explorer API keys
- Wallet mnemonics
