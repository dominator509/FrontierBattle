// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {DeployPhase07Registries} from "./DeployPhase07Registries.s.sol";

/// @notice Local dry-run deployment script for Phase 07 registries.
contract DeployPhase07Local is DeployPhase07Registries {
    function run() external returns (Deployment memory deployment) {
        _requireLocal();
        address governance = _resolveAddress("GOVERNANCE_ADDRESS", msg.sender);
        address guardian = _resolveAddress("GUARDIAN_ADDRESS", governance);

        vm.startBroadcast();
        deployment = _deploy(governance, guardian);
        vm.stopBroadcast();
    }
}
