// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {CanonManifestRegistry} from "./CanonManifestRegistry.sol";
import {CanonicalTypes} from "./CanonicalTypes.sol";

/// @notice Typed helpers for the universe hierarchy: universe root -> sectors -> worlds -> regions -> zones.
contract UniverseRegistry is CanonManifestRegistry {
    event UniverseHierarchyRecord(
        bytes32 indexed recordId,
        CanonicalTypes.ContentKind indexed kind,
        bytes32 indexed parentId
    );

    constructor(address initialGovernance, address initialGuardian)
        CanonManifestRegistry(initialGovernance, initialGuardian)
    {}

    function registerUniverseRoot(
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 salt
    ) external returns (bytes32) {
        bytes32 id = registerCanonRecord(
            CanonicalTypes.ContentKind.UniverseRoot,
            bytes32(0),
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            bytes32(0),
            msg.sender,
            salt
        );
        emit UniverseHierarchyRecord(id, CanonicalTypes.ContentKind.UniverseRoot, bytes32(0));
        return id;
    }

    function registerSector(
        bytes32 universeRootId,
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 salt
    ) external returns (bytes32) {
        bytes32 id = registerCanonRecord(
            CanonicalTypes.ContentKind.Sector,
            universeRootId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            bytes32(0),
            msg.sender,
            salt
        );
        emit UniverseHierarchyRecord(id, CanonicalTypes.ContentKind.Sector, universeRootId);
        return id;
    }

    function registerWorld(
        bytes32 sectorId,
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 salt
    ) external returns (bytes32) {
        bytes32 id = registerCanonRecord(
            CanonicalTypes.ContentKind.World,
            sectorId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            bytes32(0),
            msg.sender,
            salt
        );
        emit UniverseHierarchyRecord(id, CanonicalTypes.ContentKind.World, sectorId);
        return id;
    }

    function registerRegion(
        bytes32 worldId,
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 salt
    ) external returns (bytes32) {
        bytes32 id = registerCanonRecord(
            CanonicalTypes.ContentKind.Region,
            worldId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            bytes32(0),
            msg.sender,
            salt
        );
        emit UniverseHierarchyRecord(id, CanonicalTypes.ContentKind.Region, worldId);
        return id;
    }

    function registerZone(
        bytes32 regionId,
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 salt
    ) external returns (bytes32) {
        bytes32 id = registerCanonRecord(
            CanonicalTypes.ContentKind.Zone,
            regionId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            bytes32(0),
            msg.sender,
            salt
        );
        emit UniverseHierarchyRecord(id, CanonicalTypes.ContentKind.Zone, regionId);
        return id;
    }
}
