// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CanonicalTypes} from "../src/CanonicalTypes.sol";
import {UniverseRegistry} from "../src/UniverseRegistry.sol";

contract UniverseRegistryInvariantHandler {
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
    mapping(bytes32 => bytes32) public supersededBy;
    mapping(bytes32 => bool) public usedAsReplacement;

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
        universe.setCanonStatus(recordId, statuses[statusSeed % statuses.length], 0);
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
        return address(universe) != address(0) && records.length < MAX_RECORDS;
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

        bytes4[] memory selectors = new bytes4[](7);
        selectors[0] = UniverseRegistryInvariantHandler.registerRoot.selector;
        selectors[1] = UniverseRegistryInvariantHandler.registerSector.selector;
        selectors[2] = UniverseRegistryInvariantHandler.registerWorld.selector;
        selectors[3] = UniverseRegistryInvariantHandler.registerRegion.selector;
        selectors[4] = UniverseRegistryInvariantHandler.registerZone.selector;
        selectors[5] = UniverseRegistryInvariantHandler.setStatus.selector;
        selectors[6] = UniverseRegistryInvariantHandler.supersede.selector;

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
        assertFalse(universe.paused());
    }
}
