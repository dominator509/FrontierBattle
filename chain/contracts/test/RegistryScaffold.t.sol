// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CanonicalTypes} from "../src/CanonicalTypes.sol";
import {UniverseAccess} from "../src/UniverseAccess.sol";
import {UniverseRegistry} from "../src/UniverseRegistry.sol";
import {GovernanceProposalRegistry} from "../src/GovernanceProposalRegistry.sol";

contract RegistryScaffoldTest is Test {
    UniverseRegistry internal universe;
    GovernanceProposalRegistry internal proposals;

    function setUp() public {
        universe = new UniverseRegistry(address(this), address(this));
        proposals = new GovernanceProposalRegistry(address(this), address(this));
    }

    function testGovernanceCanRegisterUniverseRoot() public {
        bytes32 manifestHash = keccak256("dev-manifest");
        bytes32 recordId = universe.registerUniverseRoot(
            manifestHash,
            "ipfs://dev",
            1,
            1,
            keccak256("salt")
        );

        CanonicalTypes.CanonRecord memory record = universe.getCanonRecord(recordId);
        assertEq(record.manifestHash, manifestHash);
        assertEq(uint256(record.kind), uint256(CanonicalTypes.ContentKind.UniverseRoot));
        assertEq(uint256(record.status), uint256(CanonicalTypes.CanonStatus.Approved));
    }

    function testNonGovernanceCannotRegisterUniverseRoot() public {
        vm.prank(address(0xBEEF));
        vm.expectRevert(UniverseAccess.NotGovernance.selector);
        universe.registerUniverseRoot(
            keccak256("dev-manifest"),
            "ipfs://dev",
            1,
            1,
            keccak256("salt")
        );
    }

    function testProposalVoteIsEvidenceOnlyBootstrapSignal() public {
        bytes32 proposalId = proposals.createProposal(
            keccak256("target"),
            keccak256("manifest"),
            uint64(block.timestamp),
            uint64(block.timestamp + 1 days),
            keccak256("salt")
        );

        proposals.castSignalVote(proposalId, true, 3);
        CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);
        assertEq(proposal.yesVotes, 3);
        assertEq(proposal.noVotes, 0);
        assertEq(uint256(proposal.status), uint256(CanonicalTypes.CanonStatus.Proposed));
    }
}
