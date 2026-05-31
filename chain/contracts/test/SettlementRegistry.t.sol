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
    address internal constant ALICE = address(0xBEEF);
    address internal constant BOB = address(0xCAFE);

    bytes32 internal constant CREDIT_ASSET = keccak256("earned-credit");
    bytes32 internal constant RARE_ITEM_ASSET = keccak256("rare-item");

    SettlementRegistry internal settlements;
    TitleRegistry internal titles;

    function setUp() public {
        settlements = new SettlementRegistry(address(this), GUARDIAN);
        settlements.setValidator(VALIDATOR, true);
        titles = new TitleRegistry(address(this), GUARDIAN, address(settlements));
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
        vm.prank(address(settlements));
        titles.settleTitleTransfer(titleId, BOB, keccak256("settlement"));
        assertEq(titles.getTitle(titleId).owner, BOB);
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

    function _finalBalanceRoot(
        CanonicalTypes.BalanceDelta[] memory deltas,
        uint256[] memory startingBalances
    )
        internal
        view
        returns (bytes32 root)
    {
        for (uint256 index = 0; index < deltas.length; index++) {
            uint256 finalBalance;
            if (deltas[index].amount >= 0) {
                finalBalance = startingBalances[index] + uint256(deltas[index].amount);
            } else {
                finalBalance = startingBalances[index] - uint256(-deltas[index].amount);
            }
            root = settlements.computeNextBalanceRoot(
                root,
                deltas[index].account,
                deltas[index].assetId,
                finalBalance
            );
        }
    }
}
