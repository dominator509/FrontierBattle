// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {CanonManifestRegistry} from "./CanonManifestRegistry.sol";
import {CanonicalTypes} from "./CanonicalTypes.sol";

/// @notice Typed definition registry for canon-manifest-backed gameplay definitions.
/// @dev These are definitions only. Production ownership NFTs are deferred to later phases.
contract DefinitionRegistry is CanonManifestRegistry {
    event DefinitionRegistered(
        bytes32 indexed definitionId,
        CanonicalTypes.ContentKind indexed kind,
        bytes32 indexed scopeId
    );

    constructor(address initialGovernance, address initialGuardian)
        CanonManifestRegistry(initialGovernance, initialGuardian)
    {}

    function registerDefinition(
        CanonicalTypes.ContentKind kind,
        bytes32 scopeId,
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 salt
    ) public onlyGovernance whenNotPaused returns (bytes32) {
        bytes32 id = registerCanonRecord(
            kind,
            scopeId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            bytes32(0),
            msg.sender,
            salt
        );
        emit DefinitionRegistered(id, kind, scopeId);
        return id;
    }

    function registerSpeciesDefinition(
        bytes32 scopeId,
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 salt
    ) external returns (bytes32) {
        return registerDefinition(
            CanonicalTypes.ContentKind.SpeciesDefinition,
            scopeId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            salt
        );
    }

    function registerClassDefinition(
        bytes32 scopeId,
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 salt
    ) external returns (bytes32) {
        return registerDefinition(
            CanonicalTypes.ContentKind.ClassDefinition,
            scopeId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            salt
        );
    }

    function registerItemDefinition(
        bytes32 scopeId,
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 salt
    ) external returns (bytes32) {
        return registerDefinition(
            CanonicalTypes.ContentKind.ItemDefinition,
            scopeId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            salt
        );
    }

    function registerLawRuleset(
        bytes32 scopeId,
        bytes32 manifestHash,
        string calldata contentUri,
        uint64 schemaVersion,
        uint64 rulesetVersion,
        bytes32 salt
    ) external returns (bytes32) {
        return registerDefinition(
            CanonicalTypes.ContentKind.LawRuleset,
            scopeId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            salt
        );
    }
}
