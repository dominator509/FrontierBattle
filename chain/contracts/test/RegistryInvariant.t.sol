// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {Vm} from "forge-std/Vm.sol";
import {CanonicalTypes} from "../src/CanonicalTypes.sol";
import {DefinitionRegistry} from "../src/DefinitionRegistry.sol";
import {GovernanceProposalRegistry} from "../src/GovernanceProposalRegistry.sol";
import {SettlementRegistry} from "../src/SettlementRegistry.sol";
import {TitleRegistry} from "../src/TitleRegistry.sol";
import {UniverseRegistry} from "../src/UniverseRegistry.sol";

abstract contract InvariantAdversary {
    Vm internal constant VM = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    address internal constant ATTACKER = address(0xBADC0DE);
}

contract MockTitleSettlementRegistry {
    mapping(bytes32 => CanonicalTypes.SettlementRecord) internal settlements;
    mapping(bytes32 => bool) public settlementExists;
    mapping(bytes32 => mapping(address => bool)) internal participants;

    function recordTitleTransferSettlement(bytes32 settlementId, address previousOwner, address nextOwner)
        external
    {
        settlements[settlementId] = CanonicalTypes.SettlementRecord({
            settlementId: settlementId,
            kind: CanonicalTypes.SettlementKind.TitleTransfer,
            sessionId: keccak256(abi.encode("mock-title-session", settlementId)),
            rulesetHash: keccak256("mock-title-ruleset"),
            preStateHash: keccak256("mock-title-pre-state"),
            commandLogHash: keccak256("mock-title-command-log"),
            replayHash: keccak256("mock-title-replay"),
            resultHash: keccak256("mock-title-result"),
            rewardRoot: keccak256("mock-title-reward"),
            finalBalanceRoot: keccak256("mock-title-final-balance"),
            validatorEvidenceHash: keccak256("mock-title-validator-evidence"),
            validator: address(this),
            evidenceUri: "ipfs://mock-title-settlement",
            recordedAt: uint64(block.timestamp),
            participantCount: previousOwner == nextOwner ? 1 : 2,
            balanceDeltaCount: 1
        });
        settlementExists[settlementId] = true;
        participants[settlementId][previousOwner] = true;
        participants[settlementId][nextOwner] = true;
    }

    function recordNonTitleSettlement(bytes32 settlementId, address previousOwner, address nextOwner)
        external
    {
        settlements[settlementId] = CanonicalTypes.SettlementRecord({
            settlementId: settlementId,
            kind: CanonicalTypes.SettlementKind.PvEResult,
            sessionId: keccak256(abi.encode("mock-non-title-session", settlementId)),
            rulesetHash: keccak256("mock-non-title-ruleset"),
            preStateHash: keccak256("mock-non-title-pre-state"),
            commandLogHash: keccak256("mock-non-title-command-log"),
            replayHash: keccak256("mock-non-title-replay"),
            resultHash: keccak256("mock-non-title-result"),
            rewardRoot: keccak256("mock-non-title-reward"),
            finalBalanceRoot: keccak256("mock-non-title-final-balance"),
            validatorEvidenceHash: keccak256("mock-non-title-validator-evidence"),
            validator: address(this),
            evidenceUri: "ipfs://mock-non-title-settlement",
            recordedAt: uint64(block.timestamp),
            participantCount: previousOwner == nextOwner ? 1 : 2,
            balanceDeltaCount: 1
        });
        settlementExists[settlementId] = true;
        participants[settlementId][previousOwner] = true;
        participants[settlementId][nextOwner] = true;
    }

    function recordTitleTransferMissingParticipant(bytes32 settlementId, address previousOwner)
        external
    {
        settlements[settlementId] = CanonicalTypes.SettlementRecord({
            settlementId: settlementId,
            kind: CanonicalTypes.SettlementKind.TitleTransfer,
            sessionId: keccak256(abi.encode("mock-title-missing-participant-session", settlementId)),
            rulesetHash: keccak256("mock-title-missing-participant-ruleset"),
            preStateHash: keccak256("mock-title-missing-participant-pre-state"),
            commandLogHash: keccak256("mock-title-missing-participant-command-log"),
            replayHash: keccak256("mock-title-missing-participant-replay"),
            resultHash: keccak256("mock-title-missing-participant-result"),
            rewardRoot: keccak256("mock-title-missing-participant-reward"),
            finalBalanceRoot: keccak256("mock-title-missing-participant-final-balance"),
            validatorEvidenceHash: keccak256("mock-title-missing-participant-validator-evidence"),
            validator: address(this),
            evidenceUri: "ipfs://mock-title-missing-participant-settlement",
            recordedAt: uint64(block.timestamp),
            participantCount: 1,
            balanceDeltaCount: 1
        });
        settlementExists[settlementId] = true;
        participants[settlementId][previousOwner] = true;
    }

    function getSettlement(bytes32 settlementId)
        external
        view
        returns (CanonicalTypes.SettlementRecord memory)
    {
        require(settlementExists[settlementId], "mock settlement missing");
        return settlements[settlementId];
    }

    function isSettlementParticipant(bytes32 settlementId, address participant)
        external
        view
        returns (bool)
    {
        return participants[settlementId][participant];
    }
}

contract UniverseRegistryInvariantHandler is InvariantAdversary {
    uint256 public constant MAX_RECORDS = 24;

    UniverseRegistry internal universe;
    bytes32[] internal records;
    bytes32[] internal roots;
    bytes32[] internal sectors;
    bytes32[] internal worlds;
    bytes32[] internal regions;

    mapping(bytes32 => CanonicalTypes.ContentKind) public expectedKind;
    mapping(bytes32 => bytes32) public expectedParent;
    mapping(bytes32 => bytes32) public expectedManifest;
    mapping(bytes32 => bytes32) public expectedSalt;
    mapping(bytes32 => CanonicalTypes.CanonStatus) public expectedStatus;
    mapping(bytes32 => uint64) public expectedActivatedAt;
    mapping(bytes32 => bytes32) public supersededBy;
    mapping(bytes32 => bool) public usedAsReplacement;

    uint256 public unauthorizedMutationSuccesses;
    uint256 public pausedRegistrationSuccesses;
    bool public expectedPaused;
    uint256 internal nonce;

    function bindRegistry(UniverseRegistry boundUniverse) external {
        require(address(universe) == address(0), "registry already bound");
        universe = boundUniverse;
    }

    function registerRoot(uint256 seed) external {
        if (!_canRegister()) return;
        bytes32 manifest = _manifest("root", seed);
        bytes32 salt = _salt("root", seed);
        bytes32 recordId = universe.registerUniverseRoot(
            manifest,
            "ipfs://frontierbattle/invariant/root",
            _version(seed),
            _version(seed >> 8),
            salt
        );
        roots.push(recordId);
        _track(recordId, CanonicalTypes.ContentKind.UniverseRoot, bytes32(0), manifest, salt);
    }

    function registerSector(uint256 seed) external {
        if (!_canRegister() || roots.length == 0) return;
        bytes32 parentId = roots[seed % roots.length];
        bytes32 manifest = _manifest("sector", seed);
        bytes32 salt = _salt("sector", seed);
        bytes32 recordId = universe.registerSector(
            parentId,
            manifest,
            "ipfs://frontierbattle/invariant/sector",
            _version(seed),
            _version(seed >> 8),
            salt
        );
        sectors.push(recordId);
        _track(recordId, CanonicalTypes.ContentKind.Sector, parentId, manifest, salt);
    }

    function registerWorld(uint256 seed) external {
        if (!_canRegister() || sectors.length == 0) return;
        bytes32 parentId = sectors[seed % sectors.length];
        bytes32 manifest = _manifest("world", seed);
        bytes32 salt = _salt("world", seed);
        bytes32 recordId = universe.registerWorld(
            parentId,
            manifest,
            "ipfs://frontierbattle/invariant/world",
            _version(seed),
            _version(seed >> 8),
            salt
        );
        worlds.push(recordId);
        _track(recordId, CanonicalTypes.ContentKind.World, parentId, manifest, salt);
    }

    function registerRegion(uint256 seed) external {
        if (!_canRegister() || worlds.length == 0) return;
        bytes32 parentId = worlds[seed % worlds.length];
        bytes32 manifest = _manifest("region", seed);
        bytes32 salt = _salt("region", seed);
        bytes32 recordId = universe.registerRegion(
            parentId,
            manifest,
            "ipfs://frontierbattle/invariant/region",
            _version(seed),
            _version(seed >> 8),
            salt
        );
        regions.push(recordId);
        _track(recordId, CanonicalTypes.ContentKind.Region, parentId, manifest, salt);
    }

    function registerZone(uint256 seed) external {
        if (!_canRegister() || regions.length == 0) return;
        bytes32 parentId = regions[seed % regions.length];
        bytes32 manifest = _manifest("zone", seed);
        bytes32 salt = _salt("zone", seed);
        bytes32 recordId = universe.registerZone(
            parentId,
            manifest,
            "ipfs://frontierbattle/invariant/zone",
            _version(seed),
            _version(seed >> 8),
            salt
        );
        _track(recordId, CanonicalTypes.ContentKind.Zone, parentId, manifest, salt);
    }

    function setStatus(uint256 recordSeed, uint256 statusSeed) external {
        if (records.length == 0) return;
        bytes32 recordId = records[recordSeed % records.length];
        if (supersededBy[recordId] != bytes32(0)) return;

        CanonicalTypes.CanonStatus[4] memory statuses = [
            CanonicalTypes.CanonStatus.Approved,
            CanonicalTypes.CanonStatus.Active,
            CanonicalTypes.CanonStatus.Paused,
            CanonicalTypes.CanonStatus.Deprecated
        ];
        CanonicalTypes.CanonStatus status = statuses[statusSeed % statuses.length];
        universe.setCanonStatus(recordId, status, 0);
        expectedStatus[recordId] = status;
        expectedActivatedAt[recordId] = 0;
    }

    function supersede(uint256 previousSeed, uint256 replacementSeed) external {
        if (records.length < 2) return;
        (bool hasPrevious, bytes32 previousRecordId) = _supersedableRecord(previousSeed);
        (bool hasReplacement, bytes32 replacementRecordId) =
            _replacementRecord(replacementSeed, previousRecordId);
        if (!hasPrevious || !hasReplacement) return;

        universe.supersedeCanonRecord(previousRecordId, replacementRecordId);
        supersededBy[previousRecordId] = replacementRecordId;
        usedAsReplacement[replacementRecordId] = true;
        expectedStatus[previousRecordId] = CanonicalTypes.CanonStatus.Superseded;
    }

    function adversaryRegisterRoot(uint256 seed) external {
        if (address(universe) == address(0)) return;

        VM.prank(ATTACKER);
        try universe.registerUniverseRoot(
            _manifest("attacker-root", seed),
            "ipfs://frontierbattle/invariant/attacker-root",
            1,
            1,
            _salt("attacker-root", seed)
        ) returns (
            bytes32
        ) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySetStatus(uint256 recordSeed, uint256 statusSeed) external {
        if (records.length == 0) return;
        bytes32 recordId = records[recordSeed % records.length];
        CanonicalTypes.CanonStatus nextStatus = statusSeed % 2 == 0
            ? CanonicalTypes.CanonStatus.Active
            : CanonicalTypes.CanonStatus.Rejected;

        VM.prank(ATTACKER);
        try universe.setCanonStatus(recordId, nextStatus, 1) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySupersede(uint256 previousSeed, uint256 replacementSeed) external {
        if (records.length < 2) return;
        bytes32 previousRecordId = records[previousSeed % records.length];
        bytes32 replacementRecordId = records[replacementSeed % records.length];
        if (previousRecordId == replacementRecordId) return;

        VM.prank(ATTACKER);
        try universe.supersedeCanonRecord(previousRecordId, replacementRecordId) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryPause() external {
        if (address(universe) == address(0)) return;

        VM.prank(ATTACKER);
        try universe.setPaused(true) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function guardianSetPaused(bool nextPaused) external {
        if (address(universe) == address(0)) return;

        VM.prank(universe.guardian());
        universe.setPaused(nextPaused);
        expectedPaused = nextPaused;
    }

    function guardianPausedRegistrationAttempt(uint256 seed) external {
        if (address(universe) == address(0)) return;

        bool wasPaused = expectedPaused;
        if (!wasPaused) {
            VM.prank(universe.guardian());
            universe.setPaused(true);
            expectedPaused = true;
        }

        try universe.registerUniverseRoot(
            _manifest("paused-root", seed),
            "ipfs://frontierbattle/invariant/paused-root",
            _version(seed),
            _version(seed >> 8),
            _salt("paused-root", seed)
        ) returns (
            bytes32
        ) {
            pausedRegistrationSuccesses++;
        } catch {}

        if (roots.length > 0) {
            try universe.registerSector(
                roots[seed % roots.length],
                _manifest("paused-sector", seed),
                "ipfs://frontierbattle/invariant/paused-sector",
                _version(seed),
                _version(seed >> 8),
                _salt("paused-sector", seed)
            ) returns (
                bytes32
            ) {
                pausedRegistrationSuccesses++;
            } catch {}
        }

        if (!wasPaused) {
            VM.prank(universe.guardian());
            universe.setPaused(false);
            expectedPaused = false;
        }
    }

    function recordCount() external view returns (uint256) {
        return records.length;
    }

    function recordAt(uint256 index) external view returns (bytes32) {
        return records[index];
    }

    function _track(
        bytes32 recordId,
        CanonicalTypes.ContentKind kind,
        bytes32 parentId,
        bytes32 manifest,
        bytes32 salt
    )
        internal
    {
        records.push(recordId);
        expectedKind[recordId] = kind;
        expectedParent[recordId] = parentId;
        expectedManifest[recordId] = manifest;
        expectedSalt[recordId] = salt;
        expectedStatus[recordId] = CanonicalTypes.CanonStatus.Approved;
        expectedActivatedAt[recordId] = 0;
    }

    function _supersedableRecord(uint256 seed) internal view returns (bool, bytes32) {
        uint256 length = records.length;
        uint256 start = seed % length;
        for (uint256 offset = 0; offset < length; offset++) {
            bytes32 recordId = records[(start + offset) % length];
            if (supersededBy[recordId] == bytes32(0)) return (true, recordId);
        }
        return (false, bytes32(0));
    }

    function _replacementRecord(
        uint256 seed,
        bytes32 previousRecordId
    )
        internal
        view
        returns (bool, bytes32)
    {
        uint256 length = records.length;
        uint256 start = seed % length;
        for (uint256 offset = 0; offset < length; offset++) {
            bytes32 recordId = records[(start + offset) % length];
            if (
                recordId != previousRecordId && supersededBy[recordId] == bytes32(0)
                    && !usedAsReplacement[recordId]
            ) {
                return (true, recordId);
            }
        }
        return (false, bytes32(0));
    }

    function _canRegister() internal view returns (bool) {
        return !expectedPaused && address(universe) != address(0) && records.length < MAX_RECORDS;
    }

    function _manifest(string memory tag, uint256 seed) internal pure returns (bytes32) {
        return keccak256(abi.encode("frontierbattle.manifest", tag, seed));
    }

    function _salt(string memory tag, uint256 seed) internal returns (bytes32) {
        return keccak256(abi.encode("frontierbattle.salt", tag, seed, nonce++));
    }

    function _version(uint256 seed) internal pure returns (uint64) {
        return uint64((seed % 16) + 1);
    }
}

contract RegistryInvariantTest is Test {
    UniverseRegistry internal universe;
    UniverseRegistryInvariantHandler internal handler;

    function setUp() public {
        handler = new UniverseRegistryInvariantHandler();
        universe = new UniverseRegistry(address(handler), address(this));
        handler.bindRegistry(universe);

        bytes4[] memory selectors = new bytes4[](13);
        selectors[0] = UniverseRegistryInvariantHandler.registerRoot.selector;
        selectors[1] = UniverseRegistryInvariantHandler.registerSector.selector;
        selectors[2] = UniverseRegistryInvariantHandler.registerWorld.selector;
        selectors[3] = UniverseRegistryInvariantHandler.registerRegion.selector;
        selectors[4] = UniverseRegistryInvariantHandler.registerZone.selector;
        selectors[5] = UniverseRegistryInvariantHandler.setStatus.selector;
        selectors[6] = UniverseRegistryInvariantHandler.supersede.selector;
        selectors[7] = UniverseRegistryInvariantHandler.adversaryRegisterRoot.selector;
        selectors[8] = UniverseRegistryInvariantHandler.adversarySetStatus.selector;
        selectors[9] = UniverseRegistryInvariantHandler.adversarySupersede.selector;
        selectors[10] = UniverseRegistryInvariantHandler.adversaryPause.selector;
        selectors[11] = UniverseRegistryInvariantHandler.guardianSetPaused.selector;
        selectors[12] = UniverseRegistryInvariantHandler.guardianPausedRegistrationAttempt.selector;

        targetContract(address(handler));
        targetSelector(FuzzSelector({addr: address(handler), selectors: selectors}));
        excludeContract(address(universe));
    }

    function invariant_trackedCanonRecordsRemainSelfConsistent() public view {
        uint256 count = handler.recordCount();
        assertLe(count, handler.MAX_RECORDS());

        for (uint256 index = 0; index < count; index++) {
            bytes32 recordId = handler.recordAt(index);
            CanonicalTypes.CanonRecord memory record = universe.getCanonRecord(recordId);

            assertTrue(universe.recordExists(recordId));
            assertEq(record.recordId, recordId);
            assertEq(uint256(record.kind), uint256(handler.expectedKind(recordId)));
            assertEq(record.parentId, handler.expectedParent(recordId));
            assertEq(record.manifestHash, handler.expectedManifest(recordId));
            assertTrue(record.manifestHash != bytes32(0));
            assertEq(uint256(record.status), uint256(handler.expectedStatus(recordId)));
            assertEq(record.activatedAt, handler.expectedActivatedAt(recordId));
            assertEq(record.creator, address(handler));
            assertEq(
                universe.computeRecordId(
                    record.kind,
                    record.parentId,
                    record.manifestHash,
                    record.creator,
                    handler.expectedSalt(recordId)
                ),
                recordId
            );

            bytes32 replacementRecordId = handler.supersededBy(recordId);
            if (replacementRecordId != bytes32(0)) {
                CanonicalTypes.CanonRecord memory replacementRecord =
                    universe.getCanonRecord(replacementRecordId);
                assertEq(uint256(record.status), uint256(CanonicalTypes.CanonStatus.Superseded));
                assertEq(replacementRecord.supersedes, recordId);
                assertTrue(universe.recordExists(replacementRecordId));
            }
        }
    }

    function invariant_accessBootstrapAddressesStayBound() public view {
        assertEq(universe.governance(), address(handler));
        assertEq(universe.guardian(), address(this));
        assertEq(universe.paused(), handler.expectedPaused());
        assertEq(handler.unauthorizedMutationSuccesses(), 0);
        assertEq(handler.pausedRegistrationSuccesses(), 0);
    }
}

contract DefinitionRegistryInvariantHandler is InvariantAdversary {
    uint256 public constant MAX_DEFINITIONS = 24;

    DefinitionRegistry internal definitions;
    bytes32[] internal definitionIds;

    mapping(bytes32 => CanonicalTypes.ContentKind) public expectedKind;
    mapping(bytes32 => bytes32) public expectedScope;
    mapping(bytes32 => bytes32) public expectedManifest;
    mapping(bytes32 => bytes32) public expectedSalt;
    mapping(bytes32 => CanonicalTypes.CanonStatus) public expectedStatus;
    mapping(bytes32 => uint64) public expectedActivatedAt;

    uint256 public unauthorizedMutationSuccesses;
    uint256 public pausedRegistrationSuccesses;
    bool public expectedPaused;
    uint256 internal nonce;

    function bindRegistry(DefinitionRegistry boundDefinitions) external {
        require(address(definitions) == address(0), "registry already bound");
        definitions = boundDefinitions;
    }

    function registerSpecies(uint256 seed) external {
        _register(CanonicalTypes.ContentKind.SpeciesDefinition, seed);
    }

    function registerClass(uint256 seed) external {
        _register(CanonicalTypes.ContentKind.ClassDefinition, seed);
    }

    function registerItem(uint256 seed) external {
        _register(CanonicalTypes.ContentKind.ItemDefinition, seed);
    }

    function registerLaw(uint256 seed) external {
        _register(CanonicalTypes.ContentKind.LawRuleset, seed);
    }

    function setStatus(uint256 recordSeed, uint256 statusSeed) external {
        if (definitionIds.length == 0) return;

        CanonicalTypes.CanonStatus[4] memory statuses = [
            CanonicalTypes.CanonStatus.Approved,
            CanonicalTypes.CanonStatus.Active,
            CanonicalTypes.CanonStatus.Paused,
            CanonicalTypes.CanonStatus.Deprecated
        ];
        definitions.setCanonStatus(
            definitionIds[recordSeed % definitionIds.length],
            statuses[statusSeed % statuses.length],
            0
        );
        bytes32 definitionId = definitionIds[recordSeed % definitionIds.length];
        expectedStatus[definitionId] = statuses[statusSeed % statuses.length];
        expectedActivatedAt[definitionId] = 0;
    }

    function adversaryRegisterDefinition(uint256 seed) external {
        if (address(definitions) == address(0)) return;

        VM.prank(ATTACKER);
        try definitions.registerDefinition(
            CanonicalTypes.ContentKind.ItemDefinition,
            _hash("attacker-scope", seed),
            _hash("attacker-manifest", seed),
            "ipfs://frontierbattle/invariant/attacker-definition",
            1,
            1,
            _salt(CanonicalTypes.ContentKind.ItemDefinition, seed)
        ) returns (
            bytes32
        ) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySetStatus(uint256 recordSeed, uint256 statusSeed) external {
        if (definitionIds.length == 0) return;
        bytes32 definitionId = definitionIds[recordSeed % definitionIds.length];
        CanonicalTypes.CanonStatus nextStatus = statusSeed % 2 == 0
            ? CanonicalTypes.CanonStatus.Active
            : CanonicalTypes.CanonStatus.Rejected;

        VM.prank(ATTACKER);
        try definitions.setCanonStatus(definitionId, nextStatus, 1) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryPause() external {
        if (address(definitions) == address(0)) return;

        VM.prank(ATTACKER);
        try definitions.setPaused(true) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function guardianSetPaused(bool nextPaused) external {
        if (address(definitions) == address(0)) return;

        VM.prank(definitions.guardian());
        definitions.setPaused(nextPaused);
        expectedPaused = nextPaused;
    }

    function guardianPausedRegistrationAttempt(uint256 seed) external {
        if (address(definitions) == address(0)) return;

        bool wasPaused = expectedPaused;
        if (!wasPaused) {
            VM.prank(definitions.guardian());
            definitions.setPaused(true);
            expectedPaused = true;
        }

        try definitions.registerDefinition(
            CanonicalTypes.ContentKind.ItemDefinition,
            _hash("paused-scope", seed),
            _hash("paused-manifest", seed),
            "ipfs://frontierbattle/invariant/paused-definition",
            1,
            1,
            _salt(CanonicalTypes.ContentKind.ItemDefinition, seed)
        ) returns (
            bytes32
        ) {
            pausedRegistrationSuccesses++;
        } catch {}

        if (!wasPaused) {
            VM.prank(definitions.guardian());
            definitions.setPaused(false);
            expectedPaused = false;
        }
    }

    function definitionCount() external view returns (uint256) {
        return definitionIds.length;
    }

    function definitionAt(uint256 index) external view returns (bytes32) {
        return definitionIds[index];
    }

    function _register(CanonicalTypes.ContentKind kind, uint256 seed) internal {
        if (address(definitions) == address(0) || definitionIds.length >= MAX_DEFINITIONS) return;
        if (expectedPaused) return;

        bytes32 scope = _hash("scope", seed);
        bytes32 manifest = _hash("manifest", seed);
        bytes32 salt = _salt(kind, seed);
        bytes32 definitionId = definitions.registerDefinition(
            kind, scope, manifest, "ipfs://frontierbattle/invariant/definition", 1, 1, salt
        );

        definitionIds.push(definitionId);
        expectedKind[definitionId] = kind;
        expectedScope[definitionId] = scope;
        expectedManifest[definitionId] = manifest;
        expectedSalt[definitionId] = salt;
        expectedStatus[definitionId] = CanonicalTypes.CanonStatus.Approved;
        expectedActivatedAt[definitionId] = 0;
    }

    function _hash(string memory tag, uint256 seed) internal pure returns (bytes32) {
        return keccak256(abi.encode("frontierbattle.definition", tag, seed));
    }

    function _salt(CanonicalTypes.ContentKind kind, uint256 seed) internal returns (bytes32) {
        return keccak256(abi.encode("frontierbattle.definition.salt", kind, seed, nonce++));
    }
}

contract DefinitionRegistryInvariantTest is Test {
    DefinitionRegistry internal definitions;
    DefinitionRegistryInvariantHandler internal handler;

    function setUp() public {
        handler = new DefinitionRegistryInvariantHandler();
        definitions = new DefinitionRegistry(address(handler), address(this));
        handler.bindRegistry(definitions);

        bytes4[] memory selectors = new bytes4[](10);
        selectors[0] = DefinitionRegistryInvariantHandler.registerSpecies.selector;
        selectors[1] = DefinitionRegistryInvariantHandler.registerClass.selector;
        selectors[2] = DefinitionRegistryInvariantHandler.registerItem.selector;
        selectors[3] = DefinitionRegistryInvariantHandler.registerLaw.selector;
        selectors[4] = DefinitionRegistryInvariantHandler.setStatus.selector;
        selectors[5] = DefinitionRegistryInvariantHandler.adversaryRegisterDefinition.selector;
        selectors[6] = DefinitionRegistryInvariantHandler.adversarySetStatus.selector;
        selectors[7] = DefinitionRegistryInvariantHandler.adversaryPause.selector;
        selectors[8] = DefinitionRegistryInvariantHandler.guardianSetPaused.selector;
        selectors[9] = DefinitionRegistryInvariantHandler.guardianPausedRegistrationAttempt.selector;

        targetContract(address(handler));
        targetSelector(FuzzSelector({addr: address(handler), selectors: selectors}));
        excludeContract(address(definitions));
    }

    function invariant_definitionRecordsRemainSelfConsistent() public view {
        uint256 count = handler.definitionCount();
        assertLe(count, handler.MAX_DEFINITIONS());

        for (uint256 index = 0; index < count; index++) {
            bytes32 definitionId = handler.definitionAt(index);
            CanonicalTypes.CanonRecord memory record = definitions.getCanonRecord(definitionId);

            assertTrue(definitions.recordExists(definitionId));
            assertEq(record.recordId, definitionId);
            assertEq(uint256(record.kind), uint256(handler.expectedKind(definitionId)));
            assertEq(record.parentId, handler.expectedScope(definitionId));
            assertEq(record.manifestHash, handler.expectedManifest(definitionId));
            assertTrue(record.manifestHash != bytes32(0));
            assertEq(uint256(record.status), uint256(handler.expectedStatus(definitionId)));
            assertEq(record.activatedAt, handler.expectedActivatedAt(definitionId));
            assertEq(record.creator, address(handler));
            assertEq(record.supersedes, bytes32(0));
            assertEq(
                definitions.computeRecordId(
                    record.kind,
                    record.parentId,
                    record.manifestHash,
                    record.creator,
                    handler.expectedSalt(definitionId)
                ),
                definitionId
            );
        }
    }

    function invariant_definitionAccessBootstrapAddressesStayBound() public view {
        assertEq(definitions.governance(), address(handler));
        assertEq(definitions.guardian(), address(this));
        assertEq(definitions.paused(), handler.expectedPaused());
        assertEq(handler.unauthorizedMutationSuccesses(), 0);
        assertEq(handler.pausedRegistrationSuccesses(), 0);
    }
}

contract TitleRegistryInvariantHandler is InvariantAdversary {
    address internal constant OWNER_A = address(0xA11CE);
    address internal constant OWNER_B = address(0xB0B);
    address internal constant OWNER_C = address(0xCAFE);

    uint256 public constant MAX_TITLES = 24;

    TitleRegistry internal titles;
    MockTitleSettlementRegistry internal settlementRegistryA;
    MockTitleSettlementRegistry internal settlementRegistryB;
    bytes32[] internal titleIds;

    mapping(bytes32 => CanonicalTypes.TitleKind) public expectedKind;
    mapping(bytes32 => bytes32) public expectedDefinition;
    mapping(bytes32 => bytes32) public expectedLocation;
    mapping(bytes32 => bytes32) public originalLocation;
    mapping(bytes32 => address) public expectedOwner;
    mapping(bytes32 => address) public originalOwner;
    mapping(bytes32 => bytes32) public expectedManifest;
    mapping(bytes32 => bytes32) public expectedSalt;
    mapping(bytes32 => bool) public expectedTransferable;
    mapping(bytes32 => bool) public expectedAtRisk;
    mapping(bytes32 => uint64) public expectedCreatedAt;
    mapping(bytes32 => uint64) public expectedUpdatedAt;
    mapping(bytes32 => bool) public settlementTransferObserved;
    mapping(bytes32 => bool) public directTransferObserved;

    uint256 public unauthorizedMutationSuccesses;
    uint256 public pausedMetadataMutationSuccesses;
    uint256 public invalidSettlementEvidenceMutationSuccesses;
    bool public expectedPaused;
    address public expectedSettlementOperator;
    uint256 internal nonce;

    constructor() {
        settlementRegistryA = new MockTitleSettlementRegistry();
        settlementRegistryB = new MockTitleSettlementRegistry();
    }

    function bindRegistry(TitleRegistry boundTitles) external {
        require(address(titles) == address(0), "registry already bound");
        titles = boundTitles;
    }

    function createTitle(uint256 seed) external {
        if (address(titles) == address(0) || titleIds.length >= MAX_TITLES) return;
        if (expectedPaused) return;

        CanonicalTypes.TitleKind[4] memory kinds = [
            CanonicalTypes.TitleKind.LandDeed,
            CanonicalTypes.TitleKind.VehicleTitle,
            CanonicalTypes.TitleKind.ShopLicense,
            CanonicalTypes.TitleKind.LockerVault
        ];
        CanonicalTypes.TitleKind kind = kinds[seed % kinds.length];
        bytes32 definitionId = _hash("definition", seed);
        bytes32 locationId = _hash("location", seed);
        address owner = address(this);
        bytes32 manifest = _hash("manifest", seed);
        bool transferable = seed % 2 == 0;
        bytes32 salt = _salt(seed);
        bytes32 titleId =
            titles.createTitle(kind, definitionId, locationId, owner, manifest, transferable, salt);

        titleIds.push(titleId);
        expectedKind[titleId] = kind;
        expectedDefinition[titleId] = definitionId;
        expectedLocation[titleId] = locationId;
        originalLocation[titleId] = locationId;
        expectedOwner[titleId] = owner;
        originalOwner[titleId] = owner;
        expectedManifest[titleId] = manifest;
        expectedSalt[titleId] = salt;
        expectedTransferable[titleId] = transferable;
        CanonicalTypes.TitleRecord memory title = titles.getTitle(titleId);
        expectedCreatedAt[titleId] = title.createdAt;
        expectedUpdatedAt[titleId] = title.updatedAt;
    }

    function transferTitle(uint256 titleSeed, uint256 ownerSeed) external {
        if (titleIds.length == 0) return;
        if (expectedPaused) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        if (!expectedTransferable[titleId]) return;

        address currentOwner = expectedOwner[titleId];
        address nextOwner = _owner(ownerSeed);

        VM.prank(currentOwner);
        titles.transferTitle(titleId, nextOwner);
        expectedOwner[titleId] = nextOwner;
        expectedUpdatedAt[titleId] = titles.getTitle(titleId).updatedAt;
        directTransferObserved[titleId] = true;
    }

    function setRisk(uint256 titleSeed, bool atRisk) external {
        if (titleIds.length == 0) return;
        if (expectedPaused) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        titles.setTitleRisk(titleId, atRisk);
        expectedAtRisk[titleId] = atRisk;
        expectedUpdatedAt[titleId] = titles.getTitle(titleId).updatedAt;
    }

    function setLocation(uint256 titleSeed, uint256 locationSeed) external {
        if (titleIds.length == 0) return;
        if (expectedPaused) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        bytes32 locationId = _hash("updated-location", locationSeed);
        titles.setTitleLocation(titleId, locationId);
        expectedLocation[titleId] = locationId;
        expectedUpdatedAt[titleId] = titles.getTitle(titleId).updatedAt;
    }

    function setSettlementOperator(uint256 operatorSeed) external {
        if (address(titles) == address(0)) return;
        address nextOperator = _settlementOperator(operatorSeed);
        titles.setSettlementOperator(nextOperator);
        expectedSettlementOperator = nextOperator;
    }

    function settleTitleTransfer(uint256 titleSeed, uint256 ownerSeed, uint256 settlementSeed) external {
        if (titleIds.length == 0 || expectedSettlementOperator == address(0)) return;
        if (expectedPaused) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        if (!expectedTransferable[titleId] && !expectedAtRisk[titleId]) return;

        address nextOwner = _owner(ownerSeed);
        bytes32 settlementId = _hash("settlement-id", settlementSeed);
        MockTitleSettlementRegistry(expectedSettlementOperator).recordTitleTransferSettlement(
            settlementId,
            expectedOwner[titleId],
            nextOwner
        );

        VM.prank(expectedSettlementOperator);
        titles.settleTitleTransfer(titleId, nextOwner, settlementId);
        expectedOwner[titleId] = nextOwner;
        expectedUpdatedAt[titleId] = titles.getTitle(titleId).updatedAt;
        settlementTransferObserved[titleId] = true;
    }

    function invalidKindSettlementTransfer(uint256 titleSeed, uint256 ownerSeed, uint256 settlementSeed)
        external
    {
        if (titleIds.length == 0 || expectedSettlementOperator == address(0)) return;
        if (expectedPaused) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        if (!expectedTransferable[titleId] && !expectedAtRisk[titleId]) return;

        address nextOwner = _owner(ownerSeed);
        bytes32 settlementId = _hash("invalid-kind-settlement-id", settlementSeed);
        MockTitleSettlementRegistry(expectedSettlementOperator).recordNonTitleSettlement(
            settlementId,
            expectedOwner[titleId],
            nextOwner
        );

        VM.prank(expectedSettlementOperator);
        try titles.settleTitleTransfer(titleId, nextOwner, settlementId) {
            invalidSettlementEvidenceMutationSuccesses++;
        } catch {}
    }

    function missingParticipantSettlementTransfer(uint256 titleSeed, uint256 ownerSeed, uint256 settlementSeed)
        external
    {
        if (titleIds.length == 0 || expectedSettlementOperator == address(0)) return;
        if (expectedPaused) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        if (!expectedTransferable[titleId] && !expectedAtRisk[titleId]) return;

        address nextOwner = _owner(ownerSeed);
        if (nextOwner == expectedOwner[titleId]) return;
        bytes32 settlementId = _hash("missing-participant-settlement-id", settlementSeed);
        MockTitleSettlementRegistry(expectedSettlementOperator).recordTitleTransferMissingParticipant(
            settlementId,
            expectedOwner[titleId]
        );

        VM.prank(expectedSettlementOperator);
        try titles.settleTitleTransfer(titleId, nextOwner, settlementId) {
            invalidSettlementEvidenceMutationSuccesses++;
        } catch {}
    }

    function adversaryCreateTitle(uint256 seed) external {
        if (address(titles) == address(0)) return;

        VM.prank(ATTACKER);
        try titles.createTitle(
            CanonicalTypes.TitleKind.LandDeed,
            _hash("attacker-definition", seed),
            _hash("attacker-location", seed),
            ATTACKER,
            _hash("attacker-manifest", seed),
            true,
            _salt(seed)
        ) returns (
            bytes32
        ) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryTransferTitle(uint256 titleSeed) external {
        if (titleIds.length == 0) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];

        VM.prank(ATTACKER);
        try titles.transferTitle(titleId, ATTACKER) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySetRisk(uint256 titleSeed, bool atRisk) external {
        if (titleIds.length == 0) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];

        VM.prank(ATTACKER);
        try titles.setTitleRisk(titleId, atRisk) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySetLocation(uint256 titleSeed, uint256 locationSeed) external {
        if (titleIds.length == 0) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];

        VM.prank(ATTACKER);
        try titles.setTitleLocation(titleId, _hash("attacker-location", locationSeed)) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySetSettlementOperator(uint256 operatorSeed) external {
        if (address(titles) == address(0)) return;

        VM.prank(ATTACKER);
        try titles.setSettlementOperator(_settlementOperator(operatorSeed)) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySettlementTransfer(uint256 titleSeed, uint256 ownerSeed, uint256 settlementSeed) external {
        if (titleIds.length == 0) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];

        VM.prank(ATTACKER);
        try titles.settleTitleTransfer(titleId, _owner(ownerSeed), _hash("attacker-settlement", settlementSeed)) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryPause() external {
        if (address(titles) == address(0)) return;

        VM.prank(ATTACKER);
        try titles.setPaused(true) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function guardianSetPaused(bool nextPaused) external {
        if (address(titles) == address(0)) return;

        VM.prank(titles.guardian());
        titles.setPaused(nextPaused);
        expectedPaused = nextPaused;
    }

    function guardianPausedMetadataWriteAttempt(uint256 titleSeed, uint256 locationSeed, bool atRisk)
        external
    {
        if (titleIds.length == 0) return;

        bool wasPaused = expectedPaused;
        if (!wasPaused) {
            VM.prank(titles.guardian());
            titles.setPaused(true);
            expectedPaused = true;
        }

        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        try titles.setTitleRisk(titleId, atRisk) {
            pausedMetadataMutationSuccesses++;
        } catch {}
        try titles.setTitleLocation(titleId, _hash("paused-location", locationSeed)) {
            pausedMetadataMutationSuccesses++;
        } catch {}

        if (!wasPaused) {
            VM.prank(titles.guardian());
            titles.setPaused(false);
            expectedPaused = false;
        }
    }

    function titleCount() external view returns (uint256) {
        return titleIds.length;
    }

    function titleAt(uint256 index) external view returns (bytes32) {
        return titleIds[index];
    }

    function _owner(uint256 seed) internal pure returns (address) {
        if (seed % 3 == 0) return OWNER_A;
        if (seed % 3 == 1) return OWNER_B;
        return OWNER_C;
    }

    function _settlementOperator(uint256 seed) internal view returns (address) {
        return seed % 2 == 0 ? address(settlementRegistryA) : address(settlementRegistryB);
    }

    function _hash(string memory tag, uint256 seed) internal pure returns (bytes32) {
        return keccak256(abi.encode("frontierbattle.title", tag, seed));
    }

    function _salt(uint256 seed) internal returns (bytes32) {
        return keccak256(abi.encode("frontierbattle.title.salt", seed, nonce++));
    }
}

contract TitleRegistryInvariantTest is Test {
    TitleRegistry internal titles;
    TitleRegistryInvariantHandler internal handler;

    function setUp() public {
        handler = new TitleRegistryInvariantHandler();
        titles = new TitleRegistry(address(handler), address(this), address(0));
        handler.bindRegistry(titles);

        bytes4[] memory selectors = new bytes4[](17);
        selectors[0] = TitleRegistryInvariantHandler.createTitle.selector;
        selectors[1] = TitleRegistryInvariantHandler.transferTitle.selector;
        selectors[2] = TitleRegistryInvariantHandler.setRisk.selector;
        selectors[3] = TitleRegistryInvariantHandler.setLocation.selector;
        selectors[4] = TitleRegistryInvariantHandler.setSettlementOperator.selector;
        selectors[5] = TitleRegistryInvariantHandler.settleTitleTransfer.selector;
        selectors[6] = TitleRegistryInvariantHandler.invalidKindSettlementTransfer.selector;
        selectors[7] = TitleRegistryInvariantHandler.missingParticipantSettlementTransfer.selector;
        selectors[8] = TitleRegistryInvariantHandler.adversaryCreateTitle.selector;
        selectors[9] = TitleRegistryInvariantHandler.adversaryTransferTitle.selector;
        selectors[10] = TitleRegistryInvariantHandler.adversarySetRisk.selector;
        selectors[11] = TitleRegistryInvariantHandler.adversarySetLocation.selector;
        selectors[12] = TitleRegistryInvariantHandler.adversarySetSettlementOperator.selector;
        selectors[13] = TitleRegistryInvariantHandler.adversarySettlementTransfer.selector;
        selectors[14] = TitleRegistryInvariantHandler.adversaryPause.selector;
        selectors[15] = TitleRegistryInvariantHandler.guardianSetPaused.selector;
        selectors[16] = TitleRegistryInvariantHandler.guardianPausedMetadataWriteAttempt.selector;

        targetContract(address(handler));
        targetSelector(FuzzSelector({addr: address(handler), selectors: selectors}));
        excludeContract(address(titles));
    }

    function invariant_titleRecordsRemainSelfConsistent() public view {
        uint256 count = handler.titleCount();
        assertLe(count, handler.MAX_TITLES());

        for (uint256 index = 0; index < count; index++) {
            bytes32 titleId = handler.titleAt(index);
            CanonicalTypes.TitleRecord memory title = titles.getTitle(titleId);

            assertTrue(titles.titleExists(titleId));
            assertEq(title.titleId, titleId);
            assertEq(uint256(title.kind), uint256(handler.expectedKind(titleId)));
            assertEq(title.definitionId, handler.expectedDefinition(titleId));
            assertEq(title.locationId, handler.expectedLocation(titleId));
            assertEq(title.owner, handler.expectedOwner(titleId));
            assertEq(title.manifestHash, handler.expectedManifest(titleId));
            assertTrue(title.manifestHash != bytes32(0));
            assertEq(title.createdAt, handler.expectedCreatedAt(titleId));
            assertEq(title.transferable, handler.expectedTransferable(titleId));
            assertEq(title.atRisk, handler.expectedAtRisk(titleId));
            assertTrue(title.active);
            assertEq(title.updatedAt, handler.expectedUpdatedAt(titleId));
            if (title.owner != handler.originalOwner(titleId)) {
                if (title.transferable && !handler.settlementTransferObserved(titleId)) {
                    assertTrue(handler.directTransferObserved(titleId));
                } else if (!title.transferable) {
                    assertTrue(handler.settlementTransferObserved(titleId));
                }
            }
            assertEq(
                keccak256(
                    abi.encode(
                        title.kind,
                        title.definitionId,
                        handler.originalLocation(titleId),
                        handler.originalOwner(titleId),
                        title.manifestHash,
                        handler.expectedSalt(titleId)
                    )
                ),
                titleId
            );
        }
    }

    function invariant_titleTimestampsRemainMonotonicAndModelBound() public view {
        uint256 count = handler.titleCount();
        assertLe(count, handler.MAX_TITLES());

        for (uint256 index = 0; index < count; index++) {
            bytes32 titleId = handler.titleAt(index);
            CanonicalTypes.TitleRecord memory title = titles.getTitle(titleId);

            assertTrue(title.createdAt > 0);
            assertGe(title.updatedAt, title.createdAt);
            assertEq(title.createdAt, handler.expectedCreatedAt(titleId));
            assertEq(title.updatedAt, handler.expectedUpdatedAt(titleId));
        }
    }

    function invariant_titleAccessBootstrapAddressesStayBound() public view {
        assertEq(titles.governance(), address(handler));
        assertEq(titles.guardian(), address(this));
        assertEq(titles.paused(), handler.expectedPaused());
        assertEq(handler.unauthorizedMutationSuccesses(), 0);
        assertEq(handler.pausedMetadataMutationSuccesses(), 0);
        assertEq(handler.invalidSettlementEvidenceMutationSuccesses(), 0);
    }

    function invariant_titleSettlementOperatorMatchesHandlerModel() public view {
        assertEq(titles.settlementOperator(), handler.expectedSettlementOperator());
    }
}

contract SettlementRegistryInvariantHandler is InvariantAdversary {
    address public constant VALIDATOR_A = address(0xDA7A);
    address public constant VALIDATOR_B = address(0xB07);
    address public constant ACCOUNT_A = address(0xA11CE);
    address public constant ACCOUNT_B = address(0xB0B);
    address public constant ACCOUNT_C = address(0xCAFE);

    bytes32 public constant CREDIT_ASSET = keccak256("invariant-credit");
    bytes32 public constant RELIC_ASSET = keccak256("invariant-relic");
    bytes32 public constant TITLE_ASSET = keccak256("invariant-title");

    uint256 public constant MAX_SETTLEMENTS = 24;

    SettlementRegistry internal settlements;
    bytes32[] internal settlementIds;

    mapping(address => bool) public expectedValidatorApproved;
    mapping(bytes32 => CanonicalTypes.SettlementKind) public expectedKind;
    mapping(bytes32 => bytes32) public expectedSession;
    mapping(bytes32 => bytes32) public expectedRuleset;
    mapping(bytes32 => bytes32) public expectedPreState;
    mapping(bytes32 => bytes32) public expectedCommandLog;
    mapping(bytes32 => bytes32) public expectedReplay;
    mapping(bytes32 => bytes32) public expectedResult;
    mapping(bytes32 => bytes32) public expectedRewardRoot;
    mapping(bytes32 => bytes32) public expectedFinalBalanceRoot;
    mapping(bytes32 => bytes32) public expectedValidatorEvidence;
    mapping(bytes32 => address) public expectedValidator;
    mapping(bytes32 => uint64) public expectedRecordedAt;
    mapping(bytes32 => uint256) public expectedParticipantCount;
    mapping(bytes32 => uint256) public expectedBalanceDeltaCount;
    mapping(bytes32 => bytes32) public expectedEvidenceUriHash;
    mapping(bytes32 => mapping(address => bool)) public expectedParticipant;
    mapping(bytes32 => address[3]) public expectedParticipants;
    mapping(address => mapping(bytes32 => uint256)) public expectedBalance;
    mapping(bytes32 => bool) public expectedSessionSettled;
    mapping(bytes32 => bool) public settlementValidatorAuthorizedAtRecord;

    uint256 public unauthorizedMutationSuccesses;
    uint256 public invalidParticipantMutationSuccesses;
    uint256 public duplicateSettlementReplayMutationSuccesses;
    uint256 public pausedSettlementRecordSuccesses;
    bool public expectedPaused;
    uint256 internal nonce;

    function bindRegistry(SettlementRegistry boundSettlements) external {
        require(address(settlements) == address(0), "registry already bound");
        settlements = boundSettlements;
    }

    function setValidator(uint256 validatorSeed, bool approved) external {
        if (address(settlements) == address(0)) return;
        address validator = _validator(validatorSeed);
        settlements.setValidator(validator, approved);
        expectedValidatorApproved[validator] = approved;
    }

    function recordGovernanceSettlement(uint256 seed) external {
        if (!_canRecord()) return;
        _recordSettlement(seed, address(this), address(0));
    }

    function recordGovernanceAttributedSettlement(uint256 seed, uint256 validatorSeed) external {
        if (!_canRecord()) return;
        address validator = _validator(validatorSeed);
        if (!expectedValidatorApproved[validator]) return;
        _recordSettlement(seed, address(this), validator);
    }

    function recordValidatorSettlement(uint256 seed, uint256 validatorSeed) external {
        if (!_canRecord()) return;
        address validator = _validator(validatorSeed);
        if (!expectedValidatorApproved[validator]) return;

        VM.prank(validator);
        _recordSettlement(seed, validator, validator);
    }

    function guardianSetPaused(bool nextPaused) external {
        if (address(settlements) == address(0)) return;

        VM.prank(settlements.guardian());
        settlements.setPaused(nextPaused);
        expectedPaused = nextPaused;
    }

    function adversaryRecordSettlement(uint256 seed) external {
        if (address(settlements) == address(0)) return;

        CanonicalTypes.BalanceDelta[] memory deltas = new CanonicalTypes.BalanceDelta[](1);
        deltas[0] = CanonicalTypes.BalanceDelta({
            account: ATTACKER,
            assetId: _asset(seed),
            amount: int256(uint256(1 + (seed % 100))),
            reasonHash: _hash("attacker-reason", seed)
        });
        SettlementRegistry.SettlementInput memory input =
            _input(seed, ATTACKER, _finalBalanceRoot(deltas));

        VM.prank(ATTACKER);
        try settlements.recordSettlement(input, deltas) returns (bytes32 settlementId) {
            settlementIds.push(settlementId);
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySpoofApprovedValidatorSettlement(uint256 seed, uint256 validatorSeed) external {
        if (address(settlements) == address(0)) return;
        address validator = _validator(validatorSeed);
        if (!expectedValidatorApproved[validator]) return;

        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(seed);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, validator, _finalBalanceRoot(deltas));

        VM.prank(ATTACKER);
        try settlements.recordSettlement(input, deltas) returns (bytes32 settlementId) {
            settlementIds.push(settlementId);
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryDuplicateSession(uint256 settlementSeed, uint256 nextSeed) external {
        if (settlementIds.length == 0) return;
        bytes32 existingSettlementId = settlementIds[settlementSeed % settlementIds.length];
        bytes32 existingSessionId = expectedSession[existingSettlementId];

        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(nextSeed);
        SettlementRegistry.SettlementInput memory input =
            _input(nextSeed, address(this), _finalBalanceRoot(deltas));
        input.sessionId = existingSessionId;

        try settlements.recordSettlement(input, deltas) returns (bytes32 settlementId) {
            settlementIds.push(settlementId);
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryDuplicateSettlementReplay(uint256 seed) external {
        if (!_canRecord()) return;

        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(seed);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, address(this), _finalBalanceRoot(deltas));

        bytes32 settlementId = settlements.recordSettlement(input, deltas);
        _trackSettlement(settlementId, input, deltas, address(this));

        try settlements.recordSettlement(input, deltas) {
            duplicateSettlementReplayMutationSuccesses++;
        } catch {}
    }

    function adversaryFinalBalanceRootMismatch(uint256 seed) external {
        if (!_canRecord()) return;

        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(seed);
        bytes32 correctRoot = _finalBalanceRoot(deltas);
        bytes32 wrongRoot = keccak256(abi.encode(correctRoot, "frontierbattle.invariant.bad-root"));
        SettlementRegistry.SettlementInput memory input = _input(seed, address(this), wrongRoot);

        try settlements.recordSettlement(input, deltas) returns (bytes32 settlementId) {
            settlementIds.push(settlementId);
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryEmptyParticipantSettlement(uint256 seed) external {
        if (!_canRecord()) return;

        CanonicalTypes.BalanceDelta[] memory deltas = new CanonicalTypes.BalanceDelta[](1);
        deltas[0] = _positiveDelta(seed, 0);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, address(this), _finalBalanceRoot(deltas));
        input.participants = new address[](0);

        try settlements.recordSettlement(input, deltas) {
            invalidParticipantMutationSuccesses++;
        } catch {}
    }

    function adversaryDuplicateParticipantSettlement(uint256 seed) external {
        if (!_canRecord()) return;

        CanonicalTypes.BalanceDelta[] memory deltas = new CanonicalTypes.BalanceDelta[](1);
        deltas[0] = _positiveDelta(seed, 0);
        address duplicateParticipant = deltas[0].account;
        SettlementRegistry.SettlementInput memory input =
            _input(seed, address(this), _finalBalanceRoot(deltas));
        address[] memory participants = new address[](2);
        participants[0] = duplicateParticipant;
        participants[1] = duplicateParticipant;
        input.participants = participants;

        try settlements.recordSettlement(input, deltas) {
            invalidParticipantMutationSuccesses++;
        } catch {}
    }

    function adversaryZeroParticipantSettlement(uint256 seed) external {
        if (!_canRecord()) return;

        CanonicalTypes.BalanceDelta[] memory deltas = new CanonicalTypes.BalanceDelta[](1);
        deltas[0] = _positiveDelta(seed, 0);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, address(this), _finalBalanceRoot(deltas));
        address[] memory participants = new address[](2);
        participants[0] = address(0);
        participants[1] = deltas[0].account;
        input.participants = participants;

        try settlements.recordSettlement(input, deltas) {
            invalidParticipantMutationSuccesses++;
        } catch {}
    }

    function guardianPausedSettlementRecordAttempt(uint256 seed) external {
        if (address(settlements) == address(0)) return;

        bool wasPaused = expectedPaused;
        if (!wasPaused) {
            VM.prank(settlements.guardian());
            settlements.setPaused(true);
            expectedPaused = true;
        }

        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(seed);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, address(this), _finalBalanceRoot(deltas));

        try settlements.recordSettlement(input, deltas) returns (bytes32 settlementId) {
            settlementIds.push(settlementId);
            pausedSettlementRecordSuccesses++;
        } catch {}

        if (!wasPaused) {
            VM.prank(settlements.guardian());
            settlements.setPaused(false);
            expectedPaused = false;
        }
    }

    function adversarySetValidator(uint256 validatorSeed) external {
        if (address(settlements) == address(0)) return;
        address validator = _validator(validatorSeed);

        VM.prank(ATTACKER);
        try settlements.setValidator(validator, true) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryPause() external {
        if (address(settlements) == address(0)) return;

        VM.prank(ATTACKER);
        try settlements.setPaused(true) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function settlementCount() external view returns (uint256) {
        return settlementIds.length;
    }

    function settlementAt(uint256 index) external view returns (bytes32) {
        return settlementIds[index];
    }

    function _recordSettlement(uint256 seed, address caller, address validatorField) internal {
        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(seed);
        bytes32 finalBalanceRoot = _finalBalanceRoot(deltas);
        SettlementRegistry.SettlementInput memory input = _input(seed, validatorField, finalBalanceRoot);

        bytes32 settlementId = settlements.recordSettlement(input, deltas);
        address actualValidator = validatorField == address(0) ? caller : validatorField;
        _trackSettlement(settlementId, input, deltas, actualValidator);
    }

    function _trackSettlement(
        bytes32 settlementId,
        SettlementRegistry.SettlementInput memory input,
        CanonicalTypes.BalanceDelta[] memory deltas,
        address actualValidator
    )
        internal
    {
        CanonicalTypes.SettlementRecord memory settlement = settlements.getSettlement(settlementId);
        settlementIds.push(settlementId);
        expectedKind[settlementId] = input.kind;
        expectedSession[settlementId] = input.sessionId;
        expectedRuleset[settlementId] = input.rulesetHash;
        expectedPreState[settlementId] = input.preStateHash;
        expectedCommandLog[settlementId] = input.commandLogHash;
        expectedReplay[settlementId] = input.replayHash;
        expectedResult[settlementId] = input.resultHash;
        expectedRewardRoot[settlementId] = input.rewardRoot;
        expectedFinalBalanceRoot[settlementId] = input.finalBalanceRoot;
        expectedValidatorEvidence[settlementId] = input.validatorEvidenceHash;
        expectedValidator[settlementId] = actualValidator;
        expectedRecordedAt[settlementId] = settlement.recordedAt;
        expectedParticipantCount[settlementId] = input.participants.length;
        expectedBalanceDeltaCount[settlementId] = deltas.length;
        expectedEvidenceUriHash[settlementId] = keccak256(bytes(input.evidenceUri));
        expectedSessionSettled[input.sessionId] = true;
        settlementValidatorAuthorizedAtRecord[settlementId] =
            actualValidator == address(this) ? true : expectedValidatorApproved[actualValidator];

        for (uint256 index = 0; index < input.participants.length; index++) {
            expectedParticipant[settlementId][input.participants[index]] = true;
            expectedParticipants[settlementId][index] = input.participants[index];
        }
        for (uint256 index = 0; index < deltas.length; index++) {
            if (deltas[index].amount > 0) {
                expectedBalance[deltas[index].account][deltas[index].assetId] += uint256(deltas[index].amount);
            } else {
                expectedBalance[deltas[index].account][deltas[index].assetId] -= uint256(-deltas[index].amount);
            }
        }
    }

    function _input(
        uint256 seed,
        address validator,
        bytes32 finalBalanceRoot
    )
        internal
        returns (SettlementRegistry.SettlementInput memory input)
    {
        uint256 participantCount = 2 + (seed % 2);
        address[] memory participants = new address[](participantCount);
        for (uint256 index = 0; index < participantCount; index++) {
            participants[index] = _account(seed + index);
        }

        input = SettlementRegistry.SettlementInput({
            kind: _kind(seed),
            sessionId: _hash("session", nonce),
            rulesetHash: _hash("ruleset", seed),
            preStateHash: _hash("pre-state", seed),
            commandLogHash: _hash("command-log", seed),
            replayHash: _hash("replay", seed),
            resultHash: _hash("result", seed),
            rewardRoot: _hash("reward-root", seed),
            finalBalanceRoot: finalBalanceRoot,
            validatorEvidenceHash: _hash("validator-evidence", seed),
            participants: participants,
            validator: validator,
            evidenceUri: "ipfs://frontierbattle/invariant/settlement",
            salt: _salt(seed)
        });
    }

    function _buildDeltas(uint256 seed)
        internal
        view
        returns (CanonicalTypes.BalanceDelta[] memory deltas)
    {
        uint256 variant = seed % 3;
        if (variant == 0) {
            deltas = new CanonicalTypes.BalanceDelta[](1);
            deltas[0] = _positiveDelta(seed, 0);
            return deltas;
        }

        deltas = new CanonicalTypes.BalanceDelta[](2);
        deltas[0] = _positiveDelta(seed, 0);
        deltas[1] = variant == 1 ? _positiveDelta(seed + 1, 1) : _positiveOrDebitDelta(seed + 1, 1);
    }

    function _finalBalanceRoot(CanonicalTypes.BalanceDelta[] memory deltas)
        internal
        view
        returns (bytes32 root)
    {
        for (uint256 index = 0; index < deltas.length; index++) {
            uint256 currentBalance = expectedBalance[deltas[index].account][deltas[index].assetId];
            uint256 finalBalance = deltas[index].amount > 0
                ? currentBalance + uint256(deltas[index].amount)
                : currentBalance - uint256(-deltas[index].amount);
            root = settlements.computeNextBalanceRoot(
                root,
                deltas[index].account,
                deltas[index].assetId,
                finalBalance
            );
        }
    }

    function _canRecord() internal view returns (bool) {
        return address(settlements) != address(0) && !expectedPaused && settlementIds.length < MAX_SETTLEMENTS;
    }

    function _kind(uint256 seed) internal pure returns (CanonicalTypes.SettlementKind) {
        CanonicalTypes.SettlementKind[7] memory kinds = [
            CanonicalTypes.SettlementKind.PvEResult,
            CanonicalTypes.SettlementKind.PvPResult,
            CanonicalTypes.SettlementKind.LootTransfer,
            CanonicalTypes.SettlementKind.BountyClaim,
            CanonicalTypes.SettlementKind.HardcoreDeath,
            CanonicalTypes.SettlementKind.TitleTransfer,
            CanonicalTypes.SettlementKind.EconomyReward
        ];
        return kinds[seed % kinds.length];
    }

    function _validator(uint256 seed) internal pure returns (address) {
        return seed % 2 == 0 ? VALIDATOR_A : VALIDATOR_B;
    }

    function _account(uint256 seed) internal pure returns (address) {
        if (seed % 3 == 0) return ACCOUNT_A;
        if (seed % 3 == 1) return ACCOUNT_B;
        return ACCOUNT_C;
    }

    function _asset(uint256 seed) internal pure returns (bytes32) {
        if (seed % 3 == 0) return CREDIT_ASSET;
        if (seed % 3 == 1) return RELIC_ASSET;
        return TITLE_ASSET;
    }

    function _positiveDelta(uint256 seed, uint256 offset)
        internal
        pure
        returns (CanonicalTypes.BalanceDelta memory)
    {
        return CanonicalTypes.BalanceDelta({
            account: _account(seed + offset),
            assetId: _asset(seed + offset),
            amount: int256(uint256(1 + ((seed + offset) % 1_000_000))),
            reasonHash: _hash("reason", seed + offset)
        });
    }

    function _positiveOrDebitDelta(uint256 seed, uint256 offset)
        internal
        view
        returns (CanonicalTypes.BalanceDelta memory delta)
    {
        address account = _account(seed + offset);
        bytes32 assetId = _asset(seed + offset);
        uint256 balance = expectedBalance[account][assetId];
        if (balance == 0) {
            return _positiveDelta(seed, offset);
        }

        uint256 debit = 1 + (seed % balance);
        delta = CanonicalTypes.BalanceDelta({
            account: account,
            assetId: assetId,
            amount: _negativeAmount(debit),
            reasonHash: _hash("reason-debit", seed + offset)
        });
    }

    function _negativeAmount(uint256 value) internal pure returns (int256) {
        require(value <= uint256(type(int256).max), "debit exceeds int256");
        // forge-lint: disable-next-line(unsafe-typecast)
        return -int256(value);
    }

    function _hash(string memory tag, uint256 seed) internal pure returns (bytes32) {
        return keccak256(abi.encode("frontierbattle.settlement", tag, seed));
    }

    function _salt(uint256 seed) internal returns (bytes32) {
        return keccak256(abi.encode("frontierbattle.settlement.salt", seed, nonce++));
    }
}

contract SettlementRegistryInvariantTest is Test {
    SettlementRegistry internal settlements;
    SettlementRegistryInvariantHandler internal handler;

    function setUp() public {
        handler = new SettlementRegistryInvariantHandler();
        settlements = new SettlementRegistry(address(handler), address(this));
        handler.bindRegistry(settlements);

        bytes4[] memory selectors = new bytes4[](16);
        selectors[0] = SettlementRegistryInvariantHandler.setValidator.selector;
        selectors[1] = SettlementRegistryInvariantHandler.recordGovernanceSettlement.selector;
        selectors[2] = SettlementRegistryInvariantHandler.recordGovernanceAttributedSettlement.selector;
        selectors[3] = SettlementRegistryInvariantHandler.recordValidatorSettlement.selector;
        selectors[4] = SettlementRegistryInvariantHandler.guardianSetPaused.selector;
        selectors[5] = SettlementRegistryInvariantHandler.guardianPausedSettlementRecordAttempt.selector;
        selectors[6] = SettlementRegistryInvariantHandler.adversaryRecordSettlement.selector;
        selectors[7] = SettlementRegistryInvariantHandler.adversarySpoofApprovedValidatorSettlement.selector;
        selectors[8] = SettlementRegistryInvariantHandler.adversaryDuplicateSession.selector;
        selectors[9] = SettlementRegistryInvariantHandler.adversaryFinalBalanceRootMismatch.selector;
        selectors[10] = SettlementRegistryInvariantHandler.adversarySetValidator.selector;
        selectors[11] = SettlementRegistryInvariantHandler.adversaryPause.selector;
        selectors[12] = SettlementRegistryInvariantHandler.adversaryEmptyParticipantSettlement.selector;
        selectors[13] = SettlementRegistryInvariantHandler.adversaryDuplicateParticipantSettlement.selector;
        selectors[14] = SettlementRegistryInvariantHandler.adversaryZeroParticipantSettlement.selector;
        selectors[15] = SettlementRegistryInvariantHandler.adversaryDuplicateSettlementReplay.selector;

        targetContract(address(handler));
        targetSelector(FuzzSelector({addr: address(handler), selectors: selectors}));
        excludeContract(address(settlements));
    }

    function invariant_settlementRecordsRemainSelfConsistent() public view {
        uint256 count = handler.settlementCount();
        assertLe(count, handler.MAX_SETTLEMENTS());

        for (uint256 index = 0; index < count; index++) {
            bytes32 settlementId = handler.settlementAt(index);
            CanonicalTypes.SettlementRecord memory settlement = settlements.getSettlement(settlementId);

            assertTrue(settlements.settlementExists(settlementId));
            assertTrue(settlements.sessionSettled(handler.expectedSession(settlementId)));
            assertEq(settlement.settlementId, settlementId);
            assertEq(uint256(settlement.kind), uint256(handler.expectedKind(settlementId)));
            assertEq(settlement.sessionId, handler.expectedSession(settlementId));
            assertEq(settlement.rulesetHash, handler.expectedRuleset(settlementId));
            assertEq(settlement.preStateHash, handler.expectedPreState(settlementId));
            assertEq(settlement.commandLogHash, handler.expectedCommandLog(settlementId));
            assertEq(settlement.replayHash, handler.expectedReplay(settlementId));
            assertEq(settlement.resultHash, handler.expectedResult(settlementId));
            assertEq(settlement.rewardRoot, handler.expectedRewardRoot(settlementId));
            assertEq(settlement.finalBalanceRoot, handler.expectedFinalBalanceRoot(settlementId));
            assertEq(
                settlement.validatorEvidenceHash,
                handler.expectedValidatorEvidence(settlementId)
            );
            assertEq(settlement.validator, handler.expectedValidator(settlementId));
            assertEq(settlement.recordedAt, handler.expectedRecordedAt(settlementId));
            assertEq(settlement.participantCount, handler.expectedParticipantCount(settlementId));
            assertEq(settlement.balanceDeltaCount, handler.expectedBalanceDeltaCount(settlementId));
            assertEq(keccak256(bytes(settlement.evidenceUri)), handler.expectedEvidenceUriHash(settlementId));
            assertTrue(settlement.sessionId != bytes32(0));
            assertTrue(settlement.commandLogHash != bytes32(0));
            assertTrue(settlement.replayHash != bytes32(0));
            assertTrue(settlement.resultHash != bytes32(0));
            assertTrue(settlement.rewardRoot != bytes32(0));
            assertTrue(settlement.finalBalanceRoot != bytes32(0));
            assertTrue(settlement.validatorEvidenceHash != bytes32(0));
            assertTrue(settlement.participantCount >= 2);
            assertTrue(settlement.participantCount <= 3);
            for (uint256 participantIndex = 0; participantIndex < settlement.participantCount; participantIndex++) {
                address participant = handler.expectedParticipants(settlementId, participantIndex);
                assertTrue(participant != address(0));
                assertTrue(settlements.isSettlementParticipant(settlementId, participant));
                for (
                    uint256 compareParticipantIndex = 0;
                    compareParticipantIndex < participantIndex;
                    compareParticipantIndex++
                ) {
                    assertTrue(
                        participant
                            != handler.expectedParticipants(
                                settlementId, compareParticipantIndex
                            )
                    );
                }
            }
            if (settlement.validator != address(handler)) {
                assertTrue(handler.settlementValidatorAuthorizedAtRecord(settlementId));
            }

            for (uint256 compareIndex = index + 1; compareIndex < count; compareIndex++) {
                bytes32 otherSettlementId = handler.settlementAt(compareIndex);
                CanonicalTypes.SettlementRecord memory otherSettlement =
                    settlements.getSettlement(otherSettlementId);
                assertTrue(settlementId != otherSettlementId);
                assertTrue(settlement.sessionId != otherSettlement.sessionId);
            }
        }
    }

    function invariant_settlementBalancesMatchHandlerModel() public view {
        address[3] memory accounts = [
            handler.ACCOUNT_A(),
            handler.ACCOUNT_B(),
            handler.ACCOUNT_C()
        ];
        bytes32[3] memory assets = [
            handler.CREDIT_ASSET(),
            handler.RELIC_ASSET(),
            handler.TITLE_ASSET()
        ];

        for (uint256 accountIndex = 0; accountIndex < accounts.length; accountIndex++) {
            for (uint256 assetIndex = 0; assetIndex < assets.length; assetIndex++) {
                assertEq(
                    settlements.balanceOf(accounts[accountIndex], assets[assetIndex]),
                    handler.expectedBalance(accounts[accountIndex], assets[assetIndex])
                );
            }
        }
    }

    function invariant_settlementValidatorApprovalsMatchHandlerModel() public view {
        address[2] memory validators_ = [
            handler.VALIDATOR_A(),
            handler.VALIDATOR_B()
        ];

        for (uint256 index = 0; index < validators_.length; index++) {
            assertEq(settlements.validators(validators_[index]), handler.expectedValidatorApproved(validators_[index]));
        }
    }

    function invariant_settlementSessionFlagsMatchHandlerModel() public view {
        uint256 count = handler.settlementCount();
        for (uint256 index = 0; index < count; index++) {
            bytes32 settlementId = handler.settlementAt(index);
            bytes32 sessionId = handler.expectedSession(settlementId);
            assertEq(settlements.sessionSettled(sessionId), handler.expectedSessionSettled(sessionId));
        }
    }

    function invariant_settlementParticipantFlagsMatchHandlerModel() public view {
        uint256 count = handler.settlementCount();
        address[3] memory accounts = [
            handler.ACCOUNT_A(),
            handler.ACCOUNT_B(),
            handler.ACCOUNT_C()
        ];

        for (uint256 index = 0; index < count; index++) {
            bytes32 settlementId = handler.settlementAt(index);
            for (uint256 accountIndex = 0; accountIndex < accounts.length; accountIndex++) {
                assertEq(
                    settlements.isSettlementParticipant(settlementId, accounts[accountIndex]),
                    handler.expectedParticipant(settlementId, accounts[accountIndex])
                );
            }
        }
    }

    function invariant_settlementAccessBootstrapAddressesStayBound() public view {
        assertEq(settlements.governance(), address(handler));
        assertEq(settlements.guardian(), address(this));
        assertEq(settlements.paused(), handler.expectedPaused());
        assertEq(handler.unauthorizedMutationSuccesses(), 0);
        assertEq(handler.invalidParticipantMutationSuccesses(), 0);
        assertEq(handler.duplicateSettlementReplayMutationSuccesses(), 0);
        assertEq(handler.pausedSettlementRecordSuccesses(), 0);
    }
}

contract SettlementTitleIntegrationInvariantHandler is InvariantAdversary {
    uint256 public constant MAX_TITLES = 16;
    uint256 public constant MAX_SETTLEMENTS = 24;

    address public constant VALIDATOR_A = address(0xDA7A);
    address public constant VALIDATOR_B = address(0xB07);
    address public constant OWNER_A = address(0xA11CE);
    address public constant OWNER_B = address(0xB0B);
    address public constant OWNER_C = address(0xCAFE);
    address public constant OPERATOR_A = address(0x5E771E);
    address public constant OPERATOR_B = address(0xD00D);

    bytes32 public constant CREDIT_ASSET = keccak256("cross-earned-credit");
    bytes32 public constant RELIC_ASSET = keccak256("cross-earned-relic");
    bytes32 public constant TITLE_ASSET = keccak256("cross-earned-title");

    SettlementRegistry internal settlements;
    TitleRegistry internal titles;

    bytes32[] internal titleIds;
    bytes32[] internal settlementIds;

    mapping(bytes32 => CanonicalTypes.TitleKind) public expectedKind;
    mapping(bytes32 => bytes32) public expectedDefinition;
    mapping(bytes32 => bytes32) public expectedLocation;
    mapping(bytes32 => bytes32) public expectedManifest;
    mapping(bytes32 => uint64) public expectedCreatedAt;
    mapping(bytes32 => uint64) public expectedUpdatedAt;
    mapping(bytes32 => address) public expectedOwner;
    mapping(bytes32 => address) public originalOwner;
    mapping(bytes32 => bool) public expectedTransferable;
    mapping(bytes32 => bool) public expectedAtRisk;
    mapping(bytes32 => bool) public directTransferObserved;
    mapping(bytes32 => bool) public lastOwnershipChangeWasSettlement;
    mapping(bytes32 => bytes32) public titleLastSettlementId;
    mapping(bytes32 => address) public titleLastSettlementPreviousOwner;
    mapping(bytes32 => address) public titleLastSettlementNextOwner;
    mapping(address => bool) public expectedValidatorApproved;
    mapping(bytes32 => CanonicalTypes.SettlementKind) public expectedSettlementKind;
    mapping(bytes32 => bytes32) public expectedSessionId;
    mapping(bytes32 => bytes32) public expectedRulesetHash;
    mapping(bytes32 => bytes32) public expectedPreStateHash;
    mapping(bytes32 => bytes32) public expectedCommandLogHash;
    mapping(bytes32 => bytes32) public expectedReplayHash;
    mapping(bytes32 => bytes32) public expectedResultHash;
    mapping(bytes32 => bytes32) public expectedRewardRoot;
    mapping(bytes32 => bytes32) public expectedFinalBalanceRoot;
    mapping(bytes32 => bytes32) public expectedValidatorEvidenceHash;
    mapping(bytes32 => address) public expectedSettlementValidator;
    mapping(bytes32 => uint64) public expectedRecordedAt;
    mapping(bytes32 => uint256) public expectedParticipantCount;
    mapping(bytes32 => uint256) public expectedBalanceDeltaCount;
    mapping(bytes32 => bytes32) public expectedEvidenceUriHash;
    mapping(bytes32 => mapping(address => bool)) public expectedParticipant;
    mapping(bytes32 => bool) public expectedSessionSettled;
    mapping(bytes32 => address[3]) public expectedParticipants;
    mapping(bytes32 => bool) public settlementValidatorAuthorizedAtRecord;
    mapping(address => mapping(bytes32 => uint256)) public expectedBalance;

    address public expectedSettlementOperator;
    uint256 public unauthorizedMutationSuccesses;
    uint256 public invalidParticipantMutationSuccesses;
    uint256 public duplicateSettlementReplayMutationSuccesses;
    uint256 public pausedSettlementRecordSuccesses;
    uint256 public pausedTitleMetadataMutationSuccesses;
    bool public expectedSettlementsPaused;
    bool public expectedTitlesPaused;
    uint256 internal nonce;

    function bindRegistries(SettlementRegistry boundSettlements, TitleRegistry boundTitles) external {
        require(address(settlements) == address(0), "settlements already bound");
        require(address(titles) == address(0), "titles already bound");
        settlements = boundSettlements;
        titles = boundTitles;
        expectedSettlementOperator = boundTitles.settlementOperator();
    }

    function setValidator(uint256 validatorSeed, bool approved) external {
        if (address(settlements) == address(0)) return;
        address validator = _validator(validatorSeed);
        settlements.setValidator(validator, approved);
        expectedValidatorApproved[validator] = approved;
    }

    function setSettlementOperator(uint256 operatorSeed) external {
        if (address(titles) == address(0)) return;
        address nextOperator = _operator(operatorSeed);
        titles.setSettlementOperator(nextOperator);
        expectedSettlementOperator = nextOperator;
    }

    function createTitle(uint256 seed) external {
        if (address(titles) == address(0) || titleIds.length >= MAX_TITLES) return;
        if (expectedTitlesPaused) return;

        CanonicalTypes.TitleKind kind = _titleKind(seed);
        bytes32 definitionId = _hash("cross-title-definition", seed);
        bytes32 locationId = _hash("cross-title-location", seed);
        address owner = _owner(seed);
        bytes32 manifestHash = _hash("cross-title-manifest", seed);
        bool transferable = seed % 2 == 0;
        bytes32 salt = _salt(seed);

        bytes32 titleId =
            titles.createTitle(kind, definitionId, locationId, owner, manifestHash, transferable, salt);
        titleIds.push(titleId);
        CanonicalTypes.TitleRecord memory title = titles.getTitle(titleId);
        expectedKind[titleId] = kind;
        expectedDefinition[titleId] = definitionId;
        expectedLocation[titleId] = locationId;
        expectedManifest[titleId] = manifestHash;
        expectedCreatedAt[titleId] = title.createdAt;
        expectedUpdatedAt[titleId] = title.updatedAt;
        expectedOwner[titleId] = owner;
        originalOwner[titleId] = owner;
        expectedTransferable[titleId] = transferable;
        expectedAtRisk[titleId] = false;
        lastOwnershipChangeWasSettlement[titleId] = false;
    }

    function setRisk(uint256 titleSeed, bool atRisk) external {
        if (titleIds.length == 0) return;
        if (expectedTitlesPaused) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        titles.setTitleRisk(titleId, atRisk);
        expectedAtRisk[titleId] = atRisk;
        expectedUpdatedAt[titleId] = titles.getTitle(titleId).updatedAt;
    }

    function setLocation(uint256 titleSeed, uint256 locationSeed) external {
        if (titleIds.length == 0) return;
        if (expectedTitlesPaused) return;
        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        bytes32 locationId = _hash("cross-title-updated-location", locationSeed);
        titles.setTitleLocation(titleId, locationId);
        expectedLocation[titleId] = locationId;
        expectedUpdatedAt[titleId] = titles.getTitle(titleId).updatedAt;
    }

    function recordGovernanceSettlement(uint256 seed) external {
        if (!_canRecordSettlement()) return;
        _recordSettlement(seed, address(this), address(0));
    }

    function recordGovernanceAttributedSettlement(uint256 seed, uint256 validatorSeed) external {
        if (!_canRecordSettlement()) return;
        address validator = _validator(validatorSeed);
        if (!expectedValidatorApproved[validator]) return;
        _recordSettlement(seed, address(this), validator);
    }

    function recordValidatorSettlement(uint256 seed, uint256 validatorSeed) external {
        if (!_canRecordSettlement()) return;
        address validator = _validator(validatorSeed);
        if (!expectedValidatorApproved[validator]) return;

        VM.prank(validator);
        _recordSettlement(seed, validator, validator);
    }

    function settleTitleTransfer(uint256 titleSeed, uint256 ownerSeed, uint256 settlementSeed) external {
        if (titleIds.length == 0 || settlementIds.length == 0 || expectedSettlementOperator == address(0)) return;
        if (expectedTitlesPaused) return;
        if (expectedSettlementOperator != address(settlements)) return;

        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        if (!expectedTransferable[titleId] && !expectedAtRisk[titleId]) return;

        address previousOwner = expectedOwner[titleId];
        address nextOwner = _owner(ownerSeed);
        (bool hasTitleTransferSettlement, bytes32 settlementId) =
            _titleTransferSettlement(settlementSeed, previousOwner, nextOwner);
        if (!hasTitleTransferSettlement) return;

        VM.prank(expectedSettlementOperator);
        titles.settleTitleTransfer(titleId, nextOwner, settlementId);
        expectedOwner[titleId] = nextOwner;
        titleLastSettlementId[titleId] = settlementId;
        titleLastSettlementPreviousOwner[titleId] = previousOwner;
        titleLastSettlementNextOwner[titleId] = nextOwner;
        lastOwnershipChangeWasSettlement[titleId] = true;
        expectedUpdatedAt[titleId] = titles.getTitle(titleId).updatedAt;
    }

    function transferTitle(uint256 titleSeed, uint256 ownerSeed) external {
        if (titleIds.length == 0) return;
        if (expectedTitlesPaused) return;

        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        if (!expectedTransferable[titleId]) return;

        address currentOwner = expectedOwner[titleId];
        address nextOwner = _owner(ownerSeed);

        VM.prank(currentOwner);
        titles.transferTitle(titleId, nextOwner);
        expectedOwner[titleId] = nextOwner;
        expectedUpdatedAt[titleId] = titles.getTitle(titleId).updatedAt;
        directTransferObserved[titleId] = true;
        lastOwnershipChangeWasSettlement[titleId] = false;
    }

    function adversarySetValidator(uint256 validatorSeed) external {
        if (address(settlements) == address(0)) return;

        VM.prank(ATTACKER);
        try settlements.setValidator(_validator(validatorSeed), true) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySetSettlementOperator(uint256 operatorSeed) external {
        if (address(titles) == address(0)) return;

        VM.prank(ATTACKER);
        try titles.setSettlementOperator(_operator(operatorSeed)) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySetLocation(uint256 titleSeed, uint256 locationSeed) external {
        if (titleIds.length == 0) return;

        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        VM.prank(ATTACKER);
        try titles.setTitleLocation(titleId, _hash("cross-attacker-location", locationSeed)) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryRecordSettlement(uint256 seed) external {
        if (address(settlements) == address(0) || settlementIds.length >= MAX_SETTLEMENTS) return;

        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(seed);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, ATTACKER, _finalBalanceRoot(deltas));

        VM.prank(ATTACKER);
        try settlements.recordSettlement(input, deltas) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversarySpoofApprovedValidatorSettlement(uint256 seed, uint256 validatorSeed) external {
        if (address(settlements) == address(0) || settlementIds.length >= MAX_SETTLEMENTS) return;
        address validator = _validator(validatorSeed);
        if (!expectedValidatorApproved[validator]) return;

        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(seed);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, validator, _finalBalanceRoot(deltas));

        VM.prank(ATTACKER);
        try settlements.recordSettlement(input, deltas) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryDuplicateSettlementReplay(uint256 seed) external {
        if (!_canRecordSettlement()) return;

        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(seed);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, address(this), _finalBalanceRoot(deltas));

        bytes32 settlementId = settlements.recordSettlement(input, deltas);
        _trackSettlement(settlementId, input, deltas, address(this));

        try settlements.recordSettlement(input, deltas) {
            duplicateSettlementReplayMutationSuccesses++;
        } catch {}
    }

    function adversaryEmptyParticipantSettlement(uint256 seed) external {
        if (!_canRecordSettlement()) return;

        CanonicalTypes.BalanceDelta[] memory deltas = new CanonicalTypes.BalanceDelta[](1);
        deltas[0] = _positiveDelta(seed, 0);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, address(this), _finalBalanceRoot(deltas));
        input.participants = new address[](0);

        try settlements.recordSettlement(input, deltas) {
            invalidParticipantMutationSuccesses++;
        } catch {}
    }

    function adversaryDuplicateParticipantSettlement(uint256 seed) external {
        if (!_canRecordSettlement()) return;

        CanonicalTypes.BalanceDelta[] memory deltas = new CanonicalTypes.BalanceDelta[](1);
        deltas[0] = _positiveDelta(seed, 0);
        address duplicateParticipant = deltas[0].account;
        SettlementRegistry.SettlementInput memory input =
            _input(seed, address(this), _finalBalanceRoot(deltas));
        address[] memory participants = new address[](2);
        participants[0] = duplicateParticipant;
        participants[1] = duplicateParticipant;
        input.participants = participants;

        try settlements.recordSettlement(input, deltas) {
            invalidParticipantMutationSuccesses++;
        } catch {}
    }

    function adversaryZeroParticipantSettlement(uint256 seed) external {
        if (!_canRecordSettlement()) return;

        CanonicalTypes.BalanceDelta[] memory deltas = new CanonicalTypes.BalanceDelta[](1);
        deltas[0] = _positiveDelta(seed, 0);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, address(this), _finalBalanceRoot(deltas));
        address[] memory participants = new address[](2);
        participants[0] = address(0);
        participants[1] = deltas[0].account;
        input.participants = participants;

        try settlements.recordSettlement(input, deltas) {
            invalidParticipantMutationSuccesses++;
        } catch {}
    }

    function adversarySettlementTransfer(uint256 titleSeed, uint256 ownerSeed) external {
        if (titleIds.length == 0 || settlementIds.length == 0) return;

        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        bytes32 settlementId = settlementIds[titleSeed % settlementIds.length];

        VM.prank(ATTACKER);
        try titles.settleTitleTransfer(titleId, _owner(ownerSeed), settlementId) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryTransferTitle(uint256 titleSeed, uint256 ownerSeed) external {
        if (titleIds.length == 0) return;

        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        VM.prank(ATTACKER);
        try titles.transferTitle(titleId, _owner(ownerSeed)) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function guardianSetSettlementPaused(bool nextPaused) external {
        if (address(settlements) == address(0)) return;

        VM.prank(settlements.guardian());
        settlements.setPaused(nextPaused);
        expectedSettlementsPaused = nextPaused;
    }

    function guardianSetTitlePaused(bool nextPaused) external {
        if (address(titles) == address(0)) return;

        VM.prank(titles.guardian());
        titles.setPaused(nextPaused);
        expectedTitlesPaused = nextPaused;
    }

    function guardianPausedSettlementRecordAttempt(uint256 seed) external {
        if (address(settlements) == address(0)) return;

        bool wasPaused = expectedSettlementsPaused;
        if (!wasPaused) {
            VM.prank(settlements.guardian());
            settlements.setPaused(true);
            expectedSettlementsPaused = true;
        }

        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(seed);
        SettlementRegistry.SettlementInput memory input =
            _input(seed, address(this), _finalBalanceRoot(deltas));
        try settlements.recordSettlement(input, deltas) returns (bytes32) {
            pausedSettlementRecordSuccesses++;
        } catch {}

        if (!wasPaused) {
            VM.prank(settlements.guardian());
            settlements.setPaused(false);
            expectedSettlementsPaused = false;
        }
    }

    function guardianPausedTitleMetadataWriteAttempt(uint256 titleSeed, uint256 locationSeed, bool atRisk)
        external
    {
        if (titleIds.length == 0) return;

        bool wasPaused = expectedTitlesPaused;
        if (!wasPaused) {
            VM.prank(titles.guardian());
            titles.setPaused(true);
            expectedTitlesPaused = true;
        }

        bytes32 titleId = titleIds[titleSeed % titleIds.length];
        try titles.setTitleRisk(titleId, atRisk) {
            pausedTitleMetadataMutationSuccesses++;
        } catch {}
        try titles.setTitleLocation(titleId, _hash("cross-paused-location", locationSeed)) {
            pausedTitleMetadataMutationSuccesses++;
        } catch {}

        if (!wasPaused) {
            VM.prank(titles.guardian());
            titles.setPaused(false);
            expectedTitlesPaused = false;
        }
    }

    function titleCount() external view returns (uint256) {
        return titleIds.length;
    }

    function titleAt(uint256 index) external view returns (bytes32) {
        return titleIds[index];
    }

    function settlementCount() external view returns (uint256) {
        return settlementIds.length;
    }

    function settlementAt(uint256 index) external view returns (bytes32) {
        return settlementIds[index];
    }

    function _titleTransferSettlement(
        uint256 seed,
        address previousOwner,
        address nextOwner
    )
        internal
        view
        returns (bool, bytes32)
    {
        uint256 totalSettlements = settlementIds.length;
        uint256 start = seed % totalSettlements;
        for (uint256 offset = 0; offset < totalSettlements; offset++) {
            bytes32 settlementId = settlementIds[(start + offset) % totalSettlements];
            if (
                expectedSettlementKind[settlementId] == CanonicalTypes.SettlementKind.TitleTransfer
                    && expectedParticipant[settlementId][previousOwner] && expectedParticipant[settlementId][nextOwner]
            ) {
                return (true, settlementId);
            }
        }
        return (false, bytes32(0));
    }

    function _canRecordSettlement() internal view returns (bool) {
        return !expectedSettlementsPaused && address(settlements) != address(0) && settlementIds.length < MAX_SETTLEMENTS;
    }

    function _recordSettlement(uint256 seed, address caller, address validatorField) internal {
        CanonicalTypes.BalanceDelta[] memory deltas = _buildDeltas(seed);
        bytes32 finalBalanceRoot = _finalBalanceRoot(deltas);
        SettlementRegistry.SettlementInput memory input = _input(seed, validatorField, finalBalanceRoot);

        bytes32 settlementId = settlements.recordSettlement(input, deltas);
        address actualValidator = validatorField == address(0) ? caller : validatorField;
        _trackSettlement(settlementId, input, deltas, actualValidator);
    }

    function _trackSettlement(
        bytes32 settlementId,
        SettlementRegistry.SettlementInput memory input,
        CanonicalTypes.BalanceDelta[] memory deltas,
        address actualValidator
    )
        internal
    {
        CanonicalTypes.SettlementRecord memory settlement = settlements.getSettlement(settlementId);
        settlementIds.push(settlementId);

        expectedSettlementKind[settlementId] = input.kind;
        expectedSessionId[settlementId] = input.sessionId;
        expectedRulesetHash[settlementId] = input.rulesetHash;
        expectedPreStateHash[settlementId] = input.preStateHash;
        expectedCommandLogHash[settlementId] = input.commandLogHash;
        expectedReplayHash[settlementId] = input.replayHash;
        expectedResultHash[settlementId] = input.resultHash;
        expectedRewardRoot[settlementId] = input.rewardRoot;
        expectedFinalBalanceRoot[settlementId] = input.finalBalanceRoot;
        expectedValidatorEvidenceHash[settlementId] = input.validatorEvidenceHash;
        expectedSettlementValidator[settlementId] = actualValidator;
        expectedRecordedAt[settlementId] = settlement.recordedAt;
        expectedParticipantCount[settlementId] = input.participants.length;
        expectedBalanceDeltaCount[settlementId] = deltas.length;
        expectedEvidenceUriHash[settlementId] = keccak256(bytes(input.evidenceUri));
        expectedSessionSettled[input.sessionId] = true;
        for (uint256 index = 0; index < input.participants.length; index++) {
            expectedParticipant[settlementId][input.participants[index]] = true;
            expectedParticipants[settlementId][index] = input.participants[index];
        }
        expectedValidatorApproved[actualValidator] =
            actualValidator == address(this) ? true : expectedValidatorApproved[actualValidator];
        settlementValidatorAuthorizedAtRecord[settlementId] =
            actualValidator == address(this) ? true : expectedValidatorApproved[actualValidator];
        for (uint256 index = 0; index < deltas.length; index++) {
            if (deltas[index].amount > 0) {
                expectedBalance[deltas[index].account][deltas[index].assetId] += uint256(deltas[index].amount);
            } else {
                expectedBalance[deltas[index].account][deltas[index].assetId] -= uint256(-deltas[index].amount);
            }
        }
    }

    function _input(uint256 seed, address validatorField, bytes32 finalBalanceRoot)
        internal
        returns (SettlementRegistry.SettlementInput memory input)
    {
        uint256 participantCount = 2 + (seed % 2);
        address[] memory participants = new address[](participantCount);
        for (uint256 index = 0; index < participantCount; index++) {
            participants[index] = _owner(seed + index);
        }

        input = SettlementRegistry.SettlementInput({
            kind: _settlementKind(seed),
            sessionId: _hash("cross-session", nonce),
            rulesetHash: _hash("cross-ruleset", seed),
            preStateHash: _hash("cross-pre-state", seed),
            commandLogHash: _hash("cross-command-log", seed),
            replayHash: _hash("cross-replay", seed),
            resultHash: _hash("cross-result", seed),
            rewardRoot: _hash("cross-reward-root", seed),
            finalBalanceRoot: finalBalanceRoot,
            validatorEvidenceHash: _hash("cross-validator-evidence", seed),
            participants: participants,
            validator: validatorField,
            evidenceUri: "ipfs://cross-settlement-evidence",
            salt: _salt(seed)
        });
        nonce++;
    }

    function _buildDeltas(uint256 seed)
        internal
        view
        returns (CanonicalTypes.BalanceDelta[] memory deltas)
    {
        uint256 variant = seed % 4;
        if (variant == 0) {
            deltas = new CanonicalTypes.BalanceDelta[](1);
            deltas[0] = _positiveDelta(seed, 0);
            return deltas;
        }

        if (variant == 1) {
            deltas = new CanonicalTypes.BalanceDelta[](2);
            deltas[0] = _positiveDelta(seed, 0);
            deltas[1] = _positiveDelta(seed + 1, 1);
            return deltas;
        }

        deltas = new CanonicalTypes.BalanceDelta[](2);
        deltas[0] = _positiveDelta(seed, 0);
        deltas[1] = _positiveOrDebitDelta(seed + 1, 1);
    }

    function _finalBalanceRoot(CanonicalTypes.BalanceDelta[] memory deltas)
        internal
        view
        returns (bytes32 root)
    {
        for (uint256 index = 0; index < deltas.length; index++) {
            uint256 currentBalance = expectedBalance[deltas[index].account][deltas[index].assetId];
            uint256 finalBalance = deltas[index].amount > 0
                ? currentBalance + uint256(deltas[index].amount)
                : currentBalance - uint256(-deltas[index].amount);
            root = settlements.computeNextBalanceRoot(
                root,
                deltas[index].account,
                deltas[index].assetId,
                finalBalance
            );
        }
    }

    function _owner(uint256 seed) internal pure returns (address) {
        address[3] memory owners = [OWNER_A, OWNER_B, OWNER_C];
        return owners[seed % owners.length];
    }

    function _account(uint256 seed) internal pure returns (address) {
        return _owner(seed);
    }

    function _asset(uint256 seed) internal pure returns (bytes32) {
        bytes32[3] memory assets = [CREDIT_ASSET, RELIC_ASSET, TITLE_ASSET];
        return assets[seed % assets.length];
    }

    function _validator(uint256 seed) internal pure returns (address) {
        address[2] memory validators_ = [VALIDATOR_A, VALIDATOR_B];
        return validators_[seed % validators_.length];
    }

    function _operator(uint256 seed) internal view returns (address) {
        address[3] memory operators = [address(settlements), OPERATOR_A, OPERATOR_B];
        return operators[seed % operators.length];
    }

    function _titleKind(uint256 seed) internal pure returns (CanonicalTypes.TitleKind) {
        CanonicalTypes.TitleKind[3] memory kinds = [
            CanonicalTypes.TitleKind.LandDeed,
            CanonicalTypes.TitleKind.VehicleTitle,
            CanonicalTypes.TitleKind.ShopLicense
        ];
        return kinds[seed % kinds.length];
    }

    function _settlementKind(uint256 seed) internal pure returns (CanonicalTypes.SettlementKind) {
        CanonicalTypes.SettlementKind[7] memory kinds = [
            CanonicalTypes.SettlementKind.PvEResult,
            CanonicalTypes.SettlementKind.PvPResult,
            CanonicalTypes.SettlementKind.LootTransfer,
            CanonicalTypes.SettlementKind.BountyClaim,
            CanonicalTypes.SettlementKind.HardcoreDeath,
            CanonicalTypes.SettlementKind.TitleTransfer,
            CanonicalTypes.SettlementKind.EconomyReward
        ];
        return kinds[seed % kinds.length];
    }

    function _hash(string memory tag, uint256 seed) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(tag, seed));
    }

    function _salt(uint256 seed) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked("cross-salt", seed));
    }

    function _positiveDelta(uint256 seed, uint256 offset)
        internal
        pure
        returns (CanonicalTypes.BalanceDelta memory)
    {
        return CanonicalTypes.BalanceDelta({
            account: _account(seed + offset),
            assetId: _asset(seed + offset),
            amount: int256(uint256(1 + ((seed + offset) % 1_000_000))),
            reasonHash: keccak256(abi.encodePacked("cross-reason", seed, offset))
        });
    }

    function _positiveOrDebitDelta(uint256 seed, uint256 offset)
        internal
        view
        returns (CanonicalTypes.BalanceDelta memory delta)
    {
        address account = _account(seed + offset);
        bytes32 assetId = _asset(seed + offset);
        uint256 balance = expectedBalance[account][assetId];
        if (balance == 0) {
            return _positiveDelta(seed, offset);
        }

        uint256 debit = 1 + (seed % balance);
        // forge-lint: disable-next-line(unsafe-typecast)
        delta = CanonicalTypes.BalanceDelta({
            account: account,
            assetId: assetId,
            amount: _negativeAmount(debit),
            reasonHash: keccak256(abi.encodePacked("cross-reason-debit", seed, offset))
        });
    }

    function _negativeAmount(uint256 value) internal pure returns (int256) {
        require(value <= uint256(type(int256).max), "debit exceeds int256");
        // forge-lint: disable-next-line(unsafe-typecast)
        return -int256(value);
    }
}

contract SettlementTitleIntegrationInvariantTest is Test {
    SettlementRegistry internal settlements;
    TitleRegistry internal titles;
    SettlementTitleIntegrationInvariantHandler internal handler;

    function setUp() public {
        handler = new SettlementTitleIntegrationInvariantHandler();
        settlements = new SettlementRegistry(address(handler), address(this));
        titles = new TitleRegistry(address(handler), address(this), address(0x5E771E));
        handler.bindRegistries(settlements, titles);

        bytes4[] memory selectors = new bytes4[](24);
        selectors[0] = SettlementTitleIntegrationInvariantHandler.setValidator.selector;
        selectors[1] = SettlementTitleIntegrationInvariantHandler.setSettlementOperator.selector;
        selectors[2] = SettlementTitleIntegrationInvariantHandler.createTitle.selector;
        selectors[3] = SettlementTitleIntegrationInvariantHandler.setRisk.selector;
        selectors[4] = SettlementTitleIntegrationInvariantHandler.setLocation.selector;
        selectors[5] = SettlementTitleIntegrationInvariantHandler.transferTitle.selector;
        selectors[6] = SettlementTitleIntegrationInvariantHandler.recordGovernanceSettlement.selector;
        selectors[7] = SettlementTitleIntegrationInvariantHandler.recordGovernanceAttributedSettlement.selector;
        selectors[8] = SettlementTitleIntegrationInvariantHandler.recordValidatorSettlement.selector;
        selectors[9] = SettlementTitleIntegrationInvariantHandler.settleTitleTransfer.selector;
        selectors[10] = SettlementTitleIntegrationInvariantHandler.adversarySetValidator.selector;
        selectors[11] = SettlementTitleIntegrationInvariantHandler.adversarySetSettlementOperator.selector;
        selectors[12] = SettlementTitleIntegrationInvariantHandler.adversarySetLocation.selector;
        selectors[13] = SettlementTitleIntegrationInvariantHandler.adversarySpoofApprovedValidatorSettlement.selector;
        selectors[14] = SettlementTitleIntegrationInvariantHandler.adversarySettlementTransfer.selector;
        selectors[15] = SettlementTitleIntegrationInvariantHandler.adversaryTransferTitle.selector;
        selectors[16] = SettlementTitleIntegrationInvariantHandler.guardianSetSettlementPaused.selector;
        selectors[17] = SettlementTitleIntegrationInvariantHandler.guardianSetTitlePaused.selector;
        selectors[18] = SettlementTitleIntegrationInvariantHandler.guardianPausedSettlementRecordAttempt.selector;
        selectors[19] = SettlementTitleIntegrationInvariantHandler.guardianPausedTitleMetadataWriteAttempt.selector;
        selectors[20] = SettlementTitleIntegrationInvariantHandler.adversaryDuplicateSettlementReplay.selector;
        selectors[21] = SettlementTitleIntegrationInvariantHandler.adversaryEmptyParticipantSettlement.selector;
        selectors[22] = SettlementTitleIntegrationInvariantHandler.adversaryDuplicateParticipantSettlement.selector;
        selectors[23] = SettlementTitleIntegrationInvariantHandler.adversaryZeroParticipantSettlement.selector;

        targetContract(address(handler));
        targetSelector(FuzzSelector({addr: address(handler), selectors: selectors}));
        excludeContract(address(settlements));
        excludeContract(address(titles));
    }

    function invariant_crossContractTitleTransfersReferenceRecordedSettlements() public view {
        uint256 titleCount = handler.titleCount();
        assertLe(titleCount, handler.MAX_TITLES());

        for (uint256 index = 0; index < titleCount; index++) {
            bytes32 titleId = handler.titleAt(index);
            CanonicalTypes.TitleRecord memory title = titles.getTitle(titleId);

            assertEq(title.owner, handler.expectedOwner(titleId));
            assertEq(title.transferable, handler.expectedTransferable(titleId));
            assertEq(title.atRisk, handler.expectedAtRisk(titleId));

            bytes32 settlementId = handler.titleLastSettlementId(titleId);
            if (settlementId != bytes32(0)) {
                assertTrue(settlements.settlementExists(settlementId));
                CanonicalTypes.SettlementRecord memory settlement = settlements.getSettlement(settlementId);
                assertEq(uint256(settlement.kind), uint256(CanonicalTypes.SettlementKind.TitleTransfer));
                assertTrue(
                    settlements.isSettlementParticipant(
                        settlementId,
                        handler.titleLastSettlementPreviousOwner(titleId)
                    )
                );
                assertTrue(
                    settlements.isSettlementParticipant(
                        settlementId,
                        handler.titleLastSettlementNextOwner(titleId)
                    )
                );
                if (handler.lastOwnershipChangeWasSettlement(titleId)) {
                    assertEq(title.owner, handler.titleLastSettlementNextOwner(titleId));
                }
                assertTrue(settlement.participantCount > 0);
                assertTrue(settlement.balanceDeltaCount > 0);
            }
        }
    }

    function invariant_crossContractTitleIdentityFieldsRemainStable() public view {
        uint256 titleCount = handler.titleCount();
        assertLe(titleCount, handler.MAX_TITLES());

        for (uint256 index = 0; index < titleCount; index++) {
            bytes32 titleId = handler.titleAt(index);
            CanonicalTypes.TitleRecord memory title = titles.getTitle(titleId);

            assertEq(title.titleId, titleId);
            assertTrue(title.active);
            assertEq(uint256(title.kind), uint256(handler.expectedKind(titleId)));
            assertEq(title.definitionId, handler.expectedDefinition(titleId));
            assertEq(title.locationId, handler.expectedLocation(titleId));
            assertEq(title.manifestHash, handler.expectedManifest(titleId));
            assertEq(title.createdAt, handler.expectedCreatedAt(titleId));
            assertEq(title.updatedAt, handler.expectedUpdatedAt(titleId));

            bytes32 settlementId = handler.titleLastSettlementId(titleId);
            if (title.owner != handler.originalOwner(titleId)) {
                if (handler.lastOwnershipChangeWasSettlement(titleId)) {
                    assertTrue(settlementId != bytes32(0));
                } else {
                    assertTrue(handler.expectedTransferable(titleId));
                    assertTrue(handler.directTransferObserved(titleId));
                }
            }

            if (settlementId != bytes32(0) && handler.lastOwnershipChangeWasSettlement(titleId)) {
                CanonicalTypes.SettlementRecord memory settlement = settlements.getSettlement(settlementId);
                assertEq(uint256(settlement.kind), uint256(CanonicalTypes.SettlementKind.TitleTransfer));
                assertEq(uint256(settlement.kind), uint256(handler.expectedSettlementKind(settlementId)));
                assertEq(settlement.sessionId, handler.expectedSessionId(settlementId));
                assertEq(settlement.validator, handler.expectedSettlementValidator(settlementId));
                assertEq(settlement.recordedAt, handler.expectedRecordedAt(settlementId));
                assertEq(settlement.finalBalanceRoot, handler.expectedFinalBalanceRoot(settlementId));
                assertTrue(handler.expectedSessionSettled(settlement.sessionId));
                assertTrue(
                    handler.expectedParticipant(
                        settlementId,
                        handler.titleLastSettlementPreviousOwner(titleId)
                    )
                );
                assertTrue(
                    handler.expectedParticipant(
                        settlementId,
                        handler.titleLastSettlementNextOwner(titleId)
                    )
                );
                assertTrue(
                    settlements.isSettlementParticipant(
                        settlementId,
                        handler.titleLastSettlementPreviousOwner(titleId)
                    )
                );
                assertTrue(
                    settlements.isSettlementParticipant(
                        settlementId,
                        handler.titleLastSettlementNextOwner(titleId)
                    )
                );
                assertEq(title.owner, handler.titleLastSettlementNextOwner(titleId));
                assertGe(title.updatedAt, settlement.recordedAt);
            }
        }
    }

    function invariant_crossContractRecordedSettlementsRemainUniqueAndAuthorized() public view {
        uint256 settlementCount = handler.settlementCount();
        assertLe(settlementCount, handler.MAX_SETTLEMENTS());

        for (uint256 index = 0; index < settlementCount; index++) {
            bytes32 settlementId = handler.settlementAt(index);
            CanonicalTypes.SettlementRecord memory settlement = settlements.getSettlement(settlementId);

            assertEq(settlement.settlementId, settlementId);
            assertEq(uint256(settlement.kind), uint256(handler.expectedSettlementKind(settlementId)));
            assertEq(settlement.sessionId, handler.expectedSessionId(settlementId));
            assertEq(settlement.rulesetHash, handler.expectedRulesetHash(settlementId));
            assertEq(settlement.preStateHash, handler.expectedPreStateHash(settlementId));
            assertEq(settlement.commandLogHash, handler.expectedCommandLogHash(settlementId));
            assertEq(settlement.replayHash, handler.expectedReplayHash(settlementId));
            assertEq(settlement.resultHash, handler.expectedResultHash(settlementId));
            assertEq(settlement.rewardRoot, handler.expectedRewardRoot(settlementId));
            assertEq(settlement.finalBalanceRoot, handler.expectedFinalBalanceRoot(settlementId));
            assertEq(settlement.validatorEvidenceHash, handler.expectedValidatorEvidenceHash(settlementId));
            assertEq(settlement.validator, handler.expectedSettlementValidator(settlementId));
            assertEq(settlement.recordedAt, handler.expectedRecordedAt(settlementId));
            assertEq(settlement.participantCount, handler.expectedParticipantCount(settlementId));
            assertEq(settlement.balanceDeltaCount, handler.expectedBalanceDeltaCount(settlementId));
            assertEq(keccak256(bytes(settlement.evidenceUri)), handler.expectedEvidenceUriHash(settlementId));
            assertTrue(settlements.sessionSettled(settlement.sessionId));
            assertTrue(settlement.participantCount >= 2);
            assertTrue(settlement.participantCount <= 3);
            for (uint256 participantIndex = 0; participantIndex < settlement.participantCount; participantIndex++) {
                address participant = handler.expectedParticipants(settlementId, participantIndex);
                assertTrue(participant != address(0));
                assertTrue(settlements.isSettlementParticipant(settlementId, participant));
                for (
                    uint256 compareParticipantIndex = 0;
                    compareParticipantIndex < participantIndex;
                    compareParticipantIndex++
                ) {
                    assertTrue(
                        participant
                            != handler.expectedParticipants(
                                settlementId, compareParticipantIndex
                            )
                    );
                }
            }
            if (settlement.validator != address(handler)) {
                assertTrue(handler.settlementValidatorAuthorizedAtRecord(settlementId));
            }

            for (uint256 compareIndex = index + 1; compareIndex < settlementCount; compareIndex++) {
                bytes32 otherSettlementId = handler.settlementAt(compareIndex);
                CanonicalTypes.SettlementRecord memory otherSettlement =
                    settlements.getSettlement(otherSettlementId);
                assertTrue(settlementId != otherSettlementId);
                assertTrue(settlement.sessionId != otherSettlement.sessionId);
            }
        }
    }

    function invariant_crossContractSettlementBalancesMatchHandlerModel() public view {
        address[3] memory accounts = [
            handler.OWNER_A(),
            handler.OWNER_B(),
            handler.OWNER_C()
        ];
        bytes32[3] memory assets = [
            handler.CREDIT_ASSET(),
            handler.RELIC_ASSET(),
            handler.TITLE_ASSET()
        ];

        for (uint256 accountIndex = 0; accountIndex < accounts.length; accountIndex++) {
            for (uint256 assetIndex = 0; assetIndex < assets.length; assetIndex++) {
                assertEq(
                    settlements.balanceOf(accounts[accountIndex], assets[assetIndex]),
                    handler.expectedBalance(accounts[accountIndex], assets[assetIndex])
                );
            }
        }
    }

    function invariant_crossContractValidatorApprovalsMatchHandlerModel() public view {
        address[2] memory validators_ = [
            handler.VALIDATOR_A(),
            handler.VALIDATOR_B()
        ];

        for (uint256 index = 0; index < validators_.length; index++) {
            assertEq(settlements.validators(validators_[index]), handler.expectedValidatorApproved(validators_[index]));
        }
    }

    function invariant_crossContractSessionFlagsMatchHandlerModel() public view {
        uint256 count = handler.settlementCount();
        for (uint256 index = 0; index < count; index++) {
            bytes32 settlementId = handler.settlementAt(index);
            bytes32 sessionId = handler.expectedSessionId(settlementId);
            assertEq(settlements.sessionSettled(sessionId), handler.expectedSessionSettled(sessionId));
        }
    }

    function invariant_crossContractParticipantFlagsMatchHandlerModel() public view {
        uint256 count = handler.settlementCount();
        address[3] memory accounts = [
            handler.OWNER_A(),
            handler.OWNER_B(),
            handler.OWNER_C()
        ];

        for (uint256 index = 0; index < count; index++) {
            bytes32 settlementId = handler.settlementAt(index);
            for (uint256 accountIndex = 0; accountIndex < accounts.length; accountIndex++) {
                assertEq(
                    settlements.isSettlementParticipant(settlementId, accounts[accountIndex]),
                    handler.expectedParticipant(settlementId, accounts[accountIndex])
                );
            }
        }
    }

    function invariant_crossContractAccessBootstrapAddressesStayBound() public view {
        assertEq(settlements.governance(), address(handler));
        assertEq(settlements.guardian(), address(this));
        assertEq(titles.governance(), address(handler));
        assertEq(titles.guardian(), address(this));
        assertEq(titles.settlementOperator(), handler.expectedSettlementOperator());
        assertEq(settlements.paused(), handler.expectedSettlementsPaused());
        assertEq(titles.paused(), handler.expectedTitlesPaused());
        assertEq(handler.unauthorizedMutationSuccesses(), 0);
        assertEq(handler.invalidParticipantMutationSuccesses(), 0);
        assertEq(handler.duplicateSettlementReplayMutationSuccesses(), 0);
        assertEq(handler.pausedSettlementRecordSuccesses(), 0);
        assertEq(handler.pausedTitleMetadataMutationSuccesses(), 0);
    }
}

contract GovernanceProposalRegistryInvariantHandler is InvariantAdversary {
    uint256 public constant MAX_PROPOSALS = 24;
    uint256 public constant TRACKED_PROPOSER_COUNT = 4;
    uint256 public constant TRACKED_VOTER_COUNT = 4;

    GovernanceProposalRegistry internal proposals;
    bytes32[] internal proposalIds;

    mapping(bytes32 => bytes32) public expectedTarget;
    mapping(bytes32 => bytes32) public expectedManifest;
    mapping(bytes32 => bytes32) public expectedSalt;
    mapping(bytes32 => address) public expectedProposer;
    mapping(bytes32 => uint256) public expectedYesVotes;
    mapping(bytes32 => uint256) public expectedNoVotes;
    mapping(bytes32 => CanonicalTypes.CanonStatus) public expectedStatus;
    mapping(bytes32 => uint64) public expectedCreatedAt;
    mapping(bytes32 => uint64) public expectedVotingStartsAt;
    mapping(bytes32 => uint64) public expectedVotingEndsAt;
    mapping(bytes32 => mapping(address => bool)) public expectedVoted;

    uint256 public unauthorizedMutationSuccesses;
    uint256 public missingProposalMutationSuccesses;
    uint256 public pausedProposalCreateSuccesses;
    uint256 public pausedVoteSuccesses;
    bool public expectedPaused;
    uint256 internal nonce;

    function bindRegistry(GovernanceProposalRegistry boundProposals) external {
        require(address(proposals) == address(0), "registry already bound");
        proposals = boundProposals;
    }

    function createProposal(uint256 seed, uint256 proposerSeed) external {
        if (address(proposals) == address(0) || expectedPaused || proposalIds.length >= MAX_PROPOSALS) return;

        bytes32 target = _hash("target", seed);
        bytes32 manifest = _hash("manifest", seed);
        bytes32 salt = _salt(seed);
        address proposer = _trackedProposer(proposerSeed);
        // Cast is safe because the modulo result is bounded to 30 days.
        // forge-lint: disable-next-line(unsafe-typecast)
        uint64 votingStartsAt = uint64(seed % 30 days);
        uint64 votingEndsAt = votingStartsAt + uint64(1 + (seed % 7 days));
        VM.prank(proposer);
        bytes32 proposalId = proposals.createProposal(target, manifest, votingStartsAt, votingEndsAt, salt);

        proposalIds.push(proposalId);
        expectedTarget[proposalId] = target;
        expectedManifest[proposalId] = manifest;
        expectedSalt[proposalId] = salt;
        expectedProposer[proposalId] = proposer;
        expectedStatus[proposalId] = CanonicalTypes.CanonStatus.Proposed;
        expectedCreatedAt[proposalId] = uint64(block.timestamp);
        expectedVotingStartsAt[proposalId] = votingStartsAt;
        expectedVotingEndsAt[proposalId] = votingEndsAt;
    }

    function castVote(uint256 proposalSeed, uint256 voterSeed, bool supportVote, uint256 weight)
        external
    {
        if (expectedPaused || proposalIds.length == 0) return;
        bytes32 proposalId = proposalIds[proposalSeed % proposalIds.length];
        address voter = _trackedVoter(voterSeed);
        if (expectedVoted[proposalId][voter]) return;

        CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);
        VM.warp(proposal.votingStartsAt);
        uint256 nonzeroWeight = 1 + (weight % type(uint128).max);
        VM.prank(voter);
        proposals.castSignalVote(proposalId, supportVote, nonzeroWeight);
        expectedVoted[proposalId][voter] = true;
        if (supportVote) {
            expectedYesVotes[proposalId] += nonzeroWeight;
        } else {
            expectedNoVotes[proposalId] += nonzeroWeight;
        }
    }

    function guardianSetPaused(bool nextPaused) external {
        if (address(proposals) == address(0)) return;

        VM.prank(proposals.guardian());
        proposals.setPaused(nextPaused);
        expectedPaused = nextPaused;
    }

    function adversaryCreateInvalidWindow(uint256 seed) external {
        if (address(proposals) == address(0)) return;

        uint64 votingStartsAt = uint64(2 + (seed % 30 days));
        uint64 votingEndsAt = votingStartsAt - 1;
        try proposals.createProposal(
            _hash("invalid-window-target", seed),
            _hash("invalid-window-manifest", seed),
            votingStartsAt,
            votingEndsAt,
            _salt(seed)
        ) returns (
            bytes32 proposalId
        ) {
            proposalIds.push(proposalId);
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryCreateWhilePaused(uint256 seed) external {
        if (address(proposals) == address(0)) return;

        bool wasPaused = expectedPaused;
        if (!wasPaused) {
            VM.prank(proposals.guardian());
            proposals.setPaused(true);
            expectedPaused = true;
        }
        // Cast is safe because the modulo result is bounded to 30 days.
        // forge-lint: disable-next-line(unsafe-typecast)
        uint64 votingStartsAt = uint64(seed % 30 days);
        uint64 votingEndsAt = votingStartsAt + 1;
        try proposals.createProposal(
            _hash("paused-create-target", seed),
            _hash("paused-create-manifest", seed),
            votingStartsAt,
            votingEndsAt,
            _salt(seed)
        ) returns (
            bytes32 proposalId
        ) {
            proposalIds.push(proposalId);
            unauthorizedMutationSuccesses++;
        } catch {}
        if (!wasPaused) {
            VM.prank(proposals.guardian());
            proposals.setPaused(false);
            expectedPaused = false;
        }
    }

    function guardianPausedProposalCreateAttempt(uint256 seed, uint256 proposerSeed) external {
        if (address(proposals) == address(0)) return;

        bool wasPaused = expectedPaused;
        if (!wasPaused) {
            VM.prank(proposals.guardian());
            proposals.setPaused(true);
            expectedPaused = true;
        }

        address proposer = _trackedProposer(proposerSeed);
        // Cast is safe because the modulo result is bounded to 30 days.
        // forge-lint: disable-next-line(unsafe-typecast)
        uint64 votingStartsAt = uint64(seed % 30 days);
        uint64 votingEndsAt = votingStartsAt + 1;
        VM.prank(proposer);
        try proposals.createProposal(
            _hash("guardian-paused-create-target", seed),
            _hash("guardian-paused-create-manifest", seed),
            votingStartsAt,
            votingEndsAt,
            _salt(seed)
        ) returns (
            bytes32 proposalId
        ) {
            proposalIds.push(proposalId);
            pausedProposalCreateSuccesses++;
        } catch {}

        if (!wasPaused) {
            VM.prank(proposals.guardian());
            proposals.setPaused(false);
            expectedPaused = false;
        }
    }

    function guardianPausedVoteAttempt(uint256 proposalSeed, uint256 voterSeed, bool supportVote, uint256 weight)
        external
    {
        if (proposalIds.length == 0) return;

        bool wasPaused = expectedPaused;
        if (!wasPaused) {
            VM.prank(proposals.guardian());
            proposals.setPaused(true);
            expectedPaused = true;
        }

        bytes32 proposalId = proposalIds[proposalSeed % proposalIds.length];
        address voter = _trackedVoter(voterSeed);
        if (!expectedVoted[proposalId][voter]) {
            CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);
            VM.warp(proposal.votingStartsAt);
            uint256 nonzeroWeight = 1 + (weight % type(uint128).max);
            VM.prank(voter);
            try proposals.castSignalVote(proposalId, supportVote, nonzeroWeight) {
                expectedVoted[proposalId][voter] = true;
                pausedVoteSuccesses++;
            } catch {}
        }

        if (!wasPaused) {
            VM.prank(proposals.guardian());
            proposals.setPaused(false);
            expectedPaused = false;
        }
    }

    function adversaryCastZeroWeight(uint256 proposalSeed) external {
        if (proposalIds.length == 0) return;
        bytes32 proposalId = proposalIds[proposalSeed % proposalIds.length];
        CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);
        address voter = _trackedVoter(proposalSeed);

        VM.warp(proposal.votingStartsAt);
        VM.prank(voter);
        try proposals.castSignalVote(proposalId, true, 0) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryCastDuplicateVote(uint256 proposalSeed, uint256 voterSeed, bool supportVote)
        external
    {
        if (proposalIds.length == 0) return;
        bytes32 proposalId = proposalIds[proposalSeed % proposalIds.length];
        address voter = _trackedVoter(voterSeed);
        if (!expectedVoted[proposalId][voter]) return;
        CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);

        VM.warp(proposal.votingStartsAt);
        VM.prank(voter);
        try proposals.castSignalVote(proposalId, supportVote, 1) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryCastBeforeWindow(uint256 proposalSeed, uint256 voterSeed) external {
        if (proposalIds.length == 0) return;
        bytes32 proposalId = proposalIds[proposalSeed % proposalIds.length];
        address voter = _trackedVoter(voterSeed);
        if (expectedVoted[proposalId][voter]) return;
        CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);
        if (proposal.votingStartsAt == 0) return;

        VM.warp(uint256(proposal.votingStartsAt) - 1);
        VM.prank(voter);
        try proposals.castSignalVote(proposalId, true, 1) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryCastAfterWindow(uint256 proposalSeed, uint256 voterSeed) external {
        if (proposalIds.length == 0) return;
        bytes32 proposalId = proposalIds[proposalSeed % proposalIds.length];
        address voter = _trackedVoter(voterSeed);
        if (expectedVoted[proposalId][voter]) return;
        CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);

        VM.warp(uint256(proposal.votingEndsAt) + 1);
        VM.prank(voter);
        try proposals.castSignalVote(proposalId, false, 1) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function voteMissingProposal(uint256 seed, uint256 voterSeed, bool supportVote, uint256 weight)
        external
    {
        if (address(proposals) == address(0)) return;
        bytes32 missingProposalId = _hash("missing-vote-proposal", seed);
        if (proposals.proposalExists(missingProposalId)) return;

        address voter = _trackedVoter(voterSeed);
        uint256 nonzeroWeight = 1 + (weight % type(uint128).max);
        VM.prank(voter);
        try proposals.castSignalVote(missingProposalId, supportVote, nonzeroWeight) {
            missingProposalMutationSuccesses++;
        } catch {}
    }

    function setMissingProposalStatus(uint256 seed, uint256 statusSeed) external {
        if (address(proposals) == address(0)) return;
        bytes32 missingProposalId = _hash("missing-status-proposal", seed);
        if (proposals.proposalExists(missingProposalId)) return;

        CanonicalTypes.CanonStatus[4] memory statuses = [
            CanonicalTypes.CanonStatus.Proposed,
            CanonicalTypes.CanonStatus.Validated,
            CanonicalTypes.CanonStatus.UnderReview,
            CanonicalTypes.CanonStatus.Rejected
        ];
        CanonicalTypes.CanonStatus status = statuses[statusSeed % statuses.length];
        try proposals.setProposalStatus(missingProposalId, status) {
            missingProposalMutationSuccesses++;
        } catch {}
    }

    function setStatus(uint256 proposalSeed, uint256 statusSeed) external {
        if (proposalIds.length == 0) return;

        CanonicalTypes.CanonStatus[4] memory statuses = [
            CanonicalTypes.CanonStatus.Proposed,
            CanonicalTypes.CanonStatus.Validated,
            CanonicalTypes.CanonStatus.UnderReview,
            CanonicalTypes.CanonStatus.Rejected
        ];
        bytes32 proposalId = proposalIds[proposalSeed % proposalIds.length];
        CanonicalTypes.CanonStatus status = statuses[statusSeed % statuses.length];
        proposals.setProposalStatus(proposalId, status);
        expectedStatus[proposalId] = status;
    }

    function adversarySetStatus(uint256 proposalSeed, uint256 statusSeed) external {
        if (proposalIds.length == 0) return;
        bytes32 proposalId = proposalIds[proposalSeed % proposalIds.length];
        CanonicalTypes.CanonStatus nextStatus = statusSeed % 2 == 0
            ? CanonicalTypes.CanonStatus.Validated
            : CanonicalTypes.CanonStatus.Rejected;

        VM.prank(ATTACKER);
        try proposals.setProposalStatus(proposalId, nextStatus) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function adversaryPause() external {
        if (address(proposals) == address(0)) return;

        VM.prank(ATTACKER);
        try proposals.setPaused(true) {
            unauthorizedMutationSuccesses++;
        } catch {}
    }

    function proposalCount() external view returns (uint256) {
        return proposalIds.length;
    }

    function proposalAt(uint256 index) external view returns (bytes32) {
        return proposalIds[index];
    }

    function trackedVoterAt(uint256 index) external pure returns (address) {
        return _trackedVoter(index);
    }

    function trackedProposerAt(uint256 index) external pure returns (address) {
        return _trackedProposer(index);
    }

    function _hash(string memory tag, uint256 seed) internal pure returns (bytes32) {
        return keccak256(abi.encode("frontierbattle.proposal", tag, seed));
    }

    function _salt(uint256 seed) internal returns (bytes32) {
        return keccak256(abi.encode("frontierbattle.proposal.salt", seed, nonce++));
    }

    function _trackedVoter(uint256 seed) internal pure returns (address) {
        uint256 index = seed % TRACKED_VOTER_COUNT;
        if (index == 0) return address(0xA11CE);
        if (index == 1) return address(0xB0B);
        if (index == 2) return address(0xC0DE);
        return address(0xD00D);
    }

    function _trackedProposer(uint256 seed) internal pure returns (address) {
        uint256 index = seed % TRACKED_PROPOSER_COUNT;
        if (index == 0) return address(0xAA01);
        if (index == 1) return address(0xAA02);
        if (index == 2) return address(0xAA03);
        return address(0xAA04);
    }
}

contract GovernanceProposalRegistryInvariantTest is Test {
    GovernanceProposalRegistry internal proposals;
    GovernanceProposalRegistryInvariantHandler internal handler;

    function setUp() public {
        handler = new GovernanceProposalRegistryInvariantHandler();
        proposals = new GovernanceProposalRegistry(address(handler), address(this));
        handler.bindRegistry(proposals);

        bytes4[] memory selectors = new bytes4[](16);
        selectors[0] = GovernanceProposalRegistryInvariantHandler.createProposal.selector;
        selectors[1] = GovernanceProposalRegistryInvariantHandler.castVote.selector;
        selectors[2] = GovernanceProposalRegistryInvariantHandler.setStatus.selector;
        selectors[3] = GovernanceProposalRegistryInvariantHandler.adversarySetStatus.selector;
        selectors[4] = GovernanceProposalRegistryInvariantHandler.adversaryPause.selector;
        selectors[5] =
            GovernanceProposalRegistryInvariantHandler.adversaryCreateInvalidWindow.selector;
        selectors[6] = GovernanceProposalRegistryInvariantHandler.adversaryCastZeroWeight.selector;
        selectors[7] = GovernanceProposalRegistryInvariantHandler.adversaryCastDuplicateVote.selector;
        selectors[8] = GovernanceProposalRegistryInvariantHandler.adversaryCastBeforeWindow.selector;
        selectors[9] = GovernanceProposalRegistryInvariantHandler.adversaryCastAfterWindow.selector;
        selectors[10] = GovernanceProposalRegistryInvariantHandler.adversaryCreateWhilePaused.selector;
        selectors[11] = GovernanceProposalRegistryInvariantHandler.guardianSetPaused.selector;
        selectors[12] = GovernanceProposalRegistryInvariantHandler.guardianPausedProposalCreateAttempt.selector;
        selectors[13] = GovernanceProposalRegistryInvariantHandler.guardianPausedVoteAttempt.selector;
        selectors[14] = GovernanceProposalRegistryInvariantHandler.voteMissingProposal.selector;
        selectors[15] = GovernanceProposalRegistryInvariantHandler.setMissingProposalStatus.selector;

        targetContract(address(handler));
        targetSelector(FuzzSelector({addr: address(handler), selectors: selectors}));
        excludeContract(address(proposals));
    }

    function invariant_proposalRecordsRemainSelfConsistent() public view {
        uint256 count = handler.proposalCount();
        assertLe(count, handler.MAX_PROPOSALS());

        for (uint256 index = 0; index < count; index++) {
            bytes32 proposalId = handler.proposalAt(index);
            CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);

            assertTrue(proposals.proposalExists(proposalId));
            assertEq(proposal.proposalId, proposalId);
            assertEq(proposal.targetRecordId, handler.expectedTarget(proposalId));
            assertEq(proposal.manifestHash, handler.expectedManifest(proposalId));
            assertTrue(proposal.manifestHash != bytes32(0));
            assertEq(proposal.proposer, handler.expectedProposer(proposalId));
            assertEq(proposal.createdAt, handler.expectedCreatedAt(proposalId));
            assertEq(proposal.votingStartsAt, handler.expectedVotingStartsAt(proposalId));
            assertEq(proposal.votingEndsAt, handler.expectedVotingEndsAt(proposalId));
            assertEq(proposal.yesVotes, handler.expectedYesVotes(proposalId));
            assertEq(proposal.noVotes, handler.expectedNoVotes(proposalId));
            assertEq(uint256(proposal.status), uint256(handler.expectedStatus(proposalId)));
            assertEq(
                keccak256(
                    abi.encode(
                        proposal.targetRecordId,
                        proposal.manifestHash,
                        handler.expectedProposer(proposalId),
                        handler.expectedSalt(proposalId)
                    )
                ),
                proposalId
            );
        }
    }

    function invariant_proposalCreatorsMatchHandlerModel() public view {
        uint256 proposalCount = handler.proposalCount();

        for (uint256 proposalIndex = 0; proposalIndex < proposalCount; proposalIndex++) {
            bytes32 proposalId = handler.proposalAt(proposalIndex);
            CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);
            assertEq(proposal.proposer, handler.expectedProposer(proposalId));
            bool matchedTrackedProposer = false;
            for (uint256 proposerIndex = 0; proposerIndex < handler.TRACKED_PROPOSER_COUNT(); proposerIndex++) {
                if (proposal.proposer == handler.trackedProposerAt(proposerIndex)) {
                    matchedTrackedProposer = true;
                    break;
                }
            }
            assertTrue(matchedTrackedProposer);
        }
    }

    function invariant_proposalVoteFlagsMatchHandlerModel() public view {
        uint256 proposalCount = handler.proposalCount();

        for (uint256 proposalIndex = 0; proposalIndex < proposalCount; proposalIndex++) {
            bytes32 proposalId = handler.proposalAt(proposalIndex);

            for (uint256 voterIndex = 0; voterIndex < handler.TRACKED_VOTER_COUNT(); voterIndex++) {
                address voter = handler.trackedVoterAt(voterIndex);
                assertEq(
                    proposals.hasVoted(proposalId, voter),
                    handler.expectedVoted(proposalId, voter)
                );
            }
        }
    }

    function invariant_proposalAccessBootstrapAddressesStayBound() public view {
        assertEq(proposals.governance(), address(handler));
        assertEq(proposals.guardian(), address(this));
        assertEq(proposals.paused(), handler.expectedPaused());
        assertEq(handler.unauthorizedMutationSuccesses(), 0);
        assertEq(handler.missingProposalMutationSuccesses(), 0);
        assertEq(handler.pausedProposalCreateSuccesses(), 0);
        assertEq(handler.pausedVoteSuccesses(), 0);
    }
}
