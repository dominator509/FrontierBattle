// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./Phase13GovernanceTypes_20260521.sol";
import "./UniverseAccess.sol";

/// @notice Phase 13 bootstrap scaffold only. Not audited. Not production-ready.
/// @dev This uses the shared bootstrap governance/guardian control. Production still requires audited Governor/Timelock replacement.
contract Phase13GovernanceProposalRegistry_20260521 is UniverseAccess {
    using Phase13GovernanceTypes_20260521 for Phase13GovernanceTypes_20260521.ProposalRecord;

    uint64 public constant BOOTSTRAP_VOTING_PERIOD = 7 days;
    uint64 public constant BOOTSTRAP_APPEAL_DELAY = 72 hours;
    uint64 public constant BOOTSTRAP_MIN_REVIEW_ATTESTATIONS = 2;
    uint64 public constant BOOTSTRAP_MIN_TIMELOCK_DELAY = 48 hours;
    uint64 public constant BOOTSTRAP_BPS_DENOMINATOR = 10_000;
    uint64 public constant BOOTSTRAP_QUORUM_BPS = 1_000;
    uint64 public constant BOOTSTRAP_APPROVAL_THRESHOLD_BPS = 6_000;
    uint8 public constant REVIEW_KIND_AUTOMATED_VALIDATOR = 1;
    uint8 public constant REVIEW_KIND_SECURITY = 2;
    uint8 public constant REVIEW_KIND_BALANCE = 3;
    uint8 public constant REVIEW_KIND_LORE = 4;
    uint8 public constant REVIEW_KIND_MODERATION = 5;

    mapping(bytes32 => Phase13GovernanceTypes_20260521.ProposalRecord) public proposals;
    mapping(bytes32 => bool) public exists;
    mapping(bytes32 => bytes32) public contentPackageProposalId;
    mapping(bytes32 => uint64) public proposalAppealOpensAt;
    mapping(bytes32 => bytes32) public proposalAppealContentPackageHash;
    mapping(bytes32 => bytes32) public proposalAppealEvidenceHash;
    mapping(bytes32 => bool) public proposalAppealEvidenceRecorded;
    mapping(bytes32 => uint64) public proposalReviewAttestationCount;
    mapping(bytes32 => uint64) public proposalReviewAttestationKindCount;
    mapping(bytes32 => mapping(bytes32 => bool)) public proposalReviewAttestationHashUsed;
    mapping(bytes32 => mapping(address => bool)) public proposalReviewAttesterUsed;
    mapping(bytes32 => mapping(uint8 => bool)) public proposalReviewAttestationKindUsed;
    mapping(address => bool) public bootstrapReviewAttesterApproved;
    mapping(bytes32 => bytes32) public proposalConsensusTallyHash;
    mapping(bytes32 => uint256) public proposalConsensusEligibleWeight;
    mapping(bytes32 => uint256) public proposalConsensusParticipationWeight;
    mapping(bytes32 => uint256) public proposalConsensusYesWeight;
    mapping(bytes32 => uint256) public proposalConsensusNoWeight;
    mapping(bytes32 => uint256) public proposalConsensusAbstainWeight;
    mapping(bytes32 => bool) public proposalConsensusTallyPassed;
    mapping(bytes32 => bytes32) public proposalConsensusEligibleVoterRootHash;
    mapping(bytes32 => bytes32) public proposalConsensusVoteWeightRootHash;
    mapping(bytes32 => bytes32) public proposalConsensusDelegationRootHash;
    mapping(bytes32 => bool) public proposalConsensusVoterEvidenceRecorded;
    mapping(bytes32 => bytes32) public proposalActivationReadinessContentHash;
    mapping(bytes32 => bytes32) public proposalActivationSchemaSupportHash;
    mapping(bytes32 => bytes32) public proposalActivationIndexerClientSyncHash;
    mapping(bytes32 => bool) public proposalActivationReadinessRecorded;

    event ProposalSubmitted(bytes32 indexed proposalId, address indexed proposer, Phase13GovernanceTypes_20260521.ProposalKind kind, bytes32 contentPackageHash);
    event ProposalStatusChanged(bytes32 indexed proposalId, Phase13GovernanceTypes_20260521.ProposalStatus oldStatus, Phase13GovernanceTypes_20260521.ProposalStatus newStatus, bytes32 reasonHash);
    event ProposalAppealEvidenceRecorded(
        bytes32 indexed proposalId,
        bytes32 appealContentPackageHash,
        bytes32 appealEvidenceHash
    );
    event ProposalTimelockScheduled(bytes32 indexed proposalId, uint64 timelockEndsAt);
    event ProposalActivated(bytes32 indexed proposalId, bytes32 contentPackageHash);
    event ProposalSuperseded(bytes32 indexed oldProposalId, bytes32 indexed newProposalId);
    event ProposalReviewAttested(
        bytes32 indexed proposalId,
        address indexed reviewer,
        uint8 indexed reviewKind,
        bytes32 reviewedContentPackageHash,
        uint64 attestationCount,
        bytes32 attestationHash
    );
    event BootstrapReviewAttesterSet(address indexed reviewer, bool approved);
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
    event ProposalActivationReadinessRecorded(
        bytes32 indexed proposalId,
        bytes32 contentPackageHash,
        bytes32 schemaSupportHash,
        bytes32 indexerClientSyncHash
    );

    error TimelockNotScheduled();
    error TimelockNotExpired(uint64 currentTimestamp, uint64 timelockEndsAt);
    error TimelockNotFuture(uint256 currentTimestamp, uint64 timelockEndsAt);
    error TimelockDelayTooShort(uint64 timelockDelay, uint64 requiredTimelockDelay);
    error VotingPeriodNotClosed(uint64 currentTimestamp, uint64 votingEndsAt);
    error AppealDelayNotElapsed(uint64 currentTimestamp, uint64 appealOpensAt);
    error EmptyAppealContentPackageHash();
    error EmptyAppealEvidenceHash();
    error AppealEvidenceAlreadyRecorded(bytes32 appealEvidenceHash);
    error ProposalNotRejectedForAppealEvidence(Phase13GovernanceTypes_20260521.ProposalStatus status);
    error AppealEvidenceNotRecorded();
    error EmptyReviewAttester();
    error EmptyReviewAttestationHash();
    error ReviewAttestationContentPackageMismatch(bytes32 reviewedContentPackageHash, bytes32 proposalContentPackageHash);
    error InvalidReviewAttestationKind(uint8 reviewKind);
    error DuplicateReviewAttestationHash(bytes32 attestationHash);
    error DuplicateReviewAttester(address reviewer);
    error DuplicateReviewAttestationKind(uint8 reviewKind);
    error ReviewAttesterNotApproved(address reviewer);
    error ProposalNotInReviewForAttestation(Phase13GovernanceTypes_20260521.ProposalStatus status);
    error InsufficientReviewAttestations(uint64 attestationCount, uint64 requiredAttestationCount);
    error EmptyConsensusTallyHash();
    error ProposalNotVotingForConsensus(Phase13GovernanceTypes_20260521.ProposalStatus status);
    error ConsensusTallyBeforeVotingClosed(uint64 currentTimestamp, uint64 votingEndsAt);
    error ConsensusEligibleWeightZero();
    error ConsensusParticipationExceedsEligible(uint256 participationWeight, uint256 eligibleWeight);
    error ConsensusParticipationBelowQuorum(uint256 participationWeight, uint256 requiredParticipationWeight);
    error ConsensusApprovalBelowThreshold(uint256 yesWeight, uint256 decisionWeight, uint256 requiredYesWeight);
    error ConsensusTallyAlreadyRecorded(bytes32 currentTallyHash);
    error ConsensusTallyPassesApprovalThreshold();
    error ConsensusTallyPassedCannotReject(bytes32 tallyHash);
    error ConsensusTallyRequiredForVotingRejection();
    error ConsensusTallyNotPassed();
    error EmptyConsensusEligibleVoterRootHash();
    error EmptyConsensusVoteWeightRootHash();
    error EmptyConsensusDelegationRootHash();
    error ProposalNotVotingForVoterEvidence(Phase13GovernanceTypes_20260521.ProposalStatus status);
    error ConsensusVoterEvidenceBeforeVotingClosed(uint64 currentTimestamp, uint64 votingEndsAt);
    error ConsensusVoterEvidenceAlreadyRecorded(bytes32 eligibleVoterRootHash);
    error ConsensusVoterEvidenceNotRecorded();
    error EmptyActivationSchemaSupportHash();
    error EmptyActivationIndexerClientSyncHash();
    error ActivationReadinessContentPackageMismatch(
        bytes32 readinessContentPackageHash,
        bytes32 proposalContentPackageHash
    );
    error ActivationReadinessAlreadyRecorded(bytes32 contentPackageHash);
    error ProposalNotTimelockedForActivationReadiness(Phase13GovernanceTypes_20260521.ProposalStatus status);
    error ActivationReadinessNotRecorded();
    error EmptyProposalId();
    error EmptyContentPackageHash();
    error EmptyValidationReportHash();
    error EmptyRiskReportHash();
    error EmptyRolloutPlanHash();
    error EmptyRollbackPlanHash();
    error DuplicateContentPackageHash(bytes32 contentPackageHash, bytes32 existingProposalId);
    error SelfSupersession();
    error SupersessionKindRequired(Phase13GovernanceTypes_20260521.ProposalKind kind);
    error SupersededProposalNotFound(bytes32 supersedesProposalId);
    error SupersededProposalNotActive(
        bytes32 supersedesProposalId,
        Phase13GovernanceTypes_20260521.ProposalStatus status
    );
    error ProposalNotApproved();
    error ProposalNotTimelocked();
    error InvalidPreApprovalLifecycleTransition(
        Phase13GovernanceTypes_20260521.ProposalStatus newStatus,
        Phase13GovernanceTypes_20260521.ProposalStatus oldStatus
    );
    error ProposalNotVotingForApproval(Phase13GovernanceTypes_20260521.ProposalStatus status);
    error ProposalNotRejectableFromStatus(Phase13GovernanceTypes_20260521.ProposalStatus status);
    error ProposalNotRejectedForAppeal(Phase13GovernanceTypes_20260521.ProposalStatus status);
    error ProposalNotActiveForCanonRetirement(
        Phase13GovernanceTypes_20260521.ProposalStatus newStatus,
        Phase13GovernanceTypes_20260521.ProposalStatus oldStatus
    );
    error EmptyStatusReasonHash(Phase13GovernanceTypes_20260521.ProposalStatus status);
    error ProtectedLifecycleStatus(Phase13GovernanceTypes_20260521.ProposalStatus status);

    modifier onlyExisting(bytes32 proposalId) {
        require(exists[proposalId], "PHASE13_PROPOSAL_NOT_FOUND");
        _;
    }

    constructor(address initialGovernance, address initialGuardian) UniverseAccess(initialGovernance, initialGuardian) {}

    function setBootstrapReviewAttester(address reviewer, bool approved) external onlyGovernance {
        if (reviewer == address(0)) revert EmptyReviewAttester();
        bootstrapReviewAttesterApproved[reviewer] = approved;
        emit BootstrapReviewAttesterSet(reviewer, approved);
    }

    function recordAppealEvidence(
        bytes32 proposalId,
        bytes32 appealContentPackageHash,
        bytes32 appealEvidenceHash
    ) external onlyGovernance whenNotPaused onlyExisting(proposalId) {
        Phase13GovernanceTypes_20260521.ProposalStatus status = proposals[proposalId].status;
        if (status != Phase13GovernanceTypes_20260521.ProposalStatus.Rejected) {
            revert ProposalNotRejectedForAppealEvidence(status);
        }
        if (appealContentPackageHash == bytes32(0)) revert EmptyAppealContentPackageHash();
        if (appealEvidenceHash == bytes32(0)) revert EmptyAppealEvidenceHash();
        if (proposalAppealEvidenceRecorded[proposalId]) {
            revert AppealEvidenceAlreadyRecorded(proposalAppealEvidenceHash[proposalId]);
        }

        proposalAppealContentPackageHash[proposalId] = appealContentPackageHash;
        proposalAppealEvidenceHash[proposalId] = appealEvidenceHash;
        proposalAppealEvidenceRecorded[proposalId] = true;
        emit ProposalAppealEvidenceRecorded(proposalId, appealContentPackageHash, appealEvidenceHash);
    }

    function recordReviewAttestation(
        bytes32 proposalId,
        address reviewer,
        uint8 reviewKind,
        bytes32 reviewedContentPackageHash,
        bytes32 attestationHash
    ) external onlyGovernance whenNotPaused onlyExisting(proposalId) {
        if (reviewer == address(0)) revert EmptyReviewAttester();
        if (!bootstrapReviewAttesterApproved[reviewer]) revert ReviewAttesterNotApproved(reviewer);
        if (!_isValidReviewKind(reviewKind)) revert InvalidReviewAttestationKind(reviewKind);
        if (attestationHash == bytes32(0)) revert EmptyReviewAttestationHash();
        bytes32 proposalContentPackageHash = proposals[proposalId].contentPackageHash;
        if (reviewedContentPackageHash != proposalContentPackageHash) {
            revert ReviewAttestationContentPackageMismatch(reviewedContentPackageHash, proposalContentPackageHash);
        }
        Phase13GovernanceTypes_20260521.ProposalStatus status = proposals[proposalId].status;
        if (status != Phase13GovernanceTypes_20260521.ProposalStatus.Review) {
            revert ProposalNotInReviewForAttestation(status);
        }
        if (proposalReviewAttestationHashUsed[proposalId][attestationHash]) {
            revert DuplicateReviewAttestationHash(attestationHash);
        }
        if (proposalReviewAttesterUsed[proposalId][reviewer]) {
            revert DuplicateReviewAttester(reviewer);
        }
        if (proposalReviewAttestationKindUsed[proposalId][reviewKind]) {
            revert DuplicateReviewAttestationKind(reviewKind);
        }

        proposalReviewAttestationHashUsed[proposalId][attestationHash] = true;
        proposalReviewAttesterUsed[proposalId][reviewer] = true;
        proposalReviewAttestationKindUsed[proposalId][reviewKind] = true;
        proposalReviewAttestationCount[proposalId] += 1;
        proposalReviewAttestationKindCount[proposalId] += 1;
        emit ProposalReviewAttested(
            proposalId,
            reviewer,
            reviewKind,
            reviewedContentPackageHash,
            proposalReviewAttestationCount[proposalId],
            attestationHash
        );
    }

    function recordConsensusVoterEvidence(
        bytes32 proposalId,
        bytes32 eligibleVoterRootHash,
        bytes32 voteWeightRootHash,
        bytes32 delegationRootHash
    ) external onlyGovernance whenNotPaused onlyExisting(proposalId) {
        Phase13GovernanceTypes_20260521.ProposalStatus status = proposals[proposalId].status;
        if (status != Phase13GovernanceTypes_20260521.ProposalStatus.Voting) {
            revert ProposalNotVotingForVoterEvidence(status);
        }
        // forge-lint: disable-next-line(block-timestamp)
        uint64 currentTimestamp = uint64(block.timestamp);
        uint64 votingEndsAt = proposals[proposalId].votingEndsAt;
        if (currentTimestamp < votingEndsAt) {
            revert ConsensusVoterEvidenceBeforeVotingClosed(currentTimestamp, votingEndsAt);
        }
        if (eligibleVoterRootHash == bytes32(0)) revert EmptyConsensusEligibleVoterRootHash();
        if (voteWeightRootHash == bytes32(0)) revert EmptyConsensusVoteWeightRootHash();
        if (delegationRootHash == bytes32(0)) revert EmptyConsensusDelegationRootHash();
        if (proposalConsensusVoterEvidenceRecorded[proposalId]) {
            revert ConsensusVoterEvidenceAlreadyRecorded(proposalConsensusEligibleVoterRootHash[proposalId]);
        }

        proposalConsensusEligibleVoterRootHash[proposalId] = eligibleVoterRootHash;
        proposalConsensusVoteWeightRootHash[proposalId] = voteWeightRootHash;
        proposalConsensusDelegationRootHash[proposalId] = delegationRootHash;
        proposalConsensusVoterEvidenceRecorded[proposalId] = true;
        emit ProposalConsensusVoterEvidenceRecorded(
            proposalId,
            eligibleVoterRootHash,
            voteWeightRootHash,
            delegationRootHash
        );
    }

    function recordConsensusTally(
        bytes32 proposalId,
        uint256 eligibleWeight,
        uint256 yesWeight,
        uint256 noWeight,
        uint256 abstainWeight,
        bytes32 tallyHash
    ) external onlyGovernance whenNotPaused onlyExisting(proposalId) {
        if (tallyHash == bytes32(0)) revert EmptyConsensusTallyHash();
        Phase13GovernanceTypes_20260521.ProposalStatus status = proposals[proposalId].status;
        if (status != Phase13GovernanceTypes_20260521.ProposalStatus.Voting) {
            revert ProposalNotVotingForConsensus(status);
        }
        // forge-lint: disable-next-line(block-timestamp)
        uint64 currentTimestamp = uint64(block.timestamp);
        uint64 votingEndsAt = proposals[proposalId].votingEndsAt;
        if (currentTimestamp < votingEndsAt) revert ConsensusTallyBeforeVotingClosed(currentTimestamp, votingEndsAt);
        if (proposalConsensusTallyHash[proposalId] != bytes32(0)) {
            revert ConsensusTallyAlreadyRecorded(proposalConsensusTallyHash[proposalId]);
        }
        if (!proposalConsensusVoterEvidenceRecorded[proposalId]) revert ConsensusVoterEvidenceNotRecorded();
        if (eligibleWeight == 0) revert ConsensusEligibleWeightZero();

        uint256 participationWeight = yesWeight + noWeight + abstainWeight;
        if (participationWeight > eligibleWeight) {
            revert ConsensusParticipationExceedsEligible(participationWeight, eligibleWeight);
        }
        uint256 requiredParticipationWeight = _ceilBps(eligibleWeight, BOOTSTRAP_QUORUM_BPS);
        if (participationWeight < requiredParticipationWeight) {
            revert ConsensusParticipationBelowQuorum(participationWeight, requiredParticipationWeight);
        }

        uint256 decisionWeight = yesWeight + noWeight;
        uint256 requiredYesWeight = decisionWeight == 0
            ? 1
            : _ceilBps(decisionWeight, BOOTSTRAP_APPROVAL_THRESHOLD_BPS);
        if (yesWeight < requiredYesWeight) {
            revert ConsensusApprovalBelowThreshold(yesWeight, decisionWeight, requiredYesWeight);
        }

        proposalConsensusTallyHash[proposalId] = tallyHash;
        proposalConsensusEligibleWeight[proposalId] = eligibleWeight;
        proposalConsensusParticipationWeight[proposalId] = participationWeight;
        proposalConsensusYesWeight[proposalId] = yesWeight;
        proposalConsensusNoWeight[proposalId] = noWeight;
        proposalConsensusAbstainWeight[proposalId] = abstainWeight;
        proposalConsensusTallyPassed[proposalId] = true;

        emit ProposalConsensusTallyRecorded(
            proposalId,
            eligibleWeight,
            yesWeight,
            noWeight,
            abstainWeight,
            tallyHash
        );
    }

    function recordConsensusRejectionTally(
        bytes32 proposalId,
        uint256 eligibleWeight,
        uint256 yesWeight,
        uint256 noWeight,
        uint256 abstainWeight,
        bytes32 tallyHash
    ) external onlyGovernance whenNotPaused onlyExisting(proposalId) {
        if (tallyHash == bytes32(0)) revert EmptyConsensusTallyHash();
        Phase13GovernanceTypes_20260521.ProposalStatus status = proposals[proposalId].status;
        if (status != Phase13GovernanceTypes_20260521.ProposalStatus.Voting) {
            revert ProposalNotVotingForConsensus(status);
        }
        // forge-lint: disable-next-line(block-timestamp)
        uint64 currentTimestamp = uint64(block.timestamp);
        uint64 votingEndsAt = proposals[proposalId].votingEndsAt;
        if (currentTimestamp < votingEndsAt) revert ConsensusTallyBeforeVotingClosed(currentTimestamp, votingEndsAt);
        if (proposalConsensusTallyHash[proposalId] != bytes32(0)) {
            revert ConsensusTallyAlreadyRecorded(proposalConsensusTallyHash[proposalId]);
        }
        if (!proposalConsensusVoterEvidenceRecorded[proposalId]) revert ConsensusVoterEvidenceNotRecorded();
        if (eligibleWeight == 0) revert ConsensusEligibleWeightZero();

        uint256 participationWeight = yesWeight + noWeight + abstainWeight;
        if (participationWeight > eligibleWeight) {
            revert ConsensusParticipationExceedsEligible(participationWeight, eligibleWeight);
        }
        uint256 requiredParticipationWeight = _ceilBps(eligibleWeight, BOOTSTRAP_QUORUM_BPS);
        uint256 decisionWeight = yesWeight + noWeight;
        uint256 requiredYesWeight = decisionWeight == 0
            ? 1
            : _ceilBps(decisionWeight, BOOTSTRAP_APPROVAL_THRESHOLD_BPS);
        if (participationWeight >= requiredParticipationWeight && yesWeight >= requiredYesWeight) {
            revert ConsensusTallyPassesApprovalThreshold();
        }

        proposalConsensusTallyHash[proposalId] = tallyHash;
        proposalConsensusEligibleWeight[proposalId] = eligibleWeight;
        proposalConsensusParticipationWeight[proposalId] = participationWeight;
        proposalConsensusYesWeight[proposalId] = yesWeight;
        proposalConsensusNoWeight[proposalId] = noWeight;
        proposalConsensusAbstainWeight[proposalId] = abstainWeight;
        proposalConsensusTallyPassed[proposalId] = false;

        emit ProposalConsensusTallyRecorded(
            proposalId,
            eligibleWeight,
            yesWeight,
            noWeight,
            abstainWeight,
            tallyHash
        );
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
    ) external whenNotPaused {
        if (proposalId == bytes32(0)) revert EmptyProposalId();
        if (contentPackageHash == bytes32(0)) revert EmptyContentPackageHash();
        if (validationReportHash == bytes32(0)) revert EmptyValidationReportHash();
        if (riskReportHash == bytes32(0)) revert EmptyRiskReportHash();
        if (rolloutPlanHash == bytes32(0)) revert EmptyRolloutPlanHash();
        if (rollbackPlanHash == bytes32(0)) revert EmptyRollbackPlanHash();
        if (contentPackageProposalId[contentPackageHash] != bytes32(0)) {
            revert DuplicateContentPackageHash(contentPackageHash, contentPackageProposalId[contentPackageHash]);
        }
        if (supersedesProposalId == proposalId) revert SelfSupersession();
        if (
            supersedesProposalId != bytes32(0)
                && kind != Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession
        ) {
            revert SupersessionKindRequired(kind);
        }
        if (supersedesProposalId != bytes32(0) && !exists[supersedesProposalId]) {
            revert SupersededProposalNotFound(supersedesProposalId);
        }
        require(!exists[proposalId], "PHASE13_DUPLICATE_PROPOSAL");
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
        contentPackageProposalId[contentPackageHash] = proposalId;
        emit ProposalSubmitted(proposalId, msg.sender, kind, contentPackageHash);
    }

    function markStatus(
        bytes32 proposalId,
        Phase13GovernanceTypes_20260521.ProposalStatus newStatus,
        bytes32 reasonHash
    ) external onlyGovernance onlyExisting(proposalId) {
        if (
            newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Draft
                || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
                || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked
                || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Active
                || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Superseded
        ) {
            revert ProtectedLifecycleStatus(newStatus);
        }
        Phase13GovernanceTypes_20260521.ProposalStatus oldStatus = proposals[proposalId].status;
        if (
            (
                newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Validated
                    && oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
            )
                || (
                    newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Review
                        && oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Validated
                )
                || (
                    newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Voting
                        && oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Review
                )
        ) {
            revert InvalidPreApprovalLifecycleTransition(newStatus, oldStatus);
        }
        if (
            newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Approved
                && oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Voting
        ) {
            revert ProposalNotVotingForApproval(oldStatus);
        }
        if (
            newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Rejected
                && oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Submitted
                && oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Validated
                && oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Review
                && oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Voting
        ) {
            revert ProposalNotRejectableFromStatus(oldStatus);
        }
        if (
            newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Appealed
                && oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Rejected
        ) {
            revert ProposalNotRejectedForAppeal(oldStatus);
        }
        if (
            (
                newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Paused
                    || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Deprecated
                    || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Migrated
            ) && oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Active
        ) {
            revert ProposalNotActiveForCanonRetirement(newStatus, oldStatus);
        }
        if (
            (
                newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Validated
                    || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Review
                    || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Voting
                    || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Approved
                    || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Rejected
                    || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Appealed
                    || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Paused
                    || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Deprecated
                    || newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Migrated
            ) && reasonHash == bytes32(0)
        ) {
            revert EmptyStatusReasonHash(newStatus);
        }
        if (
            newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Voting
                && proposalReviewAttestationCount[proposalId] < BOOTSTRAP_MIN_REVIEW_ATTESTATIONS
        ) {
            revert InsufficientReviewAttestations(
                proposalReviewAttestationCount[proposalId],
                BOOTSTRAP_MIN_REVIEW_ATTESTATIONS
            );
        }
        if (
            (
                newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Approved
                    || (
                        newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Rejected
                            && oldStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Voting
                    )
            // forge-lint: disable-next-line(block-timestamp)
            ) && block.timestamp < proposals[proposalId].votingEndsAt
        ) {
            revert VotingPeriodNotClosed(uint64(block.timestamp), proposals[proposalId].votingEndsAt);
        }
        if (
            newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Appealed
                // forge-lint: disable-next-line(block-timestamp)
                && block.timestamp < proposalAppealOpensAt[proposalId]
        ) {
            revert AppealDelayNotElapsed(uint64(block.timestamp), proposalAppealOpensAt[proposalId]);
        }
        if (
            newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Appealed
                && !proposalAppealEvidenceRecorded[proposalId]
        ) {
            revert AppealEvidenceNotRecorded();
        }
        if (
            newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Rejected
                && oldStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Voting
                && proposalConsensusTallyPassed[proposalId]
        ) {
            revert ConsensusTallyPassedCannotReject(proposalConsensusTallyHash[proposalId]);
        }
        if (
            newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Rejected
                && oldStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Voting
                && proposalConsensusTallyHash[proposalId] == bytes32(0)
        ) {
            revert ConsensusTallyRequiredForVotingRejection();
        }
        if (
            newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Approved
                && !proposalConsensusTallyPassed[proposalId]
        ) {
            revert ConsensusTallyNotPassed();
        }
        proposals[proposalId].status = newStatus;
        if (newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Voting) {
            proposals[proposalId].votingStartsAt = uint64(block.timestamp);
            proposals[proposalId].votingEndsAt = uint64(block.timestamp) + BOOTSTRAP_VOTING_PERIOD;
        }
        if (newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Rejected) {
            proposalAppealOpensAt[proposalId] = uint64(block.timestamp) + BOOTSTRAP_APPEAL_DELAY;
        }
        emit ProposalStatusChanged(proposalId, oldStatus, newStatus, reasonHash);
    }

    function scheduleTimelock(bytes32 proposalId, uint64 timelockEndsAt)
        external
        onlyGovernance
        whenNotPaused
        onlyExisting(proposalId)
    {
        if (proposals[proposalId].status != Phase13GovernanceTypes_20260521.ProposalStatus.Approved) {
            revert ProposalNotApproved();
        }
        // forge-lint: disable-next-line(block-timestamp)
        uint64 currentTimestamp = uint64(block.timestamp);
        if (timelockEndsAt <= currentTimestamp) revert TimelockNotFuture(currentTimestamp, timelockEndsAt);
        uint64 timelockDelay = timelockEndsAt - currentTimestamp;
        if (timelockDelay < BOOTSTRAP_MIN_TIMELOCK_DELAY) {
            revert TimelockDelayTooShort(timelockDelay, BOOTSTRAP_MIN_TIMELOCK_DELAY);
        }

        Phase13GovernanceTypes_20260521.ProposalStatus oldStatus = proposals[proposalId].status;
        proposals[proposalId].status = Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked;
        proposals[proposalId].timelockEndsAt = timelockEndsAt;
        emit ProposalStatusChanged(proposalId, oldStatus, Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked, bytes32(0));
        emit ProposalTimelockScheduled(proposalId, timelockEndsAt);
    }

    function recordActivationReadiness(
        bytes32 proposalId,
        bytes32 readinessContentPackageHash,
        bytes32 schemaSupportHash,
        bytes32 indexerClientSyncHash
    ) external onlyGovernance whenNotPaused onlyExisting(proposalId) {
        Phase13GovernanceTypes_20260521.ProposalStatus status = proposals[proposalId].status;
        if (status != Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked) {
            revert ProposalNotTimelockedForActivationReadiness(status);
        }
        if (schemaSupportHash == bytes32(0)) revert EmptyActivationSchemaSupportHash();
        if (indexerClientSyncHash == bytes32(0)) revert EmptyActivationIndexerClientSyncHash();
        bytes32 proposalContentPackageHash = proposals[proposalId].contentPackageHash;
        if (readinessContentPackageHash != proposalContentPackageHash) {
            revert ActivationReadinessContentPackageMismatch(readinessContentPackageHash, proposalContentPackageHash);
        }
        if (proposalActivationReadinessRecorded[proposalId]) {
            revert ActivationReadinessAlreadyRecorded(proposalActivationReadinessContentHash[proposalId]);
        }

        proposalActivationReadinessContentHash[proposalId] = readinessContentPackageHash;
        proposalActivationSchemaSupportHash[proposalId] = schemaSupportHash;
        proposalActivationIndexerClientSyncHash[proposalId] = indexerClientSyncHash;
        proposalActivationReadinessRecorded[proposalId] = true;
        emit ProposalActivationReadinessRecorded(
            proposalId,
            readinessContentPackageHash,
            schemaSupportHash,
            indexerClientSyncHash
        );
    }

    function _isValidReviewKind(uint8 reviewKind) internal pure returns (bool) {
        return reviewKind >= REVIEW_KIND_AUTOMATED_VALIDATOR && reviewKind <= REVIEW_KIND_MODERATION;
    }

    function activate(bytes32 proposalId) external onlyGovernance whenNotPaused onlyExisting(proposalId) {
        if (proposals[proposalId].status != Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked) {
            revert ProposalNotTimelocked();
        }
        uint64 timelockEndsAt = proposals[proposalId].timelockEndsAt;
        if (timelockEndsAt == 0) revert TimelockNotScheduled();
        // forge-lint: disable-next-line(block-timestamp)
        if (block.timestamp < timelockEndsAt) revert TimelockNotExpired(uint64(block.timestamp), timelockEndsAt);
        if (!proposalActivationReadinessRecorded[proposalId]) revert ActivationReadinessNotRecorded();

        Phase13GovernanceTypes_20260521.ProposalRecord storage proposal = proposals[proposalId];
        bytes32 supersedesProposalId = proposal.supersedesProposalId;
        if (supersedesProposalId != bytes32(0)) {
            Phase13GovernanceTypes_20260521.ProposalStatus supersededStatus = proposals[supersedesProposalId].status;
            if (supersededStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Active) {
                revert SupersededProposalNotActive(supersedesProposalId, supersededStatus);
            }
        }

        Phase13GovernanceTypes_20260521.ProposalStatus oldStatus = proposal.status;
        proposal.status = Phase13GovernanceTypes_20260521.ProposalStatus.Active;
        emit ProposalStatusChanged(proposalId, oldStatus, Phase13GovernanceTypes_20260521.ProposalStatus.Active, bytes32(0));
        emit ProposalActivated(proposalId, proposal.contentPackageHash);

        if (supersedesProposalId != bytes32(0)) {
            proposals[supersedesProposalId].status = Phase13GovernanceTypes_20260521.ProposalStatus.Superseded;
            emit ProposalStatusChanged(
                supersedesProposalId,
                Phase13GovernanceTypes_20260521.ProposalStatus.Active,
                Phase13GovernanceTypes_20260521.ProposalStatus.Superseded,
                proposalId
            );
            emit ProposalSuperseded(supersedesProposalId, proposalId);
        }
    }

    function _ceilBps(uint256 value, uint256 bps) private pure returns (uint256) {
        return (value * bps + BOOTSTRAP_BPS_DENOMINATOR - 1) / BOOTSTRAP_BPS_DENOMINATOR;
    }
}
