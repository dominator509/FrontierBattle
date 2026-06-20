#!/usr/bin/env python3
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]

required = [
    "PHASE_07_ROADMAP.md",
    "PHASE_07_VALIDATION_REPORT.md",
    "BLOCKCHAIN_WORLD_PROTOCOL.md",
    "SMART_CONTRACT_SPEC.md",
    "ON_CHAIN_DATA_SCHEMA.md",
    "content/schemas/on_chain_record_phase07.schema.json",
    "content/blockchain-fixtures/dev_on_chain_record_phase07.json",
    "tools/schema/phase21_schema_fixture_matrix_20260608.ts",
    "chain/contracts/src/UniverseAccess.sol",
    "chain/contracts/src/CanonicalTypes.sol",
    "chain/contracts/src/CanonManifestRegistry.sol",
    "chain/contracts/src/DefinitionRegistry.sol",
    "chain/contracts/src/TitleRegistry.sol",
    "chain/contracts/src/SettlementRegistry.sol",
    "chain/contracts/src/UniverseRegistry.sol",
    "chain/contracts/src/GovernanceProposalRegistry.sol",
    "tools/contracts/phase21_contract_deployment_evidence_audit_cli_20260607.ts",
    "tools/contracts/phase21_contract_access_control_review_cli_20260608.ts",
]

missing = [path for path in required if not (ROOT / path).exists()]
assert not missing, f"Missing Phase 07 artifacts: {missing}"

canonical_types = (ROOT / "chain/contracts/src/CanonicalTypes.sol").read_text(encoding="utf-8")
for term in ["UniverseRoot", "Zone", "LawRuleset", "TitleKind", "GovernanceConfig", "SettlementKind", "BalanceDelta", "SettlementRecord"]:
    assert term in canonical_types, f"CanonicalTypes missing {term}"

canon_registry = (ROOT / "chain/contracts/src/CanonManifestRegistry.sol").read_text(encoding="utf-8")
for term in ["CanonRecordRegistered", "CanonRecordStatusChanged", "CanonRecordSuperseded"]:
    assert term in canon_registry, f"CanonManifestRegistry missing append-only event {term}"

title_registry = (ROOT / "chain/contracts/src/TitleRegistry.sol").read_text(encoding="utf-8")
assert "not a final ERC-721/ERC-1155 implementation" in title_registry
for term in [
    "settlementOperator",
    "settleTitleTransfer",
    "TitleSettlementTransferred",
    "_validateSettlementBackedTransfer",
    "SettlementNotTitleTransfer",
    "SettlementParticipantMissing",
]:
    assert term in title_registry, f"TitleRegistry missing settlement transfer term {term}"

settlement_registry = (ROOT / "chain/contracts/src/SettlementRegistry.sol").read_text(encoding="utf-8")
for term in [
    "SettlementRecorded",
    "EconomyBalanceChanged",
    "FinalBalanceRootMismatch",
    "SessionAlreadySettled",
    "EmptyEvidenceUri",
    "bytes(input.evidenceUri).length == 0",
]:
    assert term in settlement_registry, f"SettlementRegistry missing settlement/economy term {term}"

registry_invariant = (ROOT / "chain/contracts/test/RegistryInvariant.t.sol").read_text(encoding="utf-8")
for term in [
    "SettlementRegistryInvariantHandler",
    "SettlementRegistryInvariantTest",
    "invariant_settlementRecordsRemainSelfConsistent",
    "invariant_settlementBalancesMatchHandlerModel",
    "invariant_titleTimestampsRemainMonotonicAndModelBound",
    "assertGe(title.updatedAt, title.createdAt)",
    "assertEq(title.createdAt, handler.expectedCreatedAt(titleId))",
    "assertEq(title.updatedAt, handler.expectedUpdatedAt(titleId))",
    "recordNonTitleSettlement",
    "recordTitleTransferMissingParticipant",
    "invalidKindSettlementTransfer",
    "missingParticipantSettlementTransfer",
    "invalidSettlementEvidenceMutationSuccesses",
    "assertEq(handler.invalidSettlementEvidenceMutationSuccesses(), 0)",
    "_titleTransferSettlement",
    "titleLastSettlementPreviousOwner",
    "titleLastSettlementNextOwner",
    "CanonicalTypes.SettlementKind.TitleTransfer",
    "assertEq(settlement.sessionId, handler.expectedSessionId(settlementId))",
    "assertEq(settlement.validator, handler.expectedSettlementValidator(settlementId))",
    "assertEq(settlement.recordedAt, handler.expectedRecordedAt(settlementId))",
    "assertEq(settlement.finalBalanceRoot, handler.expectedFinalBalanceRoot(settlementId))",
    "assertTrue(handler.expectedSessionSettled(settlement.sessionId))",
    "handler.expectedParticipant(",
    "handler.titleLastSettlementNextOwner(titleId)",
    "settlements.isSettlementParticipant(",
    "assertEq(title.owner, handler.titleLastSettlementNextOwner(titleId))",
    "adversaryDuplicateSession",
    "adversaryEmptyParticipantSettlement",
    "adversaryDuplicateParticipantSettlement",
    "adversaryZeroParticipantSettlement",
    "invalidParticipantMutationSuccesses",
    "assertEq(handler.invalidParticipantMutationSuccesses(), 0)",
    "adversaryDuplicateSettlementReplay",
    "duplicateSettlementReplayMutationSuccesses",
    "assertEq(handler.duplicateSettlementReplayMutationSuccesses(), 0)",
    "SettlementTitleIntegrationInvariantHandler.adversaryDuplicateSettlementReplay.selector",
    "SettlementTitleIntegrationInvariantHandler.adversaryEmptyParticipantSettlement.selector",
    "SettlementTitleIntegrationInvariantHandler.adversaryDuplicateParticipantSettlement.selector",
    "SettlementTitleIntegrationInvariantHandler.adversaryZeroParticipantSettlement.selector",
    "expectedSessionSettled",
    "GovernanceProposalRegistryInvariantHandler",
    "GovernanceProposalRegistryInvariantTest",
    "adversaryCastDuplicateVote",
    "adversaryCastBeforeWindow",
    "adversaryCastAfterWindow",
    "voteMissingProposal",
    "setMissingProposalStatus",
    "missingProposalMutationSuccesses",
    "assertEq(handler.missingProposalMutationSuccesses(), 0)",
    "adversaryCreateWhilePaused",
    "proposals.setPaused(true)",
]:
    assert term in registry_invariant, f"RegistryInvariant missing settlement invariant term {term}"

settlement_tests = (ROOT / "chain/contracts/test/SettlementRegistry.t.sol").read_text(encoding="utf-8")
for term in [
    "testFuzzComputeSettlementIdIsDeterministicAndInputScoped",
    "CanonicalTypes.SettlementKind otherKind",
    "changedInput.kind = otherKind",
    "changedInput.sessionId = otherSessionId",
    "changedInput.commandLogHash = otherCommandLogHash",
    "changedInput.replayHash = otherReplayHash",
    "changedInput.resultHash = otherResultHash",
    "changedInput.rewardRoot = otherRewardRoot",
    "changedInput.finalBalanceRoot = otherFinalBalanceRoot",
    "changedInput.validatorEvidenceHash = otherValidatorEvidenceHash",
    "changedInput.salt = otherSalt",
    "assertTrue(first != differentKind)",
    "assertTrue(first != differentSession)",
    "assertTrue(first != differentCommandLog)",
    "assertTrue(first != differentReplay)",
    "assertTrue(first != differentResult)",
    "assertTrue(first != differentReward)",
    "assertTrue(first != differentFinalBalanceRoot)",
    "assertTrue(first != differentValidatorEvidence)",
    "assertTrue(first != differentSalt)",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing settlement-id input-scoping property term {term}"

for term in [
    "testFuzzComputeNextBalanceRootIsDeterministicAndInputScoped",
    "settlements.computeNextBalanceRoot(previousRoot, account, assetId, finalBalance)",
    "settlements.computeNextBalanceRoot(otherPreviousRoot, account, assetId, finalBalance)",
    "settlements.computeNextBalanceRoot(previousRoot, otherAccount, assetId, finalBalance)",
    "settlements.computeNextBalanceRoot(previousRoot, account, otherAssetId, finalBalance)",
    "settlements.computeNextBalanceRoot(previousRoot, account, assetId, otherFinalBalance)",
    "assertTrue(first != differentPrevious)",
    "assertTrue(first != differentAccount)",
    "assertTrue(first != differentAsset)",
    "assertTrue(first != differentFinalBalance)",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing balance-root input-scoping property term {term}"

for term in [
    "testFuzzDuplicateSettlementReplayDoesNotMutateSettlementState",
    "SettlementAlreadyExists",
    "SessionAlreadySettled",
    "_assertSettlementRecordUnchanged",
    "assertFalse(settlements.settlementExists(replaySettlementId))",
    "assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing duplicate replay atomicity term {term}"

for term in [
    "testFuzzInvalidSettlementAuthorizationDoesNotMutateSettlementState",
    "UNAPPROVED_VALIDATOR",
    "NotValidatorOrGovernance",
    "ValidatorNotApproved",
    "assertFalse(settlements.sessionSettled(badInput.sessionId))",
    "assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing authorization atomicity term {term}"

for term in [
    "testFuzzInvalidSettlementInputDoesNotMutateSettlementState",
    "SettlementKind.Unknown",
    "EmptySettlementField",
    "EmptyEvidenceUri",
    "BalanceDeltaRequired",
    'badInput.evidenceUri = ""',
    "assertFalse(settlements.sessionSettled(badInput.sessionId))",
    "assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing invalid-input atomicity term {term}"

for term in [
    "testFuzzInvalidParticipantSetDoesNotMutateSettlementState",
    "ParticipantRequired",
    "DuplicateParticipant",
    "ZeroParticipant",
    "assertFalse(settlements.isSettlementParticipant(badSettlementId, ALICE))",
    "assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing participant atomicity term {term}"

for term in [
    "testFuzzInvalidBalanceDeltaDoesNotMutateSettlementState",
    "BalanceDeltaAccountZero",
    "BalanceDeltaAssetMissing",
    "BalanceDeltaReasonMissing",
    "ZeroBalanceDelta",
    "BalanceDeltaParticipantMissing",
    "UNAPPROVED_VALIDATOR",
    "assertFalse(settlements.isSettlementParticipant(badSettlementId, ALICE))",
    "assertEq(settlements.balanceOf(UNAPPROVED_VALIDATOR, CREDIT_ASSET), 0)",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing invalid-delta atomicity term {term}"

for term in [
    "testFuzzBalanceDeltaUnderflowDoesNotMutateSettlementState",
    "BalanceDeltaUnderflow",
    "attemptedDebit",
    "assertFalse(settlements.settlementExists(badSettlementId))",
    "assertFalse(settlements.sessionSettled(badInput.sessionId))",
    "assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)",
    "_assertSettlementRecordUnchanged",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing underflow atomicity term {term}"

for term in [
    "testFuzzPausedSettlementDoesNotMutateSettlementState",
    "UniverseAccess.Paused.selector",
    "settlements.setPaused(true)",
    "assertTrue(settlements.paused())",
    "assertFalse(settlements.settlementExists(pausedSettlementId))",
    "assertFalse(settlements.sessionSettled(pausedInput.sessionId))",
    "assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), startingCredit)",
    "_assertSettlementRecordUnchanged",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing pause atomicity term {term}"

for term in [
    "testFuzzInvalidSettlementAuthorityMutationDoesNotMutateState",
    "setValidator",
    "setSettlementOperator",
    "validators(VALIDATOR)",
    "validators(UNAPPROVED_VALIDATOR)",
    "settlementOperator()",
    "NotGovernance",
    "ZeroAddress",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing settlement-authority atomicity term {term}"

for term in [
    "testFuzzValidatorStatusEventsAndSettlementState",
    "ValidatorStatusChanged",
    "settlements.setValidator(approvedValidator, true)",
    "settlements.setValidator(VALIDATOR, false)",
    "assertTrue(settlements.validators(approvedValidator))",
    "assertFalse(settlements.validators(VALIDATOR))",
    "NotValidatorOrGovernance.selector, VALIDATOR",
    "vm.prank(approvedValidator)",
    "approvedInput.validator = approvedValidator",
    "assertEq(approvedRecord.validator, approvedValidator)",
    "_assertSettlementRecordUnchanged(beforeRecord, settlements.getSettlement(settlementId))",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing validator-status event/state property term {term}"

for term in [
    "testFuzzSettlementOperatorRotationEmitsAndPreservesRecords",
    "SettlementOperatorUpdated",
    "titles.setSettlementOperator(nextOperator)",
    "assertEq(titles.settlementOperator(), nextOperator)",
    "TitleRegistry.NotSettlementOperatorOrGovernance.selector",
    "vm.prank(nextOperator)",
    "TitleSettlementTransferred",
    "assertEq(titleAfter.owner, nextOwner)",
    "assertGt(titleAfter.updatedAt, titleBefore.updatedAt)",
    "_assertSettlementRecordUnchanged(settlementBefore, nextSettlements.getSettlement(settlementId))",
    "_assertTitleIdentityUnchanged(titleBefore, titles.getTitle(titleId))",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing settlement-operator event/state property term {term}"

for term in [
    "testFuzzTitleSettlementTransferEmitsAndPreservesIdentity",
    "TitleSettlementTransferred",
    '"title-settlement-event"',
    "assertGt(afterRecord.updatedAt, beforeRecord.updatedAt)",
    "_assertSettlementRecordUnchanged(settlementBefore, settlementAfter)",
    "assertEq(settlements.balanceOf(ALICE, CREDIT_ASSET), credit)",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing positive title settlement property term {term}"

for term in [
    "testFuzzInvalidTitleSettlementTransferDoesNotMutateTitleState",
    "NotSettlementOperatorOrGovernance",
    "NotTransferable",
    "ZeroAddress",
    "EmptySettlementId",
    "SettlementNotTitleTransfer",
    "SettlementParticipantMissing",
    "assertEq(afterRecord.owner, beforeRecord.owner)",
    "assertEq(afterRecord.updatedAt, beforeRecord.updatedAt)",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing title-transfer atomicity term {term}"

for term in [
    "testFuzzPausedTitleSettlementTransferDoesNotMutateTitleState",
    "titles.setPaused(true)",
    "UniverseAccess.Paused.selector",
    "assertTrue(titles.paused())",
    "assertEq(afterRecord.owner, beforeRecord.owner)",
    "assertEq(afterRecord.atRisk, beforeRecord.atRisk)",
    "assertEq(afterRecord.updatedAt, beforeRecord.updatedAt)",
]:
    assert term in settlement_tests, f"SettlementRegistry tests missing paused title-transfer atomicity term {term}"

registry_lifecycle_tests = (ROOT / "chain/contracts/test/RegistryLifecycle.t.sol").read_text(encoding="utf-8")
for term in [
    "testFuzzInvalidAccessControlMutationDoesNotMutateAuthority",
    "transferGovernance",
    "setGuardian",
    "setPaused",
    "ZeroAddress",
    "NotGuardianOrGovernance",
    "assertEq(universe.governance(), beforeGovernance)",
    "assertEq(universe.guardian(), beforeGuardian)",
    "assertEq(universe.paused(), beforePaused)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing access-control atomicity term {term}"

for term in [
    "testFuzzAccessControlAuthorityEventsAndState",
    "GovernanceTransferred",
    "GuardianUpdated",
    "PauseStatusChanged",
    "universe.setGuardian(nextGuardian)",
    "universe.setPaused(true)",
    "universe.setPaused(false)",
    "universe.transferGovernance(nextGovernance)",
    "vm.expectRevert(UniverseAccess.NotGovernance.selector)",
    "vm.prank(nextGovernance)",
    "assertEq(universe.governance(), nextGovernance)",
    "assertEq(universe.guardian(), initialGuardian)",
    "assertFalse(universe.paused())",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing access-control event/state property term {term}"

for term in [
    "testFuzzDirectTitleTransferEmitsAndPreservesIdentity",
    "TitleTransferred",
    "vm.expectEmit(true, true, true, true, address(titles))",
    "titles.transferTitle(titleId, nextOwner)",
    "assertEq(afterRecord.owner, nextOwner)",
    "assertEq(afterRecord.titleId, beforeRecord.titleId)",
    "assertEq(afterRecord.manifestHash, beforeRecord.manifestHash)",
    "assertGt(afterRecord.updatedAt, beforeRecord.updatedAt)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing direct title-transfer property term {term}"

for term in [
    "testFuzzInvalidDirectTitleTransferDoesNotMutateTitleState",
    "NotTitleOwner",
    "NotTransferable",
    "ZeroAddress",
    "Paused",
    "_assertTitleRecordUnchanged(beforeRecord, afterRecord)",
    "assertEq(actual.owner, expected.owner)",
    "assertEq(actual.updatedAt, expected.updatedAt)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing direct title-transfer atomicity term {term}"

for term in [
    "testFuzzTitleMetadataWritesEmitAndPreserveIdentity",
    "TitleRiskStatusChanged",
    "TitleLocationUpdated",
    "vm.expectEmit(true, false, false, true, address(titles))",
    "vm.expectEmit(true, true, false, true, address(titles))",
    "titles.setTitleRisk(titleId, true)",
    "titles.setTitleLocation(titleId, nextLocation)",
    "assertEq(riskRecord.locationId, beforeRecord.locationId)",
    "assertEq(locationRecord.locationId, nextLocation)",
    "assertEq(locationRecord.owner, beforeRecord.owner)",
    "assertGt(locationRecord.updatedAt, riskRecord.updatedAt)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing title-metadata property term {term}"

for term in [
    "testFuzzInvalidTitleMetadataMutationDoesNotMutateTitleState",
    "setTitleRisk",
    "setTitleLocation",
    "NotGovernance",
    "TitleNotFound",
    "_assertTitleRecordUnchanged(beforeRecord, afterRecord)",
    "assertEq(actual.locationId, expected.locationId)",
    "assertEq(actual.atRisk, expected.atRisk)",
    "assertEq(actual.updatedAt, expected.updatedAt)",
    "assertFalse(titles.titleExists(targetTitleId))",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing title-metadata atomicity term {term}"

for term in [
    "testFuzzTitleCreationEmitsAndPersistsRecord",
    "TitleCreated",
    "vm.expectEmit(true, true, true, true, address(titles))",
    "keccak256(abi.encode(kind, definitionId, locationId, owner, manifestHash, salt))",
    "assertEq(titleId, expectedTitleId)",
    "assertTrue(titles.titleExists(titleId))",
    "assertEq(createdRecord.owner, owner)",
    "assertEq(createdRecord.manifestHash, manifestHash)",
    "assertFalse(createdRecord.atRisk)",
    "assertTrue(createdRecord.active)",
    "assertEq(createdRecord.updatedAt, createdRecord.createdAt)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing title-creation property term {term}"

for term in [
    "testFuzzTitleIdIsDeterministicAndInputScoped",
    "CanonicalTypes.TitleKind otherKind",
    "_differentHash(otherDefinitionId, definitionId, \"title-id-other-definition\")",
    "_differentHash(otherLocationId, locationId, \"title-id-other-location\")",
    "_differentAddress(_usableAuthority(otherOwnerCandidate, BOB), owner, BOB)",
    "_differentHash(otherManifestHash, manifestHash, \"title-id-other-manifest\")",
    "_differentHash(otherSalt, salt, \"title-id-other-salt\")",
    "assertEq(expectedTitleId, expectedTitleIdRepeat)",
    "assertTrue(titleId != differentKind)",
    "assertTrue(titleId != differentDefinition)",
    "assertTrue(titleId != differentLocation)",
    "assertTrue(titleId != differentOwner)",
    "assertTrue(titleId != differentManifest)",
    "assertTrue(titleId != differentSalt)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing title-id input-scoping property term {term}"

for term in [
    "testFuzzInvalidTitleCreationDoesNotMutateTitleExistence",
    "TitleAlreadyExists",
    "TitleNotFound",
    "EmptyManifestHash",
    "InvalidTitleKind",
    "TitleKind.Unknown",
    "assertFalse(titles.titleExists(expectedTitleId))",
    "_assertTitleRecordUnchanged(beforeRecord, afterRecord)",
    "assertEq(actual.owner, expected.owner)",
    "assertEq(actual.updatedAt, expected.updatedAt)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing title-creation atomicity term {term}"

for term in [
    "testFuzzCanonLifecycleEmitsAndPreservesRecords",
    "CanonRecordRegistered",
    "CanonRecordStatusChanged",
    "CanonRecordSuperseded",
    "universe.computeRecordId(kind, parentId, previousManifestHash, creator, previousSalt)",
    "universe.registerCanonRecord(",
    "universe.setCanonStatus(previousId, CanonicalTypes.CanonStatus.Active, activatedAt)",
    "universe.supersedeCanonRecord(previousId, replacementId)",
    "assertEq(uint256(activeRecord.status), uint256(CanonicalTypes.CanonStatus.Active))",
    "assertEq(activeRecord.activatedAt, activatedAt)",
    "_assertCanonRecordUnchanged(replacementBefore, universe.getCanonRecord(replacementId))",
    "assertEq(uint256(supersededRecord.status), uint256(CanonicalTypes.CanonStatus.Superseded))",
    "assertEq(replacementAfter.supersedes, previousId)",
    "assertEq(replacementAfter.createdAt, replacementBefore.createdAt)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing canon lifecycle property term {term}"

for term in [
    "testFuzzInvalidCanonMutationDoesNotMutateRecords",
    "RecordNotFound",
    "InvalidSupersession",
    "NotGovernance",
    "_assertCanonRecordUnchanged",
    "assertFalse(universe.recordExists(missingId))",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing canon mutation atomicity term {term}"

for term in [
    "testFuzzDefinitionRegistrationEmitsAndPersistsCanonRecord",
    "CanonRecordRegistered",
    "DefinitionRegistered",
    "definitions.computeRecordId(kind, scopeId, manifestHash, creator, salt)",
    "vm.expectEmit(true, true, true, true, address(definitions))",
    "definitions.registerDefinition(",
    "assertEq(definitionId, expectedDefinitionId)",
    "assertTrue(definitions.recordExists(definitionId))",
    "assertEq(record.parentId, scopeId)",
    "assertEq(record.manifestHash, manifestHash)",
    "assertEq(keccak256(bytes(record.contentUri)), keccak256(bytes(contentUri)))",
    "assertEq(uint256(record.status), uint256(CanonicalTypes.CanonStatus.Approved))",
    "assertEq(record.creator, creator)",
    "assertEq(record.activatedAt, 0)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing definition registration property term {term}"

for term in [
    "testTypedDefinitionRegistrationsPreserveKindAndScope",
    "_registerTypedDefinitionAndAssert(",
    "definitions.registerSpeciesDefinition(scopeId, manifestHash, contentUri, 1, 1, salt)",
    "definitions.registerClassDefinition(scopeId, manifestHash, contentUri, 1, 1, salt)",
    "definitions.registerItemDefinition(scopeId, manifestHash, contentUri, 1, 1, salt)",
    "definitions.registerLawRuleset(scopeId, manifestHash, contentUri, 1, 1, salt)",
    "definitions.computeRecordId(kind, scopeId, manifestHash, address(this), salt)",
    "emit CanonRecordRegistered(",
    "emit DefinitionRegistered(expectedDefinitionId, kind, scopeId)",
    "assertEq(definitionId, expectedDefinitionId)",
    "assertEq(keccak256(bytes(record.contentUri)), keccak256(bytes(contentUri)))",
    "assertEq(record.schemaVersion, 1)",
    "assertEq(record.rulesetVersion, 1)",
    "assertEq(record.activatedAt, 0)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing typed definition wrapper event/metadata property term {term}"

for term in [
    "testFuzzInvalidDefinitionRegistrationDoesNotMutateRecords",
    "QuestDefinition",
    "EmptyManifestHash",
    "InvalidContentKind",
    "ContentKind.Unknown",
    "RecordAlreadyExists",
    "Paused",
    "assertFalse(definitions.recordExists(expectedDefinitionId))",
    "_assertCanonRecordUnchanged(beforeRecord, definitions.getCanonRecord(expectedDefinitionId))",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing definition registration atomicity term {term}"

for term in [
    "testFuzzComputeRecordIdIsDeterministicAndInputScoped",
    "vm.assume(parentId != otherParentId)",
    "vm.assume(manifestHash != otherManifestHash)",
    "vm.assume(creator != otherCreator)",
    "vm.assume(salt != otherSalt)",
    "CanonicalTypes.ContentKind otherKind",
    "bytes32 differentKind = universe.computeRecordId(otherKind, parentId, manifestHash, creator, salt)",
    "bytes32 differentParent = universe.computeRecordId(kind, otherParentId, manifestHash, creator, salt)",
    "bytes32 differentManifest = universe.computeRecordId(kind, parentId, otherManifestHash, creator, salt)",
    "bytes32 differentCreator = universe.computeRecordId(kind, parentId, manifestHash, otherCreator, salt)",
    "bytes32 differentSalt =",
    "assertEq(first, second)",
    "assertTrue(first != differentKind)",
    "assertTrue(first != differentParent)",
    "assertTrue(first != differentManifest)",
    "assertTrue(first != differentCreator)",
    "assertTrue(first != differentSalt)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing computeRecordId input-scoping property term {term}"

for term in [
    "testFuzzUniverseHierarchyRegistrationsPreserveTypedParents",
    "_registerHierarchyRecord(",
    "bytes32 expectedRecordId =",
    "universe.computeRecordId(kind, parentId, manifestHash, address(this), salt)",
    "emit CanonRecordRegistered(",
    "assertEq(recordId, expectedRecordId)",
    "_assertCanonRecord(recordId, kind, parentId)",
    "_assertCanonRecordMetadata(recordId, manifestHash, contentUri)",
    "universe.registerUniverseRoot(manifestHash, contentUri, 1, 1, salt)",
    "universe.registerZone(parentId, manifestHash, contentUri, 1, 1, salt)",
    "assertEq(record.schemaVersion, 1)",
    "assertEq(record.rulesetVersion, 1)",
    "assertEq(record.activatedAt, 0)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing universe hierarchy event/metadata property term {term}"

for term in [
    "testFuzzProposalCreationEmitsAndPersistsInitialState",
    "ProposalCreated",
    "proposals.createProposal(",
    "keccak256(abi.encode(targetRecordId, manifestHash, proposer, salt))",
    "vm.expectEmit(true, true, true, true, address(proposals))",
    "emit ProposalCreated(",
    "assertEq(proposalId, expectedProposalId)",
    "assertTrue(proposals.proposalExists(proposalId))",
    "assertFalse(proposals.hasVoted(proposalId, proposer))",
    "assertEq(proposal.proposer, proposer)",
    "assertEq(proposal.votingStartsAt, votingStartsAt)",
    "assertEq(proposal.votingEndsAt, votingEndsAt)",
    "assertEq(proposal.yesVotes, 0)",
    "assertEq(proposal.noVotes, 0)",
    "assertEq(uint256(proposal.status), uint256(CanonicalTypes.CanonStatus.Proposed))",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing proposal creation event/state property term {term}"

for term in [
    "testFuzzProposalIdIsDeterministicAndInputScoped",
    "_differentHash(otherTargetRecordId, targetRecordId, \"proposal-id-other-target\")",
    "_differentHash(otherManifestHash, manifestHash, \"proposal-id-other-manifest\")",
    "_differentAddress(_usableAuthority(otherProposerCandidate, ALICE), address(this), ALICE)",
    "_differentHash(otherSalt, salt, \"proposal-id-other-salt\")",
    "assertEq(expectedProposalId, expectedProposalIdRepeat)",
    "assertTrue(proposalId != differentTarget)",
    "assertTrue(proposalId != differentManifest)",
    "assertTrue(proposalId != differentSalt)",
    "assertTrue(proposalId != differentProposer)",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing proposal-id input-scoping property term {term}"

for term in [
    "testFuzzProposalStatusChangeEmitsAndPreservesProposalFields",
    "ProposalStatusChanged",
    "proposals.setProposalStatus(proposalId, nextStatus)",
    "vm.expectEmit(true, false, false, true, address(proposals))",
    "emit ProposalStatusChanged(proposalId, CanonicalTypes.CanonStatus.Proposed, nextStatus)",
    "CanonicalTypes.ProposalRecord memory beforeStatus = proposals.getProposal(proposalId)",
    "assertEq(afterStatus.targetRecordId, beforeStatus.targetRecordId)",
    "assertEq(afterStatus.manifestHash, beforeStatus.manifestHash)",
    "assertEq(afterStatus.proposer, beforeStatus.proposer)",
    "assertEq(afterStatus.votingStartsAt, beforeStatus.votingStartsAt)",
    "assertEq(afterStatus.votingEndsAt, beforeStatus.votingEndsAt)",
    "assertEq(afterStatus.yesVotes, beforeStatus.yesVotes)",
    "assertEq(afterStatus.noVotes, beforeStatus.noVotes)",
    "assertEq(uint256(afterStatus.status), uint256(nextStatus))",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing proposal status-change event/state property term {term}"

for term in [
    "testFuzzInvalidProposalMutationDoesNotMutateRecords",
    "ProposalAlreadyExists",
    "ProposalNotFound",
    "AlreadyVoted",
    "VotingClosed",
    "ZeroVoteWeight",
    "vm.warp(uint256(closesAt) + 1)",
    "proposals.setPaused(true)",
    "_assertProposalRecordUnchanged",
    "assertFalse(proposals.proposalExists(expectedProposalId))",
    "assertFalse(proposals.hasVoted(expectedProposalId, voter))",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing proposal mutation atomicity term {term}"

for term in [
    "testFuzzProposalSignalVotesAccumulateWithoutSettlingStatus",
    "ProposalVoteCast",
    "vm.expectEmit(true, true, false, true, address(proposals))",
    "emit ProposalVoteCast(proposalId, address(this), true, yesWeight)",
    "emit ProposalVoteCast(proposalId, voter, false, noWeight)",
    "CanonicalTypes.ProposalRecord memory beforeVote = proposals.getProposal(proposalId)",
    "assertEq(proposal.targetRecordId, beforeVote.targetRecordId)",
    "assertEq(proposal.manifestHash, beforeVote.manifestHash)",
    "assertEq(proposal.proposer, beforeVote.proposer)",
    "assertEq(proposal.votingStartsAt, beforeVote.votingStartsAt)",
    "assertEq(proposal.votingEndsAt, beforeVote.votingEndsAt)",
    "assertEq(uint256(proposal.status), uint256(CanonicalTypes.CanonStatus.Proposed))",
]:
    assert term in registry_lifecycle_tests, f"RegistryLifecycle tests missing proposal signal-vote event/state property term {term}"

deployment_evidence_audit = (ROOT / "tools/contracts/phase21_contract_deployment_evidence_audit_cli_20260607.ts").read_text(encoding="utf-8")
for term in [
    "phase21.contract_deployment_evidence_audit.v1",
    "non_canonical_contract_deployment_evidence_audit",
    "deployment_artifact_hash_bound_to_reports",
    "all_contracts_source_verified",
    "all_contracts_observed_post_deploy",
    "constructor_args_mismatch",
    "contract_deployment_evidence_audit_is_base_sepolia_testnet_evidence_only",
]:
    assert term in deployment_evidence_audit, f"contract deployment evidence audit missing term {term}"

access_control_review = (ROOT / "tools/contracts/phase21_contract_access_control_review_cli_20260608.ts").read_text(encoding="utf-8")
for term in [
    "phase21.contract_access_control_review.v1",
    "non_canonical_contract_access_control_review",
    "ready_for_external_access_control_review",
    "ALLOWED_UNPRIVILEGED_WRITE_SURFACES",
    "GovernanceProposalRegistry.sol:createProposal",
    "GovernanceProposalRegistry.sol:castSignalVote",
    "Phase13GovernanceProposalRegistry_20260521.sol:submitProposal",
    "TitleRegistry.sol:transferTitle",
    "onlyValidatorOrGovernance",
    "onlySettlementOperatorOrGovernance",
    "REQUIRED_CONTRACT_SOURCE_PATHS",
    "reviewedSourcePathCount",
    "expectedSourcePaths",
    "observedSourcePaths",
    "missingSourcePathWarnings",
    "unexpectedSourcePathWarnings",
    "all_required_contract_sources_observed",
    "all_required_contract_sources_hashed",
    "no_unexpected_contract_sources_detected",
    "required_contract_sources_missing",
    "unexpected_contract_sources_detected",
    "CanonicalTypes.sol",
    "Phase13GovernanceTypes_20260521.sol",
    "REQUIRED_MODIFIER_CASES",
    "REQUIRED_CONSTRUCTOR_CASES",
    "modifierCases",
    "constructorCases",
    "unreviewedModifierWarnings",
    "all_modifier_surfaces_explicitly_reviewed",
    "unexpected_unreviewed_modifier_surfaces_detected",
    "modifierSurfaceKey",
    "extractModifierDeclarations",
    "all_required_access_control_modifier_cases_evaluated",
    "all_required_access_control_constructor_cases_evaluated",
    "all_required_modifier_guards_present",
    "all_required_constructor_guards_present",
    "modifier_body_guard_present",
    "modifier_body_guard_missing",
    "constructor_guard_present",
    "constructor_guard_missing",
    "msg.sender != governance",
    "msg.sender != governance && msg.sender != guardian",
    "msg.sender != governance && !validators[msg.sender]",
    "validator == address(0) ? msg.sender : validator",
    "actualValidator != governance && !validators[actualValidator]",
    "msg.sender != governance && actualValidator != msg.sender",
    "msg.sender != governance && msg.sender != settlementOperator",
    "phase13_existing_proposal_modifier",
    "onlyExisting",
    "exists[proposalId]",
    "bootstrap_authority_constructor",
    "initialGovernance == address(0)",
    "governance = initialGovernance",
    "guardian = initialGuardian == address(0) ? initialGovernance : initialGuardian",
    "title_registry_constructor_authority",
    "settlementOperator = initialSettlementOperator",
    "settlement_economy_delta_application",
    "settlement_participant_storage",
    "!settlementParticipants[settlementId][delta.account]",
    "balances[delta.account][delta.assetId] = nextBalance",
    "if (settlementParticipants[settlementId][participant])",
    "settlementParticipants[settlementId][participant] = true",
    "INTERNAL_STATE_WRITE_MARKERS",
    "extractFallbackAndReceiveSignatures",
    "extractStateVariableNames",
    "findEntrypointBlock",
    "looksLikeInternalMutationHelper",
    "looksLikeInternalOrPrivate",
    "hasStateVariableWrite",
    "duplicateMutationSurfaceWarnings",
    "lowLevelCallMutationWarnings",
    "unsafeAuthorityPrimitiveWarnings",
    "no_duplicate_mutating_function_names_detected",
    "duplicate_mutation_surface_names_detected",
    "no_low_level_calls_in_mutation_surfaces_detected",
    "low_level_call_in_mutation_surface_detected",
    "no_unsafe_authority_primitives_in_mutation_surfaces_detected",
    "unsafe_authority_primitive_in_mutation_surface_detected",
    "delegated_guard_call_present",
    "no_unexpected_unguarded_mutation_surfaces_detected",
    "contract_access_control_review_is_not_external_audit",
    "formal_governance_timelock_review_required_for_production",
    "independent_security_audit_required_for_mainnet",
    "releaseApprovalAuthority: false",
]:
    assert term in access_control_review, f"contract access-control review missing term {term}"

phase_scaffold_tests = (ROOT / "tests/phase_scaffold.test.ts").read_text(encoding="utf-8")
for term in [
    "_unsafeAdjustBalance",
    "balances[account][assetId] = value",
    "SettlementRegistry.sol:_unsafeAdjustBalance",
    "_unsafeSetPause",
    "paused = status",
    "UniverseAccess.sol:_unsafeSetPause",
    "receive() external payable",
    "fallback() external payable",
    "UniverseAccess.sol:receive",
    "UniverseAccess.sol:fallback",
    "setGuardian(address newGuardian, bytes32 reviewHash)",
    "UniverseAccess.sol:setGuardian",
    "duplicate_mutation_surface_names_detected",
    "payable(newGuardian).call{value: 1}",
    "low_level_call_in_mutation_surface_detected",
    "tx.origin == address(0)",
    "assembly { }",
    "unsafe_authority_primitive_in_mutation_surface_detected",
]:
    assert term in phase_scaffold_tests, f"phase scaffold missing internal mutation access-review term {term}"

schema = json.loads((ROOT / "content/schemas/on_chain_record_phase07.schema.json").read_text(encoding="utf-8"))
fixture = json.loads((ROOT / "content/blockchain-fixtures/dev_on_chain_record_phase07.json").read_text(encoding="utf-8"))
for status in ["Draft", "Proposed", "Validated", "UnderReview", "Approved", "Timelocked", "Active", "Paused", "Deprecated", "Superseded", "Rejected"]:
    assert status in schema["properties"]["status"]["enum"], f"schema missing status {status}"
assert fixture["status"] in schema["properties"]["status"]["enum"]
assert re.fullmatch(r"0x[a-fA-F0-9]{64}", fixture["record_id"])
assert re.fullmatch(r"0x[a-fA-F0-9]{64}", fixture["manifest_hash"])

schema_fixture_matrix = (ROOT / "tools/schema/phase21_schema_fixture_matrix_20260608.ts").read_text(encoding="utf-8")
for term in [
    "content/schemas/on_chain_record_phase07.schema.json",
    "content/blockchain-fixtures/dev_on_chain_record_phase07.json",
    "all_content_schemas_have_fixture_pairs",
]:
    assert term in schema_fixture_matrix, f"schema fixture matrix missing Phase 07 term {term}"

contract_text = "\n".join(path.read_text(encoding="utf-8") for path in (ROOT / "chain/contracts/src").glob("*.sol"))
for pattern in [r"private[_-]?key\s*=", r"mnemonic\s*=", r"mainnet.*broadcast"]:
    assert not re.search(pattern, contract_text, re.IGNORECASE), f"contract scaffold contains unsafe pattern {pattern}"

report = (ROOT / "PHASE_07_VALIDATION_REPORT.md").read_text(encoding="utf-8")
for phrase in ["Foundry installation", "Solidity compilation", "Foundry unit tests"]:
    assert phrase in report, f"Phase 07 report missing unverified Foundry boundary: {phrase}"

print("Phase 07 validation passed: 7 tests")
