import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const DEFAULT_SOURCE_ROOT = "chain/contracts/src";
const REQUIRED_CONTRACT_SOURCE_PATHS = [
  "CanonicalTypes.sol",
  "CanonManifestRegistry.sol",
  "DefinitionRegistry.sol",
  "GovernanceProposalRegistry.sol",
  "Phase13GovernanceProposalRegistry_20260521.sol",
  "Phase13GovernanceTypes_20260521.sol",
  "SettlementRegistry.sol",
  "TitleRegistry.sol",
  "UniverseAccess.sol",
  "UniverseRegistry.sol",
] as const;

interface RequiredAccessCase {
  contractName: string;
  sourcePath: string;
  functionName: string;
  expectedModifiers: readonly string[];
  expectedDelegatedGuard?: string;
  expectedBodyGuards?: readonly string[];
  reviewCategory: string;
}

interface RequiredModifierCase {
  contractName: string;
  sourcePath: string;
  modifierName: string;
  expectedBodyGuards: readonly string[];
  reviewCategory: string;
}

interface RequiredConstructorCase {
  contractName: string;
  sourcePath: string;
  expectedBodyGuards: readonly string[];
  reviewCategory: string;
}

const REQUIRED_ACCESS_CASES: readonly RequiredAccessCase[] = [
  {
    contractName: "UniverseRegistry",
    sourcePath: "UniverseRegistry.sol",
    functionName: "registerUniverseRoot",
    expectedModifiers: [],
    expectedDelegatedGuard: "registerCanonRecord",
    reviewCategory: "universe_root_write",
  },
  {
    contractName: "UniverseRegistry",
    sourcePath: "UniverseRegistry.sol",
    functionName: "registerSector",
    expectedModifiers: [],
    expectedDelegatedGuard: "registerCanonRecord",
    reviewCategory: "sector_write",
  },
  {
    contractName: "UniverseRegistry",
    sourcePath: "UniverseRegistry.sol",
    functionName: "registerWorld",
    expectedModifiers: [],
    expectedDelegatedGuard: "registerCanonRecord",
    reviewCategory: "world_write",
  },
  {
    contractName: "UniverseRegistry",
    sourcePath: "UniverseRegistry.sol",
    functionName: "registerRegion",
    expectedModifiers: [],
    expectedDelegatedGuard: "registerCanonRecord",
    reviewCategory: "region_write",
  },
  {
    contractName: "UniverseRegistry",
    sourcePath: "UniverseRegistry.sol",
    functionName: "registerZone",
    expectedModifiers: [],
    expectedDelegatedGuard: "registerCanonRecord",
    reviewCategory: "zone_write",
  },
  {
    contractName: "UniverseAccess",
    sourcePath: "UniverseAccess.sol",
    functionName: "transferGovernance",
    expectedModifiers: ["onlyGovernance"],
    expectedBodyGuards: ["newGovernance == address(0)"],
    reviewCategory: "governance_rotation",
  },
  {
    contractName: "UniverseAccess",
    sourcePath: "UniverseAccess.sol",
    functionName: "setGuardian",
    expectedModifiers: ["onlyGovernance"],
    expectedBodyGuards: ["newGuardian == address(0)"],
    reviewCategory: "guardian_rotation",
  },
  {
    contractName: "UniverseAccess",
    sourcePath: "UniverseAccess.sol",
    functionName: "setPaused",
    expectedModifiers: ["onlyGuardianOrGovernance"],
    reviewCategory: "emergency_pause",
  },
  {
    contractName: "CanonManifestRegistry",
    sourcePath: "CanonManifestRegistry.sol",
    functionName: "registerCanonRecord",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "manifestHash == bytes32(0)",
      "kind == CanonicalTypes.ContentKind.Unknown",
      "if (recordExists[recordId])",
    ],
    reviewCategory: "canon_write",
  },
  {
    contractName: "CanonManifestRegistry",
    sourcePath: "CanonManifestRegistry.sol",
    functionName: "setCanonStatus",
    expectedModifiers: ["onlyGovernance"],
    expectedBodyGuards: ["if (!recordExists[recordId])"],
    reviewCategory: "canon_status",
  },
  {
    contractName: "CanonManifestRegistry",
    sourcePath: "CanonManifestRegistry.sol",
    functionName: "supersedeCanonRecord",
    expectedModifiers: ["onlyGovernance"],
    expectedBodyGuards: [
      "if (!recordExists[previousRecordId])",
      "if (!recordExists[replacementRecordId])",
      "previousRecordId == replacementRecordId",
    ],
    reviewCategory: "canon_supersession",
  },
  {
    contractName: "DefinitionRegistry",
    sourcePath: "DefinitionRegistry.sol",
    functionName: "registerDefinition",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedDelegatedGuard: "registerCanonRecord",
    reviewCategory: "definition_write",
  },
  {
    contractName: "DefinitionRegistry",
    sourcePath: "DefinitionRegistry.sol",
    functionName: "registerSpeciesDefinition",
    expectedModifiers: [],
    expectedDelegatedGuard: "registerDefinition",
    reviewCategory: "species_definition_write",
  },
  {
    contractName: "DefinitionRegistry",
    sourcePath: "DefinitionRegistry.sol",
    functionName: "registerClassDefinition",
    expectedModifiers: [],
    expectedDelegatedGuard: "registerDefinition",
    reviewCategory: "class_definition_write",
  },
  {
    contractName: "DefinitionRegistry",
    sourcePath: "DefinitionRegistry.sol",
    functionName: "registerItemDefinition",
    expectedModifiers: [],
    expectedDelegatedGuard: "registerDefinition",
    reviewCategory: "item_definition_write",
  },
  {
    contractName: "DefinitionRegistry",
    sourcePath: "DefinitionRegistry.sol",
    functionName: "registerLawRuleset",
    expectedModifiers: [],
    expectedDelegatedGuard: "registerDefinition",
    reviewCategory: "law_definition_write",
  },
  {
    contractName: "GovernanceProposalRegistry",
    sourcePath: "GovernanceProposalRegistry.sol",
    functionName: "createProposal",
    expectedModifiers: ["whenNotPaused"],
    expectedBodyGuards: [
      "manifestHash == bytes32(0)",
      "votingStartsAt > votingEndsAt",
      "proposalExists[proposalId]",
    ],
    reviewCategory: "proposal_public_signal_write",
  },
  {
    contractName: "GovernanceProposalRegistry",
    sourcePath: "GovernanceProposalRegistry.sol",
    functionName: "castSignalVote",
    expectedModifiers: ["whenNotPaused"],
    expectedBodyGuards: [
      "!proposalExists[proposalId]",
      "hasVoted[proposalId][msg.sender]",
      "weight == 0",
      "currentVotingTime < proposal.votingStartsAt",
      "currentVotingTime > proposal.votingEndsAt",
    ],
    reviewCategory: "proposal_public_signal_vote",
  },
  {
    contractName: "GovernanceProposalRegistry",
    sourcePath: "GovernanceProposalRegistry.sol",
    functionName: "setProposalStatus",
    expectedModifiers: ["onlyGovernance"],
    expectedBodyGuards: ["if (!proposalExists[proposalId])"],
    reviewCategory: "proposal_status",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "submitProposal",
    expectedModifiers: ["whenNotPaused"],
    expectedBodyGuards: [
      "proposalId == bytes32(0)",
      "contentPackageHash == bytes32(0)",
      "validationReportHash == bytes32(0)",
      "riskReportHash == bytes32(0)",
      "rolloutPlanHash == bytes32(0)",
      "rollbackPlanHash == bytes32(0)",
      "contentPackageProposalId[contentPackageHash] != bytes32(0)",
      "supersedesProposalId == proposalId",
      "kind != Phase13GovernanceTypes_20260521.ProposalKind.DeprecationOrSupersession",
      "!exists[supersedesProposalId]",
      "require(!exists[proposalId], \"PHASE13_DUPLICATE_PROPOSAL\")",
    ],
    reviewCategory: "phase13_proposal_submission",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "markStatus",
    expectedModifiers: ["onlyGovernance"],
    expectedBodyGuards: [
      "newStatus == Phase13GovernanceTypes_20260521.ProposalStatus.Draft",
      "oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Submitted",
      "oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Validated",
      "oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Review",
      "oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Voting",
      "oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Rejected",
      "oldStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Active",
      "reasonHash == bytes32(0)",
      "proposalReviewAttestationCount[proposalId] < BOOTSTRAP_MIN_REVIEW_ATTESTATIONS",
      "block.timestamp < proposals[proposalId].votingEndsAt",
      "block.timestamp < proposalAppealOpensAt[proposalId]",
      "!proposalAppealEvidenceRecorded[proposalId]",
      "proposalConsensusTallyPassed[proposalId]",
      "proposalConsensusTallyHash[proposalId] == bytes32(0)",
      "!proposalConsensusTallyPassed[proposalId]",
    ],
    reviewCategory: "phase13_proposal_status",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "setBootstrapReviewAttester",
    expectedModifiers: ["onlyGovernance"],
    expectedBodyGuards: ["reviewer == address(0)"],
    reviewCategory: "phase13_review_attester_allowlist",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "recordAppealEvidence",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "status != Phase13GovernanceTypes_20260521.ProposalStatus.Rejected",
      "appealContentPackageHash == bytes32(0)",
      "appealEvidenceHash == bytes32(0)",
      "proposalAppealEvidenceRecorded[proposalId]",
    ],
    reviewCategory: "phase13_appeal_evidence",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "recordReviewAttestation",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "reviewer == address(0)",
      "!bootstrapReviewAttesterApproved[reviewer]",
      "!_isValidReviewKind(reviewKind)",
      "attestationHash == bytes32(0)",
      "reviewedContentPackageHash != proposalContentPackageHash",
      "status != Phase13GovernanceTypes_20260521.ProposalStatus.Review",
      "proposalReviewAttestationHashUsed[proposalId][attestationHash]",
      "proposalReviewAttesterUsed[proposalId][reviewer]",
      "proposalReviewAttestationKindUsed[proposalId][reviewKind]",
    ],
    reviewCategory: "phase13_review_attestation",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "recordConsensusVoterEvidence",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "status != Phase13GovernanceTypes_20260521.ProposalStatus.Voting",
      "currentTimestamp < votingEndsAt",
      "eligibleVoterRootHash == bytes32(0)",
      "voteWeightRootHash == bytes32(0)",
      "delegationRootHash == bytes32(0)",
      "proposalConsensusVoterEvidenceRecorded[proposalId]",
    ],
    reviewCategory: "phase13_consensus_voter_evidence",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "recordConsensusTally",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "tallyHash == bytes32(0)",
      "status != Phase13GovernanceTypes_20260521.ProposalStatus.Voting",
      "currentTimestamp < votingEndsAt",
      "proposalConsensusTallyHash[proposalId] != bytes32(0)",
      "!proposalConsensusVoterEvidenceRecorded[proposalId]",
      "eligibleWeight == 0",
      "participationWeight > eligibleWeight",
      "participationWeight < requiredParticipationWeight",
      "yesWeight < requiredYesWeight",
    ],
    reviewCategory: "phase13_consensus_tally",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "recordConsensusRejectionTally",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "tallyHash == bytes32(0)",
      "status != Phase13GovernanceTypes_20260521.ProposalStatus.Voting",
      "currentTimestamp < votingEndsAt",
      "proposalConsensusTallyHash[proposalId] != bytes32(0)",
      "!proposalConsensusVoterEvidenceRecorded[proposalId]",
      "eligibleWeight == 0",
      "participationWeight > eligibleWeight",
      "participationWeight >= requiredParticipationWeight && yesWeight >= requiredYesWeight",
    ],
    reviewCategory: "phase13_consensus_rejection_tally",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "scheduleTimelock",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "proposals[proposalId].status != Phase13GovernanceTypes_20260521.ProposalStatus.Approved",
      "timelockEndsAt <= currentTimestamp",
      "timelockDelay < BOOTSTRAP_MIN_TIMELOCK_DELAY",
    ],
    reviewCategory: "phase13_proposal_timelock",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "activate",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "proposals[proposalId].status != Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked",
      "timelockEndsAt == 0",
      "block.timestamp < timelockEndsAt",
      "!proposalActivationReadinessRecorded[proposalId]",
      "supersedesProposalId != bytes32(0)",
      "supersededStatus != Phase13GovernanceTypes_20260521.ProposalStatus.Active",
    ],
    reviewCategory: "phase13_proposal_activation",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    functionName: "recordActivationReadiness",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "status != Phase13GovernanceTypes_20260521.ProposalStatus.Timelocked",
      "schemaSupportHash == bytes32(0)",
      "indexerClientSyncHash == bytes32(0)",
      "readinessContentPackageHash != proposalContentPackageHash",
      "proposalActivationReadinessRecorded[proposalId]",
    ],
    reviewCategory: "phase13_activation_readiness",
  },
  {
    contractName: "SettlementRegistry",
    sourcePath: "SettlementRegistry.sol",
    functionName: "setValidator",
    expectedModifiers: ["onlyGovernance"],
    expectedBodyGuards: ["validator == address(0)"],
    reviewCategory: "validator_allowlist",
  },
  {
    contractName: "SettlementRegistry",
    sourcePath: "SettlementRegistry.sol",
    functionName: "recordSettlement",
    expectedModifiers: ["onlyValidatorOrGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "_validateSettlementInput(input, balanceDeltas.length)",
      "if (settlementExists[settlementId])",
      "if (sessionSettled[input.sessionId])",
      "computedFinalBalanceRoot != input.finalBalanceRoot",
    ],
    reviewCategory: "settlement_write",
  },
  {
    contractName: "SettlementRegistry",
    sourcePath: "SettlementRegistry.sol",
    functionName: "_applyBalanceDeltas",
    expectedModifiers: [],
    expectedBodyGuards: [
      "delta.account == address(0)",
      "delta.assetId == bytes32(0)",
      "delta.reasonHash == bytes32(0)",
      "delta.amount == 0",
      "!settlementParticipants[settlementId][delta.account]",
      "debit > currentBalance",
      "balances[delta.account][delta.assetId] = nextBalance",
      "computeNextBalanceRoot",
    ],
    reviewCategory: "settlement_economy_delta_application",
  },
  {
    contractName: "SettlementRegistry",
    sourcePath: "SettlementRegistry.sol",
    functionName: "_storeParticipants",
    expectedModifiers: [],
    expectedBodyGuards: [
      "participant == address(0)",
      "if (settlementParticipants[settlementId][participant])",
      "settlementParticipants[settlementId][participant] = true",
    ],
    reviewCategory: "settlement_participant_storage",
  },
  {
    contractName: "TitleRegistry",
    sourcePath: "TitleRegistry.sol",
    functionName: "setSettlementOperator",
    expectedModifiers: ["onlyGovernance"],
    expectedBodyGuards: ["nextSettlementOperator == address(0)"],
    reviewCategory: "settlement_operator_rotation",
  },
  {
    contractName: "TitleRegistry",
    sourcePath: "TitleRegistry.sol",
    functionName: "createTitle",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "owner == address(0)",
      "manifestHash == bytes32(0)",
      "kind == CanonicalTypes.TitleKind.Unknown",
      "if (titleExists[titleId])",
    ],
    reviewCategory: "title_mint",
  },
  {
    contractName: "TitleRegistry",
    sourcePath: "TitleRegistry.sol",
    functionName: "settleTitleTransfer",
    expectedModifiers: ["onlySettlementOperatorOrGovernance", "whenNotPaused"],
    expectedBodyGuards: [
      "if (!titleExists[titleId])",
      "newOwner == address(0)",
      "settlementId == bytes32(0)",
      "!title.transferable && !title.atRisk",
      "_validateSettlementBackedTransfer(settlementId, title.owner, newOwner)",
    ],
    reviewCategory: "title_settlement_transfer",
  },
  {
    contractName: "TitleRegistry",
    sourcePath: "TitleRegistry.sol",
    functionName: "transferTitle",
    expectedModifiers: ["whenNotPaused"],
    expectedBodyGuards: ["newOwner == address(0)", "msg.sender != title.owner", "!title.transferable"],
    reviewCategory: "title_owner_transfer",
  },
  {
    contractName: "TitleRegistry",
    sourcePath: "TitleRegistry.sol",
    functionName: "setTitleRisk",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: ["if (!titleExists[titleId])"],
    reviewCategory: "title_risk",
  },
  {
    contractName: "TitleRegistry",
    sourcePath: "TitleRegistry.sol",
    functionName: "setTitleLocation",
    expectedModifiers: ["onlyGovernance", "whenNotPaused"],
    expectedBodyGuards: ["if (!titleExists[titleId])"],
    reviewCategory: "title_location",
  },
] as const;

const REQUIRED_MODIFIER_CASES: readonly RequiredModifierCase[] = [
  {
    contractName: "UniverseAccess",
    sourcePath: "UniverseAccess.sol",
    modifierName: "onlyGovernance",
    expectedBodyGuards: ["msg.sender != governance"],
    reviewCategory: "governance_only_modifier",
  },
  {
    contractName: "UniverseAccess",
    sourcePath: "UniverseAccess.sol",
    modifierName: "onlyGuardianOrGovernance",
    expectedBodyGuards: ["msg.sender != governance && msg.sender != guardian"],
    reviewCategory: "guardian_or_governance_modifier",
  },
  {
    contractName: "UniverseAccess",
    sourcePath: "UniverseAccess.sol",
    modifierName: "whenNotPaused",
    expectedBodyGuards: ["paused"],
    reviewCategory: "pause_guard_modifier",
  },
  {
    contractName: "SettlementRegistry",
    sourcePath: "SettlementRegistry.sol",
    modifierName: "onlyValidatorOrGovernance",
    expectedBodyGuards: [
      "msg.sender != governance && !validators[msg.sender]",
      "validator == address(0) ? msg.sender : validator",
      "actualValidator != governance && !validators[actualValidator]",
      "msg.sender != governance && actualValidator != msg.sender",
    ],
    reviewCategory: "settlement_validator_or_governance_modifier",
  },
  {
    contractName: "TitleRegistry",
    sourcePath: "TitleRegistry.sol",
    modifierName: "onlySettlementOperatorOrGovernance",
    expectedBodyGuards: ["msg.sender != governance && msg.sender != settlementOperator"],
    reviewCategory: "title_settlement_operator_or_governance_modifier",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    modifierName: "onlyExisting",
    expectedBodyGuards: ["exists[proposalId]"],
    reviewCategory: "phase13_existing_proposal_modifier",
  },
] as const;

const REQUIRED_CONSTRUCTOR_CASES: readonly RequiredConstructorCase[] = [
  {
    contractName: "UniverseAccess",
    sourcePath: "UniverseAccess.sol",
    expectedBodyGuards: [
      "initialGovernance == address(0)",
      "governance = initialGovernance",
      "guardian = initialGuardian == address(0) ? initialGovernance : initialGuardian",
    ],
    reviewCategory: "bootstrap_authority_constructor",
  },
  {
    contractName: "CanonManifestRegistry",
    sourcePath: "CanonManifestRegistry.sol",
    expectedBodyGuards: ["UniverseAccess(initialGovernance, initialGuardian)"],
    reviewCategory: "canon_registry_constructor_authority",
  },
  {
    contractName: "DefinitionRegistry",
    sourcePath: "DefinitionRegistry.sol",
    expectedBodyGuards: ["CanonManifestRegistry(initialGovernance, initialGuardian)"],
    reviewCategory: "definition_registry_constructor_authority",
  },
  {
    contractName: "GovernanceProposalRegistry",
    sourcePath: "GovernanceProposalRegistry.sol",
    expectedBodyGuards: ["UniverseAccess(initialGovernance, initialGuardian)"],
    reviewCategory: "governance_proposal_constructor_authority",
  },
  {
    contractName: "Phase13GovernanceProposalRegistry_20260521",
    sourcePath: "Phase13GovernanceProposalRegistry_20260521.sol",
    expectedBodyGuards: ["UniverseAccess(initialGovernance, initialGuardian)"],
    reviewCategory: "phase13_governance_constructor_authority",
  },
  {
    contractName: "SettlementRegistry",
    sourcePath: "SettlementRegistry.sol",
    expectedBodyGuards: ["UniverseAccess(initialGovernance, initialGuardian)"],
    reviewCategory: "settlement_registry_constructor_authority",
  },
  {
    contractName: "TitleRegistry",
    sourcePath: "TitleRegistry.sol",
    expectedBodyGuards: [
      "UniverseAccess(initialGovernance, initialGuardian)",
      "settlementOperator = initialSettlementOperator",
      "if (initialSettlementOperator != address(0))",
    ],
    reviewCategory: "title_registry_constructor_authority",
  },
  {
    contractName: "UniverseRegistry",
    sourcePath: "UniverseRegistry.sol",
    expectedBodyGuards: ["CanonManifestRegistry(initialGovernance, initialGuardian)"],
    reviewCategory: "universe_registry_constructor_authority",
  },
] as const;

const ALLOWED_UNPRIVILEGED_WRITE_SURFACES = new Set([
  "GovernanceProposalRegistry.sol:createProposal",
  "GovernanceProposalRegistry.sol:castSignalVote",
  "Phase13GovernanceProposalRegistry_20260521.sol:submitProposal",
  "TitleRegistry.sol:transferTitle",
]);
const INTERNAL_STATE_WRITE_MARKERS = [
  "recordExists[",
  "records[",
  "definitionExists[",
  "definitions[",
  "proposalExists[",
  "proposals[",
  "hasVoted[",
  "validators[",
  "settlementExists[",
  "sessionSettled[",
  "settlements[",
  "settlementParticipants[",
  "balances[",
  "titleExists[",
  "titles[",
  "exists[",
  "contentPackageProposalId[",
  "bootstrapReviewAttesterApproved[",
  "proposalReviewAttestation",
  "proposalReviewAttester",
  "proposalReviewAttestationKind",
  "proposalAppeal",
  "proposalConsensus",
  "proposalActivation",
];
const PRIVILEGED_MODIFIERS = [
  "onlyGovernance",
  "onlyGuardianOrGovernance",
  "onlyValidatorOrGovernance",
  "onlySettlementOperatorOrGovernance",
];

export interface Phase21ContractAccessControlCaseReport {
  contractName: string;
  sourcePath: string;
  functionName: string;
  reviewCategory: string;
  expectedModifiers: string[];
  expectedDelegatedGuard?: string;
  expectedBodyGuards?: string[];
  observedModifiers: string[];
  status: "passed" | "failed";
  checks: string[];
  blockers: string[];
  caseHash: string;
}

export interface Phase21ContractAccessControlModifierCaseReport {
  contractName: string;
  sourcePath: string;
  modifierName: string;
  reviewCategory: string;
  expectedBodyGuards: string[];
  status: "passed" | "failed";
  checks: string[];
  blockers: string[];
  modifierCaseHash: string;
}

export interface Phase21ContractAccessControlConstructorCaseReport {
  contractName: string;
  sourcePath: string;
  reviewCategory: string;
  expectedBodyGuards: string[];
  status: "passed" | "failed";
  checks: string[];
  blockers: string[];
  constructorCaseHash: string;
}

export interface Phase21ContractAccessControlReviewReport {
  schemaVersion: "phase21.contract_access_control_review.v1";
  authority: "non_canonical_contract_access_control_review";
  canonicalAuthority: false;
  settlementAuthority: false;
  auditAuthority: false;
  releaseApprovalAuthority: false;
  status: "ready_for_external_access_control_review" | "blocked";
  sourceRoot: string;
  reviewedCaseCount: number;
  passedCaseCount: number;
  failedCaseCount: number;
  reviewedModifierCaseCount: number;
  passedModifierCaseCount: number;
  failedModifierCaseCount: number;
  reviewedConstructorCaseCount: number;
  passedConstructorCaseCount: number;
  failedConstructorCaseCount: number;
  reviewedSourcePathCount: number;
  expectedSourcePaths: string[];
  observedSourcePaths: string[];
  sourceFileHashes: Record<string, string>;
  cases: Phase21ContractAccessControlCaseReport[];
  modifierCases: Phase21ContractAccessControlModifierCaseReport[];
  constructorCases: Phase21ContractAccessControlConstructorCaseReport[];
  duplicateMutationSurfaceWarnings: string[];
  lowLevelCallMutationWarnings: string[];
  unsafeAuthorityPrimitiveWarnings: string[];
  unguardedMutationWarnings: string[];
  unreviewedMutationWarnings: string[];
  unreviewedModifierWarnings: string[];
  missingSourcePathWarnings: string[];
  unexpectedSourcePathWarnings: string[];
  checks: string[];
  blockers: string[];
  warnings: string[];
  reportHash: string;
  reviewHash?: string;
}

export interface Phase21ContractAccessControlReviewIo {
  readText(path: string): Promise<string>;
  listSourceFiles?(sourceRoot: string): Promise<string[]>;
  writeText(path: string, text: string): Promise<void>;
  stdout(text: string): void;
  stderr(text: string): void;
}

interface ParsedArgs {
  sourceRoot: string;
  outputPath?: string;
  pretty: boolean;
}

const USAGE = [
  "Usage: npm run contracts:access-control-review -- [--source-root chain/contracts/src] [--out report.json] [--pretty]",
  "",
  "Builds a local Solidity access-control review package. This is not an external audit, timelock review, or release approval.",
].join("\n");

export async function runPhase21ContractAccessControlReviewCli(
  args: readonly string[] = process.argv.slice(2),
  io: Phase21ContractAccessControlReviewIo = nodeIo,
): Promise<Phase21ContractAccessControlReviewReport> {
  const parsed = parseArgs(args);
  const report = await buildPhase21ContractAccessControlReviewReport(parsed.sourceRoot, io);
  const json = `${JSON.stringify(report, null, parsed.pretty ? 2 : 0)}\n`;
  if (parsed.outputPath) await io.writeText(parsed.outputPath, json);
  else io.stdout(json);
  if (report.status !== "ready_for_external_access_control_review") {
    io.stderr(`Phase 21 contract access-control review blocked: ${report.blockers.join(", ")}\n`);
  }
  return report;
}

export async function buildPhase21ContractAccessControlReviewReport(
  sourceRoot = DEFAULT_SOURCE_ROOT,
  io: Pick<Phase21ContractAccessControlReviewIo, "readText" | "listSourceFiles"> = nodeIo,
): Promise<Phase21ContractAccessControlReviewReport> {
  const sourceFileHashes: Record<string, string> = {};
  const sourceCache = new Map<string, string>();
  const blockers: string[] = [];
  const checks = [
    "contract_access_control_matrix_loaded",
    "access_control_review_is_local_source_analysis",
  ];
  const warnings = [
    "contract_access_control_review_is_not_external_audit",
    "formal_governance_timelock_review_required_for_production",
    "independent_security_audit_required_for_mainnet",
    "release_approval_required_before_mainnet_use",
  ];

  async function readSource(sourcePath: string): Promise<string> {
    const cached = sourceCache.get(sourcePath);
    if (cached !== undefined) return cached;
    const fullPath = `${sourceRoot.replace(/[\\/]+$/, "")}/${sourcePath}`;
    const text = await io.readText(fullPath);
    sourceCache.set(sourcePath, text);
    sourceFileHashes[sourcePath] = stableHash(text);
    return text;
  }

  const expectedSourcePaths: string[] = [...REQUIRED_CONTRACT_SOURCE_PATHS];
  const observedSourcePaths = await listObservedSourcePaths(sourceRoot, io);
  const missingSourcePathWarnings = expectedSourcePaths.filter((sourcePath) => !observedSourcePaths.includes(sourcePath));
  const unexpectedSourcePathWarnings = observedSourcePaths.filter((sourcePath) => !expectedSourcePaths.includes(sourcePath));
  for (const sourcePath of expectedSourcePaths) {
    try {
      await readSource(sourcePath);
    } catch (error) {
      blockers.push(`${sourcePath}:source_inventory_read_failed:${messageFromError(error)}`);
    }
  }

  const cases: Phase21ContractAccessControlCaseReport[] = [];
  for (const item of REQUIRED_ACCESS_CASES) {
    try {
      const source = await readSource(item.sourcePath);
      cases.push(evaluateAccessCase(item, source));
    } catch (error) {
      const failed = {
        contractName: item.contractName,
        sourcePath: item.sourcePath,
        functionName: item.functionName,
        reviewCategory: item.reviewCategory,
        expectedModifiers: [...item.expectedModifiers],
        expectedDelegatedGuard: item.expectedDelegatedGuard,
        expectedBodyGuards: item.expectedBodyGuards ? [...item.expectedBodyGuards] : undefined,
        observedModifiers: [],
        status: "failed" as const,
        checks: [],
        blockers: [`source_read_failed:${messageFromError(error)}`],
      };
      cases.push({ ...failed, caseHash: stableHash(failed) });
    }
  }

  const modifierCases: Phase21ContractAccessControlModifierCaseReport[] = [];
  for (const item of REQUIRED_MODIFIER_CASES) {
    try {
      const source = await readSource(item.sourcePath);
      modifierCases.push(evaluateModifierCase(item, source));
    } catch (error) {
      const failed = {
        contractName: item.contractName,
        sourcePath: item.sourcePath,
        modifierName: item.modifierName,
        reviewCategory: item.reviewCategory,
        expectedBodyGuards: [...item.expectedBodyGuards],
        status: "failed" as const,
        checks: [],
        blockers: [`source_read_failed:${messageFromError(error)}`],
      };
      modifierCases.push({ ...failed, modifierCaseHash: stableHash(failed) });
    }
  }

  const constructorCases: Phase21ContractAccessControlConstructorCaseReport[] = [];
  for (const item of REQUIRED_CONSTRUCTOR_CASES) {
    try {
      const source = await readSource(item.sourcePath);
      constructorCases.push(evaluateConstructorCase(item, source));
    } catch (error) {
      const failed = {
        contractName: item.contractName,
        sourcePath: item.sourcePath,
        reviewCategory: item.reviewCategory,
        expectedBodyGuards: [...item.expectedBodyGuards],
        status: "failed" as const,
        checks: [],
        blockers: [`source_read_failed:${messageFromError(error)}`],
      };
      constructorCases.push({ ...failed, constructorCaseHash: stableHash(failed) });
    }
  }

  const unguardedMutationWarnings: string[] = [];
  const unreviewedMutationWarnings: string[] = [];
  const unreviewedModifierWarnings: string[] = [];
  const lowLevelCallMutationWarnings: string[] = [];
  const unsafeAuthorityPrimitiveWarnings: string[] = [];
  const mutationSurfaceCounts = new Map<string, number>();
  const requiredMutationSurfaces = new Set(
    REQUIRED_ACCESS_CASES.map((item) => mutationSurfaceKey(item.sourcePath, item.functionName)),
  );
  const requiredModifierSurfaces = new Set(
    REQUIRED_MODIFIER_CASES.map((item) => modifierSurfaceKey(item.sourcePath, item.modifierName)),
  );
  for (const [sourcePath, source] of sourceCache.entries()) {
    const stateVariableNames = extractStateVariableNames(source);
    for (const modifierName of extractModifierDeclarations(source)) {
      if (!requiredModifierSurfaces.has(modifierSurfaceKey(sourcePath, modifierName))) {
        unreviewedModifierWarnings.push(`${sourcePath}:${modifierName}`);
      }
    }
    for (const fn of [...extractFunctionSignatures(source), ...extractFallbackAndReceiveSignatures(source)]) {
      if (looksLikeReadOnlyFunction(fn.signature)) continue;
      if (looksLikePureUtility(fn.functionName, fn.signature, fn.body, stateVariableNames)) continue;
      const surfaceKey = mutationSurfaceKey(sourcePath, fn.functionName);
      mutationSurfaceCounts.set(surfaceKey, (mutationSurfaceCounts.get(surfaceKey) ?? 0) + 1);
      if (containsLowLevelCallOrDestruction(fn.body)) {
        lowLevelCallMutationWarnings.push(surfaceKey);
      }
      if (containsUnsafeAuthorityPrimitive(fn.body)) {
        unsafeAuthorityPrimitiveWarnings.push(surfaceKey);
      }
      const isRequiredMutationSurface = requiredMutationSurfaces.has(surfaceKey);
      if (
        !isRequiredMutationSurface
        && !ALLOWED_UNPRIVILEGED_WRITE_SURFACES.has(surfaceKey)
      ) {
        unreviewedMutationWarnings.push(`${sourcePath}:${fn.functionName}`);
      }
      if (ALLOWED_UNPRIVILEGED_WRITE_SURFACES.has(surfaceKey)) continue;
      if (isRequiredMutationSurface && looksLikeInternalOrPrivate(fn.signature)) continue;
      if (fn.delegatedGuardFunction) continue;
      if (fn.modifiers.some((modifier) => PRIVILEGED_MODIFIERS.includes(modifier))) continue;
      unguardedMutationWarnings.push(`${sourcePath}:${fn.functionName}`);
    }
  }
  const duplicateMutationSurfaceWarnings = [...mutationSurfaceCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([surfaceKey]) => surfaceKey);

  blockers.push(...cases.flatMap((item) => item.blockers.map((blocker) => `${item.contractName}.${item.functionName}:${blocker}`)));
  blockers.push(
    ...modifierCases.flatMap((item) => item.blockers.map((blocker) => `${item.contractName}.${item.modifierName}:${blocker}`)),
  );
  blockers.push(
    ...constructorCases.flatMap((item) => item.blockers.map((blocker) => `${item.contractName}.constructor:${blocker}`)),
  );
  if (cases.length !== REQUIRED_ACCESS_CASES.length) blockers.push("access_control_case_count_mismatch");
  else checks.push("all_required_access_control_cases_evaluated");
  if (modifierCases.length !== REQUIRED_MODIFIER_CASES.length) blockers.push("access_control_modifier_case_count_mismatch");
  else checks.push("all_required_access_control_modifier_cases_evaluated");
  if (constructorCases.length !== REQUIRED_CONSTRUCTOR_CASES.length) blockers.push("access_control_constructor_case_count_mismatch");
  else checks.push("all_required_access_control_constructor_cases_evaluated");
  if (missingSourcePathWarnings.length === 0) checks.push("all_required_contract_sources_observed");
  else blockers.push("required_contract_sources_missing");
  if (unexpectedSourcePathWarnings.length === 0) checks.push("no_unexpected_contract_sources_detected");
  else blockers.push("unexpected_contract_sources_detected");
  if (Object.keys(sourceFileHashes).length === REQUIRED_CONTRACT_SOURCE_PATHS.length) checks.push("all_required_contract_sources_hashed");
  if (cases.every((item) => item.status === "passed")) checks.push("all_required_access_modifiers_present");
  if (modifierCases.every((item) => item.status === "passed")) checks.push("all_required_modifier_guards_present");
  if (constructorCases.every((item) => item.status === "passed")) checks.push("all_required_constructor_guards_present");
  if (duplicateMutationSurfaceWarnings.length === 0) checks.push("no_duplicate_mutating_function_names_detected");
  else blockers.push("duplicate_mutation_surface_names_detected");
  if (lowLevelCallMutationWarnings.length === 0) checks.push("no_low_level_calls_in_mutation_surfaces_detected");
  else blockers.push("low_level_call_in_mutation_surface_detected");
  if (unsafeAuthorityPrimitiveWarnings.length === 0) checks.push("no_unsafe_authority_primitives_in_mutation_surfaces_detected");
  else blockers.push("unsafe_authority_primitive_in_mutation_surface_detected");
  if (unguardedMutationWarnings.length === 0) checks.push("no_unexpected_unguarded_mutation_surfaces_detected");
  else blockers.push("unexpected_unguarded_mutation_surfaces_detected");
  if (unreviewedMutationWarnings.length === 0) checks.push("all_mutation_surfaces_explicitly_reviewed");
  else blockers.push("unexpected_unreviewed_mutation_surfaces_detected");
  if (unreviewedModifierWarnings.length === 0) checks.push("all_modifier_surfaces_explicitly_reviewed");
  else blockers.push("unexpected_unreviewed_modifier_surfaces_detected");

  const uniqueBlockers = Array.from(new Set(blockers));
  const base: Omit<Phase21ContractAccessControlReviewReport, "reportHash" | "reviewHash"> = {
    schemaVersion: "phase21.contract_access_control_review.v1",
    authority: "non_canonical_contract_access_control_review",
    canonicalAuthority: false,
    settlementAuthority: false,
    auditAuthority: false,
    releaseApprovalAuthority: false,
    status: uniqueBlockers.length === 0 ? "ready_for_external_access_control_review" : "blocked",
    sourceRoot: redactPath(sourceRoot),
    reviewedCaseCount: cases.length,
    passedCaseCount: cases.filter((item) => item.status === "passed").length,
    failedCaseCount: cases.filter((item) => item.status === "failed").length,
    reviewedModifierCaseCount: modifierCases.length,
    passedModifierCaseCount: modifierCases.filter((item) => item.status === "passed").length,
    failedModifierCaseCount: modifierCases.filter((item) => item.status === "failed").length,
    reviewedConstructorCaseCount: constructorCases.length,
    passedConstructorCaseCount: constructorCases.filter((item) => item.status === "passed").length,
    failedConstructorCaseCount: constructorCases.filter((item) => item.status === "failed").length,
    reviewedSourcePathCount: Object.keys(sourceFileHashes).length,
    expectedSourcePaths,
    observedSourcePaths,
    sourceFileHashes,
    cases,
    modifierCases,
    constructorCases,
    duplicateMutationSurfaceWarnings,
    lowLevelCallMutationWarnings,
    unsafeAuthorityPrimitiveWarnings,
    unguardedMutationWarnings,
    unreviewedMutationWarnings,
    unreviewedModifierWarnings,
    missingSourcePathWarnings,
    unexpectedSourcePathWarnings,
    checks: Array.from(new Set(checks)),
    blockers: uniqueBlockers,
    warnings,
  };
  return finalizePhase21ContractAccessControlReviewReport(
    uniqueBlockers.length === 0 ? { ...base, reviewHash: stableHash(base) } : base,
  );
}

export function computePhase21ContractAccessControlReviewReportHash(
  report:
    | Phase21ContractAccessControlReviewReport
    | Omit<Phase21ContractAccessControlReviewReport, "reportHash">,
): string {
  const payload = { ...report } as Partial<Phase21ContractAccessControlReviewReport>;
  delete payload.reportHash;
  return stableHash(payload);
}

function finalizePhase21ContractAccessControlReviewReport(
  report: Omit<Phase21ContractAccessControlReviewReport, "reportHash">,
): Phase21ContractAccessControlReviewReport {
  return {
    ...report,
    reportHash: computePhase21ContractAccessControlReviewReportHash(report),
  };
}

async function listObservedSourcePaths(
  sourceRoot: string,
  io: Pick<Phase21ContractAccessControlReviewIo, "listSourceFiles">,
): Promise<string[]> {
  if (!io.listSourceFiles) return [...REQUIRED_CONTRACT_SOURCE_PATHS];
  const sourcePaths = await io.listSourceFiles(sourceRoot);
  return Array.from(
    new Set(
      sourcePaths
        .map((sourcePath) => sourcePath.replace(/\\/g, "/").split("/").pop() ?? sourcePath)
        .filter((sourcePath) => sourcePath.endsWith(".sol")),
    ),
  ).sort();
}

function evaluateAccessCase(
  item: RequiredAccessCase,
  source: string,
): Phase21ContractAccessControlCaseReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const signature = findFunctionSignature(source, item.functionName);
  const body = findFunctionBlock(source, item.functionName);
  const observedModifiers = signature ? extractModifiers(signature) : [];

  if (!signature) blockers.push("function_signature_missing");
  else checks.push("function_signature_found");
  for (const modifier of item.expectedModifiers) {
    if (observedModifiers.includes(modifier)) checks.push(`modifier_present:${modifier}`);
    else blockers.push(`modifier_missing:${modifier}`);
  }
  if (item.expectedDelegatedGuard) {
    if (body?.includes(`${item.expectedDelegatedGuard}(`)) checks.push(`delegated_guard_call_present:${item.expectedDelegatedGuard}`);
    else blockers.push(`delegated_guard_call_missing:${item.expectedDelegatedGuard}`);
  }
  for (const expectedGuard of item.expectedBodyGuards ?? []) {
    if (body?.includes(expectedGuard)) checks.push(`body_guard_present:${normalizeGuardLabel(expectedGuard)}`);
    else blockers.push(`body_guard_missing:${normalizeGuardLabel(expectedGuard)}`);
  }
  if (observedModifiers.some((modifier) => modifier.startsWith("only"))) checks.push("privileged_modifier_observed");
  if (observedModifiers.includes("whenNotPaused")) checks.push("pause_guard_observed");

  const base = {
    contractName: item.contractName,
    sourcePath: item.sourcePath,
    functionName: item.functionName,
    reviewCategory: item.reviewCategory,
    expectedModifiers: [...item.expectedModifiers],
    expectedDelegatedGuard: item.expectedDelegatedGuard,
    expectedBodyGuards: item.expectedBodyGuards ? [...item.expectedBodyGuards] : undefined,
    observedModifiers,
    status: blockers.length === 0 ? ("passed" as const) : ("failed" as const),
    checks,
    blockers,
  };
  return { ...base, caseHash: stableHash(base) };
}

function evaluateModifierCase(
  item: RequiredModifierCase,
  source: string,
): Phase21ContractAccessControlModifierCaseReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const signature = findModifierSignature(source, item.modifierName);
  const body = findModifierBlock(source, item.modifierName);

  if (!signature) blockers.push("modifier_signature_missing");
  else checks.push("modifier_signature_found");
  for (const expectedGuard of item.expectedBodyGuards) {
    if (body?.includes(expectedGuard)) checks.push(`modifier_body_guard_present:${normalizeGuardLabel(expectedGuard)}`);
    else blockers.push(`modifier_body_guard_missing:${normalizeGuardLabel(expectedGuard)}`);
  }
  if (body?.includes("_;")) checks.push("modifier_continuation_present");
  else blockers.push("modifier_continuation_missing");

  const base = {
    contractName: item.contractName,
    sourcePath: item.sourcePath,
    modifierName: item.modifierName,
    reviewCategory: item.reviewCategory,
    expectedBodyGuards: [...item.expectedBodyGuards],
    status: blockers.length === 0 ? ("passed" as const) : ("failed" as const),
    checks,
    blockers,
  };
  return { ...base, modifierCaseHash: stableHash(base) };
}

function evaluateConstructorCase(
  item: RequiredConstructorCase,
  source: string,
): Phase21ContractAccessControlConstructorCaseReport {
  const blockers: string[] = [];
  const checks: string[] = [];
  const constructorSource = findConstructorSource(source);

  if (!constructorSource) blockers.push("constructor_missing");
  else checks.push("constructor_found");
  for (const expectedGuard of item.expectedBodyGuards) {
    if (constructorSource?.includes(expectedGuard)) checks.push(`constructor_guard_present:${normalizeGuardLabel(expectedGuard)}`);
    else blockers.push(`constructor_guard_missing:${normalizeGuardLabel(expectedGuard)}`);
  }

  const base = {
    contractName: item.contractName,
    sourcePath: item.sourcePath,
    reviewCategory: item.reviewCategory,
    expectedBodyGuards: [...item.expectedBodyGuards],
    status: blockers.length === 0 ? ("passed" as const) : ("failed" as const),
    checks,
    blockers,
  };
  return { ...base, constructorCaseHash: stableHash(base) };
}

function normalizeGuardLabel(value: string): string {
  return value.replace(/[^a-zA-Z0-9_!]+/g, "_").replace(/^_+|_+$/g, "");
}

function mutationSurfaceKey(sourcePath: string, functionName: string): string {
  return `${sourcePath}:${functionName}`;
}

function modifierSurfaceKey(sourcePath: string, modifierName: string): string {
  return `${sourcePath}:${modifierName}`;
}

function findFunctionSignature(source: string, functionName: string): string | undefined {
  const pattern = new RegExp(`function\\s+${escapeRegex(functionName)}\\s*\\([\\s\\S]*?\\)\\s*[^{;]*[\\{;]`, "m");
  return source.match(pattern)?.[0];
}

function findModifierSignature(source: string, modifierName: string): string | undefined {
  const pattern = new RegExp(`modifier\\s+${escapeRegex(modifierName)}\\s*(?:\\([^)]*\\))?\\s*\\{`, "m");
  return source.match(pattern)?.[0];
}

function findConstructorSource(source: string): string | undefined {
  const start = source.search(/\bconstructor\s*\(/);
  if (start < 0) return undefined;
  const bodyStart = source.indexOf("{", start);
  if (bodyStart < 0) return undefined;
  let depth = 0;
  for (let index = bodyStart; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    if (source[index] === "}") depth -= 1;
    if (depth === 0) return source.slice(start, index + 1);
  }
  return undefined;
}

function extractFunctionSignatures(source: string): Array<{
  functionName: string;
  signature: string;
  modifiers: string[];
  body?: string;
  delegatedGuardFunction?: string;
}> {
  const matches = source.matchAll(/function\s+([A-Za-z0-9_]+)\s*\([\s\S]*?\)\s*[^{;]*[\{;]/gm);
  return [...matches].map((match) => {
    const body = findFunctionBlock(source, match[1]);
    return {
      functionName: match[1],
      signature: match[0],
      modifiers: extractModifiers(match[0]),
      body,
      delegatedGuardFunction: delegatedGuardFunctionForBody(body),
    };
  });
}

function extractFallbackAndReceiveSignatures(source: string): Array<{
  functionName: "fallback" | "receive";
  signature: string;
  modifiers: string[];
  body?: string;
  delegatedGuardFunction?: string;
}> {
  const matches = source.matchAll(/\b(fallback|receive)\s*\([\s\S]*?\)\s*[^{;]*[\{;]/gm);
  return [...matches].map((match) => {
    const functionName = match[1] as "fallback" | "receive";
    const body = findEntrypointBlock(source, functionName);
    return {
      functionName,
      signature: match[0],
      modifiers: extractModifiers(match[0]),
      body,
      delegatedGuardFunction: delegatedGuardFunctionForBody(body),
    };
  });
}

function extractModifierDeclarations(source: string): string[] {
  return [...new Set([...source.matchAll(/\bmodifier\s+([A-Za-z0-9_]+)\s*(?:\([^)]*\))?\s*\{/gm)].map((match) => match[1]))];
}

function extractStateVariableNames(source: string): string[] {
  const names = new Set<string>();
  let depth = 0;
  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.replace(/\/\/.*$/, "").trim();
    if (
      depth === 1
      && line.endsWith(";")
      && !/^(event|error|using)\b/.test(line)
      && !line.includes(" function ")
      && !line.startsWith("function ")
    ) {
      const declaration = line.replace(/\s*=\s*[^;]+;$/, ";");
      const match = declaration.match(/\b([A-Za-z_][A-Za-z0-9_]*)\s*;$/);
      if (match) names.add(match[1]);
    }
    depth += countChar(line, "{");
    depth -= countChar(line, "}");
  }
  return [...names].sort();
}

function findFunctionBlock(source: string, functionName: string): string | undefined {
  const start = source.search(new RegExp(`function\\s+${escapeRegex(functionName)}\\s*\\(`));
  if (start < 0) return undefined;
  const bodyStart = source.indexOf("{", start);
  if (bodyStart < 0) return undefined;
  let depth = 0;
  for (let index = bodyStart; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    if (source[index] === "}") depth -= 1;
    if (depth === 0) return source.slice(bodyStart, index + 1);
  }
  return undefined;
}

function findEntrypointBlock(source: string, functionName: "fallback" | "receive"): string | undefined {
  const start = source.search(new RegExp(`\\b${functionName}\\s*\\(`));
  if (start < 0) return undefined;
  const bodyStart = source.indexOf("{", start);
  if (bodyStart < 0) return undefined;
  let depth = 0;
  for (let index = bodyStart; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    if (source[index] === "}") depth -= 1;
    if (depth === 0) return source.slice(bodyStart, index + 1);
  }
  return undefined;
}

function findModifierBlock(source: string, modifierName: string): string | undefined {
  const start = source.search(new RegExp(`modifier\\s+${escapeRegex(modifierName)}\\s*(?:\\([^)]*\\))?\\s*\\{`));
  if (start < 0) return undefined;
  const bodyStart = source.indexOf("{", start);
  if (bodyStart < 0) return undefined;
  let depth = 0;
  for (let index = bodyStart; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    if (source[index] === "}") depth -= 1;
    if (depth === 0) return source.slice(bodyStart, index + 1);
  }
  return undefined;
}

function delegatedGuardFunctionForBody(body: string | undefined): string | undefined {
  if (!body) return undefined;
  if (body.includes("registerCanonRecord(")) return "registerCanonRecord";
  if (body.includes("registerDefinition(")) return "registerDefinition";
  return undefined;
}

function extractModifiers(signature: string): string[] {
  const compact = signature.replace(/\s+/g, " ");
  return [...new Set([...compact.matchAll(/\b(only[A-Za-z0-9_]+|whenNotPaused)\b/g)].map((match) => match[1]))];
}

function looksLikeReadOnlyFunction(signature: string): boolean {
  return /\b(view|pure)\b/.test(signature);
}

function looksLikePureUtility(
  functionName: string,
  signature: string,
  body: string | undefined,
  stateVariableNames: readonly string[],
): boolean {
  if (functionName.startsWith("compute")) return true;
  if (!looksLikeInternalOrPrivate(signature)) return false;
  return !looksLikeInternalMutationHelper(body, stateVariableNames);
}

function looksLikeInternalOrPrivate(signature: string): boolean {
  return /\b(internal|private)\b/.test(signature);
}

function looksLikeInternalMutationHelper(body: string | undefined, stateVariableNames: readonly string[]): boolean {
  if (!body) return false;
  const markerStateWriteDetected =
    INTERNAL_STATE_WRITE_MARKERS.some((marker) => body.includes(marker))
    && /(?:[A-Za-z0-9_\])]+(?:\[[^\]]+\]|\.[A-Za-z0-9_]+)+)\s*(?:=|\+=|-=|\+\+|--)|delete\s+[A-Za-z0-9_]+(?:\[[^\]]+\]|\.[A-Za-z0-9_]+)+|[A-Za-z0-9_]+(?:\[[^\]]+\]|\.[A-Za-z0-9_]+)+\.push\s*\(/.test(body);
  return markerStateWriteDetected || stateVariableNames.some((name) => hasStateVariableWrite(body, name));
}

function containsLowLevelCallOrDestruction(body: string | undefined): boolean {
  if (!body) return false;
  return /(?:\.\s*(?:call|delegatecall|staticcall)\s*(?:\{|\()|\bselfdestruct\s*\()/.test(body);
}

function containsUnsafeAuthorityPrimitive(body: string | undefined): boolean {
  if (!body) return false;
  return /\btx\.origin\b|\bassembly\s*\{/.test(body);
}

function hasStateVariableWrite(body: string, name: string): boolean {
  const escapedName = escapeRegex(name);
  return new RegExp(
    `\\b${escapedName}\\s*(?:=|\\+=|-=|\\+\\+|--)`
      + `|\\b${escapedName}(?:\\[[^\\]]+\\]|\\.[A-Za-z0-9_]+)+\\s*(?:=|\\+=|-=|\\+\\+|--)`
      + `|delete\\s+${escapedName}(?:\\[[^\\]]+\\]|\\.[A-Za-z0-9_]+)*`
      + `|\\b${escapedName}(?:\\[[^\\]]+\\]|\\.[A-Za-z0-9_]+)*\\.push\\s*\\(`,
  ).test(body);
}

function countChar(value: string, char: string): number {
  return [...value].filter((item) => item === char).length;
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const parsed: ParsedArgs = { sourceRoot: DEFAULT_SOURCE_ROOT, pretty: false };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    const value = args[i + 1];
    if (arg === "--source-root") {
      parsed.sourceRoot = value;
      i += 1;
    } else if (arg === "--out") {
      parsed.outputPath = value;
      i += 1;
    } else if (arg === "--pretty") {
      parsed.pretty = true;
    } else if (arg === "--help" || arg === "-h") {
      throw new Error(USAGE);
    } else {
      throw new Error(`unknown_arg:${arg}`);
    }
  }
  return parsed;
}

function stableHash(value: unknown): string {
  return `sha256:${createHash("sha256").update(JSON.stringify(canonicalize(value))).digest("hex")}`;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, item]) => item !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}

function redactPath(path: string): string {
  return path.replace(/\\/g, "/").replace(/[A-Za-z]:\/[^/]+\/[^/]+/g, "<repo>");
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

const nodeIo: Phase21ContractAccessControlReviewIo = {
  readText: (path) => readFile(path, "utf8"),
  listSourceFiles: async (sourceRoot) => readdir(sourceRoot),
  writeText: (path, text) => writeFile(path, text, "utf8"),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runPhase21ContractAccessControlReviewCli().then((report) => {
    process.exitCode = report.status === "ready_for_external_access_control_review" ? 0 : 2;
  });
}
