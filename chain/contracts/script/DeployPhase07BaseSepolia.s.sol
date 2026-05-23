// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {DeployPhase07Registries} from "./DeployPhase07Registries.s.sol";

/// @notice Guarded Base Sepolia deployment script for Phase 07 registry dry runs.
/// @dev Requires DEPLOYER_PRIVATE_KEY plus optional GOVERNANCE_ADDRESS and GUARDIAN_ADDRESS.
contract DeployPhase07BaseSepolia is DeployPhase07Registries {
    function run() external returns (Deployment memory deployment) {
        _requireBaseSepolia();

        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);
        address governance = _resolveAddress("GOVERNANCE_ADDRESS", deployer);
        address guardian = _resolveAddress("GUARDIAN_ADDRESS", governance);

        vm.startBroadcast(deployerPrivateKey);
        deployment = _deploy(governance, guardian);
        vm.stopBroadcast();
    }
}
