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
```

Do not deploy to Base mainnet until Foundry tests, access-control review, gas review, governance/timelock review, audit, and legal/privacy/platform checks are complete.
