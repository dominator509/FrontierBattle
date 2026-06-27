// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CanonicalTypes} from "../src/CanonicalTypes.sol";
import {SettlementRegistry} from "../src/SettlementRegistry.sol";
import {TitleRegistry} from "../src/TitleRegistry.sol";
import {UniverseAccess} from "../src/UniverseAccess.sol";

contract SettlementRegistryTest is Test {
    address internal constant GUARDIAN = address(0xA11CE);
    address internal constant VALIDATOR = address(0xDA7A);
    address internal constant UNAPPROVED_VALIDATOR = address(0xBAD);
    address internal constant ALICE = address(0xBEEF);
    address internal constant BOB = address(0xCAFE);

    bytes32 internal constant CREDIT_ASSET = keccak256("earned-credit");
    bytes32 internal constant RARE_ITEM_ASSET = keccak256("rare-item");
    bytes32 internal constant SETTLEMENT_ID_FIELD =
        0x736574746c656d656e7449640000000000000000000000000000000000000000;
    bytes32 internal constant KIND_FIELD =
        0x6b696e6400000000000000000000000000000000000000000000000000000000;
    bytes32 internal constant SESSION_ID_FIELD =
        0x73657373696f6e49640000000000000000000000000000000000000000000000;
    bytes32 internal constant RULESET_HASH_FIELD =
        0x72756c6573657448617368000000000000000000000000000000000000000000;
    bytes32 internal constant PRE_STATE_HASH_FIELD =
        0x7072655374617465486173680000000000000000000000000000000000000000;
    bytes32 internal constant COMMAND_LOG_HASH_FIELD =
        0x636f6d6d616e644c6f6748617368000000000000000000000000000000000000;
    bytes32 internal constant REPLAY_HASH_FIELD =
        0x7265706c61794861736800000000000000000000000000000000000000000000;
    bytes32 internal constant RESULT_HASH_FIELD =
        0x726573756c744861736800000000000000000000000000000000000000000000;
    bytes32 internal constant REWARD_ROOT_FIELD =
        0x726577617264526f6f7400000000000000000000000000000000000000000000;
    bytes32 internal constant FINAL_BALANCE_ROOT_FIELD =
        0x66696e616c42616c616e6365526f6f7400000000000000000000000000000000;
    bytes32 internal constant VALIDATOR_EVIDENCE_HASH_FIELD =
        0x76616c696461746f7245766964656e6365486173680000000000000000000000;

    SettlementRegistry internal settlements;
    TitleRegistry internal titles;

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
    event TitleSettlementTransferred(
        bytes32 indexed titleId,
        address indexed previousOwner,
        address indexed newOwner,
        bytes32 settlementId
    );
    event SettlementOperatorUpdated(address indexed previousOperator, address indexed newOperator);

    function setUp() public {
        settlements = new SettlementRegistry(address(this), GUARDIAN);
        settlements.setValidator(VALIDATOR, true);
        titles = new TitleRegistry(address(this), GUARDIAN, address(settlements));
    }

    function testFuzzValidatorStatusEventsAndSettlementState(address nextValidator, uint96 creditRaw)
        public
    {
        uint256 credit = bound(uint256(creditRaw), 1, 1_000_000);
        address approvedValidator = _usableValidator(nextValidator);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 creditAmount = int256(credit);
        CanonicalTypes.BalanceDelta[] memory deltas =
            _singleCreditDelta(ALICE, creditAmount, "validator-status-initial");
        SettlementRegistry.SettlementInput memory input =
            _input(_finalBalanceRoot(deltas, new uint256[](1)), "validator-status-initial");
        input.sessionId = keccak256(abi.encode("validator-status-initial-session", credit));

        vm.prank(VALIDATOR);
        bytes32 settlementId = settlements.recordSettlement(input, deltas);
        CanonicalTypes.SettlementRecord memory beforeRecord = settlements.getSettlement(settlementId);
        assertTrue(settlements.validators(VALIDATOR));
        assertFalse(settlements.validators(approvedValidator));

        vm.expectEmit(true, false, false, true, address(settlements));
        emit ValidatorStatusChanged(approvedValidator, true);
        settlements.setValidator(approvedValidator, true);
        assertTrue(settlements.validators(VALIDATOR));
        assertTrue(settlements.validators(approvedValidator));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), credit);
        assertTrue(settlements.settlementExists(settlementId));
        assertTrue(settlements.sessionSettled(input.sessionId));
        _assertSettlementRecordUnchanged(beforeRecord, settlements.getSettlement(settlementId));

        vm.expectEmit(true, false, false, true, address(settlements));
        emit ValidatorStatusChanged(VALIDATOR, false);
        settlements.setValidator(VALIDATOR, false);
        assertFalse(settlements.validators(VALIDATOR));
        assertTrue(settlements.validators(approvedValidator));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), credit);
        _assertSettlementRecordUnchanged(beforeRecord, settlements.getSettlement(settlementId));

        CanonicalTypes.BalanceDelta[] memory revokedDeltas =
            _singleCreditDelta(BOB, 1, "validator-status-revoked");
        SettlementRegistry.SettlementInput memory revokedInput =
            _input(_finalBalanceRoot(revokedDeltas, new uint256[](1)), "validator-status-revoked");
        revokedInput.sessionId = keccak256(abi.encode("validator-status-revoked-session", credit));

        vm.prank(VALIDATOR);
        vm.expectRevert(
            abi.encodeWithSelector(SettlementRegistry.NotValidatorOrGovernance.selector, VALIDATOR)
        );
        settlements.recordSettlement(revokedInput, revokedDeltas);

        SettlementRegistry.SettlementInput memory approvedInput =
            _input(_finalBalanceRoot(revokedDeltas, new uint256[](1)), "validator-status-approved");
        approvedInput.sessionId = keccak256(abi.encode("validator-status-approved-session", credit));
        approvedInput.validator = approvedValidator;

        vm.prank(approvedValidator);
        bytes32 approvedSettlementId = settlements.recordSettlement(approvedInput, revokedDeltas);
        CanonicalTypes.SettlementRecord memory approvedRecord =
            settlements.getSettlement(approvedSettlementId);
        assertEq(approvedRecord.validator, approvedValidator);
        assertTrue(settlements.settlementExists(approvedSettlementId));
        assertTrue(settlements.sessionSettled(approvedInput.sessionId));
        assertEq(settlements.balanceOf(BOB, CREDIT_ASSET), 1);
        _assertSettlementRecordUnchanged(beforeRecord, settlements.getSettlement(settlementId));
    }

    function testFuzzSettlementOperatorRotationEmitsAndPreservesRecords(
        uint96 creditRaw,
        uint8 ownerSeed
    )
        public
    {
        uint256 credit = bound(uint256(creditRaw), 1, 1_000_000);
        address nextOwner = ownerSeed % 2 == 0 ? BOB : address(0xB0B);
        SettlementRegistry nextSettlements = new SettlementRegistry(address(this), GUARDIAN);
        nextSettlements.setValidator(VALIDATOR, true);
        address nextOperator = address(nextSettlements);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 creditAmount = int256(credit);
        bytes32 settlementId = _recordTitleTransferSettlement(
            nextSettlements,
            ALICE,
            nextOwner,
            creditAmount,
            "operator-event-state"
        );
        CanonicalTypes.SettlementRecord memory settlementBefore =
            nextSettlements.getSettlement(settlementId);

        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.LandDeed,
            keccak256("operator-event-definition"),
            keccak256("operator-event-zone"),
            ALICE,
            keccak256("operator-event-manifest"),
            false,
            keccak256("operator-event-salt")
        );
        titles.setTitleRisk(titleId, true);
        CanonicalTypes.TitleRecord memory titleBefore = titles.getTitle(titleId);
        address initialOperator = titles.settlementOperator();
        assertEq(initialOperator, address(settlements));

        vm.expectEmit(true, true, false, true, address(titles));
        emit SettlementOperatorUpdated(initialOperator, nextOperator);
        titles.setSettlementOperator(nextOperator);
        assertEq(titles.settlementOperator(), nextOperator);
        assertEq(nextSettlements.balanceOf(ALICE, CREDIT_ASSET), credit);
        _assertSettlementRecordUnchanged(settlementBefore, nextSettlements.getSettlement(settlementId));
        _assertTitleIdentityUnchanged(titleBefore, titles.getTitle(titleId));

        vm.prank(initialOperator);
        vm.expectRevert(
            abi.encodeWithSelector(
                TitleRegistry.NotSettlementOperatorOrGovernance.selector,
                initialOperator
            )
        );
        titles.settleTitleTransfer(titleId, nextOwner, settlementId);
        _assertTitleIdentityUnchanged(titleBefore, titles.getTitle(titleId));

        vm.warp(block.timestamp + 1);
        vm.prank(nextOperator);
        vm.expectEmit(true, true, true, true, address(titles));
        emit TitleSettlementTransferred(titleId, ALICE, nextOwner, settlementId);
        titles.settleTitleTransfer(titleId, nextOwner, settlementId);

        CanonicalTypes.TitleRecord memory titleAfter = titles.getTitle(titleId);
        assertEq(titleAfter.owner, nextOwner);
        assertEq(titleAfter.titleId, titleBefore.titleId);
        assertEq(uint8(titleAfter.kind), uint8(titleBefore.kind));
        assertEq(titleAfter.definitionId, titleBefore.definitionId);
        assertEq(titleAfter.locationId, titleBefore.locationId);
        assertEq(titleAfter.manifestHash, titleBefore.manifestHash);
        assertEq(titleAfter.transferable, titleBefore.transferable);
        assertEq(titleAfter.atRisk, titleBefore.atRisk);
        assertEq(titleAfter.active, titleBefore.active);
        assertEq(titleAfter.createdAt, titleBefore.createdAt);
        assertGt(titleAfter.updatedAt, titleBefore.updatedAt);
        assertEq(nextSettlements.balanceOf(ALICE, CREDIT_ASSET), credit);
        _assertSettlementRecordUnchanged(settlementBefore, nextSettlements.getSettlement(settlementId));
    }

    function testFuzzInvalidSettlementAuthorityMutationDoesNotMutateState(uint8 invalidMutationKind)
        public
    {
        uint8 invalidKind = uint8(bound(uint256(invalidMutationKind), 0, 4));
        bool beforeValidatorApproved = settlements.validators(VALIDATOR);
        bool beforeUnapprovedValidatorApproved = settlements.validators(UNAPPROVED_VALIDATOR);
        address beforeSettlementOperator = titles.settlementOperator();

        if (invalidKind == 0) {
            vm.prank(BOB);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            settlements.setValidator(UNAPPROVED_VALIDATOR, true);
        } else if (invalidKind == 1) {
            vm.expectRevert(UniverseAccess.ZeroAddress.selector);
            settlements.setValidator(address(0), true);
        } else if (invalidKind == 2) {
            vm.prank(BOB);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            titles.setSettlementOperator(BOB);
        } else if (invalidKind == 3) {
            vm.expectRevert(UniverseAccess.ZeroAddress.selector);
            titles.setSettlementOperator(address(0));
        } else {
            vm.prank(BOB);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            settlements.setValidator(VALIDATOR, false);
        }

        assertEq(settlements.validators(VALIDATOR), beforeValidatorApproved);
        assertEq(
            settlements.validators(UNAPPROVED_VALIDATOR),
            beforeUnapprovedValidatorApproved
        );
        assertEq(titles.settlementOperator(), beforeSettlementOperator);
    }

    function testValidatorRecordsSettlementAndAppliesFinalBalances() public {
        CanonicalTypes.BalanceDelta[] memory deltas = new CanonicalTypes.BalanceDelta[](2);
        deltas[0] = CanonicalTypes.BalanceDelta({
            account: ALICE,
            assetId: CREDIT_ASSET,
            amount: 100,
            reasonHash: keccak256("arena-credit-reward")
        });
        deltas[1] = CanonicalTypes.BalanceDelta({
            account: BOB,
            assetId: RARE_ITEM_ASSET,
            amount: 1,
            reasonHash: keccak256("arena-rare-drop")
        });
        bytes32 finalBalanceRoot = _finalBalanceRoot(deltas, new uint256[](2));
        SettlementRegistry.SettlementInput memory input = _input(finalBalanceRoot, "settlement-a");

        vm.prank(VALIDATOR);
        bytes32 settlementId = settlements.recordSettlement(input, deltas);

        assertTrue(settlements.settlementExists(settlementId));
        assertTrue(settlements.sessionSettled(input.sessionId));
        assertTrue(settlements.isSettlementParticipant(settlementId, ALICE));
        assertTrue(settlements.isSettlementParticipant(settlementId, BOB));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), 100);
        assertEq(settlements.balanceOf(BOB, RARE_ITEM_ASSET), 1);

        CanonicalTypes.SettlementRecord memory record = settlements.getSettlement(settlementId);
        assertEq(uint256(record.kind), uint256(CanonicalTypes.SettlementKind.PvPResult));
        assertEq(record.finalBalanceRoot, finalBalanceRoot);
        assertEq(record.validator, VALIDATOR);
        assertEq(record.participantCount, 2);
        assertEq(record.balanceDeltaCount, 2);
    }

    function testSettlementRejectsDuplicateSessionsAndReplayIds() public {
        CanonicalTypes.BalanceDelta[] memory deltas = _singleCreditDelta(ALICE, 25, "first");
        SettlementRegistry.SettlementInput memory input =
            _input(_finalBalanceRoot(deltas, new uint256[](1)), "duplicate");

        vm.prank(VALIDATOR);
        bytes32 settlementId = settlements.recordSettlement(input, deltas);

        vm.prank(VALIDATOR);
        vm.expectRevert(abi.encodeWithSelector(SettlementRegistry.SettlementAlreadyExists.selector, settlementId));
        settlements.recordSettlement(input, deltas);

        CanonicalTypes.BalanceDelta[] memory nextDeltas = _singleCreditDelta(ALICE, 5, "second");
        uint256[] memory startingBalances = new uint256[](1);
        startingBalances[0] = 25;
        SettlementRegistry.SettlementInput memory duplicateSession =
            _input(_finalBalanceRoot(nextDeltas, startingBalances), "duplicate-next");
        duplicateSession.sessionId = input.sessionId;

        vm.prank(VALIDATOR);
        vm.expectRevert(abi.encodeWithSelector(SettlementRegistry.SessionAlreadySettled.selector, input.sessionId));
        settlements.recordSettlement(duplicateSession, nextDeltas);
    }

    function testSettlementRejectsUnauthorizedInvalidAndUnderflowBalanceChanges() public {
        CanonicalTypes.BalanceDelta[] memory deltas = _singleCreditDelta(ALICE, 10, "reward");
        SettlementRegistry.SettlementInput memory input =
            _input(_finalBalanceRoot(deltas, new uint256[](1)), "auth");

        vm.prank(BOB);
        vm.expectRevert(abi.encodeWithSelector(SettlementRegistry.NotValidatorOrGovernance.selector, BOB));
        settlements.recordSettlement(input, deltas);

        input.finalBalanceRoot = keccak256("wrong-root");
        vm.prank(VALIDATOR);
        vm.expectRevert();
        settlements.recordSettlement(input, deltas);

        CanonicalTypes.BalanceDelta[] memory debitDeltas = _singleCreditDelta(ALICE, -1, "unsafe-debit");
        SettlementRegistry.SettlementInput memory debitInput = _input(keccak256("underflow-root"), "underflow");
        vm.prank(VALIDATOR);
        vm.expectRevert(
            abi.encodeWithSelector(
                SettlementRegistry.BalanceDeltaUnderflow.selector,
                ALICE,
                CREDIT_ASSET,
                0,
                1
            )
        );
        settlements.recordSettlement(debitInput, debitDeltas);
    }

    function testSettlementEnforcesValidatorAttributionAndGovernanceFallback() public {
        CanonicalTypes.BalanceDelta[] memory validatorDeltas = _singleCreditDelta(ALICE, 10, "validator-attribution");
        SettlementRegistry.SettlementInput memory spoofedInput =
            _input(_finalBalanceRoot(validatorDeltas, new uint256[](1)), "validator-spoof");
        spoofedInput.validator = address(this);

        vm.prank(VALIDATOR);
        vm.expectRevert(
            abi.encodeWithSelector(SettlementRegistry.ValidatorNotApproved.selector, address(this))
        );
        settlements.recordSettlement(spoofedInput, validatorDeltas);

        SettlementRegistry.SettlementInput memory governanceSelfInput =
            _input(_finalBalanceRoot(validatorDeltas, new uint256[](1)), "governance-self");
        governanceSelfInput.validator = address(0);
        governanceSelfInput.sessionId = keccak256("governance-self-session");

        bytes32 governanceSettlementId = settlements.recordSettlement(governanceSelfInput, validatorDeltas);
        CanonicalTypes.SettlementRecord memory governanceRecord = settlements.getSettlement(governanceSettlementId);
        assertEq(governanceRecord.validator, address(this));

        CanonicalTypes.BalanceDelta[] memory governanceApprovedDeltas =
            _singleCreditDelta(BOB, 12, "governance-approved-validator");
        uint256[] memory startingBalances = new uint256[](1);
        SettlementRegistry.SettlementInput memory governanceApprovedInput =
            _input(_finalBalanceRoot(governanceApprovedDeltas, startingBalances), "governance-approved");
        governanceApprovedInput.sessionId = keccak256("governance-approved-session");

        bytes32 approvedSettlementId = settlements.recordSettlement(governanceApprovedInput, governanceApprovedDeltas);
        CanonicalTypes.SettlementRecord memory approvedRecord = settlements.getSettlement(approvedSettlementId);
        assertEq(approvedRecord.validator, VALIDATOR);
    }

    function testSettlementRejectsDuplicateAndZeroParticipants() public {
        CanonicalTypes.BalanceDelta[] memory deltas = _singleCreditDelta(ALICE, 10, "participant-guards");
        SettlementRegistry.SettlementInput memory duplicateParticipantInput =
            _input(_finalBalanceRoot(deltas, new uint256[](1)), "duplicate-participant");
        duplicateParticipantInput.participants[1] = ALICE;

        vm.prank(VALIDATOR);
        vm.expectRevert(abi.encodeWithSelector(SettlementRegistry.DuplicateParticipant.selector, ALICE));
        settlements.recordSettlement(duplicateParticipantInput, deltas);

        SettlementRegistry.SettlementInput memory zeroParticipantInput =
            _input(_finalBalanceRoot(deltas, new uint256[](1)), "zero-participant");
        zeroParticipantInput.participants[1] = address(0);

        vm.prank(VALIDATOR);
        vm.expectRevert(SettlementRegistry.ZeroParticipant.selector);
        settlements.recordSettlement(zeroParticipantInput, deltas);
    }

    function testFuzzInvalidParticipantSetDoesNotMutateSettlementState(
        uint96 startingCreditRaw,
        uint96 attemptedCreditRaw,
        uint8 invalidParticipantKind
    )
        public
    {
        uint256 startingCredit = bound(uint256(startingCreditRaw), 1, 1_000_000);
        uint256 attemptedCredit = bound(uint256(attemptedCreditRaw), 1, 1_000_000);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 startingCreditAmount = int256(startingCredit);
        bytes32 recordedSettlementId = _recordValidatorSettlement(
            _singleCreditDelta(ALICE, startingCreditAmount, "atomic-invalid-participant-start"),
            new uint256[](1),
            "atomic-invalid-participant-start"
        );
        assertTrue(settlements.settlementExists(recordedSettlementId));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 attemptedCreditAmount = int256(attemptedCredit);
        CanonicalTypes.BalanceDelta[] memory attemptedDeltas =
            _singleCreditDelta(ALICE, attemptedCreditAmount, "atomic-invalid-participant-credit");
        uint256[] memory startingBalances = new uint256[](1);
        startingBalances[0] = startingCredit;
        SettlementRegistry.SettlementInput memory badInput = _input(
            _finalBalanceRoot(attemptedDeltas, startingBalances),
            "atomic-invalid-participant"
        );
        uint8 invalidKind = uint8(bound(uint256(invalidParticipantKind), 0, 2));
        bytes memory expectedRevert;
        if (invalidKind == 0) {
            badInput.participants = new address[](0);
            expectedRevert = abi.encodeWithSelector(SettlementRegistry.ParticipantRequired.selector);
        } else if (invalidKind == 1) {
            badInput.participants[1] = ALICE;
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.DuplicateParticipant.selector, ALICE);
        } else {
            badInput.participants[1] = address(0);
            expectedRevert = abi.encodeWithSelector(SettlementRegistry.ZeroParticipant.selector);
        }
        badInput.sessionId =
            keccak256(abi.encode("atomic-invalid-participant-session", startingCredit, attemptedCredit, invalidKind));
        bytes32 badSettlementId = settlements.computeSettlementId(badInput);

        vm.prank(VALIDATOR);
        vm.expectRevert(expectedRevert);
        settlements.recordSettlement(badInput, attemptedDeltas);

        assertFalse(settlements.settlementExists(badSettlementId));
        assertFalse(settlements.sessionSettled(badInput.sessionId));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, ALICE));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, BOB));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);
        assertEq(settlements.balanceOf(BOB, CREDIT_ASSET), 0);

        vm.expectRevert(
            abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, SETTLEMENT_ID_FIELD)
        );
        settlements.getSettlement(badSettlementId);
    }

    function testFuzzInvalidSettlementInputDoesNotMutateSettlementState(
        uint96 startingCreditRaw,
        uint96 attemptedCreditRaw,
        uint8 invalidInputKind
    )
        public
    {
        uint256 startingCredit = bound(uint256(startingCreditRaw), 1, 1_000_000);
        uint256 attemptedCredit = bound(uint256(attemptedCreditRaw), 1, 1_000_000);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 startingCreditAmount = int256(startingCredit);
        bytes32 recordedSettlementId = _recordValidatorSettlement(
            _singleCreditDelta(ALICE, startingCreditAmount, "atomic-invalid-input-start"),
            new uint256[](1),
            "atomic-invalid-input-start"
        );
        assertTrue(settlements.settlementExists(recordedSettlementId));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 attemptedCreditAmount = int256(attemptedCredit);
        CanonicalTypes.BalanceDelta[] memory attemptedDeltas =
            _singleCreditDelta(ALICE, attemptedCreditAmount, "atomic-invalid-input-credit");
        uint256[] memory startingBalances = new uint256[](1);
        startingBalances[0] = startingCredit;
        SettlementRegistry.SettlementInput memory badInput = _input(
            _finalBalanceRoot(attemptedDeltas, startingBalances),
            "atomic-invalid-input"
        );
        badInput.sessionId =
            keccak256(abi.encode("atomic-invalid-input-session", startingCredit, attemptedCredit, invalidInputKind));

        uint8 invalidKind = uint8(bound(uint256(invalidInputKind), 0, 11));
        bytes memory expectedRevert;
        if (invalidKind == 0) {
            badInput.kind = CanonicalTypes.SettlementKind.Unknown;
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, KIND_FIELD);
        } else if (invalidKind == 1) {
            badInput.sessionId = bytes32(0);
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, SESSION_ID_FIELD);
        } else if (invalidKind == 2) {
            badInput.rulesetHash = bytes32(0);
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, RULESET_HASH_FIELD);
        } else if (invalidKind == 3) {
            badInput.preStateHash = bytes32(0);
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, PRE_STATE_HASH_FIELD);
        } else if (invalidKind == 4) {
            badInput.commandLogHash = bytes32(0);
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, COMMAND_LOG_HASH_FIELD);
        } else if (invalidKind == 5) {
            badInput.replayHash = bytes32(0);
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, REPLAY_HASH_FIELD);
        } else if (invalidKind == 6) {
            badInput.resultHash = bytes32(0);
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, RESULT_HASH_FIELD);
        } else if (invalidKind == 7) {
            badInput.rewardRoot = bytes32(0);
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, REWARD_ROOT_FIELD);
        } else if (invalidKind == 8) {
            badInput.finalBalanceRoot = bytes32(0);
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, FINAL_BALANCE_ROOT_FIELD);
        } else if (invalidKind == 9) {
            badInput.validatorEvidenceHash = bytes32(0);
            expectedRevert = abi.encodeWithSelector(
                SettlementRegistry.EmptySettlementField.selector, VALIDATOR_EVIDENCE_HASH_FIELD
            );
        } else if (invalidKind == 10) {
            badInput.evidenceUri = "";
            expectedRevert = abi.encodeWithSelector(SettlementRegistry.EmptyEvidenceUri.selector);
        } else {
            attemptedDeltas = new CanonicalTypes.BalanceDelta[](0);
            expectedRevert = abi.encodeWithSelector(SettlementRegistry.BalanceDeltaRequired.selector);
        }
        bytes32 badSettlementId = settlements.computeSettlementId(badInput);

        vm.prank(VALIDATOR);
        vm.expectRevert(expectedRevert);
        settlements.recordSettlement(badInput, attemptedDeltas);

        assertFalse(settlements.settlementExists(badSettlementId));
        assertFalse(settlements.sessionSettled(badInput.sessionId));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, ALICE));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, BOB));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);
        assertEq(settlements.balanceOf(BOB, CREDIT_ASSET), 0);

        vm.expectRevert(
            abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, SETTLEMENT_ID_FIELD)
        );
        settlements.getSettlement(badSettlementId);
    }

    function testFuzzInvalidSettlementAuthorizationDoesNotMutateSettlementState(
        uint96 startingCreditRaw,
        uint96 attemptedCreditRaw,
        uint8 invalidAuthorizationKind
    )
        public
    {
        uint256 startingCredit = bound(uint256(startingCreditRaw), 1, 1_000_000);
        uint256 attemptedCredit = bound(uint256(attemptedCreditRaw), 1, 1_000_000);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 startingCreditAmount = int256(startingCredit);
        bytes32 recordedSettlementId = _recordValidatorSettlement(
            _singleCreditDelta(ALICE, startingCreditAmount, "atomic-invalid-auth-start"),
            new uint256[](1),
            "atomic-invalid-auth-start"
        );
        assertTrue(settlements.settlementExists(recordedSettlementId));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 attemptedCreditAmount = int256(attemptedCredit);
        CanonicalTypes.BalanceDelta[] memory attemptedDeltas =
            _singleCreditDelta(ALICE, attemptedCreditAmount, "atomic-invalid-auth-credit");
        uint256[] memory startingBalances = new uint256[](1);
        startingBalances[0] = startingCredit;
        SettlementRegistry.SettlementInput memory badInput = _input(
            _finalBalanceRoot(attemptedDeltas, startingBalances),
            "atomic-invalid-auth"
        );
        uint8 invalidKind = uint8(bound(uint256(invalidAuthorizationKind), 0, 3));
        badInput.sessionId =
            keccak256(abi.encode("atomic-invalid-auth-session", startingCredit, attemptedCredit, invalidKind));

        address caller = BOB;
        bytes memory expectedRevert =
            abi.encodeWithSelector(SettlementRegistry.NotValidatorOrGovernance.selector, BOB);
        if (invalidKind == 1) {
            caller = VALIDATOR;
            badInput.validator = address(this);
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.ValidatorNotApproved.selector, address(this));
        } else if (invalidKind == 2) {
            caller = VALIDATOR;
            badInput.validator = UNAPPROVED_VALIDATOR;
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.ValidatorNotApproved.selector, UNAPPROVED_VALIDATOR);
        } else if (invalidKind == 3) {
            caller = UNAPPROVED_VALIDATOR;
            badInput.validator = UNAPPROVED_VALIDATOR;
            expectedRevert = abi.encodeWithSelector(
                SettlementRegistry.NotValidatorOrGovernance.selector, UNAPPROVED_VALIDATOR
            );
        }
        bytes32 badSettlementId = settlements.computeSettlementId(badInput);

        vm.prank(caller);
        vm.expectRevert(expectedRevert);
        settlements.recordSettlement(badInput, attemptedDeltas);

        assertFalse(settlements.settlementExists(badSettlementId));
        assertFalse(settlements.sessionSettled(badInput.sessionId));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, ALICE));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, BOB));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);
        assertEq(settlements.balanceOf(BOB, CREDIT_ASSET), 0);

        vm.expectRevert(
            abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, SETTLEMENT_ID_FIELD)
        );
        settlements.getSettlement(badSettlementId);
    }

    function testFuzzComputeSettlementIdIsDeterministicAndInputScoped(
        uint8 kindValue,
        bytes32 sessionId,
        bytes32 otherSessionId,
        bytes32 commandLogHash,
        bytes32 otherCommandLogHash,
        bytes32 replayHash,
        bytes32 otherReplayHash,
        bytes32 resultHash,
        bytes32 otherResultHash,
        bytes32 rewardRoot,
        bytes32 otherRewardRoot,
        bytes32 finalBalanceRoot,
        bytes32 otherFinalBalanceRoot,
        bytes32 validatorEvidenceHash,
        bytes32 otherValidatorEvidenceHash,
        bytes32 salt,
        bytes32 otherSalt
    )
        public
        view
    {
        vm.assume(sessionId != otherSessionId);
        vm.assume(commandLogHash != otherCommandLogHash);
        vm.assume(replayHash != otherReplayHash);
        vm.assume(resultHash != otherResultHash);
        vm.assume(rewardRoot != otherRewardRoot);
        vm.assume(finalBalanceRoot != otherFinalBalanceRoot);
        vm.assume(validatorEvidenceHash != otherValidatorEvidenceHash);
        vm.assume(salt != otherSalt);

        uint256 maxKind = uint256(CanonicalTypes.SettlementKind.CanonActivation);
        CanonicalTypes.SettlementKind kind = CanonicalTypes.SettlementKind(bound(kindValue, 1, maxKind));
        CanonicalTypes.SettlementKind otherKind = kind == CanonicalTypes.SettlementKind.CanonActivation
            ? CanonicalTypes.SettlementKind.PvEResult
            : CanonicalTypes.SettlementKind(uint256(kind) + 1);

        SettlementRegistry.SettlementInput memory baseInput = _input(finalBalanceRoot, "settlement-id-scope");
        baseInput.kind = kind;
        baseInput.sessionId = sessionId;
        baseInput.commandLogHash = commandLogHash;
        baseInput.replayHash = replayHash;
        baseInput.resultHash = resultHash;
        baseInput.rewardRoot = rewardRoot;
        baseInput.validatorEvidenceHash = validatorEvidenceHash;
        baseInput.salt = salt;

        bytes32 first = settlements.computeSettlementId(baseInput);
        bytes32 second = settlements.computeSettlementId(baseInput);

        SettlementRegistry.SettlementInput memory changedInput = baseInput;
        changedInput.kind = otherKind;
        bytes32 differentKind = settlements.computeSettlementId(changedInput);
        changedInput = baseInput;
        changedInput.sessionId = otherSessionId;
        bytes32 differentSession = settlements.computeSettlementId(changedInput);
        changedInput = baseInput;
        changedInput.commandLogHash = otherCommandLogHash;
        bytes32 differentCommandLog = settlements.computeSettlementId(changedInput);
        changedInput = baseInput;
        changedInput.replayHash = otherReplayHash;
        bytes32 differentReplay = settlements.computeSettlementId(changedInput);
        changedInput = baseInput;
        changedInput.resultHash = otherResultHash;
        bytes32 differentResult = settlements.computeSettlementId(changedInput);
        changedInput = baseInput;
        changedInput.rewardRoot = otherRewardRoot;
        bytes32 differentReward = settlements.computeSettlementId(changedInput);
        changedInput = baseInput;
        changedInput.finalBalanceRoot = otherFinalBalanceRoot;
        bytes32 differentFinalBalanceRoot = settlements.computeSettlementId(changedInput);
        changedInput = baseInput;
        changedInput.validatorEvidenceHash = otherValidatorEvidenceHash;
        bytes32 differentValidatorEvidence = settlements.computeSettlementId(changedInput);
        changedInput = baseInput;
        changedInput.salt = otherSalt;
        bytes32 differentSalt = settlements.computeSettlementId(changedInput);

        assertEq(first, second);
        assertTrue(first != differentKind);
        assertTrue(first != differentSession);
        assertTrue(first != differentCommandLog);
        assertTrue(first != differentReplay);
        assertTrue(first != differentResult);
        assertTrue(first != differentReward);
        assertTrue(first != differentFinalBalanceRoot);
        assertTrue(first != differentValidatorEvidence);
        assertTrue(first != differentSalt);
    }

    function testFuzzComputeNextBalanceRootIsDeterministicAndInputScoped(
        bytes32 previousRoot,
        bytes32 otherPreviousRoot,
        address account,
        address otherAccount,
        bytes32 assetId,
        bytes32 otherAssetId,
        uint256 finalBalance,
        uint256 otherFinalBalance
    )
        public
        view
    {
        vm.assume(previousRoot != otherPreviousRoot);
        vm.assume(account != otherAccount);
        vm.assume(assetId != otherAssetId);
        vm.assume(finalBalance != otherFinalBalance);

        bytes32 first = settlements.computeNextBalanceRoot(previousRoot, account, assetId, finalBalance);
        bytes32 second = settlements.computeNextBalanceRoot(previousRoot, account, assetId, finalBalance);
        bytes32 differentPrevious =
            settlements.computeNextBalanceRoot(otherPreviousRoot, account, assetId, finalBalance);
        bytes32 differentAccount =
            settlements.computeNextBalanceRoot(previousRoot, otherAccount, assetId, finalBalance);
        bytes32 differentAsset =
            settlements.computeNextBalanceRoot(previousRoot, account, otherAssetId, finalBalance);
        bytes32 differentFinalBalance =
            settlements.computeNextBalanceRoot(previousRoot, account, assetId, otherFinalBalance);

        assertEq(first, second);
        assertTrue(first != differentPrevious);
        assertTrue(first != differentAccount);
        assertTrue(first != differentAsset);
        assertTrue(first != differentFinalBalance);
    }

    function testFuzzSettlementCreditsAndDebitsPreserveFinalBalanceRoot(uint96 creditRaw, uint96 debitRaw) public {
        uint256 credit = bound(uint256(creditRaw), 1, 1_000_000);
        uint256 debit = bound(uint256(debitRaw), 1, credit);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 creditAmount = int256(credit);
        CanonicalTypes.BalanceDelta[] memory creditDeltas =
            _singleCreditDelta(ALICE, creditAmount, "fuzz-credit");
        SettlementRegistry.SettlementInput memory creditInput =
            _input(_finalBalanceRoot(creditDeltas, new uint256[](1)), "fuzz-credit");
        creditInput.sessionId = keccak256(abi.encodePacked("fuzz-credit-session", credit, debit));

        vm.prank(VALIDATOR);
        settlements.recordSettlement(creditInput, creditDeltas);
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), credit);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 debitAmount = int256(debit);
        CanonicalTypes.BalanceDelta[] memory debitDeltas =
            _singleCreditDelta(ALICE, -debitAmount, "fuzz-debit");
        uint256[] memory startingBalances = new uint256[](1);
        startingBalances[0] = credit;
        SettlementRegistry.SettlementInput memory debitInput =
            _input(_finalBalanceRoot(debitDeltas, startingBalances), "fuzz-debit");
        debitInput.sessionId = keccak256(abi.encodePacked("fuzz-debit-session", credit, debit));

        vm.prank(VALIDATOR);
        bytes32 debitSettlementId = settlements.recordSettlement(debitInput, debitDeltas);

        assertTrue(settlements.settlementExists(debitSettlementId));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), credit - debit);
        CanonicalTypes.SettlementRecord memory debitRecord = settlements.getSettlement(debitSettlementId);
        assertEq(debitRecord.finalBalanceRoot, debitInput.finalBalanceRoot);
    }

    function testFuzzOrderedMultiAssetBalanceDeltasEmitAndPreserveRoot(
        uint96 aliceCreditRaw,
        uint96 aliceDebitRaw,
        uint96 bobCreditRaw
    )
        public
    {
        uint256 aliceCredit = bound(uint256(aliceCreditRaw), 2, 1_000_000);
        uint256 aliceDebit = bound(uint256(aliceDebitRaw), 1, aliceCredit - 1);
        uint256 bobCredit = bound(uint256(bobCreditRaw), 1, 1_000_000);
        uint256 aliceFinalCredit = aliceCredit - aliceDebit;

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 aliceCreditAmount = int256(aliceCredit);
        // forge-lint: disable-next-line(unsafe-typecast)
        int256 aliceDebitAmount = int256(aliceDebit);
        // forge-lint: disable-next-line(unsafe-typecast)
        int256 bobCreditAmount = int256(bobCredit);
        CanonicalTypes.BalanceDelta[] memory deltas = new CanonicalTypes.BalanceDelta[](4);
        deltas[0] = CanonicalTypes.BalanceDelta({
            account: ALICE,
            assetId: CREDIT_ASSET,
            amount: aliceCreditAmount,
            reasonHash: keccak256("ordered-alice-credit")
        });
        deltas[1] = CanonicalTypes.BalanceDelta({
            account: ALICE,
            assetId: CREDIT_ASSET,
            amount: -aliceDebitAmount,
            reasonHash: keccak256("ordered-alice-debit")
        });
        deltas[2] = CanonicalTypes.BalanceDelta({
            account: BOB,
            assetId: RARE_ITEM_ASSET,
            amount: 1,
            reasonHash: keccak256("ordered-bob-rare-item")
        });
        deltas[3] = CanonicalTypes.BalanceDelta({
            account: BOB,
            assetId: CREDIT_ASSET,
            amount: bobCreditAmount,
            reasonHash: keccak256("ordered-bob-credit")
        });

        uint256[] memory startingBalances = new uint256[](4);
        startingBalances[1] = aliceCredit;
        bytes32 finalBalanceRoot = _finalBalanceRoot(deltas, startingBalances);
        SettlementRegistry.SettlementInput memory input =
            _input(finalBalanceRoot, "ordered-multi-asset");
        input.sessionId = keccak256(
            abi.encode("ordered-multi-asset-session", aliceCredit, aliceDebit, bobCredit)
        );
        bytes32 settlementId = settlements.computeSettlementId(input);

        vm.expectEmit(true, true, true, true, address(settlements));
        emit EconomyBalanceChanged(
            settlementId,
            ALICE,
            CREDIT_ASSET,
            aliceCreditAmount,
            aliceCredit,
            deltas[0].reasonHash
        );
        vm.expectEmit(true, true, true, true, address(settlements));
        emit EconomyBalanceChanged(
            settlementId,
            ALICE,
            CREDIT_ASSET,
            -aliceDebitAmount,
            aliceFinalCredit,
            deltas[1].reasonHash
        );
        vm.expectEmit(true, true, true, true, address(settlements));
        emit EconomyBalanceChanged(
            settlementId, BOB, RARE_ITEM_ASSET, 1, 1, deltas[2].reasonHash
        );
        vm.expectEmit(true, true, true, true, address(settlements));
        emit EconomyBalanceChanged(
            settlementId,
            BOB,
            CREDIT_ASSET,
            bobCreditAmount,
            bobCredit,
            deltas[3].reasonHash
        );
        vm.expectEmit(true, true, true, true, address(settlements));
        emit SettlementRecorded(
            settlementId,
            input.sessionId,
            input.kind,
            VALIDATOR,
            finalBalanceRoot,
            input.participants.length,
            deltas.length
        );

        vm.prank(VALIDATOR);
        bytes32 recordedSettlementId = settlements.recordSettlement(input, deltas);

        assertEq(recordedSettlementId, settlementId);
        assertTrue(settlements.settlementExists(settlementId));
        assertTrue(settlements.sessionSettled(input.sessionId));
        assertTrue(settlements.isSettlementParticipant(settlementId, ALICE));
        assertTrue(settlements.isSettlementParticipant(settlementId, BOB));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), aliceFinalCredit);
        assertEq(settlements.balanceOf(BOB, CREDIT_ASSET), bobCredit);
        assertEq(settlements.balanceOf(BOB, RARE_ITEM_ASSET), 1);

        CanonicalTypes.SettlementRecord memory record = settlements.getSettlement(settlementId);
        assertEq(record.finalBalanceRoot, finalBalanceRoot);
        assertEq(record.participantCount, input.participants.length);
        assertEq(record.balanceDeltaCount, deltas.length);
        assertEq(record.validator, VALIDATOR);
    }

    function testFuzzDuplicateSettlementReplayDoesNotMutateSettlementState(
        uint96 startingCreditRaw,
        uint96 attemptedCreditRaw,
        uint8 duplicateReplayKind
    )
        public
    {
        uint256 startingCredit = bound(uint256(startingCreditRaw), 1, 1_000_000);
        uint256 attemptedCredit = bound(uint256(attemptedCreditRaw), 1, 1_000_000);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 startingCreditAmount = int256(startingCredit);
        CanonicalTypes.BalanceDelta[] memory startingDeltas =
            _singleCreditDelta(ALICE, startingCreditAmount, "atomic-replay-start");
        SettlementRegistry.SettlementInput memory recordedInput =
            _input(_finalBalanceRoot(startingDeltas, new uint256[](1)), "atomic-replay-start");
        recordedInput.sessionId = keccak256(
            abi.encode("atomic-replay-session", startingCredit, attemptedCredit, duplicateReplayKind)
        );

        vm.prank(VALIDATOR);
        bytes32 recordedSettlementId = settlements.recordSettlement(recordedInput, startingDeltas);
        CanonicalTypes.SettlementRecord memory beforeRecord =
            settlements.getSettlement(recordedSettlementId);
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 attemptedCreditAmount = int256(attemptedCredit);
        CanonicalTypes.BalanceDelta[] memory attemptedDeltas =
            _singleCreditDelta(ALICE, attemptedCreditAmount, "atomic-replay-attempt");
        uint256[] memory startingBalances = new uint256[](1);
        startingBalances[0] = startingCredit;
        SettlementRegistry.SettlementInput memory replayInput = _input(
            _finalBalanceRoot(attemptedDeltas, startingBalances),
            "atomic-replay-attempt"
        );
        bytes32 replaySettlementId;
        bytes memory expectedRevert;
        if (uint8(bound(uint256(duplicateReplayKind), 0, 1)) == 0) {
            replayInput = recordedInput;
            attemptedDeltas = startingDeltas;
            replaySettlementId = recordedSettlementId;
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.SettlementAlreadyExists.selector, recordedSettlementId);
        } else {
            replayInput.sessionId = recordedInput.sessionId;
            replaySettlementId = settlements.computeSettlementId(replayInput);
            expectedRevert =
                abi.encodeWithSelector(SettlementRegistry.SessionAlreadySettled.selector, recordedInput.sessionId);
            assertFalse(settlements.settlementExists(replaySettlementId));
        }

        vm.prank(VALIDATOR);
        vm.expectRevert(expectedRevert);
        settlements.recordSettlement(replayInput, attemptedDeltas);

        assertTrue(settlements.settlementExists(recordedSettlementId));
        assertTrue(settlements.sessionSettled(recordedInput.sessionId));
        assertTrue(settlements.isSettlementParticipant(recordedSettlementId, ALICE));
        assertTrue(settlements.isSettlementParticipant(recordedSettlementId, BOB));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);
        assertEq(settlements.balanceOf(BOB, CREDIT_ASSET), 0);
        _assertSettlementRecordUnchanged(beforeRecord, settlements.getSettlement(recordedSettlementId));
        if (replaySettlementId != recordedSettlementId) {
            assertFalse(settlements.settlementExists(replaySettlementId));
            assertFalse(settlements.isSettlementParticipant(replaySettlementId, ALICE));
            assertFalse(settlements.isSettlementParticipant(replaySettlementId, BOB));
        }
    }

    function testFuzzFinalBalanceRootMismatchDoesNotMutateSettlementState(
        uint96 startingCreditRaw,
        uint96 attemptedCreditRaw
    )
        public
    {
        uint256 startingCredit = bound(uint256(startingCreditRaw), 1, 1_000_000);
        uint256 attemptedCredit = bound(uint256(attemptedCreditRaw), 1, 1_000_000);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 startingCreditAmount = int256(startingCredit);
        bytes32 recordedSettlementId = _recordValidatorSettlement(
            _singleCreditDelta(ALICE, startingCreditAmount, "atomic-starting-credit"),
            new uint256[](1),
            "atomic-starting-credit"
        );
        assertTrue(settlements.settlementExists(recordedSettlementId));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 attemptedCreditAmount = int256(attemptedCredit);
        CanonicalTypes.BalanceDelta[] memory attemptedDeltas =
            _singleCreditDelta(ALICE, attemptedCreditAmount, "atomic-mismatch-credit");
        uint256[] memory startingBalances = new uint256[](1);
        startingBalances[0] = startingCredit;
        bytes32 actualRoot = _finalBalanceRoot(attemptedDeltas, startingBalances);
        bytes32 wrongRoot = keccak256(abi.encode(actualRoot, "frontierbattle.bad-final-balance-root"));
        SettlementRegistry.SettlementInput memory badInput = _input(wrongRoot, "atomic-mismatch");
        badInput.sessionId =
            keccak256(abi.encode("atomic-mismatch-session", startingCredit, attemptedCredit));
        bytes32 badSettlementId = settlements.computeSettlementId(badInput);

        vm.prank(VALIDATOR);
        vm.expectRevert(
            abi.encodeWithSelector(SettlementRegistry.FinalBalanceRootMismatch.selector, wrongRoot, actualRoot)
        );
        settlements.recordSettlement(badInput, attemptedDeltas);

        assertFalse(settlements.settlementExists(badSettlementId));
        assertFalse(settlements.sessionSettled(badInput.sessionId));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, ALICE));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, BOB));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);

        vm.expectRevert(
            abi.encodeWithSelector(SettlementRegistry.EmptySettlementField.selector, SETTLEMENT_ID_FIELD)
        );
        settlements.getSettlement(badSettlementId);
    }

    function testFuzzBalanceDeltaUnderflowDoesNotMutateSettlementState(
        uint96 startingCreditRaw,
        uint96 debitOverageRaw
    )
        public
    {
        uint256 startingCredit = bound(uint256(startingCreditRaw), 1, 1_000_000);
        uint256 debitOverage = bound(uint256(debitOverageRaw), 1, 1_000_000);
        uint256 attemptedDebit = startingCredit + debitOverage;

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 startingCreditAmount = int256(startingCredit);
        bytes32 recordedSettlementId = _recordValidatorSettlement(
            _singleCreditDelta(ALICE, startingCreditAmount, "atomic-underflow-starting-credit"),
            new uint256[](1),
            "atomic-underflow-starting-credit"
        );
        CanonicalTypes.SettlementRecord memory beforeRecord =
            settlements.getSettlement(recordedSettlementId);
        assertTrue(settlements.settlementExists(recordedSettlementId));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 attemptedDebitAmount = int256(attemptedDebit);
        CanonicalTypes.BalanceDelta[] memory badDeltas =
            _singleCreditDelta(ALICE, -attemptedDebitAmount, "atomic-underflow-debit");
        SettlementRegistry.SettlementInput memory badInput =
            _input(keccak256("unreachable-underflow-root"), "atomic-underflow");
        badInput.sessionId =
            keccak256(abi.encode("atomic-underflow-session", startingCredit, attemptedDebit));
        bytes32 badSettlementId = settlements.computeSettlementId(badInput);

        vm.prank(VALIDATOR);
        vm.expectRevert(
            abi.encodeWithSelector(
                SettlementRegistry.BalanceDeltaUnderflow.selector,
                ALICE,
                CREDIT_ASSET,
                startingCredit,
                attemptedDebit
            )
        );
        settlements.recordSettlement(badInput, badDeltas);

        assertTrue(settlements.settlementExists(recordedSettlementId));
        assertTrue(settlements.sessionSettled(beforeRecord.sessionId));
        assertTrue(settlements.isSettlementParticipant(recordedSettlementId, ALICE));
        assertTrue(settlements.isSettlementParticipant(recordedSettlementId, BOB));
        _assertSettlementRecordUnchanged(beforeRecord, settlements.getSettlement(recordedSettlementId));
        assertFalse(settlements.settlementExists(badSettlementId));
        assertFalse(settlements.sessionSettled(badInput.sessionId));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, ALICE));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, BOB));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);
        assertEq(settlements.balanceOf(BOB, CREDIT_ASSET), 0);
    }

    function testFuzzInvalidBalanceDeltaDoesNotMutateSettlementState(
        uint96 startingCreditRaw,
        uint8 invalidDeltaKind
    )
        public
    {
        uint256 startingCredit = bound(uint256(startingCreditRaw), 1, 1_000_000);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 startingCreditAmount = int256(startingCredit);
        bytes32 recordedSettlementId = _recordValidatorSettlement(
            _singleCreditDelta(ALICE, startingCreditAmount, "atomic-invalid-starting-credit"),
            new uint256[](1),
            "atomic-invalid-starting-credit"
        );
        assertTrue(settlements.settlementExists(recordedSettlementId));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);

        CanonicalTypes.BalanceDelta[] memory invalidDeltas = new CanonicalTypes.BalanceDelta[](1);
        bytes4 expectedSelector;
        bytes memory expectedRevertData;
        uint8 invalidKind = uint8(bound(uint256(invalidDeltaKind), 0, 4));
        if (invalidKind == 0) {
            invalidDeltas[0] = CanonicalTypes.BalanceDelta({
                account: address(0),
                assetId: CREDIT_ASSET,
                amount: 1,
                reasonHash: keccak256("invalid-account")
            });
            expectedSelector = SettlementRegistry.BalanceDeltaAccountZero.selector;
        } else if (invalidKind == 1) {
            invalidDeltas[0] = CanonicalTypes.BalanceDelta({
                account: ALICE,
                assetId: bytes32(0),
                amount: 1,
                reasonHash: keccak256("invalid-asset")
            });
            expectedSelector = SettlementRegistry.BalanceDeltaAssetMissing.selector;
        } else if (invalidKind == 2) {
            invalidDeltas[0] = CanonicalTypes.BalanceDelta({
                account: ALICE,
                assetId: CREDIT_ASSET,
                amount: 1,
                reasonHash: bytes32(0)
            });
            expectedSelector = SettlementRegistry.BalanceDeltaReasonMissing.selector;
        } else if (invalidKind == 3) {
            invalidDeltas[0] = CanonicalTypes.BalanceDelta({
                account: ALICE,
                assetId: CREDIT_ASSET,
                amount: 0,
                reasonHash: keccak256("zero-delta")
            });
            expectedSelector = SettlementRegistry.ZeroBalanceDelta.selector;
        } else {
            invalidDeltas[0] = CanonicalTypes.BalanceDelta({
                account: UNAPPROVED_VALIDATOR,
                assetId: CREDIT_ASSET,
                amount: 1,
                reasonHash: keccak256("non-participant-delta")
            });
            expectedSelector = SettlementRegistry.BalanceDeltaParticipantMissing.selector;
            expectedRevertData =
                abi.encodeWithSelector(SettlementRegistry.BalanceDeltaParticipantMissing.selector, UNAPPROVED_VALIDATOR);
        }

        SettlementRegistry.SettlementInput memory badInput =
            _input(keccak256("nonzero-invalid-delta-root"), "atomic-invalid-delta");
        badInput.sessionId =
            keccak256(abi.encode("atomic-invalid-delta-session", startingCredit, invalidKind));
        bytes32 badSettlementId = settlements.computeSettlementId(badInput);

        vm.prank(VALIDATOR);
        if (expectedRevertData.length == 0) {
            vm.expectRevert(expectedSelector);
        } else {
            vm.expectRevert(expectedRevertData);
        }
        settlements.recordSettlement(badInput, invalidDeltas);

        assertFalse(settlements.settlementExists(badSettlementId));
        assertFalse(settlements.sessionSettled(badInput.sessionId));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, ALICE));
        assertFalse(settlements.isSettlementParticipant(badSettlementId, BOB));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);
        assertEq(settlements.balanceOf(address(0), CREDIT_ASSET), 0);
        assertEq(settlements.balanceOf(UNAPPROVED_VALIDATOR, CREDIT_ASSET), 0);
    }

    function testTitleSettlementOperatorTransfersValidatedAtRiskTitles() public {
        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.LandDeed,
            keccak256("land-definition"),
            keccak256("frontier-zone"),
            ALICE,
            keccak256("title-manifest"),
            false,
            keccak256("title-salt")
        );

        vm.prank(BOB);
        vm.expectRevert(abi.encodeWithSelector(TitleRegistry.NotSettlementOperatorOrGovernance.selector, BOB));
        titles.settleTitleTransfer(titleId, BOB, keccak256("settlement"));

        vm.prank(address(settlements));
        vm.expectRevert(abi.encodeWithSelector(TitleRegistry.NotTransferable.selector, titleId));
        titles.settleTitleTransfer(titleId, BOB, keccak256("settlement"));

        titles.setTitleRisk(titleId, true);
        bytes32 settlementId = _recordTitleTransferSettlement(
            settlements,
            ALICE,
            BOB,
            1,
            "validated-at-risk-title-transfer"
        );
        vm.prank(address(settlements));
        titles.settleTitleTransfer(titleId, BOB, settlementId);
        assertEq(titles.getTitle(titleId).owner, BOB);
    }

    function testFuzzTitleSettlementTransferEmitsAndPreservesIdentity(
        uint96 creditRaw,
        uint8 ownerSeed
    )
        public
    {
        uint256 credit = bound(uint256(creditRaw), 1, 1_000_000);
        address nextOwner = ownerSeed % 2 == 0 ? BOB : address(this);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 creditAmount = int256(credit);
        bytes32 settlementId = _recordTitleTransferSettlement(
            settlements,
            ALICE,
            nextOwner,
            creditAmount,
            "title-settlement-event"
        );
        CanonicalTypes.SettlementRecord memory settlementBefore =
            settlements.getSettlement(settlementId);

        bytes32 definitionId = keccak256("title-settlement-event-definition");
        bytes32 locationId = keccak256("title-settlement-event-zone");
        bytes32 manifestHash = keccak256("title-settlement-event-manifest");
        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.VehicleTitle,
            definitionId,
            locationId,
            ALICE,
            manifestHash,
            false,
            keccak256(abi.encode("title-settlement-event-salt", ownerSeed))
        );
        titles.setTitleRisk(titleId, true);
        CanonicalTypes.TitleRecord memory beforeRecord = titles.getTitle(titleId);

        vm.warp(block.timestamp + 1);
        vm.expectEmit(true, true, true, true, address(titles));
        emit TitleSettlementTransferred(titleId, ALICE, nextOwner, settlementId);
        vm.prank(address(settlements));
        titles.settleTitleTransfer(titleId, nextOwner, settlementId);

        CanonicalTypes.TitleRecord memory afterRecord = titles.getTitle(titleId);
        assertTrue(titles.titleExists(titleId));
        assertEq(afterRecord.titleId, beforeRecord.titleId);
        assertEq(uint8(afterRecord.kind), uint8(beforeRecord.kind));
        assertEq(afterRecord.definitionId, definitionId);
        assertEq(afterRecord.locationId, locationId);
        assertEq(afterRecord.owner, nextOwner);
        assertEq(afterRecord.manifestHash, manifestHash);
        assertEq(afterRecord.transferable, false);
        assertEq(afterRecord.atRisk, true);
        assertEq(afterRecord.active, true);
        assertEq(afterRecord.createdAt, beforeRecord.createdAt);
        assertGt(afterRecord.updatedAt, beforeRecord.updatedAt);

        CanonicalTypes.SettlementRecord memory settlementAfter =
            settlements.getSettlement(settlementId);
        _assertSettlementRecordUnchanged(settlementBefore, settlementAfter);
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), credit);
    }

    function testFuzzRecordedSettlementIdDoesNotBypassTitleRiskGate(uint96 creditRaw) public {
        uint256 credit = bound(uint256(creditRaw), 1, 1_000_000);
        // forge-lint: disable-next-line(unsafe-typecast)
        int256 creditAmount = int256(credit);
        bytes32 settlementId =
            _recordTitleTransferSettlement(settlements, ALICE, BOB, creditAmount, "title-risk-gate");

        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.ShopLicense,
            keccak256("risk-gate-definition"),
            keccak256("risk-gate-market"),
            ALICE,
            keccak256("risk-gate-manifest"),
            false,
            keccak256("risk-gate-salt")
        );

        vm.prank(address(settlements));
        vm.expectRevert(abi.encodeWithSelector(TitleRegistry.NotTransferable.selector, titleId));
        titles.settleTitleTransfer(titleId, BOB, settlementId);

        assertTrue(settlements.settlementExists(settlementId));
        assertEq(titles.getTitle(titleId).owner, ALICE);
    }

    function testFuzzInvalidTitleSettlementTransferDoesNotMutateTitleState(uint8 invalidTransferKind)
        public
    {
        uint8 invalidKind = uint8(bound(uint256(invalidTransferKind), 0, 5));
        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.VehicleTitle,
            keccak256("atomic-title-definition"),
            keccak256("atomic-title-zone"),
            ALICE,
            keccak256("atomic-title-manifest"),
            false,
            keccak256(abi.encode("atomic-title-salt", invalidKind))
        );

        if (invalidKind != 1) {
            titles.setTitleRisk(titleId, true);
        }
        CanonicalTypes.TitleRecord memory beforeRecord = titles.getTitle(titleId);

        address caller = address(settlements);
        address nextOwner = BOB;
        bytes32 settlementId = keccak256(abi.encode("atomic-title-settlement", invalidKind));
        bytes memory expectedRevert;
        if (invalidKind == 0) {
            caller = BOB;
            expectedRevert =
                abi.encodeWithSelector(TitleRegistry.NotSettlementOperatorOrGovernance.selector, BOB);
        } else if (invalidKind == 1) {
            expectedRevert = abi.encodeWithSelector(TitleRegistry.NotTransferable.selector, titleId);
        } else if (invalidKind == 2) {
            nextOwner = address(0);
            expectedRevert = abi.encodeWithSelector(UniverseAccess.ZeroAddress.selector);
        } else if (invalidKind == 3) {
            settlementId = bytes32(0);
            expectedRevert = abi.encodeWithSelector(TitleRegistry.EmptySettlementId.selector);
        } else if (invalidKind == 4) {
            settlementId = _recordValidatorSettlement(
                _singleCreditDelta(ALICE, 1, "atomic-title-non-title-settlement"),
                new uint256[](1),
                "atomic-title-non-title-settlement"
            );
            expectedRevert =
                abi.encodeWithSelector(TitleRegistry.SettlementNotTitleTransfer.selector, settlementId);
        } else {
            settlementId = _recordTitleTransferSettlement(
                settlements,
                address(this),
                nextOwner,
                1,
                "atomic-title-missing-previous-participant"
            );
            expectedRevert = abi.encodeWithSelector(
                TitleRegistry.SettlementParticipantMissing.selector,
                settlementId,
                beforeRecord.owner
            );
        }

        vm.warp(block.timestamp + 1);
        vm.prank(caller);
        vm.expectRevert(expectedRevert);
        titles.settleTitleTransfer(titleId, nextOwner, settlementId);

        CanonicalTypes.TitleRecord memory afterRecord = titles.getTitle(titleId);
        assertTrue(titles.titleExists(titleId));
        assertEq(afterRecord.titleId, beforeRecord.titleId);
        assertEq(uint8(afterRecord.kind), uint8(beforeRecord.kind));
        assertEq(afterRecord.definitionId, beforeRecord.definitionId);
        assertEq(afterRecord.locationId, beforeRecord.locationId);
        assertEq(afterRecord.owner, beforeRecord.owner);
        assertEq(afterRecord.manifestHash, beforeRecord.manifestHash);
        assertEq(afterRecord.transferable, beforeRecord.transferable);
        assertEq(afterRecord.atRisk, beforeRecord.atRisk);
        assertEq(afterRecord.active, beforeRecord.active);
        assertEq(afterRecord.createdAt, beforeRecord.createdAt);
        assertEq(afterRecord.updatedAt, beforeRecord.updatedAt);
    }

    function testFuzzPausedTitleSettlementTransferDoesNotMutateTitleState(uint8 ownerSeed)
        public
    {
        address nextOwner = ownerSeed % 2 == 0 ? BOB : address(this);
        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.VehicleTitle,
            keccak256("paused-settlement-title-definition"),
            keccak256("paused-settlement-title-zone"),
            ALICE,
            keccak256("paused-settlement-title-manifest"),
            false,
            keccak256(abi.encode("paused-settlement-title-salt", ownerSeed))
        );
        titles.setTitleRisk(titleId, true);
        CanonicalTypes.TitleRecord memory beforeRecord = titles.getTitle(titleId);

        vm.prank(GUARDIAN);
        titles.setPaused(true);
        vm.warp(block.timestamp + 1);
        vm.prank(address(settlements));
        vm.expectRevert(UniverseAccess.Paused.selector);
        titles.settleTitleTransfer(
            titleId,
            nextOwner,
            keccak256(abi.encode("paused-title-settlement", ownerSeed))
        );

        CanonicalTypes.TitleRecord memory afterRecord = titles.getTitle(titleId);
        assertTrue(titles.paused());
        assertTrue(titles.titleExists(titleId));
        assertEq(afterRecord.titleId, beforeRecord.titleId);
        assertEq(uint8(afterRecord.kind), uint8(beforeRecord.kind));
        assertEq(afterRecord.definitionId, beforeRecord.definitionId);
        assertEq(afterRecord.locationId, beforeRecord.locationId);
        assertEq(afterRecord.owner, beforeRecord.owner);
        assertEq(afterRecord.manifestHash, beforeRecord.manifestHash);
        assertEq(afterRecord.transferable, beforeRecord.transferable);
        assertEq(afterRecord.atRisk, beforeRecord.atRisk);
        assertEq(afterRecord.active, beforeRecord.active);
        assertEq(afterRecord.createdAt, beforeRecord.createdAt);
        assertEq(afterRecord.updatedAt, beforeRecord.updatedAt);
    }

    function testTitleSettlementOperatorRotationAndGovernanceFallback() public {
        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.LandDeed,
            keccak256("operator-land-definition"),
            keccak256("frontier-operator-zone"),
            ALICE,
            keccak256("operator-title-manifest"),
            false,
            keccak256("operator-title-salt")
        );
        titles.setTitleRisk(titleId, true);

        vm.expectRevert(UniverseAccess.ZeroAddress.selector);
        titles.setSettlementOperator(address(0));

        SettlementRegistry nextSettlements = new SettlementRegistry(address(this), GUARDIAN);
        nextSettlements.setValidator(VALIDATOR, true);
        address nextOperator = address(nextSettlements);
        bytes32 rotatedSettlementId =
            _recordTitleTransferSettlement(nextSettlements, ALICE, BOB, 1, "rotated-settlement");
        titles.setSettlementOperator(nextOperator);
        assertEq(titles.settlementOperator(), nextOperator);

        vm.prank(address(settlements));
        vm.expectRevert(abi.encodeWithSelector(TitleRegistry.NotSettlementOperatorOrGovernance.selector, address(settlements)));
        titles.settleTitleTransfer(titleId, BOB, rotatedSettlementId);

        vm.prank(nextOperator);
        titles.settleTitleTransfer(titleId, BOB, rotatedSettlementId);
        assertEq(titles.getTitle(titleId).owner, BOB);

        bytes32 governanceTitleId = titles.createTitle(
            CanonicalTypes.TitleKind.ShopLicense,
            keccak256("governance-shop-definition"),
            keccak256("frontier-market"),
            BOB,
            keccak256("governance-title-manifest"),
            false,
            keccak256("governance-title-salt")
        );
        titles.setTitleRisk(governanceTitleId, true);
        bytes32 governanceSettlementId =
            _recordTitleTransferSettlement(nextSettlements, BOB, ALICE, 1, "governance-settlement");
        titles.settleTitleTransfer(governanceTitleId, ALICE, governanceSettlementId);
        assertEq(titles.getTitle(governanceTitleId).owner, ALICE);
    }

    function testFuzzRecordedSettlementIdSurvivesSettlementOperatorRotation(uint96 creditRaw, uint8 ownerSeed)
        public
    {
        uint256 credit = bound(uint256(creditRaw), 1, 1_000_000);
        address nextOwner = ownerSeed % 2 == 0 ? BOB : address(this);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 creditAmount = int256(credit);
        SettlementRegistry nextSettlements = new SettlementRegistry(address(this), GUARDIAN);
        nextSettlements.setValidator(VALIDATOR, true);
        CanonicalTypes.BalanceDelta[] memory deltas =
            _singleCreditDelta(ALICE, creditAmount, "rotated-title-transfer");
        bytes32 settlementId = _recordTitleTransferSettlement(
            nextSettlements,
            ALICE,
            nextOwner,
            creditAmount,
            "rotated-title-transfer"
        );

        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.LandDeed,
            keccak256("rotated-title-definition"),
            keccak256("rotated-title-zone"),
            ALICE,
            keccak256("rotated-title-manifest"),
            false,
            keccak256("rotated-title-salt")
        );
        titles.setTitleRisk(titleId, true);

        address nextOperator = address(nextSettlements);
        titles.setSettlementOperator(nextOperator);

        vm.prank(address(settlements));
        vm.expectRevert(
            abi.encodeWithSelector(
                TitleRegistry.NotSettlementOperatorOrGovernance.selector, address(settlements)
            )
        );
        titles.settleTitleTransfer(titleId, nextOwner, settlementId);

        vm.prank(nextOperator);
        titles.settleTitleTransfer(titleId, nextOwner, settlementId);

        CanonicalTypes.SettlementRecord memory record = nextSettlements.getSettlement(settlementId);
        assertEq(record.finalBalanceRoot, _finalBalanceRootFor(nextSettlements, deltas, new uint256[](1)));
        assertEq(titles.getTitle(titleId).owner, nextOwner);
    }

    function testFuzzPausedSettlementDoesNotMutateSettlementState(
        uint96 startingCreditRaw,
        uint96 attemptedCreditRaw
    )
        public
    {
        uint256 startingCredit = bound(uint256(startingCreditRaw), 1, 1_000_000);
        uint256 attemptedCredit = bound(uint256(attemptedCreditRaw), 1, 1_000_000);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 startingCreditAmount = int256(startingCredit);
        bytes32 recordedSettlementId = _recordValidatorSettlement(
            _singleCreditDelta(ALICE, startingCreditAmount, "atomic-paused-starting-credit"),
            new uint256[](1),
            "atomic-paused-starting-credit"
        );
        CanonicalTypes.SettlementRecord memory beforeRecord =
            settlements.getSettlement(recordedSettlementId);
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);

        // forge-lint: disable-next-line(unsafe-typecast)
        int256 attemptedCreditAmount = int256(attemptedCredit);
        CanonicalTypes.BalanceDelta[] memory pausedDeltas =
            _singleCreditDelta(ALICE, attemptedCreditAmount, "atomic-paused-credit");
        uint256[] memory startingBalances = new uint256[](1);
        startingBalances[0] = startingCredit;
        SettlementRegistry.SettlementInput memory pausedInput = _input(
            _finalBalanceRoot(pausedDeltas, startingBalances),
            "atomic-paused"
        );
        pausedInput.sessionId =
            keccak256(abi.encode("atomic-paused-session", startingCredit, attemptedCredit));
        bytes32 pausedSettlementId = settlements.computeSettlementId(pausedInput);

        vm.prank(GUARDIAN);
        settlements.setPaused(true);
        vm.prank(VALIDATOR);
        vm.expectRevert(UniverseAccess.Paused.selector);
        settlements.recordSettlement(pausedInput, pausedDeltas);

        assertTrue(settlements.paused());
        assertTrue(settlements.settlementExists(recordedSettlementId));
        assertTrue(settlements.sessionSettled(beforeRecord.sessionId));
        assertTrue(settlements.isSettlementParticipant(recordedSettlementId, ALICE));
        assertTrue(settlements.isSettlementParticipant(recordedSettlementId, BOB));
        _assertSettlementRecordUnchanged(beforeRecord, settlements.getSettlement(recordedSettlementId));
        assertFalse(settlements.settlementExists(pausedSettlementId));
        assertFalse(settlements.sessionSettled(pausedInput.sessionId));
        assertFalse(settlements.isSettlementParticipant(pausedSettlementId, ALICE));
        assertFalse(settlements.isSettlementParticipant(pausedSettlementId, BOB));
        assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit);
        assertEq(settlements.balanceOf(BOB, CREDIT_ASSET), 0);
    }

    function testSettlementPauseBlocksRecordingAndTitleSettlementTransfer() public {
        CanonicalTypes.BalanceDelta[] memory deltas = _singleCreditDelta(ALICE, 10, "paused");
        SettlementRegistry.SettlementInput memory input =
            _input(_finalBalanceRoot(deltas, new uint256[](1)), "paused");

        vm.prank(GUARDIAN);
        settlements.setPaused(true);
        vm.prank(VALIDATOR);
        vm.expectRevert(UniverseAccess.Paused.selector);
        settlements.recordSettlement(input, deltas);

        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.VehicleTitle,
            keccak256("vehicle-definition"),
            keccak256("garage"),
            ALICE,
            keccak256("vehicle-title"),
            true,
            keccak256("vehicle-salt")
        );
        vm.prank(GUARDIAN);
        titles.setPaused(true);
        vm.prank(address(settlements));
        vm.expectRevert(UniverseAccess.Paused.selector);
        titles.settleTitleTransfer(titleId, BOB, keccak256("settlement"));
    }

    function _input(bytes32 finalBalanceRoot, string memory saltLabel)
        internal
        pure
        returns (SettlementRegistry.SettlementInput memory input)
    {
        address[] memory participants = new address[](2);
        participants[0] = ALICE;
        participants[1] = BOB;

        input = SettlementRegistry.SettlementInput({
            kind: CanonicalTypes.SettlementKind.PvPResult,
            sessionId: keccak256("ranked-session"),
            rulesetHash: keccak256("ruleset"),
            preStateHash: keccak256("pre-state"),
            commandLogHash: keccak256("command-log"),
            replayHash: keccak256("replay"),
            resultHash: keccak256("result"),
            rewardRoot: keccak256("reward-root"),
            finalBalanceRoot: finalBalanceRoot,
            validatorEvidenceHash: keccak256("validator-evidence"),
            participants: participants,
            validator: VALIDATOR,
            evidenceUri: "ipfs://validator-evidence",
            salt: keccak256(abi.encodePacked(saltLabel))
        });
    }

    function _singleCreditDelta(address account, int256 amount, string memory reason)
        internal
        pure
        returns (CanonicalTypes.BalanceDelta[] memory deltas)
    {
        deltas = new CanonicalTypes.BalanceDelta[](1);
        deltas[0] = CanonicalTypes.BalanceDelta({
            account: account,
            assetId: CREDIT_ASSET,
            amount: amount,
            reasonHash: keccak256(abi.encodePacked(reason))
        });
    }

    function _usableValidator(address candidate) internal view returns (address) {
        if (
            candidate == address(0) || candidate == address(this) || candidate == VALIDATOR
                || candidate == UNAPPROVED_VALIDATOR
        ) {
            return address(0x5157A7E);
        }
        return candidate;
    }

    function _finalBalanceRoot(
        CanonicalTypes.BalanceDelta[] memory deltas,
        uint256[] memory startingBalances
    )
        internal
        view
        returns (bytes32 root)
    {
        return _finalBalanceRootFor(settlements, deltas, startingBalances);
    }

    function _finalBalanceRootFor(
        SettlementRegistry registry,
        CanonicalTypes.BalanceDelta[] memory deltas,
        uint256[] memory startingBalances
    )
        internal
        pure
        returns (bytes32 root)
    {
        for (uint256 index = 0; index < deltas.length; index++) {
            uint256 finalBalance;
            if (deltas[index].amount >= 0) {
                finalBalance = startingBalances[index] + uint256(deltas[index].amount);
            } else {
                finalBalance = startingBalances[index] - uint256(-deltas[index].amount);
            }
            root = registry.computeNextBalanceRoot(
                root,
                deltas[index].account,
                deltas[index].assetId,
                finalBalance
            );
        }
    }

    function _recordValidatorSettlement(
        CanonicalTypes.BalanceDelta[] memory deltas,
        uint256[] memory startingBalances,
        string memory saltLabel
    )
        internal
        returns (bytes32 settlementId)
    {
        SettlementRegistry.SettlementInput memory input =
            _input(_finalBalanceRoot(deltas, startingBalances), saltLabel);
        input.sessionId = keccak256(abi.encodePacked(saltLabel, "-session"));

        vm.prank(VALIDATOR);
        settlementId = settlements.recordSettlement(input, deltas);
    }

    function _recordTitleTransferSettlement(
        SettlementRegistry registry,
        address previousOwner,
        address nextOwner,
        int256 creditAmount,
        string memory saltLabel
    )
        internal
        returns (bytes32 settlementId)
    {
        CanonicalTypes.BalanceDelta[] memory deltas =
            _singleCreditDelta(previousOwner, creditAmount, saltLabel);
        SettlementRegistry.SettlementInput memory input =
            _input(_finalBalanceRootFor(registry, deltas, new uint256[](1)), saltLabel);
        input.kind = CanonicalTypes.SettlementKind.TitleTransfer;
        input.sessionId = keccak256(abi.encodePacked(saltLabel, "-title-session"));
        input.participants = new address[](2);
        input.participants[0] = previousOwner;
        input.participants[1] = nextOwner;

        vm.prank(VALIDATOR);
        settlementId = registry.recordSettlement(input, deltas);
    }

    function _assertSettlementRecordUnchanged(
        CanonicalTypes.SettlementRecord memory beforeRecord,
        CanonicalTypes.SettlementRecord memory afterRecord
    )
        internal
        pure
    {
        assertEq(afterRecord.settlementId, beforeRecord.settlementId);
        assertEq(uint8(afterRecord.kind), uint8(beforeRecord.kind));
        assertEq(afterRecord.sessionId, beforeRecord.sessionId);
        assertEq(afterRecord.rulesetHash, beforeRecord.rulesetHash);
        assertEq(afterRecord.preStateHash, beforeRecord.preStateHash);
        assertEq(afterRecord.commandLogHash, beforeRecord.commandLogHash);
        assertEq(afterRecord.replayHash, beforeRecord.replayHash);
        assertEq(afterRecord.resultHash, beforeRecord.resultHash);
        assertEq(afterRecord.rewardRoot, beforeRecord.rewardRoot);
        assertEq(afterRecord.finalBalanceRoot, beforeRecord.finalBalanceRoot);
        assertEq(afterRecord.validatorEvidenceHash, beforeRecord.validatorEvidenceHash);
        assertEq(afterRecord.validator, beforeRecord.validator);
        assertEq(afterRecord.evidenceUri, beforeRecord.evidenceUri);
        assertEq(afterRecord.recordedAt, beforeRecord.recordedAt);
        assertEq(afterRecord.participantCount, beforeRecord.participantCount);
        assertEq(afterRecord.balanceDeltaCount, beforeRecord.balanceDeltaCount);
    }

    function _assertTitleIdentityUnchanged(
        CanonicalTypes.TitleRecord memory beforeRecord,
        CanonicalTypes.TitleRecord memory afterRecord
    )
        internal
        pure
    {
        assertEq(afterRecord.titleId, beforeRecord.titleId);
        assertEq(uint8(afterRecord.kind), uint8(beforeRecord.kind));
        assertEq(afterRecord.definitionId, beforeRecord.definitionId);
        assertEq(afterRecord.locationId, beforeRecord.locationId);
        assertEq(afterRecord.owner, beforeRecord.owner);
        assertEq(afterRecord.manifestHash, beforeRecord.manifestHash);
        assertEq(afterRecord.transferable, beforeRecord.transferable);
        assertEq(afterRecord.atRisk, beforeRecord.atRisk);
        assertEq(afterRecord.active, beforeRecord.active);
        assertEq(afterRecord.createdAt, beforeRecord.createdAt);
        assertEq(afterRecord.updatedAt, beforeRecord.updatedAt);
    }
}
