# Foundry Contract Setup Notes

## Current Status
The contract workspace contains scaffold Solidity sources and `foundry.toml`. It is not audited, production-ready, or deployed.

## Expected Local Tooling
- Foundry installed with `forge` available on `PATH`.
- `forge-std` installed before running scripts that import `forge-std/Script.sol`.

Typical setup after installing Foundry:

```bash
cd chain/contracts
forge install foundry-rs/forge-std --no-commit
forge fmt
forge build
forge test -vvv
forge script script/DeployPhase07Local.s.sol:DeployPhase07Local
```

The local deployment script is a dry-run gate. It deploys the Phase 07 registry bundle in the local
Foundry script VM and returns the registry, governance, guardian, and chain-id values without
broadcasting transactions.

For a Base Sepolia dry run after readiness approval and secret setup:

```bash
cd chain/contracts
forge script script/DeployPhase07BaseSepolia.s.sol:DeployPhase07BaseSepolia --rpc-url $BASE_SEPOLIA_RPC_URL
```

Required environment variables:

- `DEPLOYER_PRIVATE_KEY`
- `BASE_SEPOLIA_RPC_URL`
- `GOVERNANCE_ADDRESS` optional; defaults to deployer for dry runs.
- `GUARDIAN_ADDRESS` optional; defaults to governance for dry runs.

Do not deploy to Base mainnet until Foundry tests, access-control review, gas review, governance/timelock review, audit, and legal/privacy/platform checks are complete.
