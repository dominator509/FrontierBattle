// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {Vm} from "forge-std/Vm.sol";
import {
    Phase13GovernanceProposalRegistry_20260521
} from "../src/Phase13GovernanceProposalRegistry_20260521.sol";
import {Phase13GovernanceTypes_20260521} from "../src/Phase13GovernanceTypes_20260521.sol";
import {UniverseAccess} from "../src/UniverseAccess.sol";

contract Phase13GovernanceProposalRegistryTest is Test {
    address internal constant GUARDIAN = address(0xA11CE);
    address internal constant ALICE = address(0xBEEF);
    address internal constant REVIEWER_A = address(0xC0FFEE);
    address internal constant REVIEWER_B = address(0xC0FFEE + 1);

    event ProposalSubmitted(
        bytes32 indexed proposalId,
        address indexed proposer,
        Phase13GovernanceTypes_20260521.ProposalKind kind,
        bytes32 contentPackageHash
    );
    event ProposalStatusChanged(
        bytes32 indexed proposalId,
        Phase13GovernanceTypes_20260521.ProposalStatus oldStatus,
        Phase13GovernanceTypes_20260521.ProposalStatus newStatus,
        bytes32 reasonHash
    );
    event ProposalAppealEvidenceRecorded(
        bytes32 indexed proposalId, bytes32 appealContentPackageHash, bytes32 appealEvidenceHash
    );
    event ProposalReviewAttested(
        bytes32 indexed proposalId,
        address indexed reviewer,
        uint8 indexed reviewKind,
        bytes32 reviewedContentPackageHash,
        uint64 attestationCount,
        bytes32 attestationHash
    );
    event ProposalConsensusTallyRecorded(
        bytes32 indexed proposalId,
        uint256 eligibleWeight,
        uint256 yesWeight,
        uint256 noWeight,
        uint256 abstainWeight,
        bytes32 tallyHash
    );
    event ProposalConsensusVoterEvidenceRecorded(
        bytes32 indexed proposalId,
        bytes32 eligibleVoterRootHash,
        bytes32 voteWeightRootHash,
        bytes32 delegationRootHash
    );
    event ProposalTimelockScheduled(bytes32 indexed proposalId, uint64 timelockEndsAt);
    event ProposalActivationReadinessRecorded(
        bytes32 indexed proposalId,
        bytes32 contentPackageHash,
        bytes32 schemaSupportHash,
        bytes32 indexerClientSyncHash
    );
    event ProposalActivated(bytes32 indexed proposalId, bytes32 contentPackageHash);
    event ProposalSuperseded(bytes32 indexed oldProposalId, bytes32 indexed newProposalId);
    event BootstrapReviewAttesterSet(address indexed reviewer, bool approved);

    Phase13GovernanceProposalRegistry_20260521 internal registry;

    function setUp() public {
        registry = new Phase13GovernanceProposalRegistry_20260521(address(this), GUARDIAN);
        registry.setBootstrapReviewAttester(REVIEWER_A, true);
        registry.setBootstrapReviewAttester(REVIEWER_B, true);
    }

    function testFuzzPhase13SubmissionRequiresProposalAndReviewHashes(uint8 invalidSubmissionKind)
        public
    {
        uint8 fieldKind = uint8(bound(uint256(invalidSubmissionKind), 0, 5));
        bytes32 proposalId = keccak256("submission-guard");
        bytes32 contentPackageHash = keccak256("submission-content");
        bytes32 validationReportHash = keccak256("submission-validation");
        bytes32 riskReportHash = keccak256("submission-risk");
        bytes32 rolloutPlanHash = keccak256("submission-rollout");
        bytes32 rollbackPlanHash = keccak256("submission-rollback");
        bytes4 expectedSelector;

        if (fieldKind == 0) {
            proposalId = bytes32(0);
            expectedSelector = Phase13GovernanceProposalRegistry_20260521.EmptyProposalId.selector;
        } else if (fieldKind == 1) {
            contentPackageHash = bytes32(0);
            expectedSelector =
            Phase13GovernanceProposalRegistry_20260521.EmptyContentPackageHash.selector;
        } else if (fieldKind == 2) {
            validationReportHash = bytes32(0);
            expectedSelector =
            Phase13GovernanceProposalRegistry_20260521.EmptyValidationReportHash.selector;
        } else if (fieldKind == 3) {
            riskReportHash = bytes32(0);
            expectedSelector =
            Phase13GovernanceProposalRegistry_20260521.EmptyRiskReportHash.selector;
        } else if (fieldKind == 4) {
            rolloutPlanHash = bytes32(0);
            expectedSelector =
            Phase13GovernanceProposalRegistry_20260521.EmptyRolloutPlanHash.selector;
        } else {
            rollbackPlanHash = bytes32(0);
            expectedSelector =
            Phase13GovernanceProposalRegistry_20260521.EmptyRollbackPlanHash.selector;
        }

        vm.prank(ALICE);
        vm.expectRevert(expectedSelector);
        registry.submitProposal(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalKind.RegionExpansion,
            contentPackageHash,
            validationReportHash,
            riskReportHash,
            rolloutPlanHash,
            rollbackPlanHash,
            bytes32(0)
        );

        assertFalse(registry.exists(proposalId));
    }

    function testFuzzPhase13SubmissionEmitsAndPersistsProposalRecord(
        uint8 proposalKindSeed,
        uint64 submittedAtSeed
    )
        public
    {
        uint64 submittedAt = uint64(bound(uint256(submittedAtSeed), 1, type(uint64).max));
        vm.warp(submittedAt);

        bytes32 proposalId = keccak256("submission-event-proposal");
        Phase13GovernanceTypes_20260521.ProposalKind kind =
            Phase13GovernanceTypes_20260521.ProposalKind(uint8(bound(proposalKindSeed, 0, 15)));
        bytes32 contentPackageHash = keccak256("submission-event-content");
        bytes32 validationReportHash = keccak256("submission-event-validation");
        bytes32 riskReportHash = keccak256("submission-event-risk");
        bytes32 rolloutPlanHash = keccak256("submission-event-rollout");
        bytes32 rollbackPlanHash = keccak256("submission-event-rollback");

        vm.expectEmit(true, true, false, true, address(registry));
        emit ProposalSubmitted(proposalId, ALICE, kind, contentPackageHash);
        vm.prank(ALICE);
        registry.submitProposal(
            proposalId,
            kind,
            contentPackageHash,
            validationReportHash,
            riskReportHash,
            rolloutPlanHash,
            rollbackPlanHash,
            bytes32(0)
        );

        assertTrue(registry.exists(proposalId));
        _assertSubmittedProposalCore(
            proposalId, kind, ALICE, contentPackageHash, submittedAt, bytes32(0)
        );
        _assertSubmittedProposalReviewHashes(
            proposalId, validationReportHash, riskReportHash, rolloutPlanHash, rollbackPlanHash
        );
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
    }

    function testFuzzInvalidSubmissionDoesNotCreateProposalRecords(uint8 invalidSubmissionSeed)
        public
    {
        uint8 invalidSubmissionKind = uint8(bound(uint256(invalidSubmissionSeed), 0, 9));
        bytes32 proposalId = keccak256("submission-atomicity");
        Phase13GovernanceTypes_20260521.ProposalKind kind =
        Phase13GovernanceTypes_20260521.ProposalKind.RegionExpansion;
        bytes32 contentPackageHash = keccak256("submission-atomicity:content");
        bytes32 validationReportHash = keccak256("submission-atomicity:validation");
        bytes32 riskReportHash = keccak256("submission-atomicity:risk");
        bytes32 rolloutPlanHash = keccak256("submission-atomicity:rollout");
        bytes32 rollbackPlanHash = keccak256("submission-atomicity:rollback");
        bytes32 supersedesProposalId = bytes32(0);
        bytes32 expectedContentPackageOwner = bytes32(0);

        if (invalidSubmissionKind == 0) {
            proposalId = bytes32(0);
            vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.EmptyProposalId.selector);
        } else if (invalidSubmissionKind == 1) {
            contentPackageHash = bytes32(0);
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyContentPackageHash.selector
            );
        } else if (invalidSubmissionKind == 2) {
            validationReportHash = bytes32(0);
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyValidationReportHash.selector
            );
        } else if (invalidSubmissionKind == 3) {
            riskReportHash = bytes32(0);
            vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.EmptyRiskReportHash.selector);
        } else if (invalidSubmissionKind == 4) {
            rolloutPlanHash = bytes32(0);
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyRolloutPlanHash.selector
            );
        } else if (invalidSubmissionKind == 5) {
            rollbackPlanHash = bytes32(0);
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyRollbackPlanHash.selector
            );
        } else if (invalidSubmissionKind == 6) {
            bytes32 originalProposalId = _submitProposal("submission-atomicity-duplicate-content");
            contentPackageHash = _contentPackageHash(originalProposalId);
            expectedContentPackageOwner = originalProposalId;
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.DuplicateContentPackageHash.selector,
                    contentPackageHash,
                    originalProposalId
                )
            );
        } else if (invalidSubmissionKind == 7) {
            supersedesProposalId = proposalId;
            vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.SelfSupersession.selector);
        } else if (invalidSubmissionKind == 8) {
            supersedesProposalId = keccak256("submission-atomicity-existing-target");
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.SupersessionKindRequired.selector,
                    kind
                )
            );
        } else {
            kind = Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession;
            supersedesProposalId = keccak256("submission-atomicity-missing-target");
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.SupersededProposalNotFound.selector,
                    supersedesProposalId
                )
            );
        }

        vm.prank(ALICE);
        registry.submitProposal(
            proposalId,
            kind,
            contentPackageHash,
            validationReportHash,
            riskReportHash,
            rolloutPlanHash,
            rollbackPlanHash,
            supersedesProposalId
        );

        _assertProposalRecordUnset(proposalId);
        if (contentPackageHash != bytes32(0)) {
            assertEq(
                registry.contentPackageProposalId(contentPackageHash), expectedContentPackageOwner
            );
        }
    }

    function testFuzzDuplicateProposalIdDoesNotMutateOriginalRecordOrReserveContent() public {
        bytes32 proposalId = _submitProposal("duplicate-proposal-id-original");
        bytes32 originalRecordHash = _proposalRecordHash(proposalId);
        bytes32 originalContentPackageHash = _contentPackageHash(proposalId);
        bytes32 attemptedContentPackageHash = keccak256("duplicate-proposal-id-attempt:content");

        assertTrue(registry.exists(proposalId));
        assertEq(registry.contentPackageProposalId(originalContentPackageHash), proposalId);
        assertEq(registry.contentPackageProposalId(attemptedContentPackageHash), bytes32(0));

        vm.prank(ALICE);
        vm.expectRevert(bytes("PHASE13_DUPLICATE_PROPOSAL"));
        registry.submitProposal(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalKind.BalancePatch,
            attemptedContentPackageHash,
            keccak256("duplicate-proposal-id-attempt:validation"),
            keccak256("duplicate-proposal-id-attempt:risk"),
            keccak256("duplicate-proposal-id-attempt:rollout"),
            keccak256("duplicate-proposal-id-attempt:rollback"),
            bytes32(0)
        );

        assertTrue(registry.exists(proposalId));
        assertEq(_proposalRecordHash(proposalId), originalRecordHash);
        assertEq(registry.contentPackageProposalId(originalContentPackageHash), proposalId);
        assertEq(registry.contentPackageProposalId(attemptedContentPackageHash), bytes32(0));
    }

    function testFuzzPhase13SubmissionDeduplicatesContentPackageHash() public {
        bytes32 originalProposalId = _submitProposal("duplicate-content-original");
        bytes32 contentPackageHash = _contentPackageHash(originalProposalId);
        bytes32 duplicateProposalId = keccak256("duplicate-content-replay");

        assertEq(registry.contentPackageProposalId(contentPackageHash), originalProposalId);

        vm.prank(ALICE);
        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.DuplicateContentPackageHash.selector,
                contentPackageHash,
                originalProposalId
            )
        );
        registry.submitProposal(
            duplicateProposalId,
            Phase13GovernanceTypes_20260521.ProposalKind.RegionExpansion,
            contentPackageHash,
            keccak256("duplicate-content-replay:validation"),
            keccak256("duplicate-content-replay:risk"),
            keccak256("duplicate-content-replay:rollout"),
            keccak256("duplicate-content-replay:rollback"),
            bytes32(0)
        );

        assertFalse(registry.exists(duplicateProposalId));
        assertEq(registry.contentPackageProposalId(contentPackageHash), originalProposalId);
    }

    function testFuzzPhase13SupersessionRequiresExistingDifferentProposal(uint8 invalidSupersessionKind)
        public
    {
        uint8 fieldKind = uint8(bound(uint256(invalidSupersessionKind), 0, 1));
        bytes32 proposalId = keccak256("invalid-supersession");
        bytes32 supersedesProposalId =
            fieldKind == 0 ? keccak256("missing-superseded-proposal") : proposalId;

        vm.prank(ALICE);
        if (fieldKind == 0) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.SupersededProposalNotFound.selector,
                    supersedesProposalId
                )
            );
        } else {
            vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.SelfSupersession.selector);
        }
        registry.submitProposal(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession,
            keccak256("invalid-supersession:content"),
            keccak256("invalid-supersession:validation"),
            keccak256("invalid-supersession:risk"),
            keccak256("invalid-supersession:rollout"),
            keccak256("invalid-supersession:rollback"),
            supersedesProposalId
        );

        assertFalse(registry.exists(proposalId));
    }

    function testFuzzPhase13SupersessionReferenceRequiresSupersessionKind(uint8 proposalKindSeed)
        public
    {
        bytes32 originalProposalId = _submitProposal("supersession-kind-original");
        bytes32 replacementProposalId = keccak256("supersession-kind-invalid-replacement");
        Phase13GovernanceTypes_20260521.ProposalKind invalidKind =
            _nonSupersessionProposalKind(proposalKindSeed);

        vm.prank(ALICE);
        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.SupersessionKindRequired.selector,
                invalidKind
            )
        );
        registry.submitProposal(
            replacementProposalId,
            invalidKind,
            keccak256("supersession-kind-invalid:content"),
            keccak256("supersession-kind-invalid:validation"),
            keccak256("supersession-kind-invalid:risk"),
            keccak256("supersession-kind-invalid:rollout"),
            keccak256("supersession-kind-invalid:rollback"),
            originalProposalId
        );

        assertFalse(registry.exists(replacementProposalId));
        assertTrue(registry.exists(originalProposalId));
        assertEq(_supersedes(originalProposalId), bytes32(0));
    }

    function testFuzzPhase13SupersessionLinksExistingProposalWithoutMutatingOriginal(bytes32 replacementSalt)
        public
    {
        bytes32 originalProposalId = _submitProposal("supersession-original");
        bytes32 replacementProposalId =
            keccak256(abi.encodePacked("supersession-replacement", replacementSalt));
        vm.assume(replacementProposalId != bytes32(0));
        vm.assume(replacementProposalId != originalProposalId);

        vm.prank(ALICE);
        registry.submitProposal(
            replacementProposalId,
            Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession,
            keccak256(abi.encodePacked(replacementSalt, ":content")),
            keccak256(abi.encodePacked(replacementSalt, ":validation")),
            keccak256(abi.encodePacked(replacementSalt, ":risk")),
            keccak256(abi.encodePacked(replacementSalt, ":rollout")),
            keccak256(abi.encodePacked(replacementSalt, ":rollback")),
            originalProposalId
        );

        assertTrue(registry.exists(replacementProposalId));
        assertEq(_supersedes(replacementProposalId), originalProposalId);
        assertEq(_supersedes(originalProposalId), bytes32(0));

        (Phase13GovernanceTypes_20260521.ProposalStatus originalStatus,) =
            _statusAndTimelock(originalProposalId);
        assertEq(
            uint256(originalStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Submitted)
        );
    }

    function testFuzzPhase13SupersessionSubmissionEmitsAndPersistsReplacementLink(uint64 submittedAtSeed)
        public
    {
        uint64 submittedAt = uint64(bound(uint256(submittedAtSeed), 1, type(uint64).max));
        vm.warp(submittedAt);

        bytes32 originalProposalId = _submitProposal("supersession-event-link-original");
        bytes32 originalRecordHash = _proposalRecordHash(originalProposalId);
        bytes32 replacementProposalId = keccak256("supersession-event-link-replacement");
        bytes32 replacementContentPackageHash = keccak256("supersession-event-link-content");
        bytes32 replacementValidationReportHash = keccak256("supersession-event-link-validation");
        bytes32 replacementRiskReportHash = keccak256("supersession-event-link-risk");
        bytes32 replacementRolloutPlanHash = keccak256("supersession-event-link-rollout");
        bytes32 replacementRollbackPlanHash = keccak256("supersession-event-link-rollback");

        vm.expectEmit(true, true, false, true, address(registry));
        emit ProposalSubmitted(
            replacementProposalId,
            ALICE,
            Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession,
            replacementContentPackageHash
        );
        vm.prank(ALICE);
        registry.submitProposal(
            replacementProposalId,
            Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession,
            replacementContentPackageHash,
            replacementValidationReportHash,
            replacementRiskReportHash,
            replacementRolloutPlanHash,
            replacementRollbackPlanHash,
            originalProposalId
        );

        assertTrue(registry.exists(replacementProposalId));
        _assertSubmittedProposalCore(
            replacementProposalId,
            Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession,
            ALICE,
            replacementContentPackageHash,
            submittedAt,
            originalProposalId
        );
        _assertSubmittedProposalReviewHashes(
            replacementProposalId,
            replacementValidationReportHash,
            replacementRiskReportHash,
            replacementRolloutPlanHash,
            replacementRollbackPlanHash
        );
        assertEq(_supersedes(replacementProposalId), originalProposalId);
        assertEq(_proposalRecordHash(originalProposalId), originalRecordHash);
        assertEq(
            registry.contentPackageProposalId(replacementContentPackageHash), replacementProposalId
        );
    }

    function testFuzzPhase13SupersessionActivationRequiresActiveTarget(uint64 delaySeed) public {
        bytes32 originalProposalId = _submitProposal("supersession-inactive-original");
        bytes32 replacementProposalId =
            _submitSupersessionProposal("supersession-inactive-replacement", originalProposalId);

        _approveProposal(replacementProposalId, "approve-inactive-target-replacement");
        uint64 timelockEndsAt = uint64(block.timestamp)
            + uint64(bound(uint256(delaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days));
        registry.scheduleTimelock(replacementProposalId, timelockEndsAt);
        _recordActivationReadiness(replacementProposalId, "inactive-target-replacement-readiness");
        vm.warp(timelockEndsAt);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.SupersededProposalNotActive.selector,
                originalProposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
            )
        );
        registry.activate(replacementProposalId);

        (Phase13GovernanceTypes_20260521.ProposalStatus originalStatus,) =
            _statusAndTimelock(originalProposalId);
        (
            Phase13GovernanceTypes_20260521.ProposalStatus replacementStatus,
            uint64 replacementTimelockEndsAt
        ) = _statusAndTimelock(replacementProposalId);
        assertEq(
            uint256(originalStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Submitted)
        );
        assertEq(
            uint256(replacementStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked)
        );
        assertEq(replacementTimelockEndsAt, timelockEndsAt);
    }

    function testFuzzPhase13SupersessionActivationMarksOriginalSuperseded(
        uint64 originalDelaySeed,
        uint64 replacementDelaySeed
    )
        public
    {
        bytes32 originalProposalId = _submitProposal("supersession-active-original");
        uint64 originalDelay = uint64(
            bound(uint256(originalDelaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days)
        );
        _approveScheduleAndActivate(
            originalProposalId, originalDelay, "activate-original-for-supersession"
        );

        bytes32 replacementProposalId =
            _submitSupersessionProposal("supersession-active-replacement", originalProposalId);
        _approveProposal(replacementProposalId, "approve-active-target-replacement");
        uint64 replacementDelay = uint64(
            bound(uint256(replacementDelaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days)
        );
        uint64 replacementTimelockEndsAt = uint64(block.timestamp) + replacementDelay;
        registry.scheduleTimelock(replacementProposalId, replacementTimelockEndsAt);
        _recordActivationReadiness(replacementProposalId, "active-target-replacement-readiness");
        vm.warp(replacementTimelockEndsAt);

        vm.recordLogs();
        registry.activate(replacementProposalId);
        Vm.Log[] memory logs = vm.getRecordedLogs();

        (Phase13GovernanceTypes_20260521.ProposalStatus originalStatus,) =
            _statusAndTimelock(originalProposalId);
        (Phase13GovernanceTypes_20260521.ProposalStatus replacementStatus,) =
            _statusAndTimelock(replacementProposalId);
        assertEq(
            uint256(originalStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Superseded)
        );
        assertEq(
            uint256(replacementStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Active)
        );
        assertEq(_supersedes(replacementProposalId), originalProposalId);
        assertEq(logs.length, 4);
        assertEq(logs[3].topics[0], keccak256("ProposalSuperseded(bytes32,bytes32)"));
        assertEq(logs[3].topics[1], originalProposalId);
        assertEq(logs[3].topics[2], replacementProposalId);
    }

    function testFuzzPhase13SupersessionActivationEmitsAndPersistsReplacementEvidence(
        uint64 originalDelaySeed,
        uint64 replacementDelaySeed
    )
        public
    {
        uint64 originalDelay = uint64(
            bound(uint256(originalDelaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days)
        );
        uint64 replacementDelay = uint64(
            bound(uint256(replacementDelaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days)
        );

        bytes32 originalProposalId = _submitProposal("supersession-event-original");
        _approveScheduleAndActivate(
            originalProposalId, originalDelay, "supersession-event-original-active"
        );
        (Phase13GovernanceTypes_20260521.ProposalStatus activeOriginalStatus,) =
            _statusAndTimelock(originalProposalId);
        assertEq(
            uint256(activeOriginalStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Active)
        );

        bytes32 replacementProposalId =
            _submitSupersessionProposal("supersession-event-replacement", originalProposalId);
        bytes32 replacementContentPackageHash = _contentPackageHash(replacementProposalId);
        _approveProposal(replacementProposalId, "supersession-event-replacement-approved");

        uint64 replacementTimelockEndsAt = uint64(block.timestamp) + replacementDelay;
        registry.scheduleTimelock(replacementProposalId, replacementTimelockEndsAt);

        bytes32 schemaSupportHash = keccak256("supersession-event-schema-support");
        bytes32 indexerClientSyncHash = keccak256("supersession-event-indexer-client-sync");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalActivationReadinessRecorded(
            replacementProposalId,
            replacementContentPackageHash,
            schemaSupportHash,
            indexerClientSyncHash
        );
        registry.recordActivationReadiness(
            replacementProposalId,
            replacementContentPackageHash,
            schemaSupportHash,
            indexerClientSyncHash
        );

        vm.warp(replacementTimelockEndsAt);
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            replacementProposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked,
            Phase13GovernanceTypes_20260521.ProposalStatus.Active,
            bytes32(0)
        );
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalActivated(replacementProposalId, replacementContentPackageHash);
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            originalProposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Active,
            Phase13GovernanceTypes_20260521.ProposalStatus.Superseded,
            replacementProposalId
        );
        vm.expectEmit(true, true, false, false, address(registry));
        emit ProposalSuperseded(originalProposalId, replacementProposalId);
        registry.activate(replacementProposalId);

        (Phase13GovernanceTypes_20260521.ProposalStatus originalStatus,) =
            _statusAndTimelock(originalProposalId);
        (
            Phase13GovernanceTypes_20260521.ProposalStatus replacementStatus,
            uint64 storedReplacementTimelockEndsAt
        ) = _statusAndTimelock(replacementProposalId);
        assertEq(
            uint256(originalStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Superseded)
        );
        assertEq(
            uint256(replacementStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Active)
        );
        assertEq(storedReplacementTimelockEndsAt, replacementTimelockEndsAt);
        assertEq(_supersedes(replacementProposalId), originalProposalId);
        assertTrue(registry.proposalActivationReadinessRecorded(replacementProposalId));
        assertEq(
            registry.proposalActivationReadinessContentHash(replacementProposalId),
            replacementContentPackageHash
        );
        assertEq(
            registry.proposalActivationSchemaSupportHash(replacementProposalId), schemaSupportHash
        );
        assertEq(
            registry.proposalActivationIndexerClientSyncHash(replacementProposalId),
            indexerClientSyncHash
        );
    }

    function testFuzzPhase13GovernanceLifecycleRequiresExecutorAndTimelock(uint8 unauthorizedMutationKind)
        public
    {
        bytes32 proposalId = _submitProposal("executor-guard");

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        uint8 mutationKind = uint8(bound(uint256(unauthorizedMutationKind), 0, 2));
        if (mutationKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.markStatus(
                proposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Approved,
                keccak256("unauthorized-status")
            );
        } else if (mutationKind == 1) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.scheduleTimelock(proposalId, uint64(block.timestamp + 2 days));
        } else {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.activate(proposalId);
        }
        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13ReviewAttestationRequiresExecutor() public {
        bytes32 proposalId = _submitProposal("review-attestation-executor-guard");
        _advanceToReview(proposalId);
        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        vm.prank(ALICE);
        vm.expectRevert(UniverseAccess.NotGovernance.selector);
        registry.recordReviewAttestation(
            proposalId,
            REVIEWER_A,
            securityKind,
            contentPackageHash,
            keccak256("unauthorized-review-attestation")
        );

        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);
    }

    function testFuzzPhase13ActivationRequiresTimelockExpiry(uint64 delaySeed) public {
        bytes32 proposalId = _submitProposal("timelock-expiry");

        vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.ProposalNotTimelocked.selector);
        registry.activate(proposalId);

        _approveProposal(proposalId, "approved-for-timelock");
        uint64 delay =
            uint64(bound(uint256(delaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days));
        uint64 timelockEndsAt = uint64(block.timestamp) + delay;
        registry.scheduleTimelock(proposalId, timelockEndsAt);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.TimelockNotExpired.selector,
                uint64(block.timestamp),
                timelockEndsAt
            )
        );
        registry.activate(proposalId);

        vm.warp(timelockEndsAt);
        vm.expectRevert(
            Phase13GovernanceProposalRegistry_20260521.ActivationReadinessNotRecorded.selector
        );
        registry.activate(proposalId);

        _recordActivationReadiness(proposalId, "timelock-expiry-readiness");
        registry.activate(proposalId);

        (Phase13GovernanceTypes_20260521.ProposalStatus status, uint64 storedTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(status), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Active));
        assertEq(storedTimelockEndsAt, timelockEndsAt);
    }

    function testFuzzPhase13ProtectedLifecycleStatusesRequireDedicatedFunctions(uint8 statusSeed)
        public
    {
        bytes32 proposalId = _submitProposal("protected-status");
        uint8 protectedStatusKind = uint8(bound(uint256(statusSeed), 0, 4));
        Phase13GovernanceTypes_20260521.ProposalStatus protectedStatus;
        if (protectedStatusKind == 0) {
            protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Draft;
        } else if (protectedStatusKind == 1) {
            protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Submitted;
        } else if (protectedStatusKind == 2) {
            protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked;
        } else if (protectedStatusKind == 3) {
            protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Active;
        } else {
            protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Superseded;
        }

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ProtectedLifecycleStatus.selector,
                protectedStatus
            )
        );
        registry.markStatus(proposalId, protectedStatus, keccak256("protected-bypass"));

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13RejectedAndAppealedRequireReasonHash(uint8 statusSeed) public {
        bytes32 proposalId = _submitProposal("rejection-reason-guard");
        Phase13GovernanceTypes_20260521.ProposalStatus guardedStatus = statusSeed % 2 == 0
            ? Phase13GovernanceTypes_20260521.ProposalStatus.Rejected
            : Phase13GovernanceTypes_20260521.ProposalStatus.Appealed;

        if (guardedStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Appealed) {
            registry.markStatus(
                proposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
                keccak256("rejected-before-empty-appeal")
            );
        }

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.EmptyStatusReasonHash.selector,
                guardedStatus
            )
        );
        registry.markStatus(proposalId, guardedStatus, bytes32(0));

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13FailedConsensusAppealLifecycleEmitsAndPersistsEvidence(uint64 startTimeSeed)
        public
    {
        uint64 startTime = uint64(
            bound(
                uint256(startTimeSeed),
                1,
                type(uint64).max - registry.BOOTSTRAP_VOTING_PERIOD()
                    - registry.BOOTSTRAP_APPEAL_DELAY()
            )
        );
        vm.warp(startTime);

        bytes32 proposalId = _submitProposal("failed-consensus-appeal-events");
        _advanceToVoting(proposalId);
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        vm.warp(votingEndsAt);

        bytes32 eligibleVoterRootHash = keccak256("failed-appeal-eligible-voters");
        bytes32 voteWeightRootHash = keccak256("failed-appeal-vote-weights");
        bytes32 delegationRootHash = keccak256("failed-appeal-delegations");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalConsensusVoterEvidenceRecorded(
            proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
        );
        registry.recordConsensusVoterEvidence(
            proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
        );

        bytes32 failedTallyHash = keccak256("failed-appeal-consensus-tally");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalConsensusTallyRecorded(proposalId, 100, 59, 41, 0, failedTallyHash);
        registry.recordConsensusRejectionTally(proposalId, 100, 59, 41, 0, failedTallyHash);

        bytes32 rejectionReason = keccak256("failed-appeal-rejected");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            rejectionReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Rejected, rejectionReason
        );

        uint64 appealOpensAt = registry.proposalAppealOpensAt(proposalId);
        assertEq(appealOpensAt, votingEndsAt + registry.BOOTSTRAP_APPEAL_DELAY());
        assertEq(registry.proposalConsensusTallyHash(proposalId), failedTallyHash);
        assertFalse(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 100);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 100);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 59);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 41);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 0);

        bytes32 appealContentPackageHash = keccak256("failed-appeal-content-package");
        bytes32 appealEvidenceHash = keccak256("failed-appeal-evidence-report");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalAppealEvidenceRecorded(
            proposalId, appealContentPackageHash, appealEvidenceHash
        );
        registry.recordAppealEvidence(proposalId, appealContentPackageHash, appealEvidenceHash);

        assertTrue(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealContentPackageHash(proposalId), appealContentPackageHash);
        assertEq(registry.proposalAppealEvidenceHash(proposalId), appealEvidenceHash);

        vm.warp(appealOpensAt);
        bytes32 appealReason = keccak256("failed-appeal-accepted");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            Phase13GovernanceTypes_20260521.ProposalStatus.Appealed,
            appealReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Appealed, appealReason
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus appealedStatus, uint64 timelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(
            uint256(appealedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Appealed)
        );
        assertEq(timelockEndsAt, 0);
    }

    function testFuzzPhase13AppealRequiresRejectedProposal(uint8 sourceStatusSeed) public {
        bytes32 proposalId = _submitProposal("appeal-source-guard");
        Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus =
            _appealSourceStatus(sourceStatusSeed);
        _setReviewStatus(proposalId, sourceStatus);

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ProposalNotRejectedForAppeal.selector,
                sourceStatus
            )
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Appealed,
            keccak256("invalid-appeal-source")
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);

        bytes32 validAppealProposalId = _submitProposal("valid-appeal-source-guard");
        registry.markStatus(
            validAppealProposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            keccak256("rejected-before-appeal")
        );
        _warpToAppealOpen(validAppealProposalId);
        _recordAppealEvidence(validAppealProposalId, "valid-appeal-source-guard");
        registry.markStatus(
            validAppealProposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Appealed,
            keccak256("valid-appeal-evidence")
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus appealedStatus,) =
            _statusAndTimelock(validAppealProposalId);
        assertEq(
            uint256(appealedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Appealed)
        );
    }

    function testFuzzPhase13AppealRequiresRecordedEvidence() public {
        bytes32 proposalId = _submitProposal("appeal-evidence-guard");
        bytes32 appealContentPackageHash = keccak256("appeal-evidence-content-package");
        bytes32 appealEvidenceHash = keccak256("appeal-evidence-report");

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ProposalNotRejectedForAppealEvidence
                .selector,
                Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
            )
        );
        registry.recordAppealEvidence(proposalId, appealContentPackageHash, appealEvidenceHash);

        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            keccak256("appeal-evidence-rejection")
        );

        vm.expectRevert(
            Phase13GovernanceProposalRegistry_20260521.EmptyAppealContentPackageHash.selector
        );
        registry.recordAppealEvidence(proposalId, bytes32(0), appealEvidenceHash);

        vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.EmptyAppealEvidenceHash.selector);
        registry.recordAppealEvidence(proposalId, appealContentPackageHash, bytes32(0));

        _warpToAppealOpen(proposalId);
        vm.expectRevert(
            Phase13GovernanceProposalRegistry_20260521.AppealEvidenceNotRecorded.selector
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Appealed,
            keccak256("appeal-without-recorded-evidence")
        );

        registry.recordAppealEvidence(proposalId, appealContentPackageHash, appealEvidenceHash);
        assertTrue(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealContentPackageHash(proposalId), appealContentPackageHash);
        assertEq(registry.proposalAppealEvidenceHash(proposalId), appealEvidenceHash);
        assertEq(_contentPackageHash(proposalId), keccak256("appeal-evidence-guard:content"));

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.AppealEvidenceAlreadyRecorded.selector,
                appealEvidenceHash
            )
        );
        registry.recordAppealEvidence(
            proposalId,
            keccak256("replacement-appeal-content-package"),
            keccak256("replacement-appeal-evidence")
        );

        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Appealed,
            keccak256("appeal-with-recorded-evidence")
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus appealedStatus,) =
            _statusAndTimelock(proposalId);
        assertEq(
            uint256(appealedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Appealed)
        );
    }

    function testFuzzPhase13AppealEmitsAndPreservesRejectionEvidence(uint64 startTimeSeed)
        public
    {
        uint64 startTime = uint64(
            bound(
                uint256(startTimeSeed),
                1,
                type(uint64).max - registry.BOOTSTRAP_VOTING_PERIOD()
                    - registry.BOOTSTRAP_APPEAL_DELAY()
            )
        );
        vm.warp(startTime);

        bytes32 proposalId = _submitProposal("appeal-event-state");
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        _advanceToVoting(proposalId);
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        vm.warp(votingEndsAt);

        bytes32 eligibleVoterRootHash = keccak256("appeal-event-eligible-voters");
        bytes32 voteWeightRootHash = keccak256("appeal-event-vote-weights");
        bytes32 delegationRootHash = keccak256("appeal-event-delegations");
        registry.recordConsensusVoterEvidence(
            proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
        );
        bytes32 tallyHash = keccak256("appeal-event-failed-tally");
        registry.recordConsensusRejectionTally(proposalId, 100, 59, 41, 0, tallyHash);
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            keccak256("appeal-event-rejected")
        );

        uint64 appealOpensAt = registry.proposalAppealOpensAt(proposalId);
        bytes32 appealContentPackageHash = keccak256("appeal-event-content-package");
        bytes32 appealEvidenceHash = keccak256("appeal-event-evidence-report");
        registry.recordAppealEvidence(proposalId, appealContentPackageHash, appealEvidenceHash);
        vm.warp(appealOpensAt);

        bytes32 recordHashBeforeAppeal = _proposalRecordHash(proposalId);
        bytes32 appealReason = keccak256("appeal-event-appealed");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            Phase13GovernanceTypes_20260521.ProposalStatus.Appealed,
            appealReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Appealed, appealReason
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus appealedStatus, uint64 timelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(
            uint256(appealedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Appealed)
        );
        assertEq(timelockEndsAt, 0);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        assertTrue(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        assertEq(registry.proposalConsensusEligibleVoterRootHash(proposalId), eligibleVoterRootHash);
        assertEq(registry.proposalConsensusVoteWeightRootHash(proposalId), voteWeightRootHash);
        assertEq(registry.proposalConsensusDelegationRootHash(proposalId), delegationRootHash);
        assertFalse(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(registry.proposalConsensusTallyHash(proposalId), tallyHash);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 59);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 41);
        assertTrue(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealContentPackageHash(proposalId), appealContentPackageHash);
        assertEq(registry.proposalAppealEvidenceHash(proposalId), appealEvidenceHash);
        assertEq(registry.proposalAppealOpensAt(proposalId), appealOpensAt);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeAppeal);
    }

    function testFuzzInvalidAppealEvidenceDoesNotMutateAppealState(uint8 invalidEvidenceSeed)
        public
    {
        bytes32 proposalId = _submitProposal("appeal-evidence-atomicity");
        uint8 invalidEvidenceKind = uint8(bound(uint256(invalidEvidenceSeed), 0, 3));
        if (invalidEvidenceKind != 1) {
            registry.markStatus(
                proposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
                keccak256("appeal-atomicity-rejected")
            );
        }

        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);

        if (invalidEvidenceKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.recordAppealEvidence(
                proposalId,
                keccak256("atomic-unauthorized-appeal-content"),
                keccak256("atomic-unauthorized-appeal-evidence")
            );
        } else if (invalidEvidenceKind == 1) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ProposalNotRejectedForAppealEvidence
                        .selector,
                    Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
                )
            );
            registry.recordAppealEvidence(
                proposalId,
                keccak256("atomic-wrong-status-appeal-content"),
                keccak256("atomic-wrong-status-appeal-evidence")
            );
        } else if (invalidEvidenceKind == 2) {
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyAppealContentPackageHash.selector
            );
            registry.recordAppealEvidence(
                proposalId, bytes32(0), keccak256("atomic-empty-content-appeal-evidence")
            );
        } else {
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyAppealEvidenceHash.selector
            );
            registry.recordAppealEvidence(
                proposalId, keccak256("atomic-empty-evidence-appeal-content"), bytes32(0)
            );
        }

        assertFalse(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealContentPackageHash(proposalId), bytes32(0));
        assertEq(registry.proposalAppealEvidenceHash(proposalId), bytes32(0));
        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13AppealRecordsAndRequiresPlaceholderDelay(uint64 rejectionTimeSeed)
        public
    {
        uint64 rejectionTime = uint64(
            bound(
                uint256(rejectionTimeSeed), 1, type(uint64).max - registry.BOOTSTRAP_APPEAL_DELAY()
            )
        );
        vm.warp(rejectionTime);
        bytes32 proposalId = _submitProposal("appeal-delay-guard");
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            keccak256("appeal-delay-rejection")
        );

        uint64 appealOpensAt = registry.proposalAppealOpensAt(proposalId);
        assertEq(appealOpensAt, rejectionTime + registry.BOOTSTRAP_APPEAL_DELAY());

        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.AppealDelayNotElapsed.selector,
                uint64(block.timestamp),
                appealOpensAt
            )
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Appealed,
            keccak256("early-appeal-evidence")
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus afterEarlyStatus,
            uint64 afterEarlyTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(uint256(afterEarlyStatus), uint256(beforeStatus));
        assertEq(afterEarlyTimelockEndsAt, beforeTimelockEndsAt);

        vm.warp(appealOpensAt);
        vm.expectRevert(
            Phase13GovernanceProposalRegistry_20260521.AppealEvidenceNotRecorded.selector
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Appealed,
            keccak256("missing-delayed-appeal-evidence")
        );

        _recordAppealEvidence(proposalId, "appeal-delay-guard");
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Appealed,
            keccak256("delayed-appeal-evidence")
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus appealedStatus,
            uint64 finalTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(appealedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Appealed)
        );
        assertEq(finalTimelockEndsAt, 0);
    }

    function testFuzzPhase13RejectionRequiresReviewOrVotingSource(uint8 sourceStatusSeed) public {
        bytes32 proposalId;
        Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus;
        (proposalId, sourceStatus) = _blockedRejectionSource(sourceStatusSeed);

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ProposalNotRejectableFromStatus.selector,
                sourceStatus
            )
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            keccak256("invalid-rejection-source")
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13RejectionRecordsReasonedReviewTransition(uint8 sourceStatusSeed)
        public
    {
        bytes32 proposalId = _submitProposal("valid-rejection-source");
        Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus =
            _rejectableSourceStatus(sourceStatusSeed);
        _setReviewStatus(proposalId, sourceStatus);
        if (sourceStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Voting) {
            _warpToVotingClose(proposalId);
            _recordFailingConsensusTally(proposalId, "valid-voting-rejection-evidence-tally");
        }

        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            keccak256("valid-rejection-evidence")
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus rejectedStatus, uint64 timelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(
            uint256(rejectedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Rejected)
        );
        assertEq(timelockEndsAt, 0);
    }

    function testFuzzPhase13SubmittedRejectionEmitsAndPreservesSubmittedEvidence(uint64 startTimeSeed)
        public
    {
        uint64 appealDelay = registry.BOOTSTRAP_APPEAL_DELAY();
        uint64 startTime = uint64(bound(uint256(startTimeSeed), 1, type(uint64).max - appealDelay));
        vm.warp(startTime);

        string memory proposalSalt = "submitted-rejection-event-state";
        bytes32 proposalId = _submitProposal(proposalSalt);
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 validationReportHash = keccak256(abi.encodePacked(proposalSalt, ":validation"));
        bytes32 riskReportHash = keccak256(abi.encodePacked(proposalSalt, ":risk"));
        bytes32 rolloutPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollout"));
        bytes32 rollbackPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollback"));
        bytes32 recordHashBeforeRejection = _proposalRecordHash(proposalId);

        bytes32 rejectionReason = keccak256("submitted-rejection-event-rejected");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Submitted,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            rejectionReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Rejected, rejectionReason
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus rejectedStatus,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 timelockEndsAt) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(rejectedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Rejected)
        );
        assertEq(votingStartsAt, 0);
        assertEq(votingEndsAt, 0);
        assertEq(timelockEndsAt, 0);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        _assertSubmittedProposalReviewHashes(
            proposalId,
            validationReportHash,
            riskReportHash,
            rolloutPlanHash,
            rollbackPlanHash
        );
        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 0);
        assertFalse(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        _assertConsensusTallyUnset(proposalId);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertFalse(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealOpensAt(proposalId), startTime + appealDelay);
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeRejection);
    }

    function testFuzzPhase13ValidatedRejectionEmitsAndPreservesValidationEvidence(uint64 startTimeSeed)
        public
    {
        uint64 appealDelay = registry.BOOTSTRAP_APPEAL_DELAY();
        uint64 startTime = uint64(bound(uint256(startTimeSeed), 1, type(uint64).max - appealDelay));
        vm.warp(startTime);

        string memory proposalSalt = "validated-rejection-event-state";
        bytes32 proposalId = _submitProposal(proposalSalt);
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 validationReportHash = keccak256(abi.encodePacked(proposalSalt, ":validation"));
        bytes32 riskReportHash = keccak256(abi.encodePacked(proposalSalt, ":risk"));
        bytes32 rolloutPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollout"));
        bytes32 rollbackPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollback"));
        _advanceToValidated(proposalId);
        bytes32 recordHashBeforeRejection = _proposalRecordHash(proposalId);

        bytes32 rejectionReason = keccak256("validated-rejection-event-rejected");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Validated,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            rejectionReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Rejected, rejectionReason
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus rejectedStatus,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 timelockEndsAt) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(rejectedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Rejected)
        );
        assertEq(votingStartsAt, 0);
        assertEq(votingEndsAt, 0);
        assertEq(timelockEndsAt, 0);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        _assertSubmittedProposalReviewHashes(
            proposalId,
            validationReportHash,
            riskReportHash,
            rolloutPlanHash,
            rollbackPlanHash
        );
        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 0);
        assertFalse(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        _assertConsensusTallyUnset(proposalId);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertFalse(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealOpensAt(proposalId), startTime + appealDelay);
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeRejection);
    }

    function testFuzzPhase13ReviewRejectionEmitsAndPreservesReviewEvidence(uint64 startTimeSeed)
        public
    {
        uint64 appealDelay = registry.BOOTSTRAP_APPEAL_DELAY();
        uint64 startTime = uint64(bound(uint256(startTimeSeed), 1, type(uint64).max - appealDelay));
        vm.warp(startTime);

        string memory proposalSalt = "review-rejection-event-state";
        bytes32 proposalId = _submitProposal(proposalSalt);
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 validationReportHash = keccak256(abi.encodePacked(proposalSalt, ":validation"));
        bytes32 riskReportHash = keccak256(abi.encodePacked(proposalSalt, ":risk"));
        bytes32 rolloutPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollout"));
        bytes32 rollbackPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollback"));
        _advanceToReview(proposalId);

        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        uint8 balanceKind = registry.REVIEW_KIND_BALANCE();
        bytes32 securityAttestationHash = keccak256("review-rejection-security-attestation");
        bytes32 balanceAttestationHash = keccak256("review-rejection-balance-attestation");
        registry.recordReviewAttestation(
            proposalId, REVIEWER_A, securityKind, contentPackageHash, securityAttestationHash
        );
        registry.recordReviewAttestation(
            proposalId, REVIEWER_B, balanceKind, contentPackageHash, balanceAttestationHash
        );

        bytes32 recordHashBeforeRejection = _proposalRecordHash(proposalId);
        bytes32 rejectionReason = keccak256("review-rejection-event-rejected");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Review,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            rejectionReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Rejected, rejectionReason
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus rejectedStatus,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 timelockEndsAt) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(rejectedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Rejected)
        );
        assertEq(votingStartsAt, 0);
        assertEq(votingEndsAt, 0);
        assertEq(timelockEndsAt, 0);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        _assertSubmittedProposalReviewHashes(
            proposalId,
            validationReportHash,
            riskReportHash,
            rolloutPlanHash,
            rollbackPlanHash
        );
        assertEq(registry.proposalReviewAttestationCount(proposalId), 2);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 2);
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_A));
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_B));
        assertTrue(
            registry.proposalReviewAttestationHashUsed(proposalId, securityAttestationHash)
        );
        assertTrue(
            registry.proposalReviewAttestationHashUsed(proposalId, balanceAttestationHash)
        );
        assertTrue(registry.proposalReviewAttestationKindUsed(proposalId, securityKind));
        assertTrue(registry.proposalReviewAttestationKindUsed(proposalId, balanceKind));
        assertFalse(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        _assertConsensusTallyUnset(proposalId);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertFalse(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealOpensAt(proposalId), startTime + appealDelay);
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeRejection);
    }

    function testFuzzPhase13PreApprovalLifecycleRequiresOrderedSource(uint8 transitionSeed) public {
        bytes32 proposalId = _submitProposal("pre-approval-source-guard");
        Phase13GovernanceTypes_20260521.ProposalStatus invalidSourceStatus;
        Phase13GovernanceTypes_20260521.ProposalStatus targetStatus;
        (invalidSourceStatus, targetStatus) = _invalidPreApprovalTransition(transitionSeed);
        _setReviewStatus(proposalId, invalidSourceStatus);

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.InvalidPreApprovalLifecycleTransition
                .selector,
                targetStatus,
                invalidSourceStatus
            )
        );
        registry.markStatus(proposalId, targetStatus, keccak256("invalid-pre-approval-source"));

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzInvalidStatusTransitionDoesNotMutateLifecycleSideEffects(uint8 transitionSeed)
        public
    {
        bytes32 proposalId = _submitProposal("lifecycle-side-effect-atomicity");
        uint8 transitionKind = uint8(bound(uint256(transitionSeed), 0, 5));
        Phase13GovernanceTypes_20260521.ProposalStatus targetStatus;

        if (transitionKind == 0) {
            targetStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked;
        } else if (transitionKind == 1) {
            Phase13GovernanceTypes_20260521.ProposalStatus invalidSourceStatus;
            (invalidSourceStatus, targetStatus) = _invalidPreApprovalTransition(transitionSeed);
            _setReviewStatus(proposalId, invalidSourceStatus);
        } else if (transitionKind == 2) {
            targetStatus = _preApprovalTargetStatus(transitionSeed);
            _setPreApprovalSourceForTarget(proposalId, targetStatus);
        } else if (transitionKind == 3) {
            targetStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Voting;
            _advanceToReview(proposalId);
        } else {
            targetStatus = transitionKind == 4
                ? Phase13GovernanceTypes_20260521.ProposalStatus.Approved
                : Phase13GovernanceTypes_20260521.ProposalStatus.Rejected;
            _advanceToVoting(proposalId);
        }

        (
            Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus,
            uint64 beforeVotingStartsAt,
            uint64 beforeVotingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 beforeTimelockEndsAt) = _statusAndTimelock(proposalId);
        uint64 beforeAppealOpensAt = registry.proposalAppealOpensAt(proposalId);

        if (transitionKind == 0) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ProtectedLifecycleStatus.selector,
                    targetStatus
                )
            );
            registry.markStatus(proposalId, targetStatus, keccak256("protected-side-effect-block"));
        } else if (transitionKind == 1) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.InvalidPreApprovalLifecycleTransition
                        .selector,
                    targetStatus,
                    beforeStatus
                )
            );
            registry.markStatus(proposalId, targetStatus, keccak256("invalid-side-effect-source"));
        } else if (transitionKind == 2) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.EmptyStatusReasonHash.selector,
                    targetStatus
                )
            );
            registry.markStatus(proposalId, targetStatus, bytes32(0));
        } else if (transitionKind == 3) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.InsufficientReviewAttestations
                    .selector,
                    uint64(0),
                    registry.BOOTSTRAP_MIN_REVIEW_ATTESTATIONS()
                )
            );
            registry.markStatus(
                proposalId, targetStatus, keccak256("insufficient-side-effect-review")
            );
        } else if (transitionKind == 4) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.VotingPeriodNotClosed.selector,
                    uint64(block.timestamp),
                    beforeVotingEndsAt
                )
            );
            registry.markStatus(proposalId, targetStatus, keccak256("early-side-effect-vote"));
        } else {
            _warpToVotingClose(proposalId);
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.ConsensusTallyRequiredForVotingRejection
                    .selector
            );
            registry.markStatus(
                proposalId, targetStatus, keccak256("missing-side-effect-rejection-tally")
            );
        }

        (
            Phase13GovernanceTypes_20260521.ProposalStatus afterStatus,
            uint64 afterVotingStartsAt,
            uint64 afterVotingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 afterTimelockEndsAt) = _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterVotingStartsAt, beforeVotingStartsAt);
        assertEq(afterVotingEndsAt, beforeVotingEndsAt);
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
        assertEq(registry.proposalAppealOpensAt(proposalId), beforeAppealOpensAt);
    }

    function testFuzzPhase13ReviewAttestationRequiresReviewStatus(uint8 sourceStatusSeed) public {
        bytes32 proposalId = _submitProposal("review-attestation-status-guard");
        Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus =
            _reviewAttestationBlockedSourceStatus(sourceStatusSeed);
        _setReviewStatus(proposalId, sourceStatus);
        uint64 beforeAttestationCount = registry.proposalReviewAttestationCount(proposalId);
        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ProposalNotInReviewForAttestation
                .selector,
                sourceStatus
            )
        );
        registry.recordReviewAttestation(
            proposalId,
            REVIEWER_A,
            securityKind,
            contentPackageHash,
            keccak256("wrong-status-review-attestation")
        );

        assertEq(registry.proposalReviewAttestationCount(proposalId), beforeAttestationCount);
    }

    function testFuzzPhase13ReviewAttestationRequiresEvidenceHash() public {
        bytes32 proposalId = _submitProposal("review-attestation-evidence-guard");
        _advanceToReview(proposalId);
        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        vm.expectRevert(
            Phase13GovernanceProposalRegistry_20260521.EmptyReviewAttestationHash.selector
        );
        registry.recordReviewAttestation(
            proposalId, REVIEWER_A, securityKind, contentPackageHash, bytes32(0)
        );

        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);
    }

    function testFuzzPhase13ReviewAttestationRequiresMatchingContentPackageHash() public {
        bytes32 proposalId = _submitProposal("review-attestation-content-hash-guard");
        _advanceToReview(proposalId);
        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 wrongContentPackageHash = keccak256("wrong-reviewed-content-package");

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ReviewAttestationContentPackageMismatch
                .selector,
                wrongContentPackageHash,
                contentPackageHash
            )
        );
        registry.recordReviewAttestation(
            proposalId,
            REVIEWER_A,
            securityKind,
            wrongContentPackageHash,
            keccak256("content-mismatch-attestation")
        );

        assertFalse(
            registry.proposalReviewAttestationHashUsed(
                proposalId, keccak256("content-mismatch-attestation")
            )
        );
        assertFalse(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_A));
        assertFalse(registry.proposalReviewAttestationKindUsed(proposalId, securityKind));
        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 0);

        registry.recordReviewAttestation(
            proposalId,
            REVIEWER_A,
            securityKind,
            contentPackageHash,
            keccak256("content-matched-attestation")
        );

        assertTrue(
            registry.proposalReviewAttestationHashUsed(
                proposalId, keccak256("content-matched-attestation")
            )
        );
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_A));
        assertTrue(registry.proposalReviewAttestationKindUsed(proposalId, securityKind));
        assertEq(registry.proposalReviewAttestationCount(proposalId), 1);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 1);
    }

    function testFuzzPhase13ReviewAttesterApprovalRequiresGovernanceAndReviewer() public {
        address unapprovedReviewer = address(0xC0FFEE + 2);

        vm.prank(ALICE);
        vm.expectRevert(UniverseAccess.NotGovernance.selector);
        registry.setBootstrapReviewAttester(unapprovedReviewer, true);

        vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.EmptyReviewAttester.selector);
        registry.setBootstrapReviewAttester(address(0), true);

        assertFalse(registry.bootstrapReviewAttesterApproved(unapprovedReviewer));
        registry.setBootstrapReviewAttester(unapprovedReviewer, true);
        assertTrue(registry.bootstrapReviewAttesterApproved(unapprovedReviewer));
        registry.setBootstrapReviewAttester(unapprovedReviewer, false);
        assertFalse(registry.bootstrapReviewAttesterApproved(unapprovedReviewer));
    }

    function testFuzzPhase13ReviewAttestationRequiresReviewer() public {
        bytes32 proposalId = _submitProposal("review-attestation-reviewer-guard");
        _advanceToReview(proposalId);
        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.EmptyReviewAttester.selector);
        registry.recordReviewAttestation(
            proposalId,
            address(0),
            securityKind,
            contentPackageHash,
            keccak256("missing-reviewer-attestation")
        );

        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);
    }

    function testFuzzPhase13ReviewAttestationRequiresApprovedReviewer() public {
        bytes32 proposalId = _submitProposal("review-attestation-approval-guard");
        _advanceToReview(proposalId);
        address unapprovedReviewer = address(0xC0FFEE + 3);
        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ReviewAttesterNotApproved.selector,
                unapprovedReviewer
            )
        );
        registry.recordReviewAttestation(
            proposalId,
            unapprovedReviewer,
            securityKind,
            contentPackageHash,
            keccak256("unapproved-reviewer-attestation")
        );

        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);

        registry.setBootstrapReviewAttester(unapprovedReviewer, true);
        registry.recordReviewAttestation(
            proposalId,
            unapprovedReviewer,
            securityKind,
            contentPackageHash,
            keccak256("approved-reviewer-attestation")
        );

        assertTrue(registry.proposalReviewAttesterUsed(proposalId, unapprovedReviewer));
        assertEq(registry.proposalReviewAttestationCount(proposalId), 1);
    }

    function testFuzzPhase13ReviewAttestationEmitsAndPersistsEvidence(uint64 startTimeSeed)
        public
    {
        uint64 startTime = uint64(bound(uint256(startTimeSeed), 1, type(uint64).max));
        vm.warp(startTime);

        string memory proposalSalt = "review-attestation-event-state";
        bytes32 proposalId = _submitProposal(proposalSalt);
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 validationReportHash = keccak256(abi.encodePacked(proposalSalt, ":validation"));
        bytes32 riskReportHash = keccak256(abi.encodePacked(proposalSalt, ":risk"));
        bytes32 rolloutPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollout"));
        bytes32 rollbackPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollback"));
        _advanceToReview(proposalId);
        bytes32 recordHashBeforeReviewAttestation = _proposalRecordHash(proposalId);

        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        bytes32 attestationHash = keccak256("review-attestation-event-evidence");
        vm.expectEmit(true, true, true, true, address(registry));
        emit ProposalReviewAttested(
            proposalId, REVIEWER_A, securityKind, contentPackageHash, 1, attestationHash
        );
        registry.recordReviewAttestation(
            proposalId, REVIEWER_A, securityKind, contentPackageHash, attestationHash
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus reviewStatus,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 timelockEndsAt) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(reviewStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Review)
        );
        assertEq(votingStartsAt, 0);
        assertEq(votingEndsAt, 0);
        assertEq(timelockEndsAt, 0);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        _assertSubmittedProposalReviewHashes(
            proposalId,
            validationReportHash,
            riskReportHash,
            rolloutPlanHash,
            rollbackPlanHash
        );
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_A));
        assertTrue(registry.proposalReviewAttestationHashUsed(proposalId, attestationHash));
        assertTrue(registry.proposalReviewAttestationKindUsed(proposalId, securityKind));
        assertEq(registry.proposalReviewAttestationCount(proposalId), 1);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 1);
        assertFalse(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        _assertConsensusTallyUnset(proposalId);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertFalse(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
        assertEq(_proposalRecordHash(proposalId), recordHashBeforeReviewAttestation);
    }

    function testFuzzPhase13ReviewAttesterApprovalEmitsRevokesAndBlocksEvidence() public {
        address reviewer = address(0xC0FFEE + 4);
        bytes32 proposalId = _submitProposal("review-attester-revocation-events");
        _advanceToReview(proposalId);
        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        vm.expectEmit(true, false, false, true, address(registry));
        emit BootstrapReviewAttesterSet(reviewer, true);
        registry.setBootstrapReviewAttester(reviewer, true);
        assertTrue(registry.bootstrapReviewAttesterApproved(reviewer));

        bytes32 firstAttestationHash = keccak256("review-attester-revocation-first");
        vm.expectEmit(true, true, true, true, address(registry));
        emit ProposalReviewAttested(
            proposalId, reviewer, securityKind, contentPackageHash, 1, firstAttestationHash
        );
        registry.recordReviewAttestation(
            proposalId, reviewer, securityKind, contentPackageHash, firstAttestationHash
        );
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, reviewer));
        assertTrue(registry.proposalReviewAttestationHashUsed(proposalId, firstAttestationHash));
        assertEq(registry.proposalReviewAttestationCount(proposalId), 1);

        vm.expectEmit(true, false, false, true, address(registry));
        emit BootstrapReviewAttesterSet(reviewer, false);
        registry.setBootstrapReviewAttester(reviewer, false);
        assertFalse(registry.bootstrapReviewAttesterApproved(reviewer));

        bytes32 revokedProposalId = _submitProposal("review-attester-revoked-proposal");
        _advanceToReview(revokedProposalId);
        bytes32 revokedContentPackageHash = _contentPackageHash(revokedProposalId);
        bytes32 revokedAttestationHash = keccak256("review-attester-revoked-attestation");
        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ReviewAttesterNotApproved.selector,
                reviewer
            )
        );
        registry.recordReviewAttestation(
            revokedProposalId,
            reviewer,
            securityKind,
            revokedContentPackageHash,
            revokedAttestationHash
        );

        assertFalse(registry.proposalReviewAttesterUsed(revokedProposalId, reviewer));
        assertFalse(
            registry.proposalReviewAttestationHashUsed(revokedProposalId, revokedAttestationHash)
        );
        assertEq(registry.proposalReviewAttestationCount(revokedProposalId), 0);
    }

    function testFuzzPhase13ReviewAttestationDeduplicatesEvidenceHash() public {
        bytes32 proposalId = _submitProposal("review-attestation-dedup-guard");
        _advanceToReview(proposalId);
        bytes32 attestationHash = keccak256("duplicate-review-attestation");
        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        uint8 balanceKind = registry.REVIEW_KIND_BALANCE();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        registry.recordReviewAttestation(
            proposalId, REVIEWER_A, securityKind, contentPackageHash, attestationHash
        );
        assertTrue(registry.proposalReviewAttestationHashUsed(proposalId, attestationHash));
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_A));
        assertTrue(registry.proposalReviewAttestationKindUsed(proposalId, securityKind));
        assertEq(registry.proposalReviewAttestationCount(proposalId), 1);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 1);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.DuplicateReviewAttestationHash.selector,
                attestationHash
            )
        );
        registry.recordReviewAttestation(
            proposalId, REVIEWER_B, balanceKind, contentPackageHash, attestationHash
        );

        assertEq(registry.proposalReviewAttestationCount(proposalId), 1);

        bytes32 otherProposalId = _submitProposal("review-attestation-dedup-other-proposal");
        _advanceToReview(otherProposalId);
        bytes32 otherContentPackageHash = _contentPackageHash(otherProposalId);
        registry.recordReviewAttestation(
            otherProposalId, REVIEWER_A, securityKind, otherContentPackageHash, attestationHash
        );
        assertTrue(registry.proposalReviewAttestationHashUsed(otherProposalId, attestationHash));
        assertTrue(registry.proposalReviewAttesterUsed(otherProposalId, REVIEWER_A));
        assertTrue(registry.proposalReviewAttestationKindUsed(otherProposalId, securityKind));
        assertEq(registry.proposalReviewAttestationCount(otherProposalId), 1);
        assertEq(registry.proposalReviewAttestationKindCount(otherProposalId), 1);
    }

    function testFuzzPhase13ReviewAttestationDeduplicatesReviewer() public {
        bytes32 proposalId = _submitProposal("review-attestation-reviewer-dedup-guard");
        _advanceToReview(proposalId);
        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        uint8 balanceKind = registry.REVIEW_KIND_BALANCE();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        registry.recordReviewAttestation(
            proposalId,
            REVIEWER_A,
            securityKind,
            contentPackageHash,
            keccak256("reviewer-first-attestation")
        );
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_A));
        assertEq(registry.proposalReviewAttestationCount(proposalId), 1);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.DuplicateReviewAttester.selector,
                REVIEWER_A
            )
        );
        registry.recordReviewAttestation(
            proposalId,
            REVIEWER_A,
            balanceKind,
            contentPackageHash,
            keccak256("reviewer-second-attestation")
        );

        assertEq(registry.proposalReviewAttestationCount(proposalId), 1);
    }

    function testFuzzPhase13ReviewAttestationRequiresValidReviewKind(uint8 invalidKindSeed) public {
        bytes32 proposalId = _submitProposal("review-attestation-kind-guard");
        _advanceToReview(proposalId);
        uint8 invalidKind = invalidKindSeed % 2 == 0 ? 0 : registry.REVIEW_KIND_MODERATION() + 1;
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.InvalidReviewAttestationKind.selector,
                invalidKind
            )
        );
        registry.recordReviewAttestation(
            proposalId,
            REVIEWER_A,
            invalidKind,
            contentPackageHash,
            keccak256("invalid-review-kind-attestation")
        );

        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 0);
    }

    function testFuzzInvalidReviewAttestationDoesNotMutateReviewState(uint8 invalidReviewSeed)
        public
    {
        bytes32 proposalId = _submitProposal("review-attestation-atomicity");
        _advanceToReview(proposalId);
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 attestationHash = keccak256("atomic-review-attestation");
        uint8 invalidReviewKind = uint8(bound(uint256(invalidReviewSeed), 0, 5));
        address reviewer = REVIEWER_A;
        uint8 reviewKind = registry.REVIEW_KIND_SECURITY();
        bytes32 reviewedContentPackageHash = contentPackageHash;

        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);

        if (invalidReviewKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
        } else if (invalidReviewKind == 1) {
            reviewer = address(0);
            vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.EmptyReviewAttester.selector);
        } else if (invalidReviewKind == 2) {
            reviewer = address(0xF00D);
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ReviewAttesterNotApproved.selector,
                    reviewer
                )
            );
        } else if (invalidReviewKind == 3) {
            reviewKind = registry.REVIEW_KIND_MODERATION() + 1;
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.InvalidReviewAttestationKind
                    .selector,
                    reviewKind
                )
            );
        } else if (invalidReviewKind == 4) {
            attestationHash = bytes32(0);
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyReviewAttestationHash.selector
            );
        } else {
            reviewedContentPackageHash = keccak256("atomic-review-content-mismatch");
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ReviewAttestationContentPackageMismatch
                        .selector,
                    reviewedContentPackageHash,
                    contentPackageHash
                )
            );
        }

        registry.recordReviewAttestation(
            proposalId, reviewer, reviewKind, reviewedContentPackageHash, attestationHash
        );

        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 0);
        assertFalse(
            registry.proposalReviewAttestationHashUsed(
                proposalId, keccak256("atomic-review-attestation")
            )
        );
        assertFalse(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_A));
        assertFalse(
            registry.proposalReviewAttestationKindUsed(proposalId, registry.REVIEW_KIND_SECURITY())
        );
        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13ReviewAttestationDeduplicatesReviewKind() public {
        bytes32 proposalId = _submitProposal("review-attestation-kind-dedup-guard");
        _advanceToReview(proposalId);
        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        registry.recordReviewAttestation(
            proposalId,
            REVIEWER_A,
            securityKind,
            contentPackageHash,
            keccak256("kind-first-attestation")
        );
        assertTrue(registry.proposalReviewAttestationKindUsed(proposalId, securityKind));
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 1);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.DuplicateReviewAttestationKind.selector,
                securityKind
            )
        );
        registry.recordReviewAttestation(
            proposalId,
            REVIEWER_B,
            securityKind,
            contentPackageHash,
            keccak256("kind-second-attestation")
        );

        assertEq(registry.proposalReviewAttestationCount(proposalId), 1);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 1);
    }

    function testFuzzPhase13VotingRequiresMinimumReviewAttestations(uint8 attestationSeed) public {
        bytes32 proposalId = _submitProposal("review-attestation-voting-guard");
        _advanceToReview(proposalId);
        uint8 attestationCount = uint8(bound(uint256(attestationSeed), 0, 1));
        _recordReviewAttestations(proposalId, attestationCount, "insufficient-review-attestation");

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.InsufficientReviewAttestations.selector,
                uint64(attestationCount),
                registry.BOOTSTRAP_MIN_REVIEW_ATTESTATIONS()
            )
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
            keccak256("voting-before-approval")
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus afterBlockedStatus,
            uint64 afterBlockedTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(uint256(afterBlockedStatus), uint256(beforeStatus));
        assertEq(afterBlockedTimelockEndsAt, beforeTimelockEndsAt);

        _recordReviewAttestations(
            proposalId,
            registry.BOOTSTRAP_MIN_REVIEW_ATTESTATIONS() - attestationCount,
            "sufficient-review-attestation"
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
            keccak256("voting-before-approval")
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus votingStatus,,) =
            _statusAndVotingWindow(proposalId);
        assertEq(
            uint256(votingStatus), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Voting)
        );
        assertEq(
            registry.proposalReviewAttestationCount(proposalId),
            registry.BOOTSTRAP_MIN_REVIEW_ATTESTATIONS()
        );
    }

    function testFuzzPhase13PreApprovalLifecycleRequiresReasonHash(uint8 targetStatusSeed) public {
        bytes32 proposalId = _submitProposal("pre-approval-reason-guard");
        Phase13GovernanceTypes_20260521.ProposalStatus targetStatus =
            _preApprovalTargetStatus(targetStatusSeed);
        _setPreApprovalSourceForTarget(proposalId, targetStatus);

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.EmptyStatusReasonHash.selector,
                targetStatus
            )
        );
        registry.markStatus(proposalId, targetStatus, bytes32(0));

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13ApprovalRequiresVotingProposal(uint8 sourceStatusSeed) public {
        bytes32 proposalId = _submitProposal("approval-source-guard");
        Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus =
            _approvalSourceStatus(sourceStatusSeed);
        _setReviewStatus(proposalId, sourceStatus);

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ProposalNotVotingForApproval.selector,
                sourceStatus
            )
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Approved,
            keccak256("invalid-approval-source")
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13ValidationEmitsAndPreservesSubmittedEvidence(uint64 startTimeSeed)
        public
    {
        uint64 startTime = uint64(bound(uint256(startTimeSeed), 1, type(uint64).max));
        vm.warp(startTime);

        string memory proposalSalt = "validation-event-state";
        bytes32 proposalId = _submitProposal(proposalSalt);
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 validationReportHash = keccak256(abi.encodePacked(proposalSalt, ":validation"));
        bytes32 riskReportHash = keccak256(abi.encodePacked(proposalSalt, ":risk"));
        bytes32 rolloutPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollout"));
        bytes32 rollbackPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollback"));
        bytes32 recordHashBeforeValidation = _proposalRecordHash(proposalId);

        bytes32 validatedReason = keccak256("validation-event-validated");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Submitted,
            Phase13GovernanceTypes_20260521.ProposalStatus.Validated,
            validatedReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Validated, validatedReason
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus validatedStatus,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 timelockEndsAt) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(validatedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Validated)
        );
        assertEq(votingStartsAt, 0);
        assertEq(votingEndsAt, 0);
        assertEq(timelockEndsAt, 0);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        _assertSubmittedProposalReviewHashes(
            proposalId,
            validationReportHash,
            riskReportHash,
            rolloutPlanHash,
            rollbackPlanHash
        );
        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 0);
        assertFalse(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        _assertConsensusTallyUnset(proposalId);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertFalse(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeValidation);
    }

    function testFuzzPhase13ValidatedReviewEmitsAndPreservesValidationEvidence(uint64 startTimeSeed)
        public
    {
        uint64 startTime = uint64(bound(uint256(startTimeSeed), 1, type(uint64).max));
        vm.warp(startTime);

        string memory proposalSalt = "validated-review-event-state";
        bytes32 proposalId = _submitProposal(proposalSalt);
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 validationReportHash = keccak256(abi.encodePacked(proposalSalt, ":validation"));
        bytes32 riskReportHash = keccak256(abi.encodePacked(proposalSalt, ":risk"));
        bytes32 rolloutPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollout"));
        bytes32 rollbackPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollback"));
        _advanceToValidated(proposalId);
        bytes32 recordHashBeforeReview = _proposalRecordHash(proposalId);

        bytes32 reviewReason = keccak256("validated-review-event-review");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Validated,
            Phase13GovernanceTypes_20260521.ProposalStatus.Review,
            reviewReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Review, reviewReason
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus reviewStatus,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 timelockEndsAt) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(reviewStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Review)
        );
        assertEq(votingStartsAt, 0);
        assertEq(votingEndsAt, 0);
        assertEq(timelockEndsAt, 0);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        _assertSubmittedProposalReviewHashes(
            proposalId,
            validationReportHash,
            riskReportHash,
            rolloutPlanHash,
            rollbackPlanHash
        );
        assertEq(registry.proposalReviewAttestationCount(proposalId), 0);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 0);
        assertFalse(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        _assertConsensusTallyUnset(proposalId);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertFalse(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeReview);
    }

    function testFuzzPhase13VotingWindowRecordsPlaceholderPeriod(uint64 startTimeSeed) public {
        uint64 startTime = uint64(
            bound(uint256(startTimeSeed), 1, type(uint64).max - registry.BOOTSTRAP_VOTING_PERIOD())
        );
        vm.warp(startTime);
        bytes32 proposalId = _submitProposal("voting-window-record");

        _advanceToVoting(proposalId);

        (
            Phase13GovernanceTypes_20260521.ProposalStatus status,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        assertEq(uint256(status), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Voting));
        assertEq(votingStartsAt, startTime);
        assertEq(votingEndsAt, startTime + registry.BOOTSTRAP_VOTING_PERIOD());
    }

    function testFuzzPhase13ReviewVotingEmitsAndPreservesReviewEvidence(uint64 startTimeSeed)
        public
    {
        uint64 votingPeriod = registry.BOOTSTRAP_VOTING_PERIOD();
        uint64 startTime = uint64(bound(uint256(startTimeSeed), 1, type(uint64).max - votingPeriod));
        vm.warp(startTime);

        string memory proposalSalt = "review-voting-event-state";
        bytes32 proposalId = _submitProposal(proposalSalt);
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 validationReportHash = keccak256(abi.encodePacked(proposalSalt, ":validation"));
        bytes32 riskReportHash = keccak256(abi.encodePacked(proposalSalt, ":risk"));
        bytes32 rolloutPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollout"));
        bytes32 rollbackPlanHash = keccak256(abi.encodePacked(proposalSalt, ":rollback"));
        _advanceToReview(proposalId);

        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        uint8 balanceKind = registry.REVIEW_KIND_BALANCE();
        bytes32 securityAttestationHash = keccak256("review-voting-security-attestation");
        bytes32 balanceAttestationHash = keccak256("review-voting-balance-attestation");
        registry.recordReviewAttestation(
            proposalId, REVIEWER_A, securityKind, contentPackageHash, securityAttestationHash
        );
        registry.recordReviewAttestation(
            proposalId, REVIEWER_B, balanceKind, contentPackageHash, balanceAttestationHash
        );

        bytes32 recordHashBeforeVoting = _proposalRecordHash(proposalId);
        bytes32 votingReason = keccak256("review-voting-event-voting");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Review,
            Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
            votingReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Voting, votingReason
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus votingStatus,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 timelockEndsAt) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(votingStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Voting)
        );
        assertEq(votingStartsAt, startTime);
        assertEq(votingEndsAt, startTime + votingPeriod);
        assertEq(timelockEndsAt, 0);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        _assertSubmittedProposalReviewHashes(
            proposalId,
            validationReportHash,
            riskReportHash,
            rolloutPlanHash,
            rollbackPlanHash
        );
        assertEq(registry.proposalReviewAttestationCount(proposalId), 2);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 2);
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_A));
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_B));
        assertTrue(
            registry.proposalReviewAttestationHashUsed(proposalId, securityAttestationHash)
        );
        assertTrue(
            registry.proposalReviewAttestationHashUsed(proposalId, balanceAttestationHash)
        );
        assertTrue(registry.proposalReviewAttestationKindUsed(proposalId, securityKind));
        assertTrue(registry.proposalReviewAttestationKindUsed(proposalId, balanceKind));
        assertFalse(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        _assertConsensusTallyUnset(proposalId);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertFalse(registry.proposalAppealEvidenceRecorded(proposalId));
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeVoting);
    }

    function testFuzzPhase13SuccessfulActivationLifecycleEmitsAndPersistsEvidence(
        uint64 startTimeSeed,
        uint64 delaySeed
    )
        public
    {
        uint64 startTime = uint64(
            bound(
                uint256(startTimeSeed),
                1,
                type(uint64).max - registry.BOOTSTRAP_VOTING_PERIOD() - 30 days
            )
        );
        uint64 delay =
            uint64(bound(uint256(delaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days));
        vm.warp(startTime);

        bytes32 proposalId = _submitProposal("successful-lifecycle-events");
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        bytes32 validatedReason = keccak256("successful-lifecycle-validated");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Submitted,
            Phase13GovernanceTypes_20260521.ProposalStatus.Validated,
            validatedReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Validated, validatedReason
        );

        bytes32 reviewReason = keccak256("successful-lifecycle-review");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Validated,
            Phase13GovernanceTypes_20260521.ProposalStatus.Review,
            reviewReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Review, reviewReason
        );

        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        uint8 balanceKind = registry.REVIEW_KIND_BALANCE();
        bytes32 securityAttestationHash = keccak256("successful-lifecycle-security-review");
        bytes32 balanceAttestationHash = keccak256("successful-lifecycle-balance-review");
        vm.expectEmit(true, true, true, true, address(registry));
        emit ProposalReviewAttested(
            proposalId, REVIEWER_A, securityKind, contentPackageHash, 1, securityAttestationHash
        );
        registry.recordReviewAttestation(
            proposalId, REVIEWER_A, securityKind, contentPackageHash, securityAttestationHash
        );
        vm.expectEmit(true, true, true, true, address(registry));
        emit ProposalReviewAttested(
            proposalId, REVIEWER_B, balanceKind, contentPackageHash, 2, balanceAttestationHash
        );
        registry.recordReviewAttestation(
            proposalId, REVIEWER_B, balanceKind, contentPackageHash, balanceAttestationHash
        );

        bytes32 votingReason = keccak256("successful-lifecycle-voting");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Review,
            Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
            votingReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Voting, votingReason
        );
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        vm.warp(votingEndsAt);

        bytes32 eligibleVoterRootHash = keccak256("successful-lifecycle-eligible-voters");
        bytes32 voteWeightRootHash = keccak256("successful-lifecycle-vote-weights");
        bytes32 delegationRootHash = keccak256("successful-lifecycle-delegations");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalConsensusVoterEvidenceRecorded(
            proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
        );
        registry.recordConsensusVoterEvidence(
            proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
        );

        bytes32 tallyHash = keccak256("successful-lifecycle-consensus-tally");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalConsensusTallyRecorded(proposalId, 100, 60, 30, 10, tallyHash);
        registry.recordConsensusTally(proposalId, 100, 60, 30, 10, tallyHash);

        bytes32 approvedReason = keccak256("successful-lifecycle-approved");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
            Phase13GovernanceTypes_20260521.ProposalStatus.Approved,
            approvedReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Approved, approvedReason
        );

        uint64 timelockEndsAt = uint64(block.timestamp) + delay;
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Approved,
            Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked,
            bytes32(0)
        );
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalTimelockScheduled(proposalId, timelockEndsAt);
        registry.scheduleTimelock(proposalId, timelockEndsAt);

        bytes32 schemaSupportHash = keccak256("successful-lifecycle-schema-support");
        bytes32 indexerClientSyncHash = keccak256("successful-lifecycle-indexer-client-sync");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalActivationReadinessRecorded(
            proposalId, contentPackageHash, schemaSupportHash, indexerClientSyncHash
        );
        registry.recordActivationReadiness(
            proposalId, contentPackageHash, schemaSupportHash, indexerClientSyncHash
        );

        vm.warp(timelockEndsAt);
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked,
            Phase13GovernanceTypes_20260521.ProposalStatus.Active,
            bytes32(0)
        );
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalActivated(proposalId, contentPackageHash);
        registry.activate(proposalId);

        (Phase13GovernanceTypes_20260521.ProposalStatus status, uint64 storedTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(status), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Active));
        assertEq(storedTimelockEndsAt, timelockEndsAt);
        assertEq(registry.proposalReviewAttestationCount(proposalId), 2);
        assertEq(registry.proposalReviewAttestationKindCount(proposalId), 2);
        assertTrue(registry.proposalReviewAttestationHashUsed(proposalId, securityAttestationHash));
        assertTrue(registry.proposalReviewAttestationHashUsed(proposalId, balanceAttestationHash));
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_A));
        assertTrue(registry.proposalReviewAttesterUsed(proposalId, REVIEWER_B));
        assertEq(registry.proposalConsensusEligibleVoterRootHash(proposalId), eligibleVoterRootHash);
        assertEq(registry.proposalConsensusVoteWeightRootHash(proposalId), voteWeightRootHash);
        assertEq(registry.proposalConsensusDelegationRootHash(proposalId), delegationRootHash);
        assertTrue(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        assertEq(registry.proposalConsensusTallyHash(proposalId), tallyHash);
        assertTrue(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(registry.proposalActivationReadinessContentHash(proposalId), contentPackageHash);
        assertEq(registry.proposalActivationSchemaSupportHash(proposalId), schemaSupportHash);
        assertEq(
            registry.proposalActivationIndexerClientSyncHash(proposalId), indexerClientSyncHash
        );
        assertTrue(registry.proposalActivationReadinessRecorded(proposalId));
    }

    function testFuzzPhase13VotingDecisionRequiresClosedWindow(uint8 decisionSeed) public {
        bytes32 proposalId = _submitProposal("voting-window-decision");
        _advanceToVoting(proposalId);
        Phase13GovernanceTypes_20260521.ProposalStatus targetStatus = decisionSeed % 2 == 0
            ? Phase13GovernanceTypes_20260521.ProposalStatus.Approved
            : Phase13GovernanceTypes_20260521.ProposalStatus.Rejected;
        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.VotingPeriodNotClosed.selector,
                uint64(block.timestamp),
                votingEndsAt
            )
        );
        registry.markStatus(proposalId, targetStatus, keccak256("early-voting-decision"));

        (
            Phase13GovernanceTypes_20260521.ProposalStatus afterEarlyStatus,
            uint64 afterEarlyTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(uint256(afterEarlyStatus), uint256(beforeStatus));
        assertEq(afterEarlyTimelockEndsAt, beforeTimelockEndsAt);

        vm.warp(votingEndsAt);
        if (targetStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Approved) {
            _recordPassingConsensusTally(proposalId, "closed-voting-decision-tally");
        } else {
            _recordFailingConsensusTally(proposalId, "closed-voting-rejection-tally");
        }
        registry.markStatus(proposalId, targetStatus, keccak256("closed-voting-decision"));

        (Phase13GovernanceTypes_20260521.ProposalStatus finalStatus, uint64 finalTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(finalStatus), uint256(targetStatus));
        assertEq(finalTimelockEndsAt, 0);
    }

    function testFuzzPhase13ConsensusTallyRequiresVotingClosedAndPassing(uint8 invalidTallySeed)
        public
    {
        bytes32 proposalId = _submitProposal("consensus-tally-guard");
        _advanceToVoting(proposalId);
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        uint8 invalidTallyKind = uint8(bound(uint256(invalidTallySeed), 0, 7));
        bytes32 beforeTallyHash = registry.proposalConsensusTallyHash(proposalId);

        if (invalidTallyKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.recordConsensusTally(
                proposalId, 100, 60, 30, 10, keccak256("unauthorized-consensus-tally")
            );
        } else if (invalidTallyKind == 1) {
            bytes32 submittedProposalId = _submitProposal("consensus-tally-wrong-status");
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ProposalNotVotingForConsensus
                    .selector,
                    Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
                )
            );
            registry.recordConsensusTally(
                submittedProposalId, 100, 60, 30, 10, keccak256("wrong-status-tally")
            );
            assertEq(registry.proposalConsensusTallyHash(submittedProposalId), bytes32(0));
        } else if (invalidTallyKind == 2) {
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyConsensusTallyHash.selector
            );
            registry.recordConsensusTally(proposalId, 100, 60, 30, 10, bytes32(0));
        } else if (invalidTallyKind == 3) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ConsensusTallyBeforeVotingClosed
                    .selector,
                    uint64(block.timestamp),
                    votingEndsAt
                )
            );
            registry.recordConsensusTally(
                proposalId, 100, 60, 30, 10, keccak256("early-consensus-tally")
            );
        } else {
            vm.warp(votingEndsAt);
            _recordConsensusVoterEvidence(proposalId, "invalid-consensus-tally-voter-evidence");
            if (invalidTallyKind == 4) {
                vm.expectRevert(
                    Phase13GovernanceProposalRegistry_20260521.ConsensusEligibleWeightZero.selector
                );
                registry.recordConsensusTally(
                    proposalId, 0, 0, 0, 0, keccak256("zero-eligible-consensus-tally")
                );
            } else if (invalidTallyKind == 5) {
                vm.expectRevert(
                    abi.encodeWithSelector(
                        Phase13GovernanceProposalRegistry_20260521.ConsensusParticipationExceedsEligible
                            .selector,
                        uint256(101),
                        uint256(100)
                    )
                );
                registry.recordConsensusTally(
                    proposalId, 100, 60, 30, 11, keccak256("excess-consensus-tally")
                );
            } else if (invalidTallyKind == 6) {
                vm.expectRevert(
                    abi.encodeWithSelector(
                        Phase13GovernanceProposalRegistry_20260521.ConsensusParticipationBelowQuorum
                            .selector,
                        uint256(9),
                        uint256(10)
                    )
                );
                registry.recordConsensusTally(
                    proposalId, 100, 5, 4, 0, keccak256("below-quorum-consensus-tally")
                );
            } else {
                vm.expectRevert(
                    abi.encodeWithSelector(
                        Phase13GovernanceProposalRegistry_20260521.ConsensusApprovalBelowThreshold
                        .selector,
                        uint256(59),
                        uint256(100),
                        uint256(60)
                    )
                );
                registry.recordConsensusTally(
                    proposalId, 100, 59, 41, 0, keccak256("below-threshold-consensus-tally")
                );
            }
        }

        assertEq(registry.proposalConsensusTallyHash(proposalId), beforeTallyHash);
        assertFalse(registry.proposalConsensusTallyPassed(proposalId));

        vm.warp(votingEndsAt);
        _recordPassingConsensusTally(proposalId, "valid-consensus-tally");
        assertTrue(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(
            registry.proposalConsensusTallyHash(proposalId), keccak256("valid-consensus-tally")
        );
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 100);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 100);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 60);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 30);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 10);
    }

    function testFuzzPhase13ConsensusTallyEmitsAndPersistsPassingWeights(uint64 startTimeSeed)
        public
    {
        uint64 startTime = uint64(bound(uint256(startTimeSeed), 1, type(uint64).max - 14 days));
        vm.warp(startTime);

        bytes32 proposalId = _submitProposal("consensus-tally-event-state");
        _advanceToVoting(proposalId);
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        vm.warp(votingEndsAt);
        _recordConsensusVoterEvidence(proposalId, "consensus-tally-event-voter-evidence");

        bytes32 tallyHash = keccak256("consensus-tally-event-passing-tally");
        bytes32 recordHashBeforeTally = _proposalRecordHash(proposalId);
        (Phase13GovernanceTypes_20260521.ProposalStatus statusBeforeTally,) =
            _statusAndTimelock(proposalId);

        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalConsensusTallyRecorded(proposalId, 100, 60, 30, 10, tallyHash);
        registry.recordConsensusTally(proposalId, 100, 60, 30, 10, tallyHash);

        assertTrue(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(registry.proposalConsensusTallyHash(proposalId), tallyHash);
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 100);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 100);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 60);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 30);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 10);
        assertEq(_proposalRecordHash(proposalId), recordHashBeforeTally);
        (Phase13GovernanceTypes_20260521.ProposalStatus statusAfterTally,) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(statusAfterTally), uint256(statusBeforeTally));
        assertTrue(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
    }

    function testFuzzPhase13ConsensusRejectionTallyEmitsAndPersistsFailedWeights(
        uint64 startTimeSeed
    ) public {
        uint64 startTime = uint64(bound(uint256(startTimeSeed), 1, type(uint64).max - 14 days));
        vm.warp(startTime);

        bytes32 proposalId = _submitProposal("consensus-rejection-tally-event-state");
        _advanceToVoting(proposalId);
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        vm.warp(votingEndsAt);
        _recordConsensusVoterEvidence(
            proposalId, "consensus-rejection-tally-event-voter-evidence"
        );

        bytes32 tallyHash = keccak256("consensus-rejection-tally-event-failed-tally");
        bytes32 recordHashBeforeTally = _proposalRecordHash(proposalId);
        (Phase13GovernanceTypes_20260521.ProposalStatus statusBeforeTally,) =
            _statusAndTimelock(proposalId);

        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalConsensusTallyRecorded(proposalId, 100, 59, 41, 0, tallyHash);
        registry.recordConsensusRejectionTally(proposalId, 100, 59, 41, 0, tallyHash);

        assertFalse(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(registry.proposalConsensusTallyHash(proposalId), tallyHash);
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 100);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 100);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 59);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 41);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 0);
        assertEq(_proposalRecordHash(proposalId), recordHashBeforeTally);
        (Phase13GovernanceTypes_20260521.ProposalStatus statusAfterTally,) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(statusAfterTally), uint256(statusBeforeTally));
        assertTrue(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ConsensusTallyAlreadyRecorded.selector,
                tallyHash
            )
        );
        registry.recordConsensusRejectionTally(
            proposalId,
            100,
            58,
            40,
            2,
            keccak256("consensus-rejection-tally-event-replacement")
        );

        assertFalse(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(registry.proposalConsensusTallyHash(proposalId), tallyHash);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 59);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 41);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 0);
    }

    function testFuzzInvalidConsensusTallyDoesNotMutateTallyState(uint8 invalidTallySeed) public {
        bytes32 proposalId = _submitProposal("consensus-tally-atomicity");
        _advanceToVoting(proposalId);
        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        uint8 invalidTallyKind = uint8(bound(uint256(invalidTallySeed), 0, 8));

        if (invalidTallyKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.recordConsensusTally(
                proposalId, 100, 60, 30, 10, keccak256("atomic-unauthorized-consensus-tally")
            );
        } else if (invalidTallyKind == 1) {
            bytes32 submittedProposalId = _submitProposal("consensus-tally-atomic-wrong-status");
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ProposalNotVotingForConsensus
                    .selector,
                    Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
                )
            );
            registry.recordConsensusTally(
                submittedProposalId, 100, 60, 30, 10, keccak256("atomic-wrong-status-tally")
            );
            _assertConsensusTallyUnset(submittedProposalId);
        } else if (invalidTallyKind == 2) {
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyConsensusTallyHash.selector
            );
            registry.recordConsensusTally(proposalId, 100, 60, 30, 10, bytes32(0));
        } else if (invalidTallyKind == 3) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ConsensusTallyBeforeVotingClosed
                    .selector,
                    uint64(block.timestamp),
                    votingEndsAt
                )
            );
            registry.recordConsensusTally(
                proposalId, 100, 60, 30, 10, keccak256("atomic-early-consensus-tally")
            );
        } else if (invalidTallyKind == 4) {
            vm.warp(votingEndsAt);
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.ConsensusVoterEvidenceNotRecorded
                .selector
            );
            registry.recordConsensusTally(
                proposalId, 100, 60, 30, 10, keccak256("atomic-missing-voter-evidence-tally")
            );
        } else {
            vm.warp(votingEndsAt);
            _recordConsensusVoterEvidence(proposalId, "atomic-invalid-consensus-tally-voters");
            if (invalidTallyKind == 5) {
                vm.expectRevert(
                    Phase13GovernanceProposalRegistry_20260521.ConsensusEligibleWeightZero.selector
                );
                registry.recordConsensusTally(
                    proposalId, 0, 0, 0, 0, keccak256("atomic-zero-eligible-tally")
                );
            } else if (invalidTallyKind == 6) {
                vm.expectRevert(
                    abi.encodeWithSelector(
                        Phase13GovernanceProposalRegistry_20260521.ConsensusParticipationExceedsEligible
                            .selector,
                        uint256(101),
                        uint256(100)
                    )
                );
                registry.recordConsensusTally(
                    proposalId, 100, 60, 30, 11, keccak256("atomic-over-participation-tally")
                );
            } else if (invalidTallyKind == 7) {
                vm.expectRevert(
                    abi.encodeWithSelector(
                        Phase13GovernanceProposalRegistry_20260521.ConsensusParticipationBelowQuorum
                            .selector,
                        uint256(9),
                        uint256(10)
                    )
                );
                registry.recordConsensusTally(
                    proposalId, 100, 5, 4, 0, keccak256("atomic-below-quorum-tally")
                );
            } else {
                vm.expectRevert(
                    abi.encodeWithSelector(
                        Phase13GovernanceProposalRegistry_20260521.ConsensusApprovalBelowThreshold
                        .selector,
                        uint256(59),
                        uint256(100),
                        uint256(60)
                    )
                );
                registry.recordConsensusTally(
                    proposalId, 100, 59, 41, 0, keccak256("atomic-below-threshold-tally")
                );
            }
        }

        _assertConsensusTallyUnset(proposalId);
        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13ConsensusTallyIsSingleAssignment() public {
        bytes32 proposalId = _submitProposal("single-assignment-consensus-tally");
        _advanceToVoting(proposalId);
        _warpToVotingClose(proposalId);

        bytes32 firstTallyHash = keccak256("single-assignment-consensus-tally:first");
        _recordConsensusVoterEvidence(proposalId, "single-assignment-voter-evidence");
        registry.recordConsensusTally(proposalId, 100, 60, 30, 10, firstTallyHash);

        assertTrue(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(registry.proposalConsensusTallyHash(proposalId), firstTallyHash);
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 100);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 100);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 60);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 30);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 10);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ConsensusTallyAlreadyRecorded.selector,
                firstTallyHash
            )
        );
        registry.recordConsensusTally(
            proposalId, 200, 180, 10, 10, keccak256("single-assignment-consensus-tally:replacement")
        );

        assertEq(registry.proposalConsensusTallyHash(proposalId), firstTallyHash);
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 100);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 100);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 60);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 30);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 10);
    }

    function testFuzzPhase13ConsensusRejectionTallyRequiresFailedOutcome(uint8 rejectionTallySeed)
        public
    {
        bytes32 proposalId = _submitProposal("failed-consensus-tally-guard");
        _advanceToVoting(proposalId);
        _warpToVotingClose(proposalId);
        uint8 rejectionTallyKind = uint8(bound(uint256(rejectionTallySeed), 0, 5));

        if (rejectionTallyKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.recordConsensusRejectionTally(
                proposalId, 100, 59, 41, 0, keccak256("unauthorized-failed-consensus-tally")
            );
            assertEq(registry.proposalConsensusTallyHash(proposalId), bytes32(0));
        } else if (rejectionTallyKind == 1) {
            bytes32 submittedProposalId = _submitProposal("failed-consensus-tally-wrong-status");
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ProposalNotVotingForConsensus
                    .selector,
                    Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
                )
            );
            registry.recordConsensusRejectionTally(
                submittedProposalId, 100, 59, 41, 0, keccak256("failed-tally-wrong-status")
            );
            assertEq(registry.proposalConsensusTallyHash(submittedProposalId), bytes32(0));
        } else if (rejectionTallyKind == 2) {
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyConsensusTallyHash.selector
            );
            registry.recordConsensusRejectionTally(proposalId, 100, 59, 41, 0, bytes32(0));
        } else if (rejectionTallyKind == 3) {
            _recordConsensusVoterEvidence(proposalId, "failed-tally-zero-eligible-voter-evidence");
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.ConsensusEligibleWeightZero.selector
            );
            registry.recordConsensusRejectionTally(
                proposalId, 0, 0, 0, 0, keccak256("failed-tally-zero-eligible")
            );
        } else if (rejectionTallyKind == 4) {
            _recordConsensusVoterEvidence(
                proposalId, "failed-tally-over-participation-voter-evidence"
            );
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ConsensusParticipationExceedsEligible
                        .selector,
                    uint256(101),
                    uint256(100)
                )
            );
            registry.recordConsensusRejectionTally(
                proposalId, 100, 59, 41, 1, keccak256("failed-tally-over-participation")
            );
        } else {
            _recordConsensusVoterEvidence(
                proposalId, "passing-tally-cannot-be-rejection-voter-evidence"
            );
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.ConsensusTallyPassesApprovalThreshold
                    .selector
            );
            registry.recordConsensusRejectionTally(
                proposalId, 100, 60, 30, 10, keccak256("passing-tally-cannot-be-rejection")
            );
        }

        assertEq(registry.proposalConsensusTallyHash(proposalId), bytes32(0));
        assertFalse(registry.proposalConsensusTallyPassed(proposalId));

        _recordFailingConsensusTally(proposalId, "valid-failed-consensus-tally");
        assertFalse(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(
            registry.proposalConsensusTallyHash(proposalId),
            keccak256("valid-failed-consensus-tally")
        );
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 100);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 100);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 59);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 41);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 0);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ConsensusTallyAlreadyRecorded.selector,
                keccak256("valid-failed-consensus-tally")
            )
        );
        registry.recordConsensusTally(
            proposalId, 100, 60, 30, 10, keccak256("passed-after-failed-tally")
        );
    }

    function testFuzzInvalidConsensusRejectionTallyDoesNotMutateTallyState(uint8 invalidTallySeed)
        public
    {
        bytes32 proposalId = _submitProposal("failed-consensus-tally-atomicity");
        _advanceToVoting(proposalId);
        _warpToVotingClose(proposalId);
        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        uint8 invalidTallyKind = uint8(bound(uint256(invalidTallySeed), 0, 5));

        if (invalidTallyKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.recordConsensusRejectionTally(
                proposalId, 100, 59, 41, 0, keccak256("atomic-unauthorized-failed-consensus-tally")
            );
        } else if (invalidTallyKind == 1) {
            bytes32 submittedProposalId = _submitProposal("failed-tally-atomic-wrong-status");
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ProposalNotVotingForConsensus
                    .selector,
                    Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
                )
            );
            registry.recordConsensusRejectionTally(
                submittedProposalId, 100, 59, 41, 0, keccak256("atomic-failed-tally-wrong-status")
            );
            _assertConsensusTallyUnset(submittedProposalId);
        } else if (invalidTallyKind == 2) {
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyConsensusTallyHash.selector
            );
            registry.recordConsensusRejectionTally(proposalId, 100, 59, 41, 0, bytes32(0));
        } else {
            _recordConsensusVoterEvidence(proposalId, "atomic-invalid-failed-tally-voters");
            if (invalidTallyKind == 3) {
                vm.expectRevert(
                    Phase13GovernanceProposalRegistry_20260521.ConsensusEligibleWeightZero.selector
                );
                registry.recordConsensusRejectionTally(
                    proposalId, 0, 0, 0, 0, keccak256("atomic-failed-zero-eligible")
                );
            } else if (invalidTallyKind == 4) {
                vm.expectRevert(
                    abi.encodeWithSelector(
                        Phase13GovernanceProposalRegistry_20260521.ConsensusParticipationExceedsEligible
                            .selector,
                        uint256(101),
                        uint256(100)
                    )
                );
                registry.recordConsensusRejectionTally(
                    proposalId, 100, 59, 41, 1, keccak256("atomic-failed-over-participation")
                );
            } else {
                vm.expectRevert(
                    Phase13GovernanceProposalRegistry_20260521.ConsensusTallyPassesApprovalThreshold
                        .selector
                );
                registry.recordConsensusRejectionTally(
                    proposalId, 100, 60, 30, 10, keccak256("atomic-failed-passing-tally")
                );
            }
        }

        _assertConsensusTallyUnset(proposalId);
        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13ConsensusRequiresRecordedVoterEvidence(uint8 emptyEvidenceSeed) public {
        bytes32 proposalId = _submitProposal("consensus-voter-evidence-guard");
        _advanceToVoting(proposalId);
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        uint8 emptyEvidenceKind = uint8(bound(uint256(emptyEvidenceSeed), 0, 2));

        bytes32 submittedProposalId = _submitProposal("consensus-voter-evidence-wrong-status");
        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ProposalNotVotingForVoterEvidence
                .selector,
                Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
            )
        );
        registry.recordConsensusVoterEvidence(
            submittedProposalId,
            keccak256("wrong-status-eligible-voters"),
            keccak256("wrong-status-vote-weights"),
            keccak256("wrong-status-delegations")
        );

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ConsensusVoterEvidenceBeforeVotingClosed
                    .selector,
                uint64(block.timestamp),
                votingEndsAt
            )
        );
        registry.recordConsensusVoterEvidence(
            proposalId,
            keccak256("early-eligible-voters"),
            keccak256("early-vote-weights"),
            keccak256("early-delegations")
        );

        vm.warp(votingEndsAt);
        bytes32 eligibleVoterRootHash = keccak256("appeal-evidence-eligible-voters");
        bytes32 voteWeightRootHash = keccak256("appeal-evidence-vote-weights");
        bytes32 delegationRootHash = keccak256("appeal-evidence-delegations");
        bytes4 expectedSelector;
        if (emptyEvidenceKind == 0) {
            eligibleVoterRootHash = bytes32(0);
            expectedSelector =
            Phase13GovernanceProposalRegistry_20260521.EmptyConsensusEligibleVoterRootHash.selector;
        } else if (emptyEvidenceKind == 1) {
            voteWeightRootHash = bytes32(0);
            expectedSelector =
            Phase13GovernanceProposalRegistry_20260521.EmptyConsensusVoteWeightRootHash.selector;
        } else {
            delegationRootHash = bytes32(0);
            expectedSelector =
            Phase13GovernanceProposalRegistry_20260521.EmptyConsensusDelegationRootHash.selector;
        }

        vm.expectRevert(expectedSelector);
        registry.recordConsensusVoterEvidence(
            proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
        );
        assertFalse(registry.proposalConsensusVoterEvidenceRecorded(proposalId));

        vm.expectRevert(
            Phase13GovernanceProposalRegistry_20260521.ConsensusVoterEvidenceNotRecorded.selector
        );
        registry.recordConsensusTally(
            proposalId, 100, 60, 30, 10, keccak256("tally-without-voter-evidence")
        );

        _recordConsensusVoterEvidence(proposalId, "consensus-voter-evidence-recorded");
        assertTrue(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        assertEq(
            registry.proposalConsensusEligibleVoterRootHash(proposalId),
            keccak256("consensus-voter-evidence-recorded:eligible-voters")
        );
        assertEq(
            registry.proposalConsensusVoteWeightRootHash(proposalId),
            keccak256("consensus-voter-evidence-recorded:vote-weights")
        );
        assertEq(
            registry.proposalConsensusDelegationRootHash(proposalId),
            keccak256("consensus-voter-evidence-recorded:delegations")
        );

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ConsensusVoterEvidenceAlreadyRecorded
                .selector,
                keccak256("consensus-voter-evidence-recorded:eligible-voters")
            )
        );
        registry.recordConsensusVoterEvidence(
            proposalId,
            keccak256("duplicate-eligible-voters"),
            keccak256("duplicate-vote-weights"),
            keccak256("duplicate-delegations")
        );
    }

    function testFuzzPhase13ConsensusVoterEvidenceEmitsAndPersistsRoots(uint64 startTimeSeed)
        public
    {
        uint64 startTime = uint64(bound(uint256(startTimeSeed), 1, type(uint64).max - 14 days));
        vm.warp(startTime);

        bytes32 proposalId = _submitProposal("consensus-voter-evidence-event-state");
        _advanceToVoting(proposalId);
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        vm.warp(votingEndsAt);

        bytes32 eligibleVoterRootHash =
            keccak256("consensus-voter-evidence-event-eligible-voters");
        bytes32 voteWeightRootHash = keccak256("consensus-voter-evidence-event-vote-weights");
        bytes32 delegationRootHash = keccak256("consensus-voter-evidence-event-delegations");
        bytes32 recordHashBeforeEvidence = _proposalRecordHash(proposalId);
        (Phase13GovernanceTypes_20260521.ProposalStatus statusBeforeEvidence,) =
            _statusAndTimelock(proposalId);

        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalConsensusVoterEvidenceRecorded(
            proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
        );
        registry.recordConsensusVoterEvidence(
            proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
        );

        assertTrue(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        assertEq(registry.proposalConsensusEligibleVoterRootHash(proposalId), eligibleVoterRootHash);
        assertEq(registry.proposalConsensusVoteWeightRootHash(proposalId), voteWeightRootHash);
        assertEq(registry.proposalConsensusDelegationRootHash(proposalId), delegationRootHash);
        assertEq(_proposalRecordHash(proposalId), recordHashBeforeEvidence);
        (Phase13GovernanceTypes_20260521.ProposalStatus statusAfterEvidence,) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(statusAfterEvidence), uint256(statusBeforeEvidence));
        _assertConsensusTallyUnset(proposalId);
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
    }

    function testFuzzInvalidConsensusVoterEvidenceDoesNotMutateConsensusState(uint8 invalidEvidenceSeed)
        public
    {
        bytes32 proposalId = _submitProposal("consensus-voter-evidence-atomicity");
        _advanceToVoting(proposalId);
        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        uint8 invalidEvidenceKind = uint8(bound(uint256(invalidEvidenceSeed), 0, 5));

        if (invalidEvidenceKind == 0) {
            vm.warp(votingEndsAt);
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.recordConsensusVoterEvidence(
                proposalId,
                keccak256("atomic-unauthorized-eligible-voters"),
                keccak256("atomic-unauthorized-vote-weights"),
                keccak256("atomic-unauthorized-delegations")
            );
        } else if (invalidEvidenceKind == 1) {
            bytes32 submittedProposalId =
                _submitProposal("consensus-voter-evidence-atomic-wrong-status");
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ProposalNotVotingForVoterEvidence
                    .selector,
                    Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
                )
            );
            registry.recordConsensusVoterEvidence(
                submittedProposalId,
                keccak256("atomic-wrong-status-eligible-voters"),
                keccak256("atomic-wrong-status-vote-weights"),
                keccak256("atomic-wrong-status-delegations")
            );
            assertFalse(registry.proposalConsensusVoterEvidenceRecorded(submittedProposalId));
            assertEq(
                registry.proposalConsensusEligibleVoterRootHash(submittedProposalId), bytes32(0)
            );
        } else if (invalidEvidenceKind == 2) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ConsensusVoterEvidenceBeforeVotingClosed
                        .selector,
                    uint64(block.timestamp),
                    votingEndsAt
                )
            );
            registry.recordConsensusVoterEvidence(
                proposalId,
                keccak256("atomic-early-eligible-voters"),
                keccak256("atomic-early-vote-weights"),
                keccak256("atomic-early-delegations")
            );
        } else {
            vm.warp(votingEndsAt);
            bytes32 eligibleVoterRootHash =
                invalidEvidenceKind == 3 ? bytes32(0) : keccak256("atomic-empty-eligible-voters");
            bytes32 voteWeightRootHash =
                invalidEvidenceKind == 4 ? bytes32(0) : keccak256("atomic-empty-vote-weights");
            bytes32 delegationRootHash =
                invalidEvidenceKind == 5 ? bytes32(0) : keccak256("atomic-empty-delegations");
            if (invalidEvidenceKind == 3) {
                vm.expectRevert(
                    Phase13GovernanceProposalRegistry_20260521.EmptyConsensusEligibleVoterRootHash
                        .selector
                );
            } else if (invalidEvidenceKind == 4) {
                vm.expectRevert(
                    Phase13GovernanceProposalRegistry_20260521.EmptyConsensusVoteWeightRootHash
                        .selector
                );
            } else {
                vm.expectRevert(
                    Phase13GovernanceProposalRegistry_20260521.EmptyConsensusDelegationRootHash
                        .selector
                );
            }
            registry.recordConsensusVoterEvidence(
                proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
            );
        }

        assertFalse(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        assertEq(registry.proposalConsensusEligibleVoterRootHash(proposalId), bytes32(0));
        assertEq(registry.proposalConsensusVoteWeightRootHash(proposalId), bytes32(0));
        assertEq(registry.proposalConsensusDelegationRootHash(proposalId), bytes32(0));
        assertEq(registry.proposalConsensusTallyHash(proposalId), bytes32(0));
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 0);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 0);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 0);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 0);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 0);
        assertFalse(registry.proposalConsensusTallyPassed(proposalId));
        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);

        vm.warp(votingEndsAt);
        vm.expectRevert(
            Phase13GovernanceProposalRegistry_20260521.ConsensusVoterEvidenceNotRecorded.selector
        );
        registry.recordConsensusRejectionTally(
            proposalId, 100, 59, 41, 0, keccak256("atomic-tally-without-voter-evidence")
        );
        assertEq(registry.proposalConsensusTallyHash(proposalId), bytes32(0));
    }

    function testFuzzPhase13ApprovalRequiresPassedConsensusTally() public {
        bytes32 proposalId = _submitProposal("approval-consensus-tally-guard");
        _advanceToVoting(proposalId);
        _warpToVotingClose(proposalId);

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.ConsensusTallyNotPassed.selector);
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Approved,
            keccak256("approval-without-consensus-tally")
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus afterBlockedStatus,
            uint64 afterBlockedTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(uint256(afterBlockedStatus), uint256(beforeStatus));
        assertEq(afterBlockedTimelockEndsAt, beforeTimelockEndsAt);

        _recordPassingConsensusTally(proposalId, "approval-consensus-tally");
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Approved,
            keccak256("approval-after-consensus-tally")
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus approvedStatus,
            uint64 approvedTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(approvedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Approved)
        );
        assertEq(approvedTimelockEndsAt, 0);
    }

    function testFuzzPhase13ApprovalEmitsAndPreservesConsensusEvidence(uint64 startTimeSeed)
        public
    {
        uint64 startTime = uint64(
            bound(uint256(startTimeSeed), 1, type(uint64).max - registry.BOOTSTRAP_VOTING_PERIOD())
        );
        vm.warp(startTime);

        bytes32 proposalId = _submitProposal("approval-event-state");
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        _advanceToVoting(proposalId);
        (
            Phase13GovernanceTypes_20260521.ProposalStatus votingStatus,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        assertEq(uint256(votingStatus), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Voting));
        vm.warp(votingEndsAt);

        bytes32 eligibleVoterRootHash = keccak256("approval-event-eligible-voters");
        bytes32 voteWeightRootHash = keccak256("approval-event-vote-weights");
        bytes32 delegationRootHash = keccak256("approval-event-delegations");
        registry.recordConsensusVoterEvidence(
            proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
        );
        bytes32 tallyHash = keccak256("approval-event-passing-tally");
        registry.recordConsensusTally(proposalId, 100, 60, 30, 10, tallyHash);

        bytes32 recordHashBeforeApproval = _proposalRecordHash(proposalId);
        bytes32 approvedReason = keccak256("approval-event-approved");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
            Phase13GovernanceTypes_20260521.ProposalStatus.Approved,
            approvedReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Approved, approvedReason
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus approvedStatus,
            uint64 approvedVotingStartsAt,
            uint64 approvedVotingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 approvedTimelockEndsAt) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(approvedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Approved)
        );
        assertEq(approvedVotingStartsAt, votingStartsAt);
        assertEq(approvedVotingEndsAt, votingEndsAt);
        assertEq(approvedTimelockEndsAt, 0);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        assertTrue(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        assertEq(registry.proposalConsensusEligibleVoterRootHash(proposalId), eligibleVoterRootHash);
        assertEq(registry.proposalConsensusVoteWeightRootHash(proposalId), voteWeightRootHash);
        assertEq(registry.proposalConsensusDelegationRootHash(proposalId), delegationRootHash);
        assertTrue(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(registry.proposalConsensusTallyHash(proposalId), tallyHash);
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 100);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 100);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 60);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 30);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 10);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeApproval);
    }

    function testFuzzPhase13VotingRejectionRequiresFailedConsensusTally() public {
        bytes32 proposalId = _submitProposal("voting-rejection-tally-required");
        _advanceToVoting(proposalId);
        _warpToVotingClose(proposalId);

        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);

        vm.expectRevert(
            Phase13GovernanceProposalRegistry_20260521.ConsensusTallyRequiredForVotingRejection
                .selector
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            keccak256("reject-without-failed-consensus-tally")
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus afterBlockedStatus,
            uint64 afterBlockedTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(uint256(afterBlockedStatus), uint256(beforeStatus));
        assertEq(afterBlockedTimelockEndsAt, beforeTimelockEndsAt);
        assertEq(registry.proposalConsensusTallyHash(proposalId), bytes32(0));

        _recordFailingConsensusTally(proposalId, "required-failed-consensus-tally");
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            keccak256("reject-after-failed-consensus-tally")
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus rejectedStatus,
            uint64 rejectedTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(rejectedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Rejected)
        );
        assertEq(rejectedTimelockEndsAt, 0);
        assertEq(
            registry.proposalConsensusTallyHash(proposalId),
            keccak256("required-failed-consensus-tally")
        );
        assertFalse(registry.proposalConsensusTallyPassed(proposalId));
    }

    function testFuzzPhase13VotingRejectionEmitsAndPreservesFailedConsensusEvidence(
        uint64 startTimeSeed
    ) public {
        uint64 startTime = uint64(
            bound(
                uint256(startTimeSeed),
                1,
                type(uint64).max - registry.BOOTSTRAP_VOTING_PERIOD()
                    - registry.BOOTSTRAP_APPEAL_DELAY()
            )
        );
        vm.warp(startTime);

        bytes32 proposalId = _submitProposal("voting-rejection-event-state");
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        _advanceToVoting(proposalId);
        (
            Phase13GovernanceTypes_20260521.ProposalStatus votingStatus,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        assertEq(
            uint256(votingStatus), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Voting)
        );
        vm.warp(votingEndsAt);

        bytes32 eligibleVoterRootHash = keccak256("rejection-event-eligible-voters");
        bytes32 voteWeightRootHash = keccak256("rejection-event-vote-weights");
        bytes32 delegationRootHash = keccak256("rejection-event-delegations");
        registry.recordConsensusVoterEvidence(
            proposalId, eligibleVoterRootHash, voteWeightRootHash, delegationRootHash
        );
        bytes32 tallyHash = keccak256("rejection-event-failed-tally");
        registry.recordConsensusRejectionTally(proposalId, 100, 59, 41, 0, tallyHash);

        bytes32 recordHashBeforeRejection = _proposalRecordHash(proposalId);
        bytes32 rejectionReason = keccak256("rejection-event-rejected");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            rejectionReason
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Rejected, rejectionReason
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus rejectedStatus,
            uint64 rejectedVotingStartsAt,
            uint64 rejectedVotingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        (, uint64 rejectedTimelockEndsAt) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(rejectedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Rejected)
        );
        assertEq(rejectedVotingStartsAt, votingStartsAt);
        assertEq(rejectedVotingEndsAt, votingEndsAt);
        assertEq(rejectedTimelockEndsAt, 0);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        assertTrue(registry.proposalConsensusVoterEvidenceRecorded(proposalId));
        assertEq(registry.proposalConsensusEligibleVoterRootHash(proposalId), eligibleVoterRootHash);
        assertEq(registry.proposalConsensusVoteWeightRootHash(proposalId), voteWeightRootHash);
        assertEq(registry.proposalConsensusDelegationRootHash(proposalId), delegationRootHash);
        assertFalse(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(registry.proposalConsensusTallyHash(proposalId), tallyHash);
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 100);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 100);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 59);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 41);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 0);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertEq(
            registry.proposalAppealOpensAt(proposalId),
            votingEndsAt + registry.BOOTSTRAP_APPEAL_DELAY()
        );
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeRejection);
    }

    function testFuzzPhase13PassedConsensusTallyBlocksVotingRejection() public {
        bytes32 proposalId = _submitProposal("passed-consensus-rejection-guard");
        _advanceToVoting(proposalId);
        _warpToVotingClose(proposalId);

        bytes32 tallyHash = keccak256("passed-consensus-rejection-guard:tally");
        _recordConsensusVoterEvidence(proposalId, "passed-consensus-rejection-voter-evidence");
        registry.recordConsensusTally(proposalId, 100, 60, 30, 10, tallyHash);

        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(
            uint256(beforeStatus), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Voting)
        );

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ConsensusTallyPassedCannotReject
                .selector,
                tallyHash
            )
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
            keccak256("reject-after-passed-consensus-tally")
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus afterRejectStatus,
            uint64 afterRejectTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(uint256(afterRejectStatus), uint256(beforeStatus));
        assertEq(afterRejectTimelockEndsAt, beforeTimelockEndsAt);
        assertEq(registry.proposalConsensusTallyHash(proposalId), tallyHash);
        assertTrue(registry.proposalConsensusTallyPassed(proposalId));

        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Approved,
            keccak256("approve-after-rejected-contradiction-blocked")
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus approvedStatus,
            uint64 approvedTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(approvedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Approved)
        );
        assertEq(approvedTimelockEndsAt, 0);
    }

    function testFuzzPhase13ApprovalRequiresReasonHash() public {
        bytes32 proposalId = _submitProposal("approval-reason-guard");
        _advanceToVoting(proposalId);
        _warpToVotingClose(proposalId);

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.EmptyStatusReasonHash.selector,
                Phase13GovernanceTypes_20260521.ProposalStatus.Approved
            )
        );
        registry.markStatus(
            proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Approved, bytes32(0)
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13CanonicalRetirementRequiresActiveProposal(
        uint8 sourceStatusSeed,
        uint8 retirementStatusSeed
    )
        public
    {
        bytes32 proposalId = _submitProposal("canon-retirement-source-guard");
        Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus =
            _canonRetirementSourceStatus(sourceStatusSeed);
        Phase13GovernanceTypes_20260521.ProposalStatus retirementStatus =
            _canonRetirementStatus(retirementStatusSeed);

        _setReviewStatus(proposalId, sourceStatus);

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ProposalNotActiveForCanonRetirement
                .selector,
                retirementStatus,
                sourceStatus
            )
        );
        registry.markStatus(
            proposalId, retirementStatus, keccak256("invalid-canon-retirement-source")
        );

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13CanonicalRetirementRequiresReasonHash(uint8 retirementStatusSeed)
        public
    {
        bytes32 proposalId = _submitProposal("canon-retirement-reason-guard");
        Phase13GovernanceTypes_20260521.ProposalStatus retirementStatus =
            _canonRetirementStatus(retirementStatusSeed);
        _approveScheduleAndActivate(
            proposalId, registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), "canon-retirement-activation"
        );

        Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus;
        uint64 beforeTimelockEndsAt;
        (beforeStatus, beforeTimelockEndsAt) = _statusAndTimelock(proposalId);

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.EmptyStatusReasonHash.selector,
                retirementStatus
            )
        );
        registry.markStatus(proposalId, retirementStatus, bytes32(0));

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzPhase13CanonicalRetirementRecordsReasonedActiveTransition(uint8 retirementStatusSeed)
        public
    {
        bytes32 proposalId = _submitProposal("canon-retirement-valid-transition");
        Phase13GovernanceTypes_20260521.ProposalStatus retirementStatus =
            _canonRetirementStatus(retirementStatusSeed);
        _approveScheduleAndActivate(
            proposalId, registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), "canon-retirement-valid-activation"
        );

        registry.markStatus(
            proposalId, retirementStatus, keccak256("valid-canon-retirement-evidence")
        );

        (
            Phase13GovernanceTypes_20260521.ProposalStatus statusAfterRetirement,
            uint64 timelockAfterRetirement
        ) = _statusAndTimelock(proposalId);
        assertEq(uint256(statusAfterRetirement), uint256(retirementStatus));
        assertGt(timelockAfterRetirement, 0);
    }

    function testFuzzPhase13CanonicalRetirementEmitsAndPreservesActivatedEvidence(
        uint8 retirementStatusSeed,
        uint64 activationDelaySeed
    )
        public
    {
        uint64 activationDelay = uint64(
            bound(uint256(activationDelaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days)
        );
        bytes32 proposalId = _submitProposal("canon-retirement-event-preservation");
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        string memory activationSalt = "canon-retirement-event-activation";
        _approveScheduleAndActivate(proposalId, activationDelay, activationSalt);

        (Phase13GovernanceTypes_20260521.ProposalStatus activeStatus, uint64 activeTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(
            uint256(activeStatus), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Active)
        );
        assertGt(activeTimelockEndsAt, 0);

        Phase13GovernanceTypes_20260521.ProposalStatus retirementStatus =
            _canonRetirementStatus(retirementStatusSeed);
        bytes32 retirementReasonHash = keccak256("canon-retirement-event-evidence");
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Active,
            retirementStatus,
            retirementReasonHash
        );
        registry.markStatus(proposalId, retirementStatus, retirementReasonHash);

        (
            Phase13GovernanceTypes_20260521.ProposalStatus retiredStatus,
            uint64 retiredTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(uint256(retiredStatus), uint256(retirementStatus));
        assertEq(retiredTimelockEndsAt, activeTimelockEndsAt);
        assertEq(_contentPackageHash(proposalId), contentPackageHash);
        assertEq(_supersedes(proposalId), bytes32(0));
        assertEq(
            registry.proposalConsensusTallyHash(proposalId),
            keccak256(bytes("canon-retirement-event-activation:consensus-tally"))
        );
        assertTrue(registry.proposalConsensusTallyPassed(proposalId));
        assertTrue(registry.proposalActivationReadinessRecorded(proposalId));
        assertEq(registry.proposalActivationReadinessContentHash(proposalId), contentPackageHash);
        assertEq(
            registry.proposalActivationSchemaSupportHash(proposalId),
            keccak256(abi.encodePacked(activationSalt, ":schema-support"))
        );
        assertEq(
            registry.proposalActivationIndexerClientSyncHash(proposalId),
            keccak256(abi.encodePacked(activationSalt, ":indexer-client-sync"))
        );
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
    }

    function testFuzzPhase13TimelockScheduleRequiresApprovedFutureDelay(uint64 offsetSeed) public {
        bytes32 proposalId = _submitProposal("timelock-schedule-guard");
        uint64 blockedTimelockEndsAt =
            uint64(block.timestamp) + uint64(bound(uint256(offsetSeed), 1, 30 days));

        vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.ProposalNotApproved.selector);
        registry.scheduleTimelock(proposalId, blockedTimelockEndsAt);

        (
            Phase13GovernanceTypes_20260521.ProposalStatus statusAfterUnapproved,
            uint64 timelockAfterUnapproved
        ) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(statusAfterUnapproved),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Submitted)
        );
        assertEq(timelockAfterUnapproved, 0);

        _approveProposal(proposalId, "approved-for-delay-check");

        (,, uint64 currentTimestamp) = _statusAndVotingWindow(proposalId);
        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.TimelockNotFuture.selector,
                currentTimestamp,
                currentTimestamp
            )
        );
        registry.scheduleTimelock(proposalId, currentTimestamp);

        (
            Phase13GovernanceTypes_20260521.ProposalStatus statusAfterCurrentDelay,
            uint64 timelockAfterCurrentDelay
        ) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(statusAfterCurrentDelay),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Approved)
        );
        assertEq(timelockAfterCurrentDelay, 0);

        uint64 shortDelay = registry.BOOTSTRAP_MIN_TIMELOCK_DELAY() - 1;
        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.TimelockDelayTooShort.selector,
                shortDelay,
                registry.BOOTSTRAP_MIN_TIMELOCK_DELAY()
            )
        );
        registry.scheduleTimelock(proposalId, currentTimestamp + shortDelay);

        (
            Phase13GovernanceTypes_20260521.ProposalStatus statusAfterShortDelay,
            uint64 timelockAfterShortDelay
        ) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(statusAfterShortDelay),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Approved)
        );
        assertEq(timelockAfterShortDelay, 0);
    }

    function testFuzzPhase13TimelockScheduleEmitsAndPersistsApprovedState(uint64 delaySeed)
        public
    {
        bytes32 proposalId = _submitProposal("timelock-schedule-event-state");
        _approveProposal(proposalId, "timelock-schedule-event-state");

        (
            Phase13GovernanceTypes_20260521.ProposalStatus approvedStatus,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        ) = _statusAndVotingWindow(proposalId);
        assertEq(
            uint256(approvedStatus), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Approved)
        );

        uint64 timelockDelay =
            uint64(bound(uint256(delaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days));
        uint64 timelockEndsAt = uint64(block.timestamp) + timelockDelay;
        bytes32 recordHashBeforeSchedule = _proposalRecordHash(proposalId);
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Approved,
            Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked,
            bytes32(0)
        );
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalTimelockScheduled(proposalId, timelockEndsAt);
        registry.scheduleTimelock(proposalId, timelockEndsAt);

        (
            Phase13GovernanceTypes_20260521.ProposalStatus timelockedStatus,
            uint64 storedTimelockEndsAt
        ) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(timelockedStatus),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked)
        );
        assertEq(storedTimelockEndsAt, timelockEndsAt);
        assertTrue(registry.exists(proposalId));
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        assertEq(_contentPackageHash(proposalId), contentPackageHash);
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeSchedule);

        (,, uint64 storedVotingStartsAt, uint64 storedVotingEndsAt) =
            _statusVotingAndTimelock(proposalId);
        assertEq(storedVotingStartsAt, votingStartsAt);
        assertEq(storedVotingEndsAt, votingEndsAt);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertEq(registry.proposalActivationReadinessContentHash(proposalId), bytes32(0));
        assertEq(registry.proposalActivationSchemaSupportHash(proposalId), bytes32(0));
        assertEq(registry.proposalActivationIndexerClientSyncHash(proposalId), bytes32(0));
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
    }

    function testFuzzInvalidTimelockScheduleDoesNotMutateLifecycleState(uint8 invalidScheduleSeed)
        public
    {
        bytes32 proposalId = _submitProposal("timelock-schedule-atomicity");
        uint8 invalidScheduleKind = uint8(bound(uint256(invalidScheduleSeed), 0, 3));

        if (invalidScheduleKind != 1) {
            _approveProposal(proposalId, "timelock-schedule-atomic-approved");
        }

        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        uint64 currentTimestamp = uint64(block.timestamp);
        uint64 minimumTimelockDelay = registry.BOOTSTRAP_MIN_TIMELOCK_DELAY();

        if (invalidScheduleKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.scheduleTimelock(proposalId, currentTimestamp + minimumTimelockDelay);
        } else if (invalidScheduleKind == 1) {
            vm.expectRevert(Phase13GovernanceProposalRegistry_20260521.ProposalNotApproved.selector);
            registry.scheduleTimelock(proposalId, currentTimestamp + minimumTimelockDelay);
        } else if (invalidScheduleKind == 2) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.TimelockNotFuture.selector,
                    currentTimestamp,
                    currentTimestamp
                )
            );
            registry.scheduleTimelock(proposalId, currentTimestamp);
        } else {
            uint64 shortDelay = minimumTimelockDelay - 1;
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.TimelockDelayTooShort.selector,
                    shortDelay,
                    minimumTimelockDelay
                )
            );
            registry.scheduleTimelock(proposalId, currentTimestamp + shortDelay);
        }

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
    }

    function testFuzzPhase13ActivationReadinessRequiresTimelockedMatchingEvidence() public {
        bytes32 proposalId = _submitProposal("activation-readiness-guard");
        bytes32 contentPackageHash = _contentPackageHash(proposalId);

        vm.prank(ALICE);
        vm.expectRevert(UniverseAccess.NotGovernance.selector);
        registry.recordActivationReadiness(
            proposalId,
            contentPackageHash,
            keccak256("unauthorized-schema-support"),
            keccak256("unauthorized-indexer-client-sync")
        );

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ProposalNotTimelockedForActivationReadiness
                    .selector,
                Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
            )
        );
        registry.recordActivationReadiness(
            proposalId,
            contentPackageHash,
            keccak256("wrong-status-schema-support"),
            keccak256("wrong-status-indexer-client-sync")
        );

        _approveProposal(proposalId, "activation-readiness-approved");
        uint64 timelockEndsAt = uint64(block.timestamp) + registry.BOOTSTRAP_MIN_TIMELOCK_DELAY();
        registry.scheduleTimelock(proposalId, timelockEndsAt);

        vm.expectRevert(
            Phase13GovernanceProposalRegistry_20260521.EmptyActivationSchemaSupportHash.selector
        );
        registry.recordActivationReadiness(
            proposalId,
            contentPackageHash,
            bytes32(0),
            keccak256("empty-schema-indexer-client-sync")
        );

        vm.expectRevert(
            Phase13GovernanceProposalRegistry_20260521.EmptyActivationIndexerClientSyncHash.selector
        );
        registry.recordActivationReadiness(
            proposalId, contentPackageHash, keccak256("empty-indexer-schema-support"), bytes32(0)
        );

        bytes32 wrongContentPackageHash = keccak256("wrong-activation-readiness-content-package");
        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ActivationReadinessContentPackageMismatch
                    .selector,
                wrongContentPackageHash,
                contentPackageHash
            )
        );
        registry.recordActivationReadiness(
            proposalId,
            wrongContentPackageHash,
            keccak256("wrong-content-schema-support"),
            keccak256("wrong-content-indexer-client-sync")
        );

        bytes32 schemaSupportHash = keccak256("activation-schema-support");
        bytes32 indexerClientSyncHash = keccak256("activation-indexer-client-sync");
        registry.recordActivationReadiness(
            proposalId, contentPackageHash, schemaSupportHash, indexerClientSyncHash
        );

        assertTrue(registry.proposalActivationReadinessRecorded(proposalId));
        assertEq(registry.proposalActivationReadinessContentHash(proposalId), contentPackageHash);
        assertEq(registry.proposalActivationSchemaSupportHash(proposalId), schemaSupportHash);
        assertEq(
            registry.proposalActivationIndexerClientSyncHash(proposalId), indexerClientSyncHash
        );

        vm.expectRevert(
            abi.encodeWithSelector(
                Phase13GovernanceProposalRegistry_20260521.ActivationReadinessAlreadyRecorded
                .selector,
                contentPackageHash
            )
        );
        registry.recordActivationReadiness(
            proposalId,
            contentPackageHash,
            keccak256("replacement-schema-support"),
            keccak256("replacement-indexer-client-sync")
        );

        assertEq(registry.proposalActivationSchemaSupportHash(proposalId), schemaSupportHash);
        assertEq(
            registry.proposalActivationIndexerClientSyncHash(proposalId), indexerClientSyncHash
        );
    }

    function testFuzzPhase13ActivationReadinessEmitsAndPersistsEvidence(uint64 delaySeed)
        public
    {
        bytes32 proposalId = _submitProposal("activation-readiness-event-state");
        _approveProposal(proposalId, "activation-readiness-event-state");

        uint64 timelockDelay =
            uint64(bound(uint256(delaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days));
        uint64 timelockEndsAt = uint64(block.timestamp) + timelockDelay;
        registry.scheduleTimelock(proposalId, timelockEndsAt);

        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 schemaSupportHash = keccak256("activation-readiness-event-schema-support");
        bytes32 indexerClientSyncHash =
            keccak256("activation-readiness-event-indexer-client-sync");
        bytes32 recordHashBeforeReadiness = _proposalRecordHash(proposalId);
        (
            Phase13GovernanceTypes_20260521.ProposalStatus statusBeforeReadiness,
            uint64 timelockBeforeReadiness
        ) = _statusAndTimelock(proposalId);

        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalActivationReadinessRecorded(
            proposalId, contentPackageHash, schemaSupportHash, indexerClientSyncHash
        );
        registry.recordActivationReadiness(
            proposalId, contentPackageHash, schemaSupportHash, indexerClientSyncHash
        );

        assertTrue(registry.proposalActivationReadinessRecorded(proposalId));
        assertEq(registry.proposalActivationReadinessContentHash(proposalId), contentPackageHash);
        assertEq(registry.proposalActivationSchemaSupportHash(proposalId), schemaSupportHash);
        assertEq(
            registry.proposalActivationIndexerClientSyncHash(proposalId), indexerClientSyncHash
        );
        assertEq(_proposalRecordHash(proposalId), recordHashBeforeReadiness);
        (
            Phase13GovernanceTypes_20260521.ProposalStatus statusAfterReadiness,
            uint64 timelockAfterReadiness
        ) = _statusAndTimelock(proposalId);
        assertEq(uint256(statusAfterReadiness), uint256(statusBeforeReadiness));
        assertEq(timelockAfterReadiness, timelockBeforeReadiness);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
    }

    function testFuzzPhase13ActivationEmitsAndPreservesReadinessEvidence(uint64 delaySeed)
        public
    {
        string memory proposalSalt = "activation-event-state";
        bytes32 proposalId = _submitProposal(proposalSalt);
        _approveProposal(proposalId, proposalSalt);

        uint64 timelockDelay =
            uint64(bound(uint256(delaySeed), registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), 30 days));
        uint64 timelockEndsAt = uint64(block.timestamp) + timelockDelay;
        registry.scheduleTimelock(proposalId, timelockEndsAt);

        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        bytes32 schemaSupportHash = keccak256("activation-event-schema-support");
        bytes32 indexerClientSyncHash = keccak256("activation-event-indexer-client-sync");
        registry.recordActivationReadiness(
            proposalId, contentPackageHash, schemaSupportHash, indexerClientSyncHash
        );

        bytes32 recordHashBeforeActivation = _proposalRecordHash(proposalId);
        (
            Phase13GovernanceTypes_20260521.ProposalStatus statusBeforeActivation,
            uint64 timelockBeforeActivation
        ) = _statusAndTimelock(proposalId);
        assertEq(
            uint256(statusBeforeActivation),
            uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked)
        );
        assertEq(timelockBeforeActivation, timelockEndsAt);

        vm.warp(timelockEndsAt);
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalStatusChanged(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked,
            Phase13GovernanceTypes_20260521.ProposalStatus.Active,
            bytes32(0)
        );
        vm.expectEmit(true, false, false, true, address(registry));
        emit ProposalActivated(proposalId, contentPackageHash);
        registry.activate(proposalId);

        (Phase13GovernanceTypes_20260521.ProposalStatus activeStatus, uint64 activeTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(
            uint256(activeStatus), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Active)
        );
        assertEq(activeTimelockEndsAt, timelockEndsAt);
        assertNotEq(_proposalRecordHash(proposalId), recordHashBeforeActivation);
        assertEq(registry.contentPackageProposalId(contentPackageHash), proposalId);
        assertEq(registry.proposalActivationReadinessContentHash(proposalId), contentPackageHash);
        assertEq(registry.proposalActivationSchemaSupportHash(proposalId), schemaSupportHash);
        assertEq(
            registry.proposalActivationIndexerClientSyncHash(proposalId), indexerClientSyncHash
        );
        assertTrue(registry.proposalActivationReadinessRecorded(proposalId));
        assertEq(
            registry.proposalConsensusTallyHash(proposalId),
            keccak256(bytes("activation-event-state:consensus-tally"))
        );
        assertTrue(registry.proposalConsensusTallyPassed(proposalId));
        assertEq(
            registry.proposalConsensusEligibleVoterRootHash(proposalId),
            keccak256(
                abi.encodePacked("activation-event-state:consensus-tally", ":eligible-voters")
            )
        );
        assertEq(registry.proposalAppealOpensAt(proposalId), 0);
        assertEq(_supersedes(proposalId), bytes32(0));
    }

    function testFuzzInvalidActivationReadinessDoesNotMutateReadinessState(uint8 invalidReadinessSeed)
        public
    {
        bytes32 proposalId = _submitProposal("activation-readiness-atomicity");
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        uint8 invalidReadinessKind = uint8(bound(uint256(invalidReadinessSeed), 0, 4));
        if (invalidReadinessKind != 1) {
            _approveProposal(proposalId, "activation-readiness-atomic-approved");
            registry.scheduleTimelock(
                proposalId, uint64(block.timestamp) + registry.BOOTSTRAP_MIN_TIMELOCK_DELAY()
            );
        }

        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);

        if (invalidReadinessKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.recordActivationReadiness(
                proposalId,
                contentPackageHash,
                keccak256("atomic-unauthorized-schema-support"),
                keccak256("atomic-unauthorized-indexer-client-sync")
            );
        } else if (invalidReadinessKind == 1) {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ProposalNotTimelockedForActivationReadiness
                        .selector,
                    Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
                )
            );
            registry.recordActivationReadiness(
                proposalId,
                contentPackageHash,
                keccak256("atomic-wrong-status-schema-support"),
                keccak256("atomic-wrong-status-indexer-client-sync")
            );
        } else if (invalidReadinessKind == 2) {
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyActivationSchemaSupportHash.selector
            );
            registry.recordActivationReadiness(
                proposalId,
                contentPackageHash,
                bytes32(0),
                keccak256("atomic-empty-schema-indexer-client-sync")
            );
        } else if (invalidReadinessKind == 3) {
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.EmptyActivationIndexerClientSyncHash
                    .selector
            );
            registry.recordActivationReadiness(
                proposalId,
                contentPackageHash,
                keccak256("atomic-empty-indexer-schema-support"),
                bytes32(0)
            );
        } else {
            bytes32 wrongContentPackageHash = keccak256("atomic-wrong-readiness-content-package");
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.ActivationReadinessContentPackageMismatch
                        .selector,
                    wrongContentPackageHash,
                    contentPackageHash
                )
            );
            registry.recordActivationReadiness(
                proposalId,
                wrongContentPackageHash,
                keccak256("atomic-wrong-content-schema-support"),
                keccak256("atomic-wrong-content-indexer-client-sync")
            );
        }

        assertFalse(registry.proposalActivationReadinessRecorded(proposalId));
        assertEq(registry.proposalActivationReadinessContentHash(proposalId), bytes32(0));
        assertEq(registry.proposalActivationSchemaSupportHash(proposalId), bytes32(0));
        assertEq(registry.proposalActivationIndexerClientSyncHash(proposalId), bytes32(0));
        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
    }

    function testFuzzInvalidActivationDoesNotMutateLifecycleState(uint8 invalidActivationSeed)
        public
    {
        uint8 invalidActivationKind = uint8(bound(uint256(invalidActivationSeed), 0, 4));
        bytes32 proposalId;
        bytes32 supersededProposalId;

        if (invalidActivationKind == 4) {
            supersededProposalId = _submitProposal("activation-atomic-superseded-target");
            proposalId = _submitSupersessionProposal(
                "activation-atomic-supersession-replacement", supersededProposalId
            );
        } else {
            proposalId = _submitProposal("activation-atomicity");
        }

        if (invalidActivationKind != 1) {
            _approveProposal(proposalId, "activation-atomic-approved");
            registry.scheduleTimelock(
                proposalId, uint64(block.timestamp) + registry.BOOTSTRAP_MIN_TIMELOCK_DELAY()
            );
        }
        if (invalidActivationKind == 0 || invalidActivationKind == 2 || invalidActivationKind == 4)
        {
            _recordActivationReadiness(proposalId, "activation-atomic-readiness");
        }
        if (invalidActivationKind == 0 || invalidActivationKind == 3 || invalidActivationKind == 4)
        {
            (, uint64 timelockEndsAt) = _statusAndTimelock(proposalId);
            vm.warp(timelockEndsAt);
        }

        (Phase13GovernanceTypes_20260521.ProposalStatus beforeStatus, uint64 beforeTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        Phase13GovernanceTypes_20260521.ProposalStatus beforeSupersededStatus;
        uint64 beforeSupersededTimelockEndsAt;
        if (supersededProposalId != bytes32(0)) {
            (beforeSupersededStatus, beforeSupersededTimelockEndsAt) =
                _statusAndTimelock(supersededProposalId);
        }

        if (invalidActivationKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            registry.activate(proposalId);
        } else if (invalidActivationKind == 1) {
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.ProposalNotTimelocked.selector
            );
            registry.activate(proposalId);
        } else if (invalidActivationKind == 2) {
            (, uint64 timelockEndsAt) = _statusAndTimelock(proposalId);
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.TimelockNotExpired.selector,
                    uint64(block.timestamp),
                    timelockEndsAt
                )
            );
            registry.activate(proposalId);
        } else if (invalidActivationKind == 3) {
            vm.expectRevert(
                Phase13GovernanceProposalRegistry_20260521.ActivationReadinessNotRecorded.selector
            );
            registry.activate(proposalId);
        } else {
            vm.expectRevert(
                abi.encodeWithSelector(
                    Phase13GovernanceProposalRegistry_20260521.SupersededProposalNotActive.selector,
                    supersededProposalId,
                    Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
                )
            );
            registry.activate(proposalId);
        }

        (Phase13GovernanceTypes_20260521.ProposalStatus afterStatus, uint64 afterTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(afterStatus), uint256(beforeStatus));
        assertEq(afterTimelockEndsAt, beforeTimelockEndsAt);
        if (supersededProposalId != bytes32(0)) {
            (
                Phase13GovernanceTypes_20260521.ProposalStatus afterSupersededStatus,
                uint64 afterSupersededTimelockEndsAt
            ) = _statusAndTimelock(supersededProposalId);
            assertEq(uint256(afterSupersededStatus), uint256(beforeSupersededStatus));
            assertEq(afterSupersededTimelockEndsAt, beforeSupersededTimelockEndsAt);
        }
    }

    function testFuzzPhase13PauseBlocksSubmissionTimelockAndActivation(uint64 delaySeed) public {
        bytes32 proposalId = _submitProposal("paused-guard");
        uint64 timelockEndsAt =
            uint64(block.timestamp) + uint64(bound(uint256(delaySeed), 1, 30 days));

        vm.prank(GUARDIAN);
        registry.setPaused(true);

        vm.expectRevert(UniverseAccess.Paused.selector);
        registry.submitProposal(
            keccak256("paused-submit"),
            Phase13GovernanceTypes_20260521.ProposalKind.GuiContentPack,
            keccak256("paused-content"),
            keccak256("paused-validation"),
            keccak256("paused-risk"),
            keccak256("paused-rollout"),
            keccak256("paused-rollback"),
            bytes32(0)
        );

        vm.expectRevert(UniverseAccess.Paused.selector);
        registry.scheduleTimelock(proposalId, timelockEndsAt);

        vm.expectRevert(UniverseAccess.Paused.selector);
        registry.activate(proposalId);

        uint8 securityKind = registry.REVIEW_KIND_SECURITY();
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        vm.expectRevert(UniverseAccess.Paused.selector);
        registry.recordReviewAttestation(
            proposalId,
            REVIEWER_A,
            securityKind,
            contentPackageHash,
            keccak256("paused-review-attestation")
        );

        vm.expectRevert(UniverseAccess.Paused.selector);
        registry.recordActivationReadiness(
            proposalId,
            contentPackageHash,
            keccak256("paused-schema-support"),
            keccak256("paused-indexer-client-sync")
        );

        assertFalse(registry.exists(keccak256("paused-submit")));
        (Phase13GovernanceTypes_20260521.ProposalStatus status, uint64 storedTimelockEndsAt) =
            _statusAndTimelock(proposalId);
        assertEq(uint256(status), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Submitted));
        assertEq(storedTimelockEndsAt, 0);
    }

    function _submitProposal(string memory salt) internal returns (bytes32 proposalId) {
        proposalId = keccak256(bytes(salt));
        vm.prank(ALICE);
        registry.submitProposal(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalKind.RegionExpansion,
            keccak256(abi.encodePacked(salt, ":content")),
            keccak256(abi.encodePacked(salt, ":validation")),
            keccak256(abi.encodePacked(salt, ":risk")),
            keccak256(abi.encodePacked(salt, ":rollout")),
            keccak256(abi.encodePacked(salt, ":rollback")),
            bytes32(0)
        );
    }

    function _submitSupersessionProposal(
        string memory salt,
        bytes32 supersedesProposalId
    )
        internal
        returns (bytes32 proposalId)
    {
        proposalId = keccak256(bytes(salt));
        vm.prank(ALICE);
        registry.submitProposal(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession,
            keccak256(abi.encodePacked(salt, ":content")),
            keccak256(abi.encodePacked(salt, ":validation")),
            keccak256(abi.encodePacked(salt, ":risk")),
            keccak256(abi.encodePacked(salt, ":rollout")),
            keccak256(abi.encodePacked(salt, ":rollback")),
            supersedesProposalId
        );
    }

    function _nonSupersessionProposalKind(uint8 proposalKindSeed)
        internal
        pure
        returns (Phase13GovernanceTypes_20260521.ProposalKind proposalKind)
    {
        uint8 proposalKindIndex = proposalKindSeed % 15;
        return Phase13GovernanceTypes_20260521.ProposalKind(proposalKindIndex);
    }

    function _approveScheduleAndActivate(
        bytes32 proposalId,
        uint64 delay,
        string memory reasonSalt
    )
        internal
    {
        _approveProposal(proposalId, reasonSalt);
        uint64 timelockEndsAt = uint64(block.timestamp) + delay;
        registry.scheduleTimelock(proposalId, timelockEndsAt);
        _recordActivationReadiness(proposalId, reasonSalt);
        vm.warp(timelockEndsAt);
        registry.activate(proposalId);
    }

    function _approveProposal(bytes32 proposalId, string memory reasonSalt) internal {
        _advanceToVoting(proposalId);
        _warpToVotingClose(proposalId);
        _recordPassingConsensusTally(proposalId, string.concat(reasonSalt, ":consensus-tally"));
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Approved,
            keccak256(bytes(reasonSalt))
        );
    }

    function _advanceToVoting(bytes32 proposalId) internal {
        _advanceToReview(proposalId);
        _recordReviewAttestations(
            proposalId, registry.BOOTSTRAP_MIN_REVIEW_ATTESTATIONS(), "review-before-voting"
        );
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
            keccak256("voting-before-approval")
        );
    }

    function _advanceToReview(bytes32 proposalId) internal {
        _advanceToValidated(proposalId);
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Review,
            keccak256("review-before-voting")
        );
    }

    function _advanceToValidated(bytes32 proposalId) internal {
        registry.markStatus(
            proposalId,
            Phase13GovernanceTypes_20260521.ProposalStatus.Validated,
            keccak256("validated-before-voting")
        );
    }

    function _recordReviewAttestations(
        bytes32 proposalId,
        uint64 attestationCount,
        string memory salt
    )
        internal
    {
        uint64 existingAttestationCount = registry.proposalReviewAttestationCount(proposalId);
        bytes32 contentPackageHash = _contentPackageHash(proposalId);
        for (uint64 attestationIndex = 0; attestationIndex < attestationCount; attestationIndex++) {
            address reviewer = _reviewAttesterForIndex(existingAttestationCount + attestationIndex);
            registry.setBootstrapReviewAttester(reviewer, true);
            registry.recordReviewAttestation(
                proposalId,
                reviewer,
                _reviewKindForIndex(existingAttestationCount + attestationIndex),
                contentPackageHash,
                keccak256(abi.encodePacked(salt, attestationIndex))
            );
        }
    }

    function _contentPackageHash(bytes32 proposalId)
        internal
        view
        returns (bytes32 contentPackageHash)
    {
        (,,,, contentPackageHash,,,,,,,,,) = registry.proposals(proposalId);
    }

    function _assertSubmittedProposalCore(
        bytes32 proposalId,
        Phase13GovernanceTypes_20260521.ProposalKind expectedKind,
        address expectedProposer,
        bytes32 expectedContentPackageHash,
        uint64 expectedSubmittedAt,
        bytes32 expectedSupersedesProposalId
    )
        internal
        view
    {
        (
            bytes32 storedProposalId,
            Phase13GovernanceTypes_20260521.ProposalKind storedKind,
            Phase13GovernanceTypes_20260521.ProposalStatus storedStatus,
            address proposer,
            bytes32 contentPackageHash,,,,,
            uint64 submittedAt,
            uint64 votingStartsAt,
            uint64 votingEndsAt,
            uint64 timelockEndsAt,
            bytes32 supersedesProposalId
        ) = registry.proposals(proposalId);

        assertEq(storedProposalId, proposalId);
        assertEq(uint256(storedKind), uint256(expectedKind));
        assertEq(
            uint256(storedStatus), uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Submitted)
        );
        assertEq(proposer, expectedProposer);
        assertEq(contentPackageHash, expectedContentPackageHash);
        assertEq(submittedAt, expectedSubmittedAt);
        assertEq(votingStartsAt, 0);
        assertEq(votingEndsAt, 0);
        assertEq(timelockEndsAt, 0);
        assertEq(supersedesProposalId, expectedSupersedesProposalId);
    }

    function _assertSubmittedProposalReviewHashes(
        bytes32 proposalId,
        bytes32 expectedValidationReportHash,
        bytes32 expectedRiskReportHash,
        bytes32 expectedRolloutPlanHash,
        bytes32 expectedRollbackPlanHash
    )
        internal
        view
    {
        (
            ,,,,,
            bytes32 validationReportHash,
            bytes32 riskReportHash,
            bytes32 rolloutPlanHash,
            bytes32 rollbackPlanHash,,,,,
        ) = registry.proposals(proposalId);

        assertEq(validationReportHash, expectedValidationReportHash);
        assertEq(riskReportHash, expectedRiskReportHash);
        assertEq(rolloutPlanHash, expectedRolloutPlanHash);
        assertEq(rollbackPlanHash, expectedRollbackPlanHash);
    }

    function _recordActivationReadiness(bytes32 proposalId, string memory salt) internal {
        registry.recordActivationReadiness(
            proposalId,
            _contentPackageHash(proposalId),
            keccak256(abi.encodePacked(salt, ":schema-support")),
            keccak256(abi.encodePacked(salt, ":indexer-client-sync"))
        );
    }

    function _reviewAttesterForIndex(uint64 attestationIndex) internal pure returns (address) {
        return address(uint160(0xD000 + attestationIndex));
    }

    function _reviewKindForIndex(uint64 attestationIndex) internal pure returns (uint8) {
        uint64 normalizedIndex = attestationIndex % 5;
        if (normalizedIndex == 0) return 1;
        if (normalizedIndex == 1) return 2;
        if (normalizedIndex == 2) return 3;
        if (normalizedIndex == 3) return 4;
        return 5;
    }

    function _recordPassingConsensusTally(bytes32 proposalId, string memory salt) internal {
        _recordConsensusVoterEvidence(proposalId, salt);
        registry.recordConsensusTally(proposalId, 100, 60, 30, 10, keccak256(bytes(salt)));
    }

    function _recordFailingConsensusTally(bytes32 proposalId, string memory salt) internal {
        _recordConsensusVoterEvidence(proposalId, salt);
        registry.recordConsensusRejectionTally(proposalId, 100, 59, 41, 0, keccak256(bytes(salt)));
    }

    function _recordConsensusVoterEvidence(bytes32 proposalId, string memory salt) internal {
        if (registry.proposalConsensusVoterEvidenceRecorded(proposalId)) return;
        registry.recordConsensusVoterEvidence(
            proposalId,
            keccak256(abi.encodePacked(salt, ":eligible-voters")),
            keccak256(abi.encodePacked(salt, ":vote-weights")),
            keccak256(abi.encodePacked(salt, ":delegations"))
        );
    }

    function _appealSourceStatus(uint8 sourceStatusSeed)
        internal
        pure
        returns (Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus)
    {
        uint8 sourceStatusKind = sourceStatusSeed % 5;
        if (sourceStatusKind == 0) return Phase13GovernanceTypes_20260521.ProposalStatus.Submitted;
        if (sourceStatusKind == 1) return Phase13GovernanceTypes_20260521.ProposalStatus.Validated;
        if (sourceStatusKind == 2) return Phase13GovernanceTypes_20260521.ProposalStatus.Review;
        if (sourceStatusKind == 3) return Phase13GovernanceTypes_20260521.ProposalStatus.Voting;
        return Phase13GovernanceTypes_20260521.ProposalStatus.Approved;
    }

    function _reviewAttestationBlockedSourceStatus(uint8 sourceStatusSeed)
        internal
        pure
        returns (Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus)
    {
        uint8 sourceStatusKind = sourceStatusSeed % 5;
        if (sourceStatusKind == 0) return Phase13GovernanceTypes_20260521.ProposalStatus.Submitted;
        if (sourceStatusKind == 1) return Phase13GovernanceTypes_20260521.ProposalStatus.Validated;
        if (sourceStatusKind == 2) return Phase13GovernanceTypes_20260521.ProposalStatus.Voting;
        if (sourceStatusKind == 3) return Phase13GovernanceTypes_20260521.ProposalStatus.Rejected;
        return Phase13GovernanceTypes_20260521.ProposalStatus.Appealed;
    }

    function _approvalSourceStatus(uint8 sourceStatusSeed)
        internal
        pure
        returns (Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus)
    {
        uint8 sourceStatusKind = sourceStatusSeed % 5;
        if (sourceStatusKind == 0) return Phase13GovernanceTypes_20260521.ProposalStatus.Submitted;
        if (sourceStatusKind == 1) return Phase13GovernanceTypes_20260521.ProposalStatus.Validated;
        if (sourceStatusKind == 2) return Phase13GovernanceTypes_20260521.ProposalStatus.Review;
        if (sourceStatusKind == 3) return Phase13GovernanceTypes_20260521.ProposalStatus.Rejected;
        return Phase13GovernanceTypes_20260521.ProposalStatus.Appealed;
    }

    function _rejectableSourceStatus(uint8 sourceStatusSeed)
        internal
        pure
        returns (Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus)
    {
        uint8 sourceStatusKind = sourceStatusSeed % 4;
        if (sourceStatusKind == 0) return Phase13GovernanceTypes_20260521.ProposalStatus.Submitted;
        if (sourceStatusKind == 1) return Phase13GovernanceTypes_20260521.ProposalStatus.Validated;
        if (sourceStatusKind == 2) return Phase13GovernanceTypes_20260521.ProposalStatus.Review;
        return Phase13GovernanceTypes_20260521.ProposalStatus.Voting;
    }

    function _blockedRejectionSource(uint8 sourceStatusSeed)
        internal
        returns (bytes32 proposalId, Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus)
    {
        uint8 sourceStatusKind = sourceStatusSeed % 8;
        if (sourceStatusKind == 0) {
            proposalId = _submitProposal("rejection-blocked-approved");
            _approveProposal(proposalId, "blocked-rejection-approved");
            return (proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Approved);
        }
        if (sourceStatusKind == 1) {
            proposalId = _submitProposal("rejection-blocked-appealed");
            registry.markStatus(
                proposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
                keccak256("blocked-rejection-appealed-rejected-first")
            );
            _warpToAppealOpen(proposalId);
            _recordAppealEvidence(proposalId, "blocked-rejection-appealed");
            registry.markStatus(
                proposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Appealed,
                keccak256("blocked-rejection-appealed")
            );
            return (proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Appealed);
        }
        if (sourceStatusKind == 2) {
            proposalId = _submitProposal("rejection-blocked-timelocked");
            _approveProposal(proposalId, "blocked-rejection-timelocked");
            uint64 timelockEndsAt =
                uint64(block.timestamp) + registry.BOOTSTRAP_MIN_TIMELOCK_DELAY();
            registry.scheduleTimelock(proposalId, timelockEndsAt);
            return (proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked);
        }
        if (sourceStatusKind == 3) {
            proposalId = _submitProposal("rejection-blocked-active");
            _approveScheduleAndActivate(
                proposalId, registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(), "blocked-rejection-active"
            );
            return (proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Active);
        }
        if (sourceStatusKind == 4) {
            proposalId = _submitProposal("rejection-blocked-paused");
            _approveScheduleAndActivate(
                proposalId,
                registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(),
                "blocked-rejection-paused-active"
            );
            registry.markStatus(
                proposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Paused,
                keccak256("blocked-rejection-paused")
            );
            return (proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Paused);
        }
        if (sourceStatusKind == 5) {
            proposalId = _submitProposal("rejection-blocked-deprecated");
            _approveScheduleAndActivate(
                proposalId,
                registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(),
                "blocked-rejection-deprecated-active"
            );
            registry.markStatus(
                proposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Deprecated,
                keccak256("blocked-rejection-deprecated")
            );
            return (proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Deprecated);
        }
        if (sourceStatusKind == 6) {
            proposalId = _submitProposal("rejection-blocked-migrated");
            _approveScheduleAndActivate(
                proposalId,
                registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(),
                "blocked-rejection-migrated-active"
            );
            registry.markStatus(
                proposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Migrated,
                keccak256("blocked-rejection-migrated")
            );
            return (proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Migrated);
        }

        proposalId = _submitProposal("rejection-blocked-superseded-original");
        _approveScheduleAndActivate(
            proposalId,
            registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(),
            "blocked-rejection-superseded-original-active"
        );
        bytes32 replacementProposalId =
            _submitSupersessionProposal("rejection-blocked-superseded-replacement", proposalId);
        _approveScheduleAndActivate(
            replacementProposalId,
            registry.BOOTSTRAP_MIN_TIMELOCK_DELAY(),
            "blocked-rejection-superseded-replacement-active"
        );
        return (proposalId, Phase13GovernanceTypes_20260521.ProposalStatus.Superseded);
    }

    function _preApprovalTargetStatus(uint8 statusSeed)
        internal
        pure
        returns (Phase13GovernanceTypes_20260521.ProposalStatus targetStatus)
    {
        uint8 statusKind = statusSeed % 3;
        if (statusKind == 0) return Phase13GovernanceTypes_20260521.ProposalStatus.Validated;
        if (statusKind == 1) return Phase13GovernanceTypes_20260521.ProposalStatus.Review;
        return Phase13GovernanceTypes_20260521.ProposalStatus.Voting;
    }

    function _invalidPreApprovalTransition(uint8 transitionSeed)
        internal
        pure
        returns (
            Phase13GovernanceTypes_20260521.ProposalStatus invalidSourceStatus,
            Phase13GovernanceTypes_20260521.ProposalStatus targetStatus
        )
    {
        uint8 transitionKind = transitionSeed % 6;
        if (transitionKind == 0) {
            return (
                Phase13GovernanceTypes_20260521.ProposalStatus.Review,
                Phase13GovernanceTypes_20260521.ProposalStatus.Validated
            );
        }
        if (transitionKind == 1) {
            return (
                Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
                Phase13GovernanceTypes_20260521.ProposalStatus.Validated
            );
        }
        if (transitionKind == 2) {
            return (
                Phase13GovernanceTypes_20260521.ProposalStatus.Submitted,
                Phase13GovernanceTypes_20260521.ProposalStatus.Review
            );
        }
        if (transitionKind == 3) {
            return (
                Phase13GovernanceTypes_20260521.ProposalStatus.Voting,
                Phase13GovernanceTypes_20260521.ProposalStatus.Review
            );
        }
        if (transitionKind == 4) {
            return (
                Phase13GovernanceTypes_20260521.ProposalStatus.Submitted,
                Phase13GovernanceTypes_20260521.ProposalStatus.Voting
            );
        }
        return (
            Phase13GovernanceTypes_20260521.ProposalStatus.Validated,
            Phase13GovernanceTypes_20260521.ProposalStatus.Voting
        );
    }

    function _canonRetirementStatus(uint8 statusSeed)
        internal
        pure
        returns (Phase13GovernanceTypes_20260521.ProposalStatus retirementStatus)
    {
        uint8 statusKind = statusSeed % 3;
        if (statusKind == 0) return Phase13GovernanceTypes_20260521.ProposalStatus.Paused;
        if (statusKind == 1) return Phase13GovernanceTypes_20260521.ProposalStatus.Deprecated;
        return Phase13GovernanceTypes_20260521.ProposalStatus.Migrated;
    }

    function _canonRetirementSourceStatus(uint8 sourceStatusSeed)
        internal
        pure
        returns (Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus)
    {
        uint8 sourceStatusKind = sourceStatusSeed % 7;
        if (sourceStatusKind == 0) return Phase13GovernanceTypes_20260521.ProposalStatus.Submitted;
        if (sourceStatusKind == 1) return Phase13GovernanceTypes_20260521.ProposalStatus.Validated;
        if (sourceStatusKind == 2) return Phase13GovernanceTypes_20260521.ProposalStatus.Review;
        if (sourceStatusKind == 3) return Phase13GovernanceTypes_20260521.ProposalStatus.Voting;
        if (sourceStatusKind == 4) return Phase13GovernanceTypes_20260521.ProposalStatus.Approved;
        if (sourceStatusKind == 5) return Phase13GovernanceTypes_20260521.ProposalStatus.Rejected;
        return Phase13GovernanceTypes_20260521.ProposalStatus.Appealed;
    }

    function _setReviewStatus(
        bytes32 proposalId,
        Phase13GovernanceTypes_20260521.ProposalStatus sourceStatus
    )
        internal
    {
        if (sourceStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Submitted) return;
        if (sourceStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Validated) {
            _advanceToValidated(proposalId);
            return;
        }
        if (sourceStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Review) {
            _advanceToReview(proposalId);
            return;
        }
        if (sourceStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Voting) {
            _advanceToVoting(proposalId);
            return;
        }
        if (sourceStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Approved) {
            _approveProposal(proposalId, "approved-source-status");
            return;
        }
        if (sourceStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Appealed) {
            registry.markStatus(
                proposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Rejected,
                keccak256("rejected-before-source-appeal")
            );
            _warpToAppealOpen(proposalId);
            _recordAppealEvidence(proposalId, "rejected-before-source-appeal");
        }
        registry.markStatus(proposalId, sourceStatus, keccak256("canon-retirement-source-status"));
    }

    function _setPreApprovalSourceForTarget(
        bytes32 proposalId,
        Phase13GovernanceTypes_20260521.ProposalStatus targetStatus
    )
        internal
    {
        if (targetStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Validated) return;
        if (targetStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Review) {
            _advanceToValidated(proposalId);
            return;
        }
        _advanceToReview(proposalId);
    }

    function _warpToVotingClose(bytes32 proposalId) internal {
        (,, uint64 votingEndsAt) = _statusAndVotingWindow(proposalId);
        vm.warp(votingEndsAt);
    }

    function _warpToAppealOpen(bytes32 proposalId) internal {
        vm.warp(registry.proposalAppealOpensAt(proposalId));
    }

    function _recordAppealEvidence(bytes32 proposalId, string memory salt) internal {
        registry.recordAppealEvidence(
            proposalId,
            keccak256(abi.encodePacked(salt, ":appeal-content")),
            keccak256(abi.encodePacked(salt, ":appeal-evidence"))
        );
    }

    function _statusAndTimelock(bytes32 proposalId)
        internal
        view
        returns (Phase13GovernanceTypes_20260521.ProposalStatus status, uint64 timelockEndsAt)
    {
        (,, status,,,,,,,,,, timelockEndsAt,) = registry.proposals(proposalId);
    }

    function _statusAndVotingWindow(bytes32 proposalId)
        internal
        view
        returns (
            Phase13GovernanceTypes_20260521.ProposalStatus status,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        )
    {
        (,, status,,,,,,,, votingStartsAt, votingEndsAt,,) = registry.proposals(proposalId);
    }

    function _statusVotingAndTimelock(bytes32 proposalId)
        internal
        view
        returns (
            Phase13GovernanceTypes_20260521.ProposalStatus status,
            uint64 timelockEndsAt,
            uint64 votingStartsAt,
            uint64 votingEndsAt
        )
    {
        (,, status,,,,,,,, votingStartsAt, votingEndsAt, timelockEndsAt,) =
            registry.proposals(proposalId);
    }

    function _assertConsensusTallyUnset(bytes32 proposalId) internal view {
        assertEq(registry.proposalConsensusTallyHash(proposalId), bytes32(0));
        assertEq(registry.proposalConsensusEligibleWeight(proposalId), 0);
        assertEq(registry.proposalConsensusParticipationWeight(proposalId), 0);
        assertEq(registry.proposalConsensusYesWeight(proposalId), 0);
        assertEq(registry.proposalConsensusNoWeight(proposalId), 0);
        assertEq(registry.proposalConsensusAbstainWeight(proposalId), 0);
        assertFalse(registry.proposalConsensusTallyPassed(proposalId));
    }

    function _assertProposalRecordUnset(bytes32 proposalId) internal view {
        (
            bytes32 storedProposalId,,
            Phase13GovernanceTypes_20260521.ProposalStatus status,
            address proposer,
            bytes32 contentPackageHash,
            bytes32 validationReportHash,
            bytes32 riskReportHash,
            bytes32 rolloutPlanHash,
            bytes32 rollbackPlanHash,
            uint64 submittedAt,
            uint64 votingStartsAt,
            uint64 votingEndsAt,
            uint64 timelockEndsAt,
            bytes32 supersedesProposalId
        ) = registry.proposals(proposalId);

        assertFalse(registry.exists(proposalId));
        assertEq(storedProposalId, bytes32(0));
        assertEq(uint256(status), 0);
        assertEq(proposer, address(0));
        assertEq(contentPackageHash, bytes32(0));
        assertEq(validationReportHash, bytes32(0));
        assertEq(riskReportHash, bytes32(0));
        assertEq(rolloutPlanHash, bytes32(0));
        assertEq(rollbackPlanHash, bytes32(0));
        assertEq(submittedAt, 0);
        assertEq(votingStartsAt, 0);
        assertEq(votingEndsAt, 0);
        assertEq(timelockEndsAt, 0);
        assertEq(supersedesProposalId, bytes32(0));
    }

    function _proposalRecordHash(bytes32 proposalId) internal view returns (bytes32) {
        (
            bytes32 storedProposalId,
            Phase13GovernanceTypes_20260521.ProposalKind kind,
            Phase13GovernanceTypes_20260521.ProposalStatus status,
            address proposer,
            bytes32 contentPackageHash,
            bytes32 validationReportHash,
            bytes32 riskReportHash,
            bytes32 rolloutPlanHash,
            bytes32 rollbackPlanHash,
            uint64 submittedAt,
            uint64 votingStartsAt,
            uint64 votingEndsAt,
            uint64 timelockEndsAt,
            bytes32 supersedesProposalId
        ) = registry.proposals(proposalId);

        return keccak256(
            abi.encode(
                storedProposalId,
                kind,
                status,
                proposer,
                contentPackageHash,
                validationReportHash,
                riskReportHash,
                rolloutPlanHash,
                rollbackPlanHash,
                submittedAt,
                votingStartsAt,
                votingEndsAt,
                timelockEndsAt,
                supersedesProposalId
            )
        );
    }

    function _supersedes(bytes32 proposalId) internal view returns (bytes32 supersedesProposalId) {
        (,,,,,,,,,,,,, supersedesProposalId) = registry.proposals(proposalId);
    }
}
