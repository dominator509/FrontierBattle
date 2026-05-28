// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {UniverseAccess} from "./UniverseAccess.sol";
import {CanonicalTypes} from "./CanonicalTypes.sol";

/// @notice Bootstrap governance proposal registry for Phase 07.
/// @dev Not a production Governor. It records proposal lifecycle signals until proper governance is built.
contract GovernanceProposalRegistry is UniverseAccess {
    mapping(bytes32 => CanonicalTypes.ProposalRecord) internal proposals;
    mapping(bytes32 => bool) public proposalExists;
    mapping(bytes32 => mapping(address => bool)) public hasVoted;

    event ProposalCreated(
        bytes32 indexed proposalId,
        bytes32 indexed targetRecordId,
        bytes32 manifestHash,
        address indexed proposer,
        uint64 votingStartsAt,
        uint64 votingEndsAt
    );
    event ProposalVoteCast(
        bytes32 indexed proposalId, address indexed voter, bool supportVote, uint256 weight
    );
    event ProposalStatusChanged(
        bytes32 indexed proposalId,
        CanonicalTypes.CanonStatus previousStatus,
        CanonicalTypes.CanonStatus nextStatus
    );

    error ProposalNotFound(bytes32 proposalId);
    error ProposalAlreadyExists(bytes32 proposalId);
    error AlreadyVoted(bytes32 proposalId, address voter);
    error VotingClosed(bytes32 proposalId);
    error InvalidVotingWindow(uint64 votingStartsAt, uint64 votingEndsAt);
    error ZeroVoteWeight();
    error EmptyManifestHash();

    constructor(
        address initialGovernance,
        address initialGuardian
    )
        UniverseAccess(initialGovernance, initialGuardian)
    {}

    function createProposal(
        bytes32 targetRecordId,
        bytes32 manifestHash,
        uint64 votingStartsAt,
        uint64 votingEndsAt,
        bytes32 salt
    )
        external
        whenNotPaused
        returns (bytes32 proposalId)
    {
        if (manifestHash == bytes32(0)) revert EmptyManifestHash();
        if (votingStartsAt > votingEndsAt) {
            revert InvalidVotingWindow(votingStartsAt, votingEndsAt);
        }
        proposalId = keccak256(abi.encode(targetRecordId, manifestHash, msg.sender, salt));
        if (proposalExists[proposalId]) revert ProposalAlreadyExists(proposalId);
        proposals[proposalId] = CanonicalTypes.ProposalRecord({
            proposalId: proposalId,
            targetRecordId: targetRecordId,
            manifestHash: manifestHash,
            proposer: msg.sender,
            createdAt: uint64(block.timestamp),
            votingStartsAt: votingStartsAt,
            votingEndsAt: votingEndsAt,
            yesVotes: 0,
            noVotes: 0,
            status: CanonicalTypes.CanonStatus.Proposed
        });
        proposalExists[proposalId] = true;
        emit ProposalCreated(
            proposalId, targetRecordId, manifestHash, msg.sender, votingStartsAt, votingEndsAt
        );
    }

    function castSignalVote(
        bytes32 proposalId,
        bool supportVote,
        uint256 weight
    )
        external
        whenNotPaused
    {
        if (!proposalExists[proposalId]) revert ProposalNotFound(proposalId);
        if (hasVoted[proposalId][msg.sender]) revert AlreadyVoted(proposalId, msg.sender);
        if (weight == 0) revert ZeroVoteWeight();
        CanonicalTypes.ProposalRecord storage proposal = proposals[proposalId];
        uint64 currentVotingTime = _currentVotingTime();
        if (
            currentVotingTime < proposal.votingStartsAt || currentVotingTime > proposal.votingEndsAt
        ) {
            revert VotingClosed(proposalId);
        }
        hasVoted[proposalId][msg.sender] = true;
        if (supportVote) {
            proposal.yesVotes += weight;
        } else {
            proposal.noVotes += weight;
        }
        emit ProposalVoteCast(proposalId, msg.sender, supportVote, weight);
    }

    function setProposalStatus(
        bytes32 proposalId,
        CanonicalTypes.CanonStatus nextStatus
    )
        external
        onlyGovernance
    {
        if (!proposalExists[proposalId]) revert ProposalNotFound(proposalId);
        CanonicalTypes.CanonStatus previous = proposals[proposalId].status;
        proposals[proposalId].status = nextStatus;
        emit ProposalStatusChanged(proposalId, previous, nextStatus);
    }

    function getProposal(bytes32 proposalId)
        external
        view
        returns (CanonicalTypes.ProposalRecord memory)
    {
        if (!proposalExists[proposalId]) revert ProposalNotFound(proposalId);
        return proposals[proposalId];
    }

    /// @dev Bootstrap signal-vote clock. Production governance must replace or formally review clock semantics.
    function _currentVotingTime() internal view returns (uint64) {
        return uint64(block.timestamp);
    }
}
