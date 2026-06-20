// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {UniverseAccess} from "./UniverseAccess.sol";
import {CanonicalTypes} from "./CanonicalTypes.sol";

interface ITitleSettlementRegistry {
    function getSettlement(bytes32 settlementId)
        external
        view
        returns (CanonicalTypes.SettlementRecord memory);
    function isSettlementParticipant(bytes32 settlementId, address participant)
        external
        view
        returns (bool);
}

/// @notice Phase 07 bootstrap title registry for characters, land deeds, homes, vehicles, shops, lockers, and relics.
/// @dev This is not a final ERC-721/ERC-1155 implementation. It models canonical title metadata only.
/// @dev Expected title kinds include LandDeed, VehicleTitle, ShopLicense, and LockerVault.
contract TitleRegistry is UniverseAccess {
    mapping(bytes32 => CanonicalTypes.TitleRecord) internal titles;
    mapping(bytes32 => bool) public titleExists;
    address public settlementOperator;

    event TitleCreated(
        bytes32 indexed titleId,
        CanonicalTypes.TitleKind indexed kind,
        bytes32 indexed definitionId,
        address owner,
        bool transferable
    );
    event TitleTransferred(bytes32 indexed titleId, address indexed previousOwner, address indexed newOwner);
    event TitleSettlementTransferred(
        bytes32 indexed titleId,
        address indexed previousOwner,
        address indexed newOwner,
        bytes32 settlementId
    );
    event TitleRiskStatusChanged(bytes32 indexed titleId, bool atRisk);
    event TitleLocationUpdated(bytes32 indexed titleId, bytes32 indexed locationId);
    event SettlementOperatorUpdated(address indexed previousOperator, address indexed newOperator);

    error TitleNotFound(bytes32 titleId);
    error TitleAlreadyExists(bytes32 titleId);
    error NotTitleOwner(bytes32 titleId, address caller);
    error NotSettlementOperatorOrGovernance(address caller);
    error NotTransferable(bytes32 titleId);
    error EmptyManifestHash();
    error InvalidTitleKind();
    error EmptySettlementId();
    error SettlementOperatorNotContract(address settlementOperator);
    error SettlementNotTitleTransfer(bytes32 settlementId);
    error SettlementParticipantMissing(bytes32 settlementId, address participant);

    constructor(
        address initialGovernance,
        address initialGuardian,
        address initialSettlementOperator
    )
        UniverseAccess(initialGovernance, initialGuardian)
    {
        settlementOperator = initialSettlementOperator;
        if (initialSettlementOperator != address(0)) {
            emit SettlementOperatorUpdated(address(0), initialSettlementOperator);
        }
    }

    modifier onlySettlementOperatorOrGovernance() {
        if (msg.sender != governance && msg.sender != settlementOperator) {
            revert NotSettlementOperatorOrGovernance(msg.sender);
        }
        _;
    }

    function setSettlementOperator(address nextSettlementOperator) external onlyGovernance {
        if (nextSettlementOperator == address(0)) revert ZeroAddress();
        address previous = settlementOperator;
        settlementOperator = nextSettlementOperator;
        emit SettlementOperatorUpdated(previous, nextSettlementOperator);
    }

    function createTitle(
        CanonicalTypes.TitleKind kind,
        bytes32 definitionId,
        bytes32 locationId,
        address owner,
        bytes32 manifestHash,
        bool transferable,
        bytes32 salt
    ) external onlyGovernance whenNotPaused returns (bytes32 titleId) {
        if (owner == address(0)) revert ZeroAddress();
        if (manifestHash == bytes32(0)) revert EmptyManifestHash();
        if (kind == CanonicalTypes.TitleKind.Unknown) revert InvalidTitleKind();
        titleId = keccak256(abi.encode(kind, definitionId, locationId, owner, manifestHash, salt));
        if (titleExists[titleId]) revert TitleAlreadyExists(titleId);
        titles[titleId] = CanonicalTypes.TitleRecord({
            titleId: titleId,
            kind: kind,
            definitionId: definitionId,
            locationId: locationId,
            owner: owner,
            manifestHash: manifestHash,
            transferable: transferable,
            atRisk: false,
            active: true,
            createdAt: uint64(block.timestamp),
            updatedAt: uint64(block.timestamp)
        });
        titleExists[titleId] = true;
        emit TitleCreated(titleId, kind, definitionId, owner, transferable);
    }

    function transferTitle(bytes32 titleId, address newOwner) external whenNotPaused {
        if (!titleExists[titleId]) revert TitleNotFound(titleId);
        if (newOwner == address(0)) revert ZeroAddress();
        CanonicalTypes.TitleRecord storage title = titles[titleId];
        if (msg.sender != title.owner) revert NotTitleOwner(titleId, msg.sender);
        if (!title.transferable) revert NotTransferable(titleId);
        address previous = _transferTitle(title, newOwner);
        emit TitleTransferred(titleId, previous, newOwner);
    }

    function settleTitleTransfer(bytes32 titleId, address newOwner, bytes32 settlementId)
        external
        onlySettlementOperatorOrGovernance
        whenNotPaused
    {
        if (!titleExists[titleId]) revert TitleNotFound(titleId);
        if (newOwner == address(0)) revert ZeroAddress();
        if (settlementId == bytes32(0)) revert EmptySettlementId();
        CanonicalTypes.TitleRecord storage title = titles[titleId];
        if (!title.transferable && !title.atRisk) revert NotTransferable(titleId);
        _validateSettlementBackedTransfer(settlementId, title.owner, newOwner);
        address previous = _transferTitle(title, newOwner);
        emit TitleSettlementTransferred(titleId, previous, newOwner, settlementId);
    }

    function setTitleRisk(bytes32 titleId, bool atRisk) external onlyGovernance whenNotPaused {
        if (!titleExists[titleId]) revert TitleNotFound(titleId);
        titles[titleId].atRisk = atRisk;
        titles[titleId].updatedAt = uint64(block.timestamp);
        emit TitleRiskStatusChanged(titleId, atRisk);
    }

    function setTitleLocation(bytes32 titleId, bytes32 locationId) external onlyGovernance whenNotPaused {
        if (!titleExists[titleId]) revert TitleNotFound(titleId);
        titles[titleId].locationId = locationId;
        titles[titleId].updatedAt = uint64(block.timestamp);
        emit TitleLocationUpdated(titleId, locationId);
    }

    function getTitle(bytes32 titleId) external view returns (CanonicalTypes.TitleRecord memory) {
        if (!titleExists[titleId]) revert TitleNotFound(titleId);
        return titles[titleId];
    }

    function _transferTitle(CanonicalTypes.TitleRecord storage title, address newOwner)
        internal
        returns (address previous)
    {
        previous = title.owner;
        title.owner = newOwner;
        title.updatedAt = uint64(block.timestamp);
    }

    function _validateSettlementBackedTransfer(
        bytes32 settlementId,
        address previousOwner,
        address newOwner
    )
        internal
        view
    {
        if (settlementOperator.code.length == 0) {
            revert SettlementOperatorNotContract(settlementOperator);
        }
        ITitleSettlementRegistry registry = ITitleSettlementRegistry(settlementOperator);
        CanonicalTypes.SettlementRecord memory settlement = registry.getSettlement(settlementId);
        if (settlement.kind != CanonicalTypes.SettlementKind.TitleTransfer) {
            revert SettlementNotTitleTransfer(settlementId);
        }
        if (!registry.isSettlementParticipant(settlementId, previousOwner)) {
            revert SettlementParticipantMissing(settlementId, previousOwner);
        }
        if (!registry.isSettlementParticipant(settlementId, newOwner)) {
            revert SettlementParticipantMissing(settlementId, newOwner);
        }
    }
}
