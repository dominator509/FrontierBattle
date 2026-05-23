// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./Phase13GovernanceTypes_20260521.sol";

/// @notice Phase 13 bootstrap scaffold only. Not audited. Not production-ready.
/// @dev This is intentionally minimal and does not implement final Governor/Timelock behavior.
contract Phase13GovernanceProposalRegistry_20260521 {
    using Phase13GovernanceTypes_20260521 for Phase13GovernanceTypes_20260521.ProposalRecord;

    mapping(bytes32 => Phase13GovernanceTypes_20260521.ProposalRecord) public proposals;
    mapping(bytes32 => bool) public exists;

    event ProposalSubmitted(bytes32 indexed proposalId, address indexed proposer, Phase13GovernanceTypes_20260521.ProposalKind kind, bytes32 contentPackageHash);
    event ProposalStatusChanged(bytes32 indexed proposalId, Phase13GovernanceTypes_20260521.ProposalStatus oldStatus, Phase13GovernanceTypes_20260521.ProposalStatus newStatus, bytes32 reasonHash);
    event ProposalTimelockScheduled(bytes32 indexed proposalId, uint64 timelockEndsAt);
    event ProposalActivated(bytes32 indexed proposalId, bytes32 contentPackageHash);
    event ProposalSuperseded(bytes32 indexed oldProposalId, bytes32 indexed newProposalId);

    modifier onlyExisting(bytes32 proposalId) {
        require(exists[proposalId], "PHASE13_PROPOSAL_NOT_FOUND");
        _;
    }

    function submitProposal(
        bytes32 proposalId,
        Phase13GovernanceTypes_20260521.ProposalKind kind,
        bytes32 contentPackageHash,
        bytes32 validationReportHash,
        bytes32 riskReportHash,
        bytes32 rolloutPlanHash,
        bytes32 rollbackPlanHash,
        bytes32 supersedesProposalId
    ) external {
        require(!exists[proposalId], "PHASE13_DUPLICATE_PROPOSAL");
        require(contentPackageHash != bytes32(0), "PHASE13_EMPTY_CONTENT_HASH");
        proposals[proposalId] = Phase13GovernanceTypes_20260521.ProposalRecord({
            proposalId: proposalId,
            kind: kind,
            status: Phase13GovernanceTypes_20260521.ProposalStatus.Submitted,
            proposer: msg.sender,
            contentPackageHash: contentPackageHash,
            validationReportHash: validationReportHash,
            riskReportHash: riskReportHash,
            rolloutPlanHash: rolloutPlanHash,
            rollbackPlanHash: rollbackPlanHash,
            submittedAt: uint64(block.timestamp),
            votingStartsAt: 0,
            votingEndsAt: 0,
            timelockEndsAt: 0,
            supersedesProposalId: supersedesProposalId
        });
        exists[proposalId] = true;
        emit ProposalSubmitted(proposalId, msg.sender, kind, contentPackageHash);
    }

    function markStatus(bytes32 proposalId, Phase13GovernanceTypes_20260521.ProposalStatus newStatus, bytes32 reasonHash) external onlyExisting(proposalId) {
        // Placeholder access control. Production version must restrict status changes to governance/timelock/authorized roles.
        Phase13GovernanceTypes_20260521.ProposalStatus oldStatus = proposals[proposalId].status;
        proposals[proposalId].status = newStatus;
        emit ProposalStatusChanged(proposalId, oldStatus, newStatus, reasonHash);
    }

    function scheduleTimelock(bytes32 proposalId, uint64 timelockEndsAt) external onlyExisting(proposalId) {
        // Placeholder access control. Production version must restrict to governance executor.
        Phase13GovernanceTypes_20260521.ProposalStatus oldStatus = proposals[proposalId].status;
        proposals[proposalId].status = Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked;
        proposals[proposalId].timelockEndsAt = timelockEndsAt;
        emit ProposalStatusChanged(proposalId, oldStatus, Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked, bytes32(0));
        emit ProposalTimelockScheduled(proposalId, timelockEndsAt);
    }

    function activate(bytes32 proposalId) external onlyExisting(proposalId) {
        // Placeholder access control and time check. Production version must enforce timelock expiry and canon registry integration.
        Phase13GovernanceTypes_20260521.ProposalStatus oldStatus = proposals[proposalId].status;
        proposals[proposalId].status = Phase13GovernanceTypes_20260521.ProposalStatus.Active;
        emit ProposalStatusChanged(proposalId, oldStatus, Phase13GovernanceTypes_20260521.ProposalStatus.Active, bytes32(0));
        emit ProposalActivated(proposalId, proposals[proposalId].contentPackageHash);
    }
}
