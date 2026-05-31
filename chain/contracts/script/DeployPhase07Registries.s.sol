// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script} from "forge-std/Script.sol";
import {DefinitionRegistry} from "../src/DefinitionRegistry.sol";
import {GovernanceProposalRegistry} from "../src/GovernanceProposalRegistry.sol";
import {SettlementRegistry} from "../src/SettlementRegistry.sol";
import {TitleRegistry} from "../src/TitleRegistry.sol";
import {UniverseRegistry} from "../src/UniverseRegistry.sol";

/// @notice Shared Phase 07 registry deployment helpers.
/// @dev Mainnet deployment remains blocked until audit, governance, and release approvals are complete.
contract DeployPhase07Registries is Script {
    uint256 internal constant ANVIL_CHAIN_ID = 31_337;
    uint256 internal constant LEGACY_LOCAL_CHAIN_ID = 1337;
    uint256 internal constant BASE_SEPOLIA_CHAIN_ID = 84_532;

    struct Deployment {
        address universeRegistry;
        address definitionRegistry;
        address governanceProposalRegistry;
        address settlementRegistry;
        address titleRegistry;
        address governance;
        address guardian;
        uint256 chainId;
    }

    event Phase07RegistriesDeployed(
        address indexed universeRegistry,
        address indexed definitionRegistry,
        address indexed governanceProposalRegistry,
        address settlementRegistry,
        address titleRegistry,
        address governance,
        address guardian,
        uint256 chainId
    );

    error UnsupportedChain(uint256 chainId);
    error ZeroGovernance();
    error ZeroGuardian();

    function deployForTesting(
        address governance,
        address guardian
    )
        public
        returns (Deployment memory deployment)
    {
        deployment = _deploy(governance, guardian);
    }

    function _deploy(
        address governance,
        address guardian
    )
        internal
        returns (Deployment memory deployment)
    {
        if (governance == address(0)) revert ZeroGovernance();
        if (guardian == address(0)) revert ZeroGuardian();

        UniverseRegistry universe = new UniverseRegistry(governance, guardian);
        DefinitionRegistry definitions = new DefinitionRegistry(governance, guardian);
        GovernanceProposalRegistry proposals = new GovernanceProposalRegistry(governance, guardian);
        SettlementRegistry settlements = new SettlementRegistry(governance, guardian);
        TitleRegistry titles = new TitleRegistry(governance, guardian, address(settlements));

        deployment = Deployment({
            universeRegistry: address(universe),
            definitionRegistry: address(definitions),
            governanceProposalRegistry: address(proposals),
            settlementRegistry: address(settlements),
            titleRegistry: address(titles),
            governance: governance,
            guardian: guardian,
            chainId: block.chainid
        });

        emit Phase07RegistriesDeployed(
            deployment.universeRegistry,
            deployment.definitionRegistry,
            deployment.governanceProposalRegistry,
            deployment.settlementRegistry,
            deployment.titleRegistry,
            governance,
            guardian,
            block.chainid
        );
    }

    function _resolveAddress(
        string memory envKey,
        address fallbackAddress
    )
        internal
        view
        returns (address)
    {
        address configured = vm.envOr(envKey, address(0));
        return configured == address(0) ? fallbackAddress : configured;
    }

    function _requireLocal() internal view {
        if (block.chainid != ANVIL_CHAIN_ID && block.chainid != LEGACY_LOCAL_CHAIN_ID) {
            revert UnsupportedChain(block.chainid);
        }
    }

    function _requireBaseSepolia() internal view {
        if (block.chainid != BASE_SEPOLIA_CHAIN_ID) revert UnsupportedChain(block.chainid);
    }
}
