// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import {UniverseRegistry} from "../src/UniverseRegistry.sol";
import {DefinitionRegistry} from "../src/DefinitionRegistry.sol";
import {GovernanceProposalRegistry} from "../src/GovernanceProposalRegistry.sol";
import {TitleRegistry} from "../src/TitleRegistry.sol";

/// @notice Placeholder deployment script. Do not use for production networks.
contract DeployPhase07Local is Script {
    function run() external {
        vm.startBroadcast();
        address governance = msg.sender;
        address guardian = msg.sender;
        new UniverseRegistry(governance, guardian);
        new DefinitionRegistry(governance, guardian);
        new GovernanceProposalRegistry(governance, guardian);
        new TitleRegistry(governance, guardian);
        vm.stopBroadcast();
    }
}
