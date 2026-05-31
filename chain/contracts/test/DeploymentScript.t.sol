// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {DeployPhase07Registries} from "../script/DeployPhase07Registries.s.sol";
import {UniverseAccess} from "../src/UniverseAccess.sol";

contract DeploymentScriptTest is Test {
    address internal constant GOVERNANCE = address(0xA11CE);
    address internal constant GUARDIAN = address(0xB0B);

    function testDeployForTestingWiresAllRegistryAuthorities() public {
        DeployPhase07Registries deployer = new DeployPhase07Registries();
        DeployPhase07Registries.Deployment memory deployment =
            deployer.deployForTesting(GOVERNANCE, GUARDIAN);

        assertTrue(deployment.universeRegistry != address(0));
        assertTrue(deployment.definitionRegistry != address(0));
        assertTrue(deployment.governanceProposalRegistry != address(0));
        assertTrue(deployment.settlementRegistry != address(0));
        assertTrue(deployment.titleRegistry != address(0));
        assertEq(deployment.governance, GOVERNANCE);
        assertEq(deployment.guardian, GUARDIAN);
        assertEq(deployment.chainId, block.chainid);

        _assertAuthority(deployment.universeRegistry);
        _assertAuthority(deployment.definitionRegistry);
        _assertAuthority(deployment.governanceProposalRegistry);
        _assertAuthority(deployment.settlementRegistry);
        _assertAuthority(deployment.titleRegistry);
    }

    function testDeployForTestingRejectsZeroGovernance() public {
        DeployPhase07Registries deployer = new DeployPhase07Registries();

        vm.expectRevert(DeployPhase07Registries.ZeroGovernance.selector);
        deployer.deployForTesting(address(0), GUARDIAN);
    }

    function testDeployForTestingRejectsZeroGuardian() public {
        DeployPhase07Registries deployer = new DeployPhase07Registries();

        vm.expectRevert(DeployPhase07Registries.ZeroGuardian.selector);
        deployer.deployForTesting(GOVERNANCE, address(0));
    }

    function _assertAuthority(address registry) internal view {
        UniverseAccess access = UniverseAccess(registry);
        assertEq(access.governance(), GOVERNANCE);
        assertEq(access.guardian(), GUARDIAN);
        assertFalse(access.paused());
    }
}
