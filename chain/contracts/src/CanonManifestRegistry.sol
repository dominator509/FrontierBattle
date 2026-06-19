// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {UniverseAccess} from "./UniverseAccess.sol";
import {CanonicalTypes} from "./CanonicalTypes.sol";

/// @notice Canonical manifest registry for approved universe records.
/// @dev Stores compact records and manifest hashes. Large content remains off-chain/content-addressed.
contract CanonManifestRegistry is UniverseAccess {
    using CanonicalTypes for CanonicalTypes.CanonRecord;

    mapping(bytes32 => CanonicalTypes.CanonRecord) internal records;
    mapping(bytes32 => bool) public recordExists;

    event CanonRecordRegistered(
        bytes32 indexed recordId,
        CanonicalTypes.ContentKind indexed kind,
        bytes32 indexed parentId,
        bytes32 manifestHash,
        string contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        address creator
    );
    event CanonRecordStatusChanged(
        bytes32 indexed recordId,
        CanonicalTypes.CanonStatus previousStatus,
        CanonicalTypes.CanonStatus nextStatus,
        uint64 activatedAt
    );
    event CanonRecordSuperseded(
        bytes32 indexed previousRecordId,
        bytes32 indexed replacementRecordId
    );

    error EmptyManifestHash();
    error InvalidContentKind();
    error RecordAlreadyExists(bytes32 recordId);
    error RecordNotFound(bytes32 recordId);
    error InvalidSupersession();

    constructor(address initialGovernance, address initialGuardian)
        UniverseAccess(initialGovernance, initialGuardian)
    {}

    function computeRecordId(
        CanonicalTypes.ContentKind kind,
        bytes32 parentId,
        bytes32 manifestHash,
        address creator,
        bytes32 salt
    ) public pure returns (bytes32) {
        return keccak256(abi.encode(kind, parentId, manifestHash, creator, salt));
    }

    function registerCanonRecord(
        CanonicalTypes.ContentKind kind,
        bytes32 parentId,
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 supersedes,
        address creator,
        bytes32 salt
    ) public onlyGovernance whenNotPaused returns (bytes32 recordId) {
        if (manifestHash == bytes32(0)) revert EmptyManifestHash();
        if (kind == CanonicalTypes.ContentKind.Unknown) revert InvalidContentKind();
        address actualCreator = creator == address(0) ? msg.sender : creator;
        recordId = computeRecordId(kind, parentId, manifestHash, actualCreator, salt);
        if (recordExists[recordId]) revert RecordAlreadyExists(recordId);

        records[recordId] = CanonicalTypes.CanonRecord({
            recordId: recordId,
            kind: kind,
            parentId: parentId,
            manifestHash: manifestHash,
            contentUri: contentUri,
            schemaVersion: schemaVersion,
            rulesetVersion: rulesetVersion,
            status: CanonicalTypes.CanonStatus.Approved,
            supersedes: supersedes,
            creator: actualCreator,
            createdAt: uint64(block.timestamp),
            activatedAt: 0
        });
        recordExists[recordId] = true;

        emit CanonRecordRegistered(
            recordId,
            kind,
            parentId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            actualCreator
        );
    }

    function setCanonStatus(
        bytes32 recordId,
        CanonicalTypes.CanonStatus nextStatus,
        uint64 activatedAt
    ) public onlyGovernance {
        if (!recordExists[recordId]) revert RecordNotFound(recordId);
        CanonicalTypes.CanonStatus previous = records[recordId].status;
        records[recordId].status = nextStatus;
        records[recordId].activatedAt = activatedAt;
        emit CanonRecordStatusChanged(recordId, previous, nextStatus, activatedAt);
    }

    function supersedeCanonRecord(bytes32 previousRecordId, bytes32 replacementRecordId)
        public
        onlyGovernance
    {
        if (!recordExists[previousRecordId]) revert RecordNotFound(previousRecordId);
        if (!recordExists[replacementRecordId]) revert RecordNotFound(replacementRecordId);
        if (previousRecordId == replacementRecordId) revert InvalidSupersession();

        records[previousRecordId].status = CanonicalTypes.CanonStatus.Superseded;
        records[replacementRecordId].supersedes = previousRecordId;
        emit CanonRecordSuperseded(previousRecordId, replacementRecordId);
    }

    function getCanonRecord(bytes32 recordId)
        external
        view
        returns (CanonicalTypes.CanonRecord memory)
    {
        if (!recordExists[recordId]) revert RecordNotFound(recordId);
        return records[recordId];
    }
}
