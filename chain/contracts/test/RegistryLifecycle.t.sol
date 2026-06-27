// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CanonicalTypes} from "../src/CanonicalTypes.sol";
import {CanonManifestRegistry} from "../src/CanonManifestRegistry.sol";
import {DefinitionRegistry} from "../src/DefinitionRegistry.sol";
import {GovernanceProposalRegistry} from "../src/GovernanceProposalRegistry.sol";
import {SettlementRegistry} from "../src/SettlementRegistry.sol";
import {TitleRegistry} from "../src/TitleRegistry.sol";
import {UniverseAccess} from "../src/UniverseAccess.sol";
import {UniverseRegistry} from "../src/UniverseRegistry.sol";

contract RegistryLifecycleTest is Test {
    address internal constant GUARDIAN = address(0xA11CE);
    address internal constant ALICE = address(0xBEEF);
    address internal constant BOB = address(0xCAFE);
    address internal constant NEXT_GOVERNANCE = address(0xF00D);

    UniverseRegistry internal universe;
    DefinitionRegistry internal definitions;
    TitleRegistry internal titles;
    GovernanceProposalRegistry internal proposals;
    SettlementRegistry internal settlements;

    event GovernanceTransferred(address indexed previousGovernance, address indexed newGovernance);
    event GuardianUpdated(address indexed previousGuardian, address indexed newGuardian);
    event PauseStatusChanged(bool paused, address indexed changedBy);
    event TitleTransferred(bytes32 indexed titleId, address indexed previousOwner, address indexed newOwner);
    event TitleRiskStatusChanged(bytes32 indexed titleId, bool atRisk);
    event TitleLocationUpdated(bytes32 indexed titleId, bytes32 indexed locationId);
    event TitleCreated(
        bytes32 indexed titleId,
        CanonicalTypes.TitleKind indexed kind,
        bytes32 indexed definitionId,
        address owner,
        bool transferable
    );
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
    event CanonRecordSuperseded(bytes32 indexed previousRecordId, bytes32 indexed replacementRecordId);
    event DefinitionRegistered(
        bytes32 indexed definitionId,
        CanonicalTypes.ContentKind indexed kind,
        bytes32 indexed scopeId
    );
    event ProposalCreated(
        bytes32 indexed proposalId,
        bytes32 indexed targetRecordId,
        bytes32 manifestHash,
        address indexed proposer,
        uint64 votingStartsAt,
        uint64 votingEndsAt
    );
    event ProposalVoteCast(
        bytes32 indexed proposalId, address indexed voter, bool supportVote, uint256 weight
    );
    event ProposalStatusChanged(
        bytes32 indexed proposalId,
        CanonicalTypes.CanonStatus previousStatus,
        CanonicalTypes.CanonStatus nextStatus
    );

    function setUp() public {
        universe = new UniverseRegistry(address(this), GUARDIAN);
        definitions = new DefinitionRegistry(address(this), GUARDIAN);
        settlements = new SettlementRegistry(address(this), GUARDIAN);
        titles = new TitleRegistry(address(this), GUARDIAN, address(settlements));
        proposals = new GovernanceProposalRegistry(address(this), GUARDIAN);
    }

    function testOnlyGuardianOrGovernanceCanPauseAndGovernanceCanRotateGuardian() public {
        vm.prank(ALICE);
        vm.expectRevert(UniverseAccess.NotGuardianOrGovernance.selector);
        universe.setPaused(true);

        address nextGuardian = address(0x51AFE);
        universe.setGuardian(nextGuardian);
        assertEq(universe.guardian(), nextGuardian);

        vm.prank(GUARDIAN);
        vm.expectRevert(UniverseAccess.NotGuardianOrGovernance.selector);
        universe.setPaused(true);

        vm.prank(nextGuardian);
        universe.setPaused(true);
        assertTrue(universe.paused());
    }

    function testFuzzInvalidAccessControlMutationDoesNotMutateAuthority(uint8 invalidMutationKind)
        public
    {
        uint8 invalidKind = uint8(bound(uint256(invalidMutationKind), 0, 4));
        address beforeGovernance = universe.governance();
        address beforeGuardian = universe.guardian();
        bool beforePaused = universe.paused();

        if (invalidKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            universe.transferGovernance(NEXT_GOVERNANCE);
        } else if (invalidKind == 1) {
            vm.expectRevert(UniverseAccess.ZeroAddress.selector);
            universe.transferGovernance(address(0));
        } else if (invalidKind == 2) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            universe.setGuardian(address(0x51AFE));
        } else if (invalidKind == 3) {
            vm.expectRevert(UniverseAccess.ZeroAddress.selector);
            universe.setGuardian(address(0));
        } else {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGuardianOrGovernance.selector);
            universe.setPaused(true);
        }

        assertEq(universe.governance(), beforeGovernance);
        assertEq(universe.guardian(), beforeGuardian);
        assertEq(universe.paused(), beforePaused);
    }

    function testFuzzAccessControlAuthorityEventsAndState(address nextGovernance, address nextGuardian)
        public
    {
        nextGovernance = _usableAuthority(nextGovernance, NEXT_GOVERNANCE);
        nextGuardian = _usableAuthority(nextGuardian, GUARDIAN);
        vm.assume(nextGuardian != nextGovernance);

        address initialGovernance = universe.governance();
        address initialGuardian = universe.guardian();
        assertFalse(universe.paused());

        vm.expectEmit(true, true, false, true, address(universe));
        emit GuardianUpdated(initialGuardian, nextGuardian);
        universe.setGuardian(nextGuardian);
        assertEq(universe.governance(), initialGovernance);
        assertEq(universe.guardian(), nextGuardian);
        assertFalse(universe.paused());

        vm.prank(nextGuardian);
        vm.expectEmit(false, true, false, true, address(universe));
        emit PauseStatusChanged(true, nextGuardian);
        universe.setPaused(true);
        assertEq(universe.governance(), initialGovernance);
        assertEq(universe.guardian(), nextGuardian);
        assertTrue(universe.paused());

        vm.prank(nextGuardian);
        vm.expectEmit(false, true, false, true, address(universe));
        emit PauseStatusChanged(false, nextGuardian);
        universe.setPaused(false);
        assertEq(universe.governance(), initialGovernance);
        assertEq(universe.guardian(), nextGuardian);
        assertFalse(universe.paused());

        vm.expectEmit(true, true, false, true, address(universe));
        emit GovernanceTransferred(initialGovernance, nextGovernance);
        universe.transferGovernance(nextGovernance);
        assertEq(universe.governance(), nextGovernance);
        assertEq(universe.guardian(), nextGuardian);
        assertFalse(universe.paused());

        vm.expectRevert(UniverseAccess.NotGovernance.selector);
        universe.setGuardian(initialGuardian);

        vm.prank(nextGovernance);
        vm.expectEmit(true, true, false, true, address(universe));
        emit GuardianUpdated(nextGuardian, initialGuardian);
        universe.setGuardian(initialGuardian);
        assertEq(universe.governance(), nextGovernance);
        assertEq(universe.guardian(), initialGuardian);
        assertFalse(universe.paused());
    }

    function testGuardianPauseBlocksRegistryTitleAndProposalWrites() public {
        vm.prank(GUARDIAN);
        universe.setPaused(true);
        vm.expectRevert(UniverseAccess.Paused.selector);
        universe.registerUniverseRoot(
            keccak256("paused-root"), "ipfs://root", 1, 1, keccak256("salt")
        );

        bytes32 titleId = _createTitle(ALICE, true, "paused-metadata");
        CanonicalTypes.TitleRecord memory titleBeforePause = titles.getTitle(titleId);

        vm.prank(GUARDIAN);
        titles.setPaused(true);
        vm.expectRevert(UniverseAccess.Paused.selector);
        titles.createTitle(
            CanonicalTypes.TitleKind.LandDeed,
            keccak256("definition"),
            keccak256("location"),
            ALICE,
            keccak256("title-manifest"),
            true,
            keccak256("salt")
        );

        vm.expectRevert(UniverseAccess.Paused.selector);
        titles.setTitleRisk(titleId, true);
        vm.expectRevert(UniverseAccess.Paused.selector);
        titles.setTitleLocation(titleId, keccak256("paused-location"));
        _assertTitleRecordUnchanged(titleBeforePause, titles.getTitle(titleId));

        vm.prank(GUARDIAN);
        proposals.setPaused(true);
        vm.expectRevert(UniverseAccess.Paused.selector);
        proposals.createProposal(
            keccak256("target"),
            keccak256("proposal-manifest"),
            uint64(block.timestamp),
            uint64(block.timestamp + 1 days),
            keccak256("salt")
        );
    }

    function testGovernanceTransferMovesRegistryAuthority() public {
        universe.transferGovernance(NEXT_GOVERNANCE);
        assertEq(universe.governance(), NEXT_GOVERNANCE);

        vm.expectRevert(UniverseAccess.NotGovernance.selector);
        universe.registerUniverseRoot(
            keccak256("old-governance-root"), "ipfs://old-governance", 1, 1, keccak256("old-salt")
        );

        vm.prank(NEXT_GOVERNANCE);
        bytes32 recordId = universe.registerUniverseRoot(
            keccak256("new-governance-root"), "ipfs://new-governance", 1, 1, keccak256("new-salt")
        );

        CanonicalTypes.CanonRecord memory record = universe.getCanonRecord(recordId);
        assertEq(record.creator, NEXT_GOVERNANCE);
    }

    function testCanonLifecycleStatusAndSupersession() public {
        bytes32 previousId = _registerUniverseRoot("previous");
        bytes32 replacementId = _registerUniverseRoot("replacement");

        universe.setCanonStatus(previousId, CanonicalTypes.CanonStatus.Active, 777);
        CanonicalTypes.CanonRecord memory activeRecord = universe.getCanonRecord(previousId);
        assertEq(uint256(activeRecord.status), uint256(CanonicalTypes.CanonStatus.Active));
        assertEq(activeRecord.activatedAt, 777);

        universe.supersedeCanonRecord(previousId, replacementId);
        CanonicalTypes.CanonRecord memory previousRecord = universe.getCanonRecord(previousId);
        CanonicalTypes.CanonRecord memory replacementRecord = universe.getCanonRecord(replacementId);
        assertEq(uint256(previousRecord.status), uint256(CanonicalTypes.CanonStatus.Superseded));
        assertEq(replacementRecord.supersedes, previousId);

        vm.expectRevert(CanonManifestRegistry.InvalidSupersession.selector);
        universe.supersedeCanonRecord(replacementId, replacementId);
    }

    function testCanonDuplicateEmptyManifestAndStatusAccessReverts() public {
        bytes32 manifestHash = keccak256("duplicate-root");
        bytes32 salt = keccak256("duplicate-salt");
        bytes32 recordId =
            universe.registerUniverseRoot(manifestHash, "ipfs://duplicate", 1, 1, salt);

        vm.expectRevert(
            abi.encodeWithSelector(CanonManifestRegistry.RecordAlreadyExists.selector, recordId)
        );
        universe.registerUniverseRoot(manifestHash, "ipfs://duplicate", 1, 1, salt);

        vm.expectRevert(CanonManifestRegistry.EmptyManifestHash.selector);
        universe.registerUniverseRoot(bytes32(0), "ipfs://empty", 1, 1, keccak256("empty-salt"));

        vm.prank(ALICE);
        vm.expectRevert(UniverseAccess.NotGovernance.selector);
        universe.setCanonStatus(recordId, CanonicalTypes.CanonStatus.Active, 1);
    }

    function testFuzzInvalidCanonMutationDoesNotMutateRecords(uint8 invalidMutationKind) public {
        bytes32 previousId = _registerUniverseRoot("canon-previous");
        bytes32 replacementId = _registerUniverseRoot("canon-replacement");
        CanonicalTypes.CanonRecord memory previousBefore = universe.getCanonRecord(previousId);
        CanonicalTypes.CanonRecord memory replacementBefore = universe.getCanonRecord(replacementId);
        bytes32 missingId = _missingRecordId(
            keccak256(abi.encodePacked("missing-canon", invalidMutationKind)),
            previousId,
            replacementId
        );

        uint8 mutationKind = uint8(bound(invalidMutationKind, 0, 5));
        if (mutationKind == 0) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            universe.setCanonStatus(previousId, CanonicalTypes.CanonStatus.Active, 20260531);
        } else if (mutationKind == 1) {
            vm.expectRevert(
                abi.encodeWithSelector(CanonManifestRegistry.RecordNotFound.selector, missingId)
            );
            universe.setCanonStatus(missingId, CanonicalTypes.CanonStatus.Active, 20260531);
        } else if (mutationKind == 2) {
            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            universe.supersedeCanonRecord(previousId, replacementId);
        } else if (mutationKind == 3) {
            vm.expectRevert(
                abi.encodeWithSelector(CanonManifestRegistry.RecordNotFound.selector, missingId)
            );
            universe.supersedeCanonRecord(missingId, replacementId);
        } else if (mutationKind == 4) {
            vm.expectRevert(
                abi.encodeWithSelector(CanonManifestRegistry.RecordNotFound.selector, missingId)
            );
            universe.supersedeCanonRecord(previousId, missingId);
        } else {
            vm.expectRevert(CanonManifestRegistry.InvalidSupersession.selector);
            universe.supersedeCanonRecord(previousId, previousId);
        }

        _assertCanonRecordUnchanged(previousBefore, universe.getCanonRecord(previousId));
        _assertCanonRecordUnchanged(replacementBefore, universe.getCanonRecord(replacementId));
        assertFalse(universe.recordExists(missingId));
    }

    function testFuzzCanonLifecycleEmitsAndPreservesRecords(
        uint8 contentKindSeed,
        uint64 activatedAt
    )
        public
    {
        uint8 validKindValue = uint8(bound(uint256(contentKindSeed), 1, 30));
        CanonicalTypes.ContentKind kind = CanonicalTypes.ContentKind(validKindValue);
        bytes32 parentId = keccak256(abi.encode("canon-property-parent", contentKindSeed));
        bytes32 previousManifestHash =
            keccak256(abi.encode("canon-property-previous-manifest", contentKindSeed));
        bytes32 replacementManifestHash =
            keccak256(abi.encode("canon-property-replacement-manifest", contentKindSeed));
        string memory previousUri = "ipfs://canon-property-previous";
        string memory replacementUri = "ipfs://canon-property-replacement";
        uint64 schemaVersion = 7;
        uint64 rulesetVersion = 21;
        address creator = ALICE;
        bytes32 previousSalt = keccak256(abi.encode("canon-property-previous-salt", contentKindSeed));
        bytes32 replacementSalt =
            keccak256(abi.encode("canon-property-replacement-salt", contentKindSeed));
        bytes32 previousId =
            universe.computeRecordId(kind, parentId, previousManifestHash, creator, previousSalt);
        bytes32 replacementId =
            universe.computeRecordId(kind, parentId, replacementManifestHash, creator, replacementSalt);

        vm.expectEmit(true, true, true, true, address(universe));
        emit CanonRecordRegistered(
            previousId,
            kind,
            parentId,
            previousManifestHash,
            previousUri,
            schemaVersion,
            rulesetVersion,
            creator
        );
        bytes32 actualPreviousId = universe.registerCanonRecord(
            kind,
            parentId,
            previousManifestHash,
            previousUri,
            schemaVersion,
            rulesetVersion,
            bytes32(0),
            creator,
            previousSalt
        );
        assertEq(actualPreviousId, previousId);

        vm.expectEmit(true, true, true, true, address(universe));
        emit CanonRecordRegistered(
            replacementId,
            kind,
            parentId,
            replacementManifestHash,
            replacementUri,
            schemaVersion,
            rulesetVersion,
            creator
        );
        bytes32 actualReplacementId = universe.registerCanonRecord(
            kind,
            parentId,
            replacementManifestHash,
            replacementUri,
            schemaVersion,
            rulesetVersion,
            bytes32(0),
            creator,
            replacementSalt
        );
        assertEq(actualReplacementId, replacementId);

        CanonicalTypes.CanonRecord memory previousBefore = universe.getCanonRecord(previousId);
        CanonicalTypes.CanonRecord memory replacementBefore = universe.getCanonRecord(replacementId);

        vm.expectEmit(true, false, false, true, address(universe));
        emit CanonRecordStatusChanged(
            previousId,
            CanonicalTypes.CanonStatus.Approved,
            CanonicalTypes.CanonStatus.Active,
            activatedAt
        );
        universe.setCanonStatus(previousId, CanonicalTypes.CanonStatus.Active, activatedAt);

        CanonicalTypes.CanonRecord memory activeRecord = universe.getCanonRecord(previousId);
        assertEq(activeRecord.recordId, previousBefore.recordId);
        assertEq(uint256(activeRecord.kind), uint256(previousBefore.kind));
        assertEq(activeRecord.parentId, previousBefore.parentId);
        assertEq(activeRecord.manifestHash, previousBefore.manifestHash);
        assertEq(activeRecord.contentUri, previousBefore.contentUri);
        assertEq(activeRecord.schemaVersion, previousBefore.schemaVersion);
        assertEq(activeRecord.rulesetVersion, previousBefore.rulesetVersion);
        assertEq(uint256(activeRecord.status), uint256(CanonicalTypes.CanonStatus.Active));
        assertEq(activeRecord.supersedes, previousBefore.supersedes);
        assertEq(activeRecord.creator, previousBefore.creator);
        assertEq(activeRecord.createdAt, previousBefore.createdAt);
        assertEq(activeRecord.activatedAt, activatedAt);
        _assertCanonRecordUnchanged(replacementBefore, universe.getCanonRecord(replacementId));

        vm.expectEmit(true, true, false, true, address(universe));
        emit CanonRecordSuperseded(previousId, replacementId);
        universe.supersedeCanonRecord(previousId, replacementId);

        CanonicalTypes.CanonRecord memory supersededRecord = universe.getCanonRecord(previousId);
        CanonicalTypes.CanonRecord memory replacementAfter = universe.getCanonRecord(replacementId);
        assertEq(uint256(supersededRecord.status), uint256(CanonicalTypes.CanonStatus.Superseded));
        assertEq(supersededRecord.activatedAt, activatedAt);
        assertEq(supersededRecord.recordId, activeRecord.recordId);
        assertEq(uint256(supersededRecord.kind), uint256(activeRecord.kind));
        assertEq(supersededRecord.parentId, activeRecord.parentId);
        assertEq(supersededRecord.manifestHash, activeRecord.manifestHash);
        assertEq(supersededRecord.creator, activeRecord.creator);
        assertEq(replacementAfter.supersedes, previousId);
        assertEq(replacementAfter.recordId, replacementBefore.recordId);
        assertEq(uint256(replacementAfter.kind), uint256(replacementBefore.kind));
        assertEq(replacementAfter.parentId, replacementBefore.parentId);
        assertEq(replacementAfter.manifestHash, replacementBefore.manifestHash);
        assertEq(uint256(replacementAfter.status), uint256(replacementBefore.status));
        assertEq(replacementAfter.creator, replacementBefore.creator);
        assertEq(replacementAfter.createdAt, replacementBefore.createdAt);
        assertEq(replacementAfter.activatedAt, replacementBefore.activatedAt);
    }

    function testTypedDefinitionRegistrationsPreserveKindAndScope() public {
        bytes32 scopeId = keccak256("world-scope");

        _registerTypedDefinitionAndAssert(
            CanonicalTypes.ContentKind.SpeciesDefinition,
            scopeId,
            keccak256("species-manifest"),
            "ipfs://species",
            keccak256("species-salt")
        );
        _registerTypedDefinitionAndAssert(
            CanonicalTypes.ContentKind.ClassDefinition,
            scopeId,
            keccak256("class-manifest"),
            "ipfs://class",
            keccak256("class-salt")
        );
        _registerTypedDefinitionAndAssert(
            CanonicalTypes.ContentKind.ItemDefinition,
            scopeId,
            keccak256("item-manifest"),
            "ipfs://item",
            keccak256("item-salt")
        );
        _registerTypedDefinitionAndAssert(
            CanonicalTypes.ContentKind.LawRuleset,
            scopeId,
            keccak256("law-manifest"),
            "ipfs://law",
            keccak256("law-salt")
        );
    }

    function testFuzzDefinitionRegistrationEmitsAndPersistsCanonRecord(
        uint8 contentKindSeed,
        uint64 schemaVersion,
        uint64 rulesetVersion
    )
        public
    {
        uint8 validKindValue = uint8(bound(uint256(contentKindSeed), 1, 30));
        CanonicalTypes.ContentKind kind = CanonicalTypes.ContentKind(validKindValue);
        bytes32 scopeId = keccak256(abi.encode("definition-property-scope", contentKindSeed));
        bytes32 manifestHash = keccak256(abi.encode("definition-property-manifest", contentKindSeed));
        string memory contentUri = "ipfs://definition-property";
        bytes32 salt = keccak256(
            abi.encode("definition-property-salt", contentKindSeed, schemaVersion, rulesetVersion)
        );
        address creator = address(this);
        bytes32 expectedDefinitionId =
            definitions.computeRecordId(kind, scopeId, manifestHash, creator, salt);

        vm.expectEmit(true, true, true, true, address(definitions));
        emit CanonRecordRegistered(
            expectedDefinitionId,
            kind,
            scopeId,
            manifestHash,
            contentUri,
            schemaVersion,
            rulesetVersion,
            creator
        );
        vm.expectEmit(true, true, true, true, address(definitions));
        emit DefinitionRegistered(expectedDefinitionId, kind, scopeId);
        bytes32 definitionId = definitions.registerDefinition(
            kind, scopeId, manifestHash, contentUri, schemaVersion, rulesetVersion, salt
        );

        CanonicalTypes.CanonRecord memory record = definitions.getCanonRecord(definitionId);
        assertEq(definitionId, expectedDefinitionId);
        assertTrue(definitions.recordExists(definitionId));
        assertEq(record.recordId, expectedDefinitionId);
        assertEq(uint256(record.kind), uint256(kind));
        assertEq(record.parentId, scopeId);
        assertEq(record.manifestHash, manifestHash);
        assertEq(keccak256(bytes(record.contentUri)), keccak256(bytes(contentUri)));
        assertEq(record.schemaVersion, schemaVersion);
        assertEq(record.rulesetVersion, rulesetVersion);
        assertEq(uint256(record.status), uint256(CanonicalTypes.CanonStatus.Approved));
        assertEq(record.supersedes, bytes32(0));
        assertEq(record.creator, creator);
        assertEq(record.createdAt, uint64(block.timestamp));
        assertEq(record.activatedAt, 0);
    }

    function testFuzzInvalidDefinitionRegistrationDoesNotMutateRecords(uint8 invalidDefinitionKind)
        public
    {
        uint8 invalidKind = uint8(bound(uint256(invalidDefinitionKind), 0, 4));
        CanonicalTypes.ContentKind kind = CanonicalTypes.ContentKind.QuestDefinition;
        bytes32 scopeId = keccak256("definition-atomic-scope");
        bytes32 manifestHash = keccak256("definition-atomic-manifest");
        string memory contentUri = "ipfs://definition-atomic";
        uint64 schemaVersion = 1;
        uint64 rulesetVersion = 1;
        bytes32 salt = keccak256(abi.encode("definition-atomic-salt", invalidKind));
        address creator = address(this);
        bytes32 expectedDefinitionId;

        if (invalidKind == 0) {
            creator = ALICE;
            expectedDefinitionId =
                definitions.computeRecordId(kind, scopeId, manifestHash, creator, salt);

            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            definitions.registerDefinition(
                kind, scopeId, manifestHash, contentUri, schemaVersion, rulesetVersion, salt
            );

            assertFalse(definitions.recordExists(expectedDefinitionId));
        } else if (invalidKind == 1) {
            manifestHash = bytes32(0);
            expectedDefinitionId =
                definitions.computeRecordId(kind, scopeId, manifestHash, creator, salt);

            vm.expectRevert(CanonManifestRegistry.EmptyManifestHash.selector);
            definitions.registerDefinition(
                kind, scopeId, manifestHash, contentUri, schemaVersion, rulesetVersion, salt
            );

            assertFalse(definitions.recordExists(expectedDefinitionId));
        } else if (invalidKind == 2) {
            expectedDefinitionId =
                definitions.computeRecordId(kind, scopeId, manifestHash, creator, salt);
            definitions.setPaused(true);

            vm.expectRevert(UniverseAccess.Paused.selector);
            definitions.registerDefinition(
                kind, scopeId, manifestHash, contentUri, schemaVersion, rulesetVersion, salt
            );

            assertFalse(definitions.recordExists(expectedDefinitionId));
        } else if (invalidKind == 3) {
            kind = CanonicalTypes.ContentKind.Unknown;
            expectedDefinitionId =
                definitions.computeRecordId(kind, scopeId, manifestHash, creator, salt);

            vm.expectRevert(CanonManifestRegistry.InvalidContentKind.selector);
            definitions.registerDefinition(
                kind, scopeId, manifestHash, contentUri, schemaVersion, rulesetVersion, salt
            );

            assertFalse(definitions.recordExists(expectedDefinitionId));
        } else {
            expectedDefinitionId = definitions.registerDefinition(
                kind, scopeId, manifestHash, contentUri, schemaVersion, rulesetVersion, salt
            );
            CanonicalTypes.CanonRecord memory beforeRecord =
                definitions.getCanonRecord(expectedDefinitionId);

            vm.expectRevert(
                abi.encodeWithSelector(
                    CanonManifestRegistry.RecordAlreadyExists.selector, expectedDefinitionId
                )
            );
            definitions.registerDefinition(
                kind, scopeId, manifestHash, contentUri, schemaVersion, rulesetVersion, salt
            );

            _assertCanonRecordUnchanged(beforeRecord, definitions.getCanonRecord(expectedDefinitionId));
        }
    }

    function testTitleLifecycleAccessAndTransferRules() public {
        bytes32 titleId = _createTitle(ALICE, true, "transferable");

        CanonicalTypes.TitleRecord memory createdTitle = titles.getTitle(titleId);
        assertEq(createdTitle.owner, ALICE);
        assertTrue(createdTitle.transferable);
        assertTrue(createdTitle.active);

        vm.prank(BOB);
        vm.expectRevert(abi.encodeWithSelector(TitleRegistry.NotTitleOwner.selector, titleId, BOB));
        titles.transferTitle(titleId, BOB);

        vm.prank(ALICE);
        titles.transferTitle(titleId, BOB);
        assertEq(titles.getTitle(titleId).owner, BOB);

        vm.prank(ALICE);
        vm.expectRevert(UniverseAccess.NotGovernance.selector);
        titles.setTitleRisk(titleId, true);

        bytes32 updatedLocation = keccak256("updated-location");
        titles.setTitleRisk(titleId, true);
        titles.setTitleLocation(titleId, updatedLocation);

        CanonicalTypes.TitleRecord memory updatedTitle = titles.getTitle(titleId);
        assertTrue(updatedTitle.atRisk);
        assertEq(updatedTitle.locationId, updatedLocation);

        bytes32 lockedTitleId = _createTitle(BOB, false, "locked");
        vm.prank(BOB);
        vm.expectRevert(
            abi.encodeWithSelector(TitleRegistry.NotTransferable.selector, lockedTitleId)
        );
        titles.transferTitle(lockedTitleId, ALICE);
    }

    function testFuzzDirectTitleTransferEmitsAndPreservesIdentity(uint8 ownerSeed) public {
        address nextOwner = ownerSeed % 2 == 0 ? BOB : address(this);
        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.LandDeed,
            keccak256("direct-transfer-definition"),
            keccak256("direct-transfer-location"),
            ALICE,
            keccak256("direct-transfer-manifest"),
            true,
            keccak256(abi.encode("direct-transfer-salt", ownerSeed))
        );
        CanonicalTypes.TitleRecord memory beforeRecord = titles.getTitle(titleId);

        vm.warp(block.timestamp + 1);
        vm.expectEmit(true, true, true, true, address(titles));
        emit TitleTransferred(titleId, ALICE, nextOwner);
        vm.prank(ALICE);
        titles.transferTitle(titleId, nextOwner);

        CanonicalTypes.TitleRecord memory afterRecord = titles.getTitle(titleId);
        assertTrue(titles.titleExists(titleId));
        assertEq(afterRecord.titleId, beforeRecord.titleId);
        assertEq(uint8(afterRecord.kind), uint8(beforeRecord.kind));
        assertEq(afterRecord.definitionId, beforeRecord.definitionId);
        assertEq(afterRecord.locationId, beforeRecord.locationId);
        assertEq(afterRecord.owner, nextOwner);
        assertEq(afterRecord.manifestHash, beforeRecord.manifestHash);
        assertEq(afterRecord.transferable, beforeRecord.transferable);
        assertEq(afterRecord.atRisk, beforeRecord.atRisk);
        assertEq(afterRecord.active, beforeRecord.active);
        assertEq(afterRecord.createdAt, beforeRecord.createdAt);
        assertGt(afterRecord.updatedAt, beforeRecord.updatedAt);
    }

    function testFuzzTitleMetadataWritesEmitAndPreserveIdentity(bytes32 locationSeed) public {
        bytes32 nextLocation = keccak256(abi.encode("metadata-property-location", locationSeed));
        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.ShopLicense,
            keccak256("metadata-property-definition"),
            keccak256("metadata-property-location-before"),
            ALICE,
            keccak256("metadata-property-manifest"),
            true,
            keccak256(abi.encode("metadata-property-salt", locationSeed))
        );
        CanonicalTypes.TitleRecord memory beforeRecord = titles.getTitle(titleId);

        vm.warp(block.timestamp + 1);
        vm.expectEmit(true, false, false, true, address(titles));
        emit TitleRiskStatusChanged(titleId, true);
        titles.setTitleRisk(titleId, true);

        CanonicalTypes.TitleRecord memory riskRecord = titles.getTitle(titleId);
        assertEq(riskRecord.titleId, beforeRecord.titleId);
        assertEq(uint8(riskRecord.kind), uint8(beforeRecord.kind));
        assertEq(riskRecord.definitionId, beforeRecord.definitionId);
        assertEq(riskRecord.locationId, beforeRecord.locationId);
        assertEq(riskRecord.owner, beforeRecord.owner);
        assertEq(riskRecord.manifestHash, beforeRecord.manifestHash);
        assertEq(riskRecord.transferable, beforeRecord.transferable);
        assertTrue(riskRecord.atRisk);
        assertEq(riskRecord.active, beforeRecord.active);
        assertEq(riskRecord.createdAt, beforeRecord.createdAt);
        assertGt(riskRecord.updatedAt, beforeRecord.updatedAt);

        vm.warp(block.timestamp + 1);
        vm.expectEmit(true, true, false, true, address(titles));
        emit TitleLocationUpdated(titleId, nextLocation);
        titles.setTitleLocation(titleId, nextLocation);

        CanonicalTypes.TitleRecord memory locationRecord = titles.getTitle(titleId);
        assertTrue(titles.titleExists(titleId));
        assertEq(locationRecord.titleId, beforeRecord.titleId);
        assertEq(uint8(locationRecord.kind), uint8(beforeRecord.kind));
        assertEq(locationRecord.definitionId, beforeRecord.definitionId);
        assertEq(locationRecord.locationId, nextLocation);
        assertEq(locationRecord.owner, beforeRecord.owner);
        assertEq(locationRecord.manifestHash, beforeRecord.manifestHash);
        assertEq(locationRecord.transferable, beforeRecord.transferable);
        assertTrue(locationRecord.atRisk);
        assertEq(locationRecord.active, beforeRecord.active);
        assertEq(locationRecord.createdAt, beforeRecord.createdAt);
        assertGt(locationRecord.updatedAt, riskRecord.updatedAt);
    }

    function testFuzzInvalidTitleMetadataMutationDoesNotMutateTitleState(uint8 invalidMutationKind)
        public
    {
        uint8 invalidKind = uint8(bound(uint256(invalidMutationKind), 0, 3));
        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.ShopLicense,
            keccak256("metadata-atomic-definition"),
            keccak256("metadata-atomic-location"),
            ALICE,
            keccak256("metadata-atomic-manifest"),
            true,
            keccak256(abi.encode("metadata-atomic-salt", invalidKind))
        );
        CanonicalTypes.TitleRecord memory beforeRecord = titles.getTitle(titleId);

        bytes32 targetTitleId = titleId;
        bool mutateRisk = invalidKind < 2;
        address caller = address(this);
        bytes memory expectedRevert;
        if (invalidKind == 0) {
            caller = BOB;
            expectedRevert = abi.encodeWithSelector(UniverseAccess.NotGovernance.selector);
        } else if (invalidKind == 1) {
            targetTitleId = keccak256(abi.encode("missing-risk-title", invalidKind));
            expectedRevert = abi.encodeWithSelector(TitleRegistry.TitleNotFound.selector, targetTitleId);
        } else if (invalidKind == 2) {
            caller = BOB;
            expectedRevert = abi.encodeWithSelector(UniverseAccess.NotGovernance.selector);
        } else {
            targetTitleId = keccak256(abi.encode("missing-location-title", invalidKind));
            expectedRevert = abi.encodeWithSelector(TitleRegistry.TitleNotFound.selector, targetTitleId);
        }
        if (targetTitleId != titleId) {
            assertFalse(titles.titleExists(targetTitleId));
        }

        vm.warp(block.timestamp + 1);
        vm.prank(caller);
        vm.expectRevert(expectedRevert);
        if (mutateRisk) {
            titles.setTitleRisk(targetTitleId, true);
        } else {
            titles.setTitleLocation(targetTitleId, keccak256("metadata-atomic-new-location"));
        }

        CanonicalTypes.TitleRecord memory afterRecord = titles.getTitle(titleId);
        assertTrue(titles.titleExists(titleId));
        _assertTitleRecordUnchanged(beforeRecord, afterRecord);
        if (targetTitleId != titleId) {
            assertFalse(titles.titleExists(targetTitleId));
        }
    }

    function testFuzzInvalidDirectTitleTransferDoesNotMutateTitleState(uint8 invalidTransferKind)
        public
    {
        uint8 invalidKind = uint8(bound(uint256(invalidTransferKind), 0, 3));
        bool transferable = invalidKind != 1;
        bytes32 titleId = titles.createTitle(
            CanonicalTypes.TitleKind.LandDeed,
            keccak256("direct-atomic-definition"),
            keccak256("direct-atomic-location"),
            ALICE,
            keccak256("direct-atomic-manifest"),
            transferable,
            keccak256(abi.encode("direct-atomic-salt", invalidKind))
        );
        CanonicalTypes.TitleRecord memory beforeRecord = titles.getTitle(titleId);

        address caller = ALICE;
        address nextOwner = BOB;
        bytes memory expectedRevert;
        if (invalidKind == 0) {
            caller = BOB;
            expectedRevert = abi.encodeWithSelector(TitleRegistry.NotTitleOwner.selector, titleId, BOB);
        } else if (invalidKind == 1) {
            expectedRevert = abi.encodeWithSelector(TitleRegistry.NotTransferable.selector, titleId);
        } else if (invalidKind == 2) {
            nextOwner = address(0);
            expectedRevert = abi.encodeWithSelector(UniverseAccess.ZeroAddress.selector);
        } else {
            titles.setPaused(true);
            expectedRevert = abi.encodeWithSelector(UniverseAccess.Paused.selector);
        }

        vm.warp(block.timestamp + 1);
        vm.prank(caller);
        vm.expectRevert(expectedRevert);
        titles.transferTitle(titleId, nextOwner);

        CanonicalTypes.TitleRecord memory afterRecord = titles.getTitle(titleId);
        assertTrue(titles.titleExists(titleId));
        _assertTitleRecordUnchanged(beforeRecord, afterRecord);
    }

    function testTitleCreationRejectsZeroOwnerEmptyManifestAndDuplicate() public {
        vm.expectRevert(UniverseAccess.ZeroAddress.selector);
        titles.createTitle(
            CanonicalTypes.TitleKind.VehicleTitle,
            keccak256("vehicle-definition"),
            keccak256("garage"),
            address(0),
            keccak256("vehicle-title"),
            true,
            keccak256("vehicle-salt")
        );

        vm.expectRevert(TitleRegistry.EmptyManifestHash.selector);
        titles.createTitle(
            CanonicalTypes.TitleKind.VehicleTitle,
            keccak256("vehicle-definition"),
            keccak256("garage"),
            ALICE,
            bytes32(0),
            true,
            keccak256("vehicle-salt")
        );

        bytes32 titleId = _createTitle(ALICE, true, "duplicate-title");
        vm.expectRevert(abi.encodeWithSelector(TitleRegistry.TitleAlreadyExists.selector, titleId));
        _createTitle(ALICE, true, "duplicate-title");
    }

    function testFuzzTitleCreationEmitsAndPersistsRecord(uint8 titleKindSeed, bool transferable)
        public
    {
        uint8 validKindValue = uint8(bound(uint256(titleKindSeed), 1, 8));
        CanonicalTypes.TitleKind kind = CanonicalTypes.TitleKind(validKindValue);
        bytes32 definitionId = keccak256(abi.encode("creation-property-definition", titleKindSeed));
        bytes32 locationId = keccak256(abi.encode("creation-property-location", titleKindSeed));
        address owner = titleKindSeed % 2 == 0 ? ALICE : BOB;
        bytes32 manifestHash = keccak256(abi.encode("creation-property-manifest", titleKindSeed));
        bytes32 salt = keccak256(abi.encode("creation-property-salt", titleKindSeed, transferable));
        bytes32 expectedTitleId =
            keccak256(abi.encode(kind, definitionId, locationId, owner, manifestHash, salt));

        vm.expectEmit(true, true, true, true, address(titles));
        emit TitleCreated(expectedTitleId, kind, definitionId, owner, transferable);
        bytes32 titleId = titles.createTitle(
            kind, definitionId, locationId, owner, manifestHash, transferable, salt
        );

        CanonicalTypes.TitleRecord memory createdRecord = titles.getTitle(titleId);
        assertEq(titleId, expectedTitleId);
        assertTrue(titles.titleExists(titleId));
        assertEq(createdRecord.titleId, expectedTitleId);
        assertEq(uint8(createdRecord.kind), uint8(kind));
        assertEq(createdRecord.definitionId, definitionId);
        assertEq(createdRecord.locationId, locationId);
        assertEq(createdRecord.owner, owner);
        assertEq(createdRecord.manifestHash, manifestHash);
        assertEq(createdRecord.transferable, transferable);
        assertFalse(createdRecord.atRisk);
        assertTrue(createdRecord.active);
        assertEq(createdRecord.createdAt, uint64(block.timestamp));
        assertEq(createdRecord.updatedAt, createdRecord.createdAt);
    }

    function testFuzzTitleIdIsDeterministicAndInputScoped(
        uint8 titleKindSeed,
        bytes32 definitionId,
        bytes32 otherDefinitionId,
        bytes32 locationId,
        bytes32 otherLocationId,
        address ownerCandidate,
        address otherOwnerCandidate,
        bytes32 manifestHash,
        bytes32 otherManifestHash,
        bytes32 salt,
        bytes32 otherSalt,
        bool transferable
    )
        public
    {
        uint8 validKindValue = uint8(bound(uint256(titleKindSeed), 1, 8));
        CanonicalTypes.TitleKind kind = CanonicalTypes.TitleKind(validKindValue);
        CanonicalTypes.TitleKind otherKind =
            kind == CanonicalTypes.TitleKind.RelicTitle
                ? CanonicalTypes.TitleKind.Character
                : CanonicalTypes.TitleKind(uint256(kind) + 1);
        definitionId = _nonZeroHash(definitionId, "title-id-definition");
        otherDefinitionId = _differentHash(otherDefinitionId, definitionId, "title-id-other-definition");
        locationId = _nonZeroHash(locationId, "title-id-location");
        otherLocationId = _differentHash(otherLocationId, locationId, "title-id-other-location");
        address owner = _usableAuthority(ownerCandidate, ALICE);
        address otherOwner = _differentAddress(_usableAuthority(otherOwnerCandidate, BOB), owner, BOB);
        manifestHash = _nonZeroHash(manifestHash, "title-id-manifest");
        otherManifestHash = _differentHash(otherManifestHash, manifestHash, "title-id-other-manifest");
        otherSalt = _differentHash(otherSalt, salt, "title-id-other-salt");

        bytes32 expectedTitleId = keccak256(abi.encode(kind, definitionId, locationId, owner, manifestHash, salt));
        bytes32 expectedTitleIdRepeat =
            keccak256(abi.encode(kind, definitionId, locationId, owner, manifestHash, salt));
        assertEq(expectedTitleId, expectedTitleIdRepeat);

        bytes32 titleId = titles.createTitle(kind, definitionId, locationId, owner, manifestHash, transferable, salt);
        bytes32 differentKind =
            titles.createTitle(otherKind, definitionId, locationId, owner, manifestHash, transferable, salt);
        bytes32 differentDefinition =
            titles.createTitle(kind, otherDefinitionId, locationId, owner, manifestHash, transferable, salt);
        bytes32 differentLocation =
            titles.createTitle(kind, definitionId, otherLocationId, owner, manifestHash, transferable, salt);
        bytes32 differentOwner =
            titles.createTitle(kind, definitionId, locationId, otherOwner, manifestHash, transferable, salt);
        bytes32 differentManifest =
            titles.createTitle(kind, definitionId, locationId, owner, otherManifestHash, transferable, salt);
        bytes32 differentSalt =
            titles.createTitle(kind, definitionId, locationId, owner, manifestHash, transferable, otherSalt);

        assertEq(titleId, expectedTitleId);
        assertTrue(titles.titleExists(titleId));
        assertTrue(titleId != differentKind);
        assertTrue(titleId != differentDefinition);
        assertTrue(titleId != differentLocation);
        assertTrue(titleId != differentOwner);
        assertTrue(titleId != differentManifest);
        assertTrue(titleId != differentSalt);
    }

    function testFuzzInvalidTitleCreationDoesNotMutateTitleExistence(uint8 invalidCreateKind)
        public
    {
        uint8 invalidKind = uint8(bound(uint256(invalidCreateKind), 0, 4));
        CanonicalTypes.TitleKind kind = CanonicalTypes.TitleKind.LandDeed;
        bytes32 definitionId = keccak256("creation-atomic-definition");
        bytes32 locationId = keccak256("creation-atomic-location");
        address owner = ALICE;
        bytes32 manifestHash = keccak256("creation-atomic-manifest");
        bool transferable = true;
        bytes32 salt = keccak256(abi.encode("creation-atomic-salt", invalidKind));
        bytes32 expectedTitleId;
        bytes memory expectedRevert;

        if (invalidKind == 0) {
            owner = address(0);
            expectedRevert = abi.encodeWithSelector(UniverseAccess.ZeroAddress.selector);
        } else if (invalidKind == 1) {
            manifestHash = bytes32(0);
            expectedRevert = abi.encodeWithSelector(TitleRegistry.EmptyManifestHash.selector);
        } else if (invalidKind == 2) {
            expectedTitleId =
                titles.createTitle(kind, definitionId, locationId, owner, manifestHash, transferable, salt);
            CanonicalTypes.TitleRecord memory beforeRecord = titles.getTitle(expectedTitleId);
            expectedRevert = abi.encodeWithSelector(TitleRegistry.TitleAlreadyExists.selector, expectedTitleId);

            vm.expectRevert(expectedRevert);
            titles.createTitle(kind, definitionId, locationId, owner, manifestHash, transferable, salt);

            CanonicalTypes.TitleRecord memory afterRecord = titles.getTitle(expectedTitleId);
            _assertTitleRecordUnchanged(beforeRecord, afterRecord);
            return;
        } else if (invalidKind == 3) {
            titles.setPaused(true);
            expectedRevert = abi.encodeWithSelector(UniverseAccess.Paused.selector);
        } else {
            kind = CanonicalTypes.TitleKind.Unknown;
            expectedRevert = abi.encodeWithSelector(TitleRegistry.InvalidTitleKind.selector);
        }

        expectedTitleId = keccak256(abi.encode(kind, definitionId, locationId, owner, manifestHash, salt));
        vm.expectRevert(expectedRevert);
        titles.createTitle(kind, definitionId, locationId, owner, manifestHash, transferable, salt);

        assertFalse(titles.titleExists(expectedTitleId));
        vm.expectRevert(abi.encodeWithSelector(TitleRegistry.TitleNotFound.selector, expectedTitleId));
        titles.getTitle(expectedTitleId);
    }

    function testProposalLifecycleAndVoteGuards() public {
        bytes32 proposalId = proposals.createProposal(
            keccak256("proposal-target"),
            keccak256("proposal-manifest"),
            uint64(block.timestamp),
            uint64(block.timestamp + 1 days),
            keccak256("proposal-salt")
        );

        vm.expectRevert(
            abi.encodeWithSelector(
                GovernanceProposalRegistry.ProposalAlreadyExists.selector, proposalId
            )
        );
        proposals.createProposal(
            keccak256("proposal-target"),
            keccak256("proposal-manifest"),
            uint64(block.timestamp),
            uint64(block.timestamp + 1 days),
            keccak256("proposal-salt")
        );

        proposals.castSignalVote(proposalId, true, 5);
        vm.expectRevert(
            abi.encodeWithSelector(
                GovernanceProposalRegistry.AlreadyVoted.selector, proposalId, address(this)
            )
        );
        proposals.castSignalVote(proposalId, false, 1);

        vm.prank(BOB);
        vm.expectRevert(GovernanceProposalRegistry.ZeroVoteWeight.selector);
        proposals.castSignalVote(proposalId, true, 0);

        vm.prank(ALICE);
        proposals.castSignalVote(proposalId, false, 2);

        CanonicalTypes.ProposalRecord memory votedProposal = proposals.getProposal(proposalId);
        assertEq(votedProposal.yesVotes, 5);
        assertEq(votedProposal.noVotes, 2);

        vm.prank(ALICE);
        vm.expectRevert(UniverseAccess.NotGovernance.selector);
        proposals.setProposalStatus(proposalId, CanonicalTypes.CanonStatus.Validated);

        proposals.setProposalStatus(proposalId, CanonicalTypes.CanonStatus.Validated);
        assertEq(
            uint256(proposals.getProposal(proposalId).status),
            uint256(CanonicalTypes.CanonStatus.Validated)
        );

        bytes32 futureProposalId = proposals.createProposal(
            keccak256("future-target"),
            keccak256("future-manifest"),
            uint64(block.timestamp + 2 days),
            uint64(block.timestamp + 3 days),
            keccak256("future-salt")
        );
        vm.expectRevert(
            abi.encodeWithSelector(
                GovernanceProposalRegistry.VotingClosed.selector, futureProposalId
            )
        );
        proposals.castSignalVote(futureProposalId, true, 1);
    }

    function testProposalCreationRejectsEmptyManifestAndInvalidVotingWindow() public {
        vm.expectRevert(GovernanceProposalRegistry.EmptyManifestHash.selector);
        proposals.createProposal(
            keccak256("empty-manifest-target"),
            bytes32(0),
            uint64(block.timestamp),
            uint64(block.timestamp + 1 days),
            keccak256("empty-manifest-salt")
        );

        uint64 opensAt = uint64(block.timestamp + 2 days);
        uint64 closesAt = uint64(block.timestamp + 1 days);
        vm.expectRevert(
            abi.encodeWithSelector(
                GovernanceProposalRegistry.InvalidVotingWindow.selector, opensAt, closesAt
            )
        );
        proposals.createProposal(
            keccak256("invalid-window-target"),
            keccak256("invalid-window-manifest"),
            opensAt,
            closesAt,
            keccak256("invalid-window-salt")
        );
    }

    function testProposalVotingWindowUsesInclusiveSampledClock() public {
        uint64 opensAt = uint64(block.timestamp + 1 days);
        uint64 closesAt = uint64(block.timestamp + 2 days);
        bytes32 proposalId = proposals.createProposal(
            keccak256("clock-target"),
            keccak256("clock-manifest"),
            opensAt,
            closesAt,
            keccak256("clock-salt")
        );

        vm.warp(opensAt - 1);
        vm.expectRevert(
            abi.encodeWithSelector(GovernanceProposalRegistry.VotingClosed.selector, proposalId)
        );
        proposals.castSignalVote(proposalId, true, 1);

        vm.warp(opensAt);
        proposals.castSignalVote(proposalId, true, 1);

        bytes32 expiredProposalId = proposals.createProposal(
            keccak256("expired-clock-target"),
            keccak256("expired-clock-manifest"),
            opensAt,
            closesAt,
            keccak256("expired-clock-salt")
        );
        vm.warp(closesAt + 1);
        vm.expectRevert(
            abi.encodeWithSelector(
                GovernanceProposalRegistry.VotingClosed.selector, expiredProposalId
            )
        );
        proposals.castSignalVote(expiredProposalId, true, 1);
    }

    function testFuzzInvalidProposalMutationDoesNotMutateRecords(uint8 invalidProposalKind)
        public
    {
        uint8 invalidKind = uint8(bound(uint256(invalidProposalKind), 0, 11));
        bytes32 targetRecordId = keccak256("proposal-atomic-target");
        bytes32 manifestHash = keccak256("proposal-atomic-manifest");
        uint64 opensAt = uint64(block.timestamp);
        uint64 closesAt = uint64(block.timestamp + 1 days);
        bytes32 salt = keccak256(abi.encode("proposal-atomic-salt", invalidKind));
        bytes32 expectedProposalId =
            keccak256(abi.encode(targetRecordId, manifestHash, address(this), salt));
        address voter = ALICE;

        if (invalidKind == 0) {
            bytes32 emptyManifestId =
                keccak256(abi.encode(targetRecordId, bytes32(0), address(this), salt));
            vm.expectRevert(GovernanceProposalRegistry.EmptyManifestHash.selector);
            proposals.createProposal(targetRecordId, bytes32(0), opensAt, closesAt, salt);
            assertFalse(proposals.proposalExists(emptyManifestId));
        } else if (invalidKind == 1) {
            opensAt = uint64(block.timestamp + 2 days);
            closesAt = uint64(block.timestamp + 1 days);
            vm.expectRevert(
                abi.encodeWithSelector(
                    GovernanceProposalRegistry.InvalidVotingWindow.selector, opensAt, closesAt
                )
            );
            proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);
            assertFalse(proposals.proposalExists(expectedProposalId));
        } else if (invalidKind == 2) {
            expectedProposalId =
                proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);
            CanonicalTypes.ProposalRecord memory beforeRecord =
                proposals.getProposal(expectedProposalId);

            vm.expectRevert(
                abi.encodeWithSelector(
                    GovernanceProposalRegistry.ProposalAlreadyExists.selector, expectedProposalId
                )
            );
            proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);

            _assertProposalRecordUnchanged(beforeRecord, proposals.getProposal(expectedProposalId));
        } else if (invalidKind == 3) {
            bytes32 missingProposalId = keccak256(abi.encode("missing-proposal", invalidKind));
            vm.expectRevert(
                abi.encodeWithSelector(
                    GovernanceProposalRegistry.ProposalNotFound.selector, missingProposalId
                )
            );
            proposals.castSignalVote(missingProposalId, true, 1);
            assertFalse(proposals.proposalExists(missingProposalId));
            assertFalse(proposals.hasVoted(missingProposalId, address(this)));
        } else if (invalidKind == 4) {
            expectedProposalId =
                proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);
            CanonicalTypes.ProposalRecord memory beforeRecord =
                proposals.getProposal(expectedProposalId);

            vm.prank(voter);
            vm.expectRevert(GovernanceProposalRegistry.ZeroVoteWeight.selector);
            proposals.castSignalVote(expectedProposalId, true, 0);

            _assertProposalRecordUnchanged(beforeRecord, proposals.getProposal(expectedProposalId));
            assertFalse(proposals.hasVoted(expectedProposalId, voter));
        } else if (invalidKind == 5) {
            expectedProposalId =
                proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);
            vm.prank(voter);
            proposals.castSignalVote(expectedProposalId, true, 7);
            CanonicalTypes.ProposalRecord memory beforeRecord =
                proposals.getProposal(expectedProposalId);

            vm.prank(voter);
            vm.expectRevert(
                abi.encodeWithSelector(
                    GovernanceProposalRegistry.AlreadyVoted.selector, expectedProposalId, voter
                )
            );
            proposals.castSignalVote(expectedProposalId, false, 1);

            _assertProposalRecordUnchanged(beforeRecord, proposals.getProposal(expectedProposalId));
            assertTrue(proposals.hasVoted(expectedProposalId, voter));
        } else if (invalidKind == 6) {
            opensAt = uint64(block.timestamp + 1 days);
            closesAt = uint64(block.timestamp + 2 days);
            expectedProposalId =
                proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);
            CanonicalTypes.ProposalRecord memory beforeRecord =
                proposals.getProposal(expectedProposalId);

            vm.prank(voter);
            vm.expectRevert(
                abi.encodeWithSelector(
                    GovernanceProposalRegistry.VotingClosed.selector, expectedProposalId
                )
            );
            proposals.castSignalVote(expectedProposalId, true, 1);

            _assertProposalRecordUnchanged(beforeRecord, proposals.getProposal(expectedProposalId));
            assertFalse(proposals.hasVoted(expectedProposalId, voter));
        } else if (invalidKind == 7) {
            closesAt = uint64(block.timestamp + 1 days);
            expectedProposalId =
                proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);
            CanonicalTypes.ProposalRecord memory beforeRecord =
                proposals.getProposal(expectedProposalId);

            vm.warp(uint256(closesAt) + 1);
            vm.prank(voter);
            vm.expectRevert(
                abi.encodeWithSelector(
                    GovernanceProposalRegistry.VotingClosed.selector, expectedProposalId
                )
            );
            proposals.castSignalVote(expectedProposalId, true, 1);

            _assertProposalRecordUnchanged(beforeRecord, proposals.getProposal(expectedProposalId));
            assertFalse(proposals.hasVoted(expectedProposalId, voter));
        } else if (invalidKind == 8) {
            expectedProposalId =
                proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);
            CanonicalTypes.ProposalRecord memory beforeRecord =
                proposals.getProposal(expectedProposalId);

            vm.prank(ALICE);
            vm.expectRevert(UniverseAccess.NotGovernance.selector);
            proposals.setProposalStatus(expectedProposalId, CanonicalTypes.CanonStatus.Validated);

            _assertProposalRecordUnchanged(beforeRecord, proposals.getProposal(expectedProposalId));
        } else if (invalidKind == 9) {
            bytes32 missingProposalId = keccak256(abi.encode("missing-status-proposal", invalidKind));
            vm.expectRevert(
                abi.encodeWithSelector(
                    GovernanceProposalRegistry.ProposalNotFound.selector, missingProposalId
                )
            );
            proposals.setProposalStatus(missingProposalId, CanonicalTypes.CanonStatus.Validated);
            assertFalse(proposals.proposalExists(missingProposalId));
        } else if (invalidKind == 10) {
            expectedProposalId =
                proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);
            CanonicalTypes.ProposalRecord memory beforeRecord =
                proposals.getProposal(expectedProposalId);
            proposals.setPaused(true);

            vm.prank(voter);
            vm.expectRevert(UniverseAccess.Paused.selector);
            proposals.castSignalVote(expectedProposalId, true, 1);

            _assertProposalRecordUnchanged(beforeRecord, proposals.getProposal(expectedProposalId));
            assertFalse(proposals.hasVoted(expectedProposalId, voter));
        } else {
            proposals.setPaused(true);

            vm.expectRevert(UniverseAccess.Paused.selector);
            proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);

            assertFalse(proposals.proposalExists(expectedProposalId));
        }
    }

    function testFuzzProposalCreationEmitsAndPersistsInitialState(
        address proposerSeed,
        bytes32 targetSeed,
        bytes32 manifestSeed,
        bytes32 saltSeed,
        uint32 votingDelayRaw,
        uint32 votingDurationRaw
    )
        public
    {
        address proposer = _usableVoter(proposerSeed);
        bytes32 targetRecordId = _nonZeroHash(targetSeed, "proposal-create-target");
        bytes32 manifestHash = _nonZeroHash(manifestSeed, "proposal-create-manifest");
        bytes32 salt = keccak256(abi.encode("proposal-create-salt", saltSeed));
        uint256 votingDelay = bound(uint256(votingDelayRaw), 0, 30 days);
        uint256 votingDuration = bound(uint256(votingDurationRaw), 1, 30 days);
        // forge-lint: disable-next-line(unsafe-typecast)
        uint64 votingStartsAt = uint64(block.timestamp + votingDelay);
        // forge-lint: disable-next-line(unsafe-typecast)
        uint64 votingEndsAt = uint64(uint256(votingStartsAt) + votingDuration);
        bytes32 expectedProposalId =
            keccak256(abi.encode(targetRecordId, manifestHash, proposer, salt));

        vm.expectEmit(true, true, true, true, address(proposals));
        emit ProposalCreated(
            expectedProposalId,
            targetRecordId,
            manifestHash,
            proposer,
            votingStartsAt,
            votingEndsAt
        );
        vm.prank(proposer);
        bytes32 proposalId = proposals.createProposal(
            targetRecordId, manifestHash, votingStartsAt, votingEndsAt, salt
        );

        assertEq(proposalId, expectedProposalId);
        assertTrue(proposals.proposalExists(proposalId));
        assertFalse(proposals.hasVoted(proposalId, proposer));

        CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);
        assertEq(proposal.proposalId, expectedProposalId);
        assertEq(proposal.targetRecordId, targetRecordId);
        assertEq(proposal.manifestHash, manifestHash);
        assertEq(proposal.proposer, proposer);
        assertEq(proposal.createdAt, uint64(block.timestamp));
        assertEq(proposal.votingStartsAt, votingStartsAt);
        assertEq(proposal.votingEndsAt, votingEndsAt);
        assertEq(proposal.yesVotes, 0);
        assertEq(proposal.noVotes, 0);
        assertEq(uint256(proposal.status), uint256(CanonicalTypes.CanonStatus.Proposed));
    }

    function testFuzzProposalIdIsDeterministicAndInputScoped(
        bytes32 targetRecordId,
        bytes32 otherTargetRecordId,
        bytes32 manifestHash,
        bytes32 otherManifestHash,
        address otherProposerCandidate,
        bytes32 salt,
        bytes32 otherSalt
    )
        public
    {
        targetRecordId = _nonZeroHash(targetRecordId, "proposal-id-target");
        otherTargetRecordId = _differentHash(otherTargetRecordId, targetRecordId, "proposal-id-other-target");
        manifestHash = _nonZeroHash(manifestHash, "proposal-id-manifest");
        otherManifestHash = _differentHash(otherManifestHash, manifestHash, "proposal-id-other-manifest");
        address otherProposer = _differentAddress(_usableAuthority(otherProposerCandidate, ALICE), address(this), ALICE);
        otherSalt = _differentHash(otherSalt, salt, "proposal-id-other-salt");
        uint64 opensAt = 10;
        uint64 closesAt = 20;

        bytes32 expectedProposalId = keccak256(abi.encode(targetRecordId, manifestHash, address(this), salt));
        bytes32 expectedProposalIdRepeat = keccak256(abi.encode(targetRecordId, manifestHash, address(this), salt));
        assertEq(expectedProposalId, expectedProposalIdRepeat);

        bytes32 proposalId = proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);
        bytes32 differentTarget =
            proposals.createProposal(otherTargetRecordId, manifestHash, opensAt, closesAt, salt);
        bytes32 differentManifest =
            proposals.createProposal(targetRecordId, otherManifestHash, opensAt, closesAt, salt);
        bytes32 differentSalt = proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, otherSalt);

        vm.prank(otherProposer);
        bytes32 differentProposer = proposals.createProposal(targetRecordId, manifestHash, opensAt, closesAt, salt);

        assertEq(proposalId, expectedProposalId);
        assertTrue(proposals.proposalExists(proposalId));
        assertTrue(proposalId != differentTarget);
        assertTrue(proposalId != differentManifest);
        assertTrue(proposalId != differentSalt);
        assertTrue(proposalId != differentProposer);
    }

    function testFuzzProposalStatusChangeEmitsAndPreservesProposalFields(
        uint8 nextStatusSeed,
        uint128 yesWeight,
        uint128 noWeight,
        bytes32 salt
    )
        public
    {
        uint256 maxStatus = uint256(CanonicalTypes.CanonStatus.Rejected);
        CanonicalTypes.CanonStatus nextStatus =
            CanonicalTypes.CanonStatus(bound(nextStatusSeed, 0, maxStatus));
        yesWeight = uint128(bound(yesWeight, 1, type(uint128).max));
        noWeight = uint128(bound(noWeight, 1, type(uint128).max));
        bytes32 proposalId = proposals.createProposal(
            keccak256("status-change-target"),
            _nonZeroHash(salt, "status-change-manifest"),
            uint64(block.timestamp),
            uint64(block.timestamp + 1 days),
            keccak256(abi.encode(salt, "status-change-salt"))
        );
        proposals.castSignalVote(proposalId, true, yesWeight);
        vm.prank(ALICE);
        proposals.castSignalVote(proposalId, false, noWeight);
        CanonicalTypes.ProposalRecord memory beforeStatus = proposals.getProposal(proposalId);

        vm.expectEmit(true, false, false, true, address(proposals));
        emit ProposalStatusChanged(proposalId, CanonicalTypes.CanonStatus.Proposed, nextStatus);
        proposals.setProposalStatus(proposalId, nextStatus);

        CanonicalTypes.ProposalRecord memory afterStatus = proposals.getProposal(proposalId);
        assertEq(afterStatus.proposalId, beforeStatus.proposalId);
        assertEq(afterStatus.targetRecordId, beforeStatus.targetRecordId);
        assertEq(afterStatus.manifestHash, beforeStatus.manifestHash);
        assertEq(afterStatus.proposer, beforeStatus.proposer);
        assertEq(afterStatus.createdAt, beforeStatus.createdAt);
        assertEq(afterStatus.votingStartsAt, beforeStatus.votingStartsAt);
        assertEq(afterStatus.votingEndsAt, beforeStatus.votingEndsAt);
        assertEq(afterStatus.yesVotes, beforeStatus.yesVotes);
        assertEq(afterStatus.noVotes, beforeStatus.noVotes);
        assertEq(uint256(afterStatus.status), uint256(nextStatus));
        assertTrue(proposals.hasVoted(proposalId, address(this)));
        assertTrue(proposals.hasVoted(proposalId, ALICE));
    }

    function testFuzzComputeRecordIdIsDeterministicAndInputScoped(
        uint8 kindValue,
        bytes32 parentId,
        bytes32 otherParentId,
        bytes32 manifestHash,
        bytes32 otherManifestHash,
        address creator,
        address otherCreator,
        bytes32 salt,
        bytes32 otherSalt
    )
        public
        view
    {
        vm.assume(parentId != otherParentId);
        vm.assume(manifestHash != otherManifestHash);
        vm.assume(creator != otherCreator);
        vm.assume(salt != otherSalt);

        uint256 maxKind = uint256(CanonicalTypes.ContentKind.GovernanceConfig);
        CanonicalTypes.ContentKind kind = CanonicalTypes.ContentKind(bound(kindValue, 0, maxKind));
        CanonicalTypes.ContentKind otherKind = kind == CanonicalTypes.ContentKind.GovernanceConfig
            ? CanonicalTypes.ContentKind.UniverseRoot
            : CanonicalTypes.ContentKind(uint256(kind) + 1);
        bytes32 first = universe.computeRecordId(kind, parentId, manifestHash, creator, salt);
        bytes32 second = universe.computeRecordId(kind, parentId, manifestHash, creator, salt);
        bytes32 differentKind = universe.computeRecordId(otherKind, parentId, manifestHash, creator, salt);
        bytes32 differentParent = universe.computeRecordId(kind, otherParentId, manifestHash, creator, salt);
        bytes32 differentManifest = universe.computeRecordId(kind, parentId, otherManifestHash, creator, salt);
        bytes32 differentCreator = universe.computeRecordId(kind, parentId, manifestHash, otherCreator, salt);
        bytes32 differentSalt =
            universe.computeRecordId(kind, parentId, manifestHash, creator, otherSalt);

        assertEq(first, second);
        assertTrue(first != differentKind);
        assertTrue(first != differentParent);
        assertTrue(first != differentManifest);
        assertTrue(first != differentCreator);
        assertTrue(first != differentSalt);
    }

    function testFuzzUniverseHierarchyRegistrationsPreserveTypedParents(
        bytes32 rootManifest,
        bytes32 sectorManifest,
        bytes32 worldManifest,
        bytes32 regionManifest,
        bytes32 zoneManifest,
        bytes32 salt
    )
        public
    {
        bytes32 rootId = _registerHierarchyRecord(
            CanonicalTypes.ContentKind.UniverseRoot,
            bytes32(0),
            _nonZeroHash(rootManifest, "root-manifest"),
            "ipfs://fuzz-root",
            keccak256(abi.encode(salt, "root"))
        );
        bytes32 sectorId = _registerHierarchyRecord(
            CanonicalTypes.ContentKind.Sector,
            rootId,
            _nonZeroHash(sectorManifest, "sector-manifest"),
            "ipfs://fuzz-sector",
            keccak256(abi.encode(salt, "sector"))
        );
        bytes32 worldId = _registerHierarchyRecord(
            CanonicalTypes.ContentKind.World,
            sectorId,
            _nonZeroHash(worldManifest, "world-manifest"),
            "ipfs://fuzz-world",
            keccak256(abi.encode(salt, "world"))
        );
        bytes32 regionId = _registerHierarchyRecord(
            CanonicalTypes.ContentKind.Region,
            worldId,
            _nonZeroHash(regionManifest, "region-manifest"),
            "ipfs://fuzz-region",
            keccak256(abi.encode(salt, "region"))
        );
        bytes32 zoneId = _registerHierarchyRecord(
            CanonicalTypes.ContentKind.Zone,
            regionId,
            _nonZeroHash(zoneManifest, "zone-manifest"),
            "ipfs://fuzz-zone",
            keccak256(abi.encode(salt, "zone"))
        );

        _assertCanonRecord(rootId, CanonicalTypes.ContentKind.UniverseRoot, bytes32(0));
        _assertCanonRecord(sectorId, CanonicalTypes.ContentKind.Sector, rootId);
        _assertCanonRecord(worldId, CanonicalTypes.ContentKind.World, sectorId);
        _assertCanonRecord(regionId, CanonicalTypes.ContentKind.Region, worldId);
        _assertCanonRecord(zoneId, CanonicalTypes.ContentKind.Zone, regionId);
    }

    function testFuzzProposalSignalVotesAccumulateWithoutSettlingStatus(
        address secondVoter,
        uint128 yesWeight,
        uint128 noWeight,
        bytes32 salt
    )
        public
    {
        yesWeight = uint128(bound(yesWeight, 1, type(uint128).max));
        noWeight = uint128(bound(noWeight, 1, type(uint128).max));
        address voter = _usableVoter(secondVoter);
        bytes32 proposalId = proposals.createProposal(
            keccak256("fuzz-proposal-target"),
            _nonZeroHash(salt, "proposal-manifest"),
            uint64(block.timestamp),
            uint64(block.timestamp + 1 days),
            keccak256(abi.encode(salt, "proposal-salt"))
        );
        CanonicalTypes.ProposalRecord memory beforeVote = proposals.getProposal(proposalId);

        vm.expectEmit(true, true, false, true, address(proposals));
        emit ProposalVoteCast(proposalId, address(this), true, yesWeight);
        proposals.castSignalVote(proposalId, true, yesWeight);

        vm.expectEmit(true, true, false, true, address(proposals));
        emit ProposalVoteCast(proposalId, voter, false, noWeight);
        vm.prank(voter);
        proposals.castSignalVote(proposalId, false, noWeight);

        CanonicalTypes.ProposalRecord memory proposal = proposals.getProposal(proposalId);
        assertEq(proposal.proposalId, beforeVote.proposalId);
        assertEq(proposal.targetRecordId, beforeVote.targetRecordId);
        assertEq(proposal.manifestHash, beforeVote.manifestHash);
        assertEq(proposal.proposer, beforeVote.proposer);
        assertEq(proposal.createdAt, beforeVote.createdAt);
        assertEq(proposal.votingStartsAt, beforeVote.votingStartsAt);
        assertEq(proposal.votingEndsAt, beforeVote.votingEndsAt);
        assertEq(proposal.yesVotes, uint256(yesWeight));
        assertEq(proposal.noVotes, uint256(noWeight));
        assertEq(uint256(proposal.status), uint256(CanonicalTypes.CanonStatus.Proposed));
        assertTrue(proposals.hasVoted(proposalId, address(this)));
        assertTrue(proposals.hasVoted(proposalId, voter));

        vm.prank(voter);
        vm.expectRevert(
            abi.encodeWithSelector(
                GovernanceProposalRegistry.AlreadyVoted.selector, proposalId, voter
            )
        );
        proposals.castSignalVote(proposalId, true, 1);
    }

    function _registerUniverseRoot(string memory label) internal returns (bytes32) {
        return universe.registerUniverseRoot(
            keccak256(abi.encodePacked(label, "-manifest")),
            string.concat("ipfs://", label),
            1,
            1,
            keccak256(abi.encodePacked(label, "-salt"))
        );
    }

    function _createTitle(
        address owner,
        bool transferable,
        string memory label
    )
        internal
        returns (bytes32)
    {
        return titles.createTitle(
            CanonicalTypes.TitleKind.LandDeed,
            keccak256(abi.encodePacked(label, "-definition")),
            keccak256(abi.encodePacked(label, "-location")),
            owner,
            keccak256(abi.encodePacked(label, "-manifest")),
            transferable,
            keccak256(abi.encodePacked(label, "-salt"))
        );
    }

    function _assertDefinition(
        bytes32 definitionId,
        CanonicalTypes.ContentKind expectedKind,
        bytes32 expectedScopeId,
        bytes32 expectedManifestHash
    )
        internal
        view
    {
        CanonicalTypes.CanonRecord memory record = definitions.getCanonRecord(definitionId);
        assertEq(uint256(record.kind), uint256(expectedKind));
        assertEq(record.parentId, expectedScopeId);
        assertEq(record.manifestHash, expectedManifestHash);
        assertEq(uint256(record.status), uint256(CanonicalTypes.CanonStatus.Approved));
    }

    function _registerTypedDefinitionAndAssert(
        CanonicalTypes.ContentKind kind,
        bytes32 scopeId,
        bytes32 manifestHash,
        string memory contentUri,
        bytes32 salt
    )
        internal
    {
        bytes32 expectedDefinitionId =
            definitions.computeRecordId(kind, scopeId, manifestHash, address(this), salt);
        vm.expectEmit(true, true, true, true, address(definitions));
        emit CanonRecordRegistered(
            expectedDefinitionId,
            kind,
            scopeId,
            manifestHash,
            contentUri,
            1,
            1,
            address(this)
        );
        vm.expectEmit(true, true, true, true, address(definitions));
        emit DefinitionRegistered(expectedDefinitionId, kind, scopeId);

        bytes32 definitionId;
        if (kind == CanonicalTypes.ContentKind.SpeciesDefinition) {
            definitionId =
                definitions.registerSpeciesDefinition(scopeId, manifestHash, contentUri, 1, 1, salt);
        } else if (kind == CanonicalTypes.ContentKind.ClassDefinition) {
            definitionId =
                definitions.registerClassDefinition(scopeId, manifestHash, contentUri, 1, 1, salt);
        } else if (kind == CanonicalTypes.ContentKind.ItemDefinition) {
            definitionId =
                definitions.registerItemDefinition(scopeId, manifestHash, contentUri, 1, 1, salt);
        } else {
            definitionId = definitions.registerLawRuleset(scopeId, manifestHash, contentUri, 1, 1, salt);
        }

        CanonicalTypes.CanonRecord memory record = definitions.getCanonRecord(definitionId);
        assertEq(definitionId, expectedDefinitionId);
        assertTrue(definitions.recordExists(definitionId));
        assertEq(record.recordId, expectedDefinitionId);
        assertEq(uint256(record.kind), uint256(kind));
        assertEq(record.parentId, scopeId);
        assertEq(record.manifestHash, manifestHash);
        assertEq(keccak256(bytes(record.contentUri)), keccak256(bytes(contentUri)));
        assertEq(record.schemaVersion, 1);
        assertEq(record.rulesetVersion, 1);
        assertEq(uint256(record.status), uint256(CanonicalTypes.CanonStatus.Approved));
        assertEq(record.supersedes, bytes32(0));
        assertEq(record.creator, address(this));
        assertEq(record.createdAt, uint64(block.timestamp));
        assertEq(record.activatedAt, 0);
    }

    function _assertCanonRecord(
        bytes32 recordId,
        CanonicalTypes.ContentKind expectedKind,
        bytes32 expectedParentId
    )
        internal
        view
    {
        CanonicalTypes.CanonRecord memory record = universe.getCanonRecord(recordId);
        assertEq(uint256(record.kind), uint256(expectedKind));
        assertEq(record.parentId, expectedParentId);
        assertEq(record.creator, address(this));
        assertEq(uint256(record.status), uint256(CanonicalTypes.CanonStatus.Approved));
    }

    function _registerHierarchyRecord(
        CanonicalTypes.ContentKind kind,
        bytes32 parentId,
        bytes32 manifestHash,
        string memory contentUri,
        bytes32 salt
    )
        internal
        returns (bytes32 recordId)
    {
        bytes32 expectedRecordId =
            universe.computeRecordId(kind, parentId, manifestHash, address(this), salt);
        _expectCanonRecordRegistered(expectedRecordId, kind, parentId, manifestHash, contentUri);

        if (kind == CanonicalTypes.ContentKind.UniverseRoot) {
            recordId = universe.registerUniverseRoot(manifestHash, contentUri, 1, 1, salt);
        } else if (kind == CanonicalTypes.ContentKind.Sector) {
            recordId = universe.registerSector(parentId, manifestHash, contentUri, 1, 1, salt);
        } else if (kind == CanonicalTypes.ContentKind.World) {
            recordId = universe.registerWorld(parentId, manifestHash, contentUri, 1, 1, salt);
        } else if (kind == CanonicalTypes.ContentKind.Region) {
            recordId = universe.registerRegion(parentId, manifestHash, contentUri, 1, 1, salt);
        } else {
            recordId = universe.registerZone(parentId, manifestHash, contentUri, 1, 1, salt);
        }

        assertEq(recordId, expectedRecordId);
        _assertCanonRecord(recordId, kind, parentId);
        _assertCanonRecordMetadata(recordId, manifestHash, contentUri);
    }

    function _expectCanonRecordRegistered(
        bytes32 recordId,
        CanonicalTypes.ContentKind expectedKind,
        bytes32 expectedParentId,
        bytes32 expectedManifestHash,
        string memory expectedContentUri
    )
        internal
    {
        vm.expectEmit(true, true, true, true, address(universe));
        emit CanonRecordRegistered(
            recordId,
            expectedKind,
            expectedParentId,
            expectedManifestHash,
            expectedContentUri,
            1,
            1,
            address(this)
        );
    }

    function _assertCanonRecordMetadata(
        bytes32 recordId,
        bytes32 expectedManifestHash,
        string memory expectedContentUri
    )
        internal
        view
    {
        CanonicalTypes.CanonRecord memory record = universe.getCanonRecord(recordId);
        assertEq(record.manifestHash, expectedManifestHash);
        assertEq(keccak256(bytes(record.contentUri)), keccak256(bytes(expectedContentUri)));
        assertEq(record.schemaVersion, 1);
        assertEq(record.rulesetVersion, 1);
        assertEq(record.supersedes, bytes32(0));
        assertEq(record.activatedAt, 0);
    }

    function _nonZeroHash(bytes32 value, string memory label) internal pure returns (bytes32) {
        return value == bytes32(0) ? keccak256(abi.encodePacked(label)) : value;
    }

    function _differentHash(
        bytes32 candidate,
        bytes32 existing,
        string memory label
    )
        internal
        pure
        returns (bytes32)
    {
        bytes32 value = _nonZeroHash(candidate, label);
        return value == existing ? keccak256(abi.encodePacked(label, existing)) : value;
    }

    function _differentAddress(
        address candidate,
        address existing,
        address fallbackAddress
    )
        internal
        pure
        returns (address)
    {
        if (candidate != address(0) && candidate != existing) return candidate;
        if (fallbackAddress != address(0) && fallbackAddress != existing) return fallbackAddress;
        return address(0xD1FF);
    }

    function _missingRecordId(
        bytes32 seed,
        bytes32 firstRegisteredId,
        bytes32 secondRegisteredId
    )
        internal
        pure
        returns (bytes32)
    {
        bytes32 candidate = seed;
        if (candidate == firstRegisteredId || candidate == secondRegisteredId) {
            candidate = keccak256(abi.encodePacked(seed, "alternate"));
        }
        if (candidate == firstRegisteredId || candidate == secondRegisteredId) {
            candidate = keccak256(abi.encodePacked(seed, "fallback"));
        }
        return candidate;
    }

    function _assertCanonRecordUnchanged(
        CanonicalTypes.CanonRecord memory expected,
        CanonicalTypes.CanonRecord memory actual
    )
        internal
        pure
    {
        assertEq(actual.recordId, expected.recordId);
        assertEq(uint256(actual.kind), uint256(expected.kind));
        assertEq(actual.parentId, expected.parentId);
        assertEq(actual.manifestHash, expected.manifestHash);
        assertEq(actual.contentUri, expected.contentUri);
        assertEq(actual.schemaVersion, expected.schemaVersion);
        assertEq(actual.rulesetVersion, expected.rulesetVersion);
        assertEq(uint256(actual.status), uint256(expected.status));
        assertEq(actual.supersedes, expected.supersedes);
        assertEq(actual.creator, expected.creator);
        assertEq(actual.createdAt, expected.createdAt);
        assertEq(actual.activatedAt, expected.activatedAt);
    }

    function _assertTitleRecordUnchanged(
        CanonicalTypes.TitleRecord memory expected,
        CanonicalTypes.TitleRecord memory actual
    )
        internal
        pure
    {
        assertEq(actual.titleId, expected.titleId);
        assertEq(uint256(actual.kind), uint256(expected.kind));
        assertEq(actual.definitionId, expected.definitionId);
        assertEq(actual.locationId, expected.locationId);
        assertEq(actual.owner, expected.owner);
        assertEq(actual.manifestHash, expected.manifestHash);
        assertEq(actual.transferable, expected.transferable);
        assertEq(actual.atRisk, expected.atRisk);
        assertEq(actual.active, expected.active);
        assertEq(actual.createdAt, expected.createdAt);
        assertEq(actual.updatedAt, expected.updatedAt);
    }

    function _assertProposalRecordUnchanged(
        CanonicalTypes.ProposalRecord memory expected,
        CanonicalTypes.ProposalRecord memory actual
    )
        internal
        pure
    {
        assertEq(actual.proposalId, expected.proposalId);
        assertEq(actual.targetRecordId, expected.targetRecordId);
        assertEq(actual.manifestHash, expected.manifestHash);
        assertEq(actual.proposer, expected.proposer);
        assertEq(actual.createdAt, expected.createdAt);
        assertEq(actual.votingStartsAt, expected.votingStartsAt);
        assertEq(actual.votingEndsAt, expected.votingEndsAt);
        assertEq(actual.yesVotes, expected.yesVotes);
        assertEq(actual.noVotes, expected.noVotes);
        assertEq(uint256(actual.status), uint256(expected.status));
    }

    function _usableVoter(address voter) internal view returns (address) {
        if (voter == address(0) || voter == address(this)) return ALICE;
        return voter;
    }

    function _usableAuthority(address candidate, address fallbackAuthority)
        internal
        view
        returns (address)
    {
        if (candidate == address(0) || candidate == address(this)) return fallbackAuthority;
        return candidate;
    }
}
