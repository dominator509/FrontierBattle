// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {UniverseAccess} from "./UniverseAccess.sol";
import {CanonicalTypes} from "./CanonicalTypes.sol";

/// @notice Compact on-chain settlement and economy-balance registry.
/// @dev Full replays, validator reports, and release exports remain off-chain/content-addressed.
contract SettlementRegistry is UniverseAccess {
    mapping(bytes32 => CanonicalTypes.SettlementRecord) internal settlements;
    mapping(bytes32 => bool) public settlementExists;
    mapping(bytes32 => bool) public sessionSettled;
    mapping(bytes32 => mapping(address => bool)) internal settlementParticipants;
    mapping(address => mapping(bytes32 => uint256)) internal balances;
    mapping(address => bool) public validators;

    event ValidatorStatusChanged(address indexed validator, bool approved);
    event SettlementRecorded(
        bytes32 indexed settlementId,
        bytes32 indexed sessionId,
        CanonicalTypes.SettlementKind indexed kind,
        address validator,
        bytes32 finalBalanceRoot,
        uint256 participantCount,
        uint256 balanceDeltaCount
    );
    event EconomyBalanceChanged(
        bytes32 indexed settlementId,
        address indexed account,
        bytes32 indexed assetId,
        int256 amount,
        uint256 finalBalance,
        bytes32 reasonHash
    );

    error NotValidatorOrGovernance(address caller);
    error ValidatorNotApproved(address validator);
    error EmptySettlementField(bytes32 field);
    error SettlementAlreadyExists(bytes32 settlementId);
    error SessionAlreadySettled(bytes32 sessionId);
    error ParticipantRequired();
    error DuplicateParticipant(address participant);
    error ZeroParticipant();
    error BalanceDeltaRequired();
    error BalanceDeltaAccountZero();
    error BalanceDeltaAssetMissing();
    error BalanceDeltaReasonMissing();
    error ZeroBalanceDelta();
    error BalanceDeltaParticipantMissing(address account);
    error BalanceDeltaUnderflow(address account, bytes32 assetId, uint256 balance, uint256 debit);
    error FinalBalanceRootMismatch(bytes32 expected, bytes32 actual);
    error EmptyEvidenceUri();

    struct SettlementInput {
        CanonicalTypes.SettlementKind kind;
        bytes32 sessionId;
        bytes32 rulesetHash;
        bytes32 preStateHash;
        bytes32 commandLogHash;
        bytes32 replayHash;
        bytes32 resultHash;
        bytes32 rewardRoot;
        bytes32 finalBalanceRoot;
        bytes32 validatorEvidenceHash;
        address[] participants;
        address validator;
        string evidenceUri;
        bytes32 salt;
    }

    constructor(address initialGovernance, address initialGuardian)
        UniverseAccess(initialGovernance, initialGuardian)
    {}

    modifier onlyValidatorOrGovernance(address validator) {
        if (msg.sender != governance && !validators[msg.sender]) {
            revert NotValidatorOrGovernance(msg.sender);
        }
        address actualValidator = validator == address(0) ? msg.sender : validator;
        if (actualValidator != governance && !validators[actualValidator]) {
            revert ValidatorNotApproved(actualValidator);
        }
        if (msg.sender != governance && actualValidator != msg.sender) {
            revert ValidatorNotApproved(actualValidator);
        }
        _;
    }

    function setValidator(address validator, bool approved) external onlyGovernance {
        if (validator == address(0)) revert ZeroAddress();
        validators[validator] = approved;
        emit ValidatorStatusChanged(validator, approved);
    }

    function computeSettlementId(SettlementInput calldata input) public pure returns (bytes32) {
        return keccak256(
            abi.encode(
                input.kind,
                input.sessionId,
                input.commandLogHash,
                input.replayHash,
                input.resultHash,
                input.rewardRoot,
                input.finalBalanceRoot,
                input.validatorEvidenceHash,
                input.salt
            )
        );
    }

    function computeNextBalanceRoot(
        bytes32 previousRoot,
        address account,
        bytes32 assetId,
        uint256 finalBalance
    )
        public
        pure
        returns (bytes32)
    {
        return sha256(abi.encode(previousRoot, account, assetId, finalBalance));
    }

    function recordSettlement(
        SettlementInput calldata input,
        CanonicalTypes.BalanceDelta[] calldata balanceDeltas
    )
        external
        onlyValidatorOrGovernance(input.validator)
        whenNotPaused
        returns (bytes32 settlementId)
    {
        _validateSettlementInput(input, balanceDeltas.length);

        settlementId = computeSettlementId(input);
        if (settlementExists[settlementId]) revert SettlementAlreadyExists(settlementId);
        if (sessionSettled[input.sessionId]) revert SessionAlreadySettled(input.sessionId);

        _storeParticipants(settlementId, input.participants);
        bytes32 computedFinalBalanceRoot = _applyBalanceDeltas(settlementId, balanceDeltas);
        if (computedFinalBalanceRoot != input.finalBalanceRoot) {
            revert FinalBalanceRootMismatch(input.finalBalanceRoot, computedFinalBalanceRoot);
        }

        address actualValidator = input.validator == address(0) ? msg.sender : input.validator;
        settlements[settlementId] = CanonicalTypes.SettlementRecord({
            settlementId: settlementId,
            kind: input.kind,
            sessionId: input.sessionId,
            rulesetHash: input.rulesetHash,
            preStateHash: input.preStateHash,
            commandLogHash: input.commandLogHash,
            replayHash: input.replayHash,
            resultHash: input.resultHash,
            rewardRoot: input.rewardRoot,
            finalBalanceRoot: input.finalBalanceRoot,
            validatorEvidenceHash: input.validatorEvidenceHash,
            validator: actualValidator,
            evidenceUri: input.evidenceUri,
            recordedAt: uint64(block.timestamp),
            participantCount: input.participants.length,
            balanceDeltaCount: balanceDeltas.length
        });
        settlementExists[settlementId] = true;
        sessionSettled[input.sessionId] = true;

        emit SettlementRecorded(
            settlementId,
            input.sessionId,
            input.kind,
            actualValidator,
            input.finalBalanceRoot,
            input.participants.length,
            balanceDeltas.length
        );
    }

    function getSettlement(bytes32 settlementId)
        external
        view
        returns (CanonicalTypes.SettlementRecord memory)
    {
        if (!settlementExists[settlementId]) revert EmptySettlementField("settlementId");
        return settlements[settlementId];
    }

    function balanceOf(address account, bytes32 assetId) external view returns (uint256) {
        return balances[account][assetId];
    }

    function isSettlementParticipant(bytes32 settlementId, address participant)
        external
        view
        returns (bool)
    {
        return settlementParticipants[settlementId][participant];
    }

    function _validateSettlementInput(SettlementInput calldata input, uint256 deltaCount) internal pure {
        if (input.kind == CanonicalTypes.SettlementKind.Unknown) revert EmptySettlementField("kind");
        if (input.sessionId == bytes32(0)) revert EmptySettlementField("sessionId");
        if (input.rulesetHash == bytes32(0)) revert EmptySettlementField("rulesetHash");
        if (input.preStateHash == bytes32(0)) revert EmptySettlementField("preStateHash");
        if (input.commandLogHash == bytes32(0)) revert EmptySettlementField("commandLogHash");
        if (input.replayHash == bytes32(0)) revert EmptySettlementField("replayHash");
        if (input.resultHash == bytes32(0)) revert EmptySettlementField("resultHash");
        if (input.rewardRoot == bytes32(0)) revert EmptySettlementField("rewardRoot");
        if (input.finalBalanceRoot == bytes32(0)) revert EmptySettlementField("finalBalanceRoot");
        if (input.validatorEvidenceHash == bytes32(0)) {
            revert EmptySettlementField("validatorEvidenceHash");
        }
        if (bytes(input.evidenceUri).length == 0) revert EmptyEvidenceUri();
        if (input.participants.length == 0) revert ParticipantRequired();
        if (deltaCount == 0) revert BalanceDeltaRequired();
    }

    function _storeParticipants(bytes32 settlementId, address[] calldata participants) internal {
        for (uint256 index = 0; index < participants.length; index++) {
            address participant = participants[index];
            if (participant == address(0)) revert ZeroParticipant();
            if (settlementParticipants[settlementId][participant]) revert DuplicateParticipant(participant);
            settlementParticipants[settlementId][participant] = true;
        }
    }

    function _applyBalanceDeltas(
        bytes32 settlementId,
        CanonicalTypes.BalanceDelta[] calldata balanceDeltas
    )
        internal
        returns (bytes32 finalBalanceRoot)
    {
        for (uint256 index = 0; index < balanceDeltas.length; index++) {
            CanonicalTypes.BalanceDelta calldata delta = balanceDeltas[index];
            if (delta.account == address(0)) revert BalanceDeltaAccountZero();
            if (delta.assetId == bytes32(0)) revert BalanceDeltaAssetMissing();
            if (delta.reasonHash == bytes32(0)) revert BalanceDeltaReasonMissing();
            if (delta.amount == 0) revert ZeroBalanceDelta();
            if (!settlementParticipants[settlementId][delta.account]) {
                revert BalanceDeltaParticipantMissing(delta.account);
            }

            uint256 currentBalance = balances[delta.account][delta.assetId];
            uint256 nextBalance;
            if (delta.amount > 0) {
                nextBalance = currentBalance + uint256(delta.amount);
            } else {
                uint256 debit = uint256(-delta.amount);
                if (debit > currentBalance) {
                    revert BalanceDeltaUnderflow(delta.account, delta.assetId, currentBalance, debit);
                }
                nextBalance = currentBalance - debit;
            }

            balances[delta.account][delta.assetId] = nextBalance;
            finalBalanceRoot =
                computeNextBalanceRoot(finalBalanceRoot, delta.account, delta.assetId, nextBalance);
            emit EconomyBalanceChanged(
                settlementId,
                delta.account,
                delta.assetId,
                delta.amount,
                nextBalance,
                delta.reasonHash
            );
        }
    }
}
