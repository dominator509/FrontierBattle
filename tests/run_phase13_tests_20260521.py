from pathlib import Path
import json, re
ROOT = Path(__file__).resolve().parents[1]
VER = "20260521"
required = [
    f"PHASE_13_ROADMAP_PHASE13_{VER}.md",
    f"PHASE_13_SOURCE_REVIEW_LOG_PHASE13_{VER}.md",
    f"GOVERNANCE_SPEC_PHASE13_{VER}.md",
    f"EXPANSION_PROPOSAL_FORMAT_PHASE13_{VER}.md",
    f"ROADMAP_STATUS_PHASE13_{VER}.md",
    f"CHANGELOG_PHASE13_{VER}.md",
    f"DECISIONS_PHASE13_{VER}.md",
    f"GAPS_FOR_CODEX_PHASE13_{VER}.md",
    f"BUILD_ROADMAP_PHASE13_{VER}.md",
    f"chain/contracts/src/Phase13GovernanceTypes_{VER}.sol",
    f"chain/contracts/src/Phase13GovernanceProposalRegistry_{VER}.sol",
    f"tools/proposal-builder/phase13_proposal_manifest_builder_{VER}.ts",
    f"tools/proposal-builder/phase13_proposal_validator_{VER}.ts",
    f"tools/proposal-builder/phase13_proposal_packager_{VER}.ts",
    "tools/proposal-builder/phase13_governance_proposal_cli_20260606.ts",
    "tools/proposal-builder/phase13_governance_proposal_custody_cli_20260606.ts",
    "tools/proposal-builder/phase13_governance_proposal_breadth_matrix_20260606.ts",
    "tools/proposal-builder/phase13_governance_policy_matrix_20260607.ts",
    "indexer/persistence/phase13_postgres_governance_writer_20260608.ts",
    "tools/indexer/phase13_governance_persist_cli_20260608.ts",
    "indexer/api/phase13_governance_sync_endpoint_20260608.ts",
    f"tools/proposal-builder/phase13_consensus_preview_{VER}.ts",
    f"indexer/governance-indexer/phase13_governance_event_indexer_{VER}.ts",
    f"engine/governance-runtime/phase13_governance_status_model_{VER}.gd",
    f"content/schemas/governance_proposal_phase13_{VER}.schema.json",
    f"content/governance-fixtures/dev_governance_proposal_phase13_{VER}.json",
    "content/governance-fixtures/phase13_governance_proposal_breadth_matrix_20260606.json",
    "content/governance-fixtures/phase13_governance_policy_matrix_20260607.json",
]
missing = [p for p in required if not (ROOT / p).exists()]
assert not missing, f"Missing required Phase 13 files: {missing}"

# Stale status guardrails
status_files = [
    ROOT / f"ROADMAP_STATUS_PHASE13_{VER}.md",
    ROOT / f"BUILD_ROADMAP_PHASE13_{VER}.md",
    ROOT / f"GAPS_FOR_CODEX_PHASE13_{VER}.md",
]
stale_phrases = [
    "blockchain stack not selected",
    "Phase 04 current",
    "Phase 07 next",
    "Phase 08 next",
    "Phase 09 next",
    "Phase 10 next",
    "Phase 11 next",
    "Phase 12 next",
    "Phase 13 next",
    "Current phase: Phase 12",
]
for p in status_files:
    txt = p.read_text(encoding="utf-8")
    assert "Phase 13 complete" in txt, f"{p.name} missing Phase 13 complete"
    assert "Phase 14" in txt, f"{p.name} missing Phase 14 next"
    lower = txt.lower()
    for phrase in stale_phrases:
        assert phrase.lower() not in lower, f"{p.name} contains stale phrase: {phrase}"

# Governance spec must include full lifecycle and guardrails
spec = (ROOT / f"GOVERNANCE_SPEC_PHASE13_{VER}.md").read_text(encoding="utf-8")
for phrase in [
    "No creator upload becomes canonical by upload alone",
    "Automated Validation",
    "Curator Review",
    "Voting / Consensus",
    "Timelocked",
    "Emergency Guardrails",
    "Sybil Resistance",
    "Canon is append-only and auditable",
]:
    assert phrase in spec, f"Governance spec missing: {phrase}"

# Source review completeness marker
source_log = (ROOT / f"PHASE_13_SOURCE_REVIEW_LOG_PHASE13_{VER}.md").read_text(encoding="utf-8")
assert "active source set contains 27 Markdown files" in source_log
assert "clean_room_blockchain_tactical_rpg_master_prompt.md" in source_log
assert "BUILD_ROADMAP_PHASE12_20260521.md" in source_log

# Schema / fixture shape
schema = json.loads((ROOT / f"content/schemas/governance_proposal_phase13_{VER}.schema.json").read_text(encoding="utf-8"))
assert schema["properties"]["schema_version"]["const"] == "phase13.20260521"
assert "active" not in schema["properties"]["status"]["enum"], "Fixture schema must not allow self-active status before activation"

fixture = json.loads((ROOT / f"content/governance-fixtures/dev_governance_proposal_phase13_{VER}.json").read_text(encoding="utf-8"))
assert fixture["status"] == "draft"
assert fixture["proposal_type"] == "region_expansion"
assert "rollback_plan" in fixture and fixture["rollback_plan"]
assert "risk_disclosures" in fixture and "no_active_canon_claim" in fixture["risk_disclosures"]

validator = (ROOT / f"tools/proposal-builder/phase13_proposal_validator_{VER}.ts").read_text(encoding="utf-8")
assert "const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;" in validator, "Phase 13 proposal validator must require lowercase SHA-256 evidence"
assert "const SHA256_PATTERN = /^sha256:[a-fA-F0-9]{64}$/;" not in validator, "Phase 13 proposal validator must not accept uppercase SHA-256 evidence"
for phrase in [
    "Ajv2020",
    "validatePhase13ProposalSchema",
    "computePhase13GovernanceProposalContentPackageHash",
    "computePhase13GovernanceProposalManifestHash",
    "computePhase13GovernanceProposalValidationReportHash",
    "SELF_CANONIZATION",
    "CANON_BOUNDARY",
    "PACKAGE_HASH_MISMATCH",
    "MANIFEST_HASH_MISMATCH",
    "VALIDATION_REPORT_HASH_MISMATCH",
    "GOVERNANCE_THRESHOLDS",
]:
    assert phrase in validator, f"Phase 13 validator missing: {phrase}"

for placeholder_hash in [
    "sha256:" + "1" * 64,
    "sha256:" + "2" * 64,
    "sha256:" + "3" * 64,
    "sha256:" + "a" * 64,
    "sha256:" + "b" * 64,
    "sha256:" + "c" * 64,
    "sha256:" + "d" * 64,
    "sha256:" + "e" * 64,
    "sha256:" + "f" * 64,
]:
    assert placeholder_hash not in json.dumps(fixture), f"Phase 13 proposal fixture retains placeholder hash {placeholder_hash}"

cli = (ROOT / "tools/proposal-builder/phase13_governance_proposal_cli_20260606.ts").read_text(encoding="utf-8")
for phrase in [
    "phase13.governance_proposal_cli.v1",
    "non_canonical_governance_proposal_operator_cli",
    "computePhase13GovernanceProposalCliReportHash",
    "reportHash",
    "canonicalAuthority: false",
    "--package-out",
]:
    assert phrase in cli, f"Phase 13 proposal CLI missing: {phrase}"

proposal_custody_cli = (ROOT / "tools/proposal-builder/phase13_governance_proposal_custody_cli_20260606.ts").read_text(encoding="utf-8")
for phrase in [
    "phase13.governance_proposal_custody.v1",
    "non_canonical_governance_proposal_custody_rehearsal",
    "computePhase13GovernanceProposalCustodyReportHash",
    "reportHash",
    "phase13_governance_proposal_package_hash",
    "governance_proposal_signature_verified",
    "governance_proposal_cas_upload_fetch_verified",
    "governance_proposal_duplicate_index_updated",
    "duplicate_proposal_id_detected",
    "duplicate_package_hash_detected",
    "LOCAL_PROPOSAL_CAS_INDEX_NOT_PRODUCTION_DUPLICATE_ENGINE",
]:
    assert phrase in proposal_custody_cli, f"Phase 13 proposal custody CLI missing: {phrase}"

proposal_breadth_matrix = (ROOT / "content/governance-fixtures/phase13_governance_proposal_breadth_matrix_20260606.json").read_text(encoding="utf-8")
for phrase in [
    "phase13.governance_proposal_breadth_matrix.v1",
    "LOCAL_GOVERNANCE_PROPOSAL_BREADTH_NOT_ACTIVATION",
    "region_expansion",
    "dungeon_expansion",
    "gui_content_pack",
    "balance_patch",
    "emergency_pause",
    "deprecation_or_supersession",
    '"clientCanActivateProposal": false',
]:
    assert phrase in proposal_breadth_matrix, f"Phase 13 proposal breadth matrix missing: {phrase}"

proposal_breadth_tool = (ROOT / "tools/proposal-builder/phase13_governance_proposal_breadth_matrix_20260606.ts").read_text(encoding="utf-8")
for phrase in [
    "PHASE13_REQUIRED_PROPOSAL_TYPES",
    "phase13.governance_proposal_breadth_matrix_report.v1",
    "non_canonical_governance_proposal_breadth_validator",
    "matrix_missing_required_proposal_types",
    "policy_allows_client_activation",
    "governance_proposal_cases_packaged",
]:
    assert phrase in proposal_breadth_tool, f"Phase 13 proposal breadth validator missing: {phrase}"

governance_policy_matrix = (ROOT / "content/governance-fixtures/phase13_governance_policy_matrix_20260607.json").read_text(encoding="utf-8")
for phrase in [
    "phase13.governance_policy_matrix.v1",
    "LOCAL_GOVERNANCE_POLICY_MATRIX_NOT_GOVERNOR_OR_TIMELOCK",
    "standard_region_quorum_and_threshold_pass",
    "standard_region_quorum_fail",
    "balance_patch_threshold_fail",
    "emergency_pause_fast_timelock_pass",
    "clientCanSetGovernancePolicy",
    "governor_timelock_design_audit_required",
]:
    assert phrase in governance_policy_matrix, f"Phase 13 governance policy matrix missing: {phrase}"

governance_policy_tool = (ROOT / "tools/proposal-builder/phase13_governance_policy_matrix_20260607.ts").read_text(encoding="utf-8")
for phrase in [
    "PHASE13_REQUIRED_GOVERNANCE_POLICY_CASES",
    "phase13.governance_policy_matrix_check.v1",
    "non_canonical_governance_policy_matrix_validator",
    "matrix_missing_required_policy_cases",
    "computePhase13GovernancePolicyCaseHash",
    "computePhase13GovernancePolicyMatrixReportHash",
    "reportHash",
    "case_hash_mismatch",
    "policy_allows_client_governance_policy_mutation",
    "governance_consensus_preview_cases_verified",
    "governor_timelock_audit_boundary_missing",
]:
    assert phrase in governance_policy_tool, f"Phase 13 governance policy validator missing: {phrase}"

proposal_moderation_matrix = (ROOT / "content/governance-fixtures/phase13_proposal_moderation_matrix_20260608.json").read_text(encoding="utf-8")
for phrase in [
    "phase13.proposal_moderation_matrix.v1",
    "LOCAL_PROPOSAL_MODERATION_REHEARSAL_NOT_PRODUCTION_REVIEW",
    "duplicate_region_content_blocked",
    "protected_visual_asset_blocked",
    "creator_script_payload_rejected",
    "authority_claim_rejected",
    "unsafe_content_rating_blocked",
    '"productionModerationAuthority": false',
]:
    assert phrase in proposal_moderation_matrix, f"Phase 13 proposal moderation matrix missing: {phrase}"

proposal_moderation_tool = (ROOT / "tools/proposal-builder/phase13_proposal_moderation_matrix_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "PHASE13_REQUIRED_MODERATION_CASES",
    "PHASE13_REQUIRED_MODERATION_CATEGORIES",
    "phase13.proposal_moderation_matrix_report.v1",
    "non_canonical_proposal_moderation_rehearsal_validator",
    "matrix_missing_required_moderation_cases",
    "computePhase13ProposalModerationCaseHash",
    "computePhase13ProposalModerationMatrixReportHash",
    "reportHash",
    "case_hash_mismatch",
    "policy_allows_client_production_moderation",
    "unsafe_executable_payload",
    "proposal_moderation_blocking_reasons_verified",
]:
    assert phrase in proposal_moderation_tool, f"Phase 13 proposal moderation validator missing: {phrase}"

governance_indexer = (ROOT / f"indexer/governance-indexer/phase13_governance_event_indexer_{VER}.ts").read_text(encoding="utf-8")
for phrase in [
    "phase13.governance_indexer_diff.v1",
    "non_canonical_governance_indexer_mirror",
    "decodePhase13GovernanceRegistryLog",
    "Phase13GovernanceEventStore",
    "ProposalVoteCast",
    "ProposalActivated",
    "ProposalAppealEvidenceRecorded",
    "ProposalReviewAttested",
    "ProposalConsensusTallyRecorded",
    "ProposalConsensusVoterEvidenceRecorded",
    "ProposalActivationReadinessRecorded",
    "PHASE13_PROPOSAL_APPEAL_EVIDENCE_RECORDED_TOPIC0",
    "PHASE13_PROPOSAL_REVIEW_ATTESTED_TOPIC0",
    "PHASE13_PROPOSAL_CONSENSUS_TALLY_RECORDED_TOPIC0",
    "PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0",
    "PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0",
    "decodePhase13ProposalConsensusVoterEvidenceRecorded",
    "decodePhase13ProposalActivationReadinessRecorded",
    "consensusEligibleVoterRootHash",
    "activationIndexerClientSyncHash",
    "governance_indexer_is_rebuildable_not_canonical",
    "governance_indexer_cannot_activate_or_approve_canon",
    "isPhase13GovernanceIndexerCanonicalAuthority",
]:
    assert phrase in governance_indexer, f"Phase 13 governance indexer missing: {phrase}"

governance_writer = (ROOT / "indexer/persistence/phase13_postgres_governance_writer_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "non_canonical_governance_indexer_mirror",
    "upsert_phase13_governance_metadata",
    "upsert_phase13_governance_proposal",
    "upsert_phase13_governance_vote",
    "INSERT INTO phase13_governance_proposals",
    "INSERT INTO phase13_governance_votes",
    "consensus_eligible_voter_root_hash",
    "activation_indexer_client_sync_hash",
    "proposal.consensusEligibleVoterRootHash",
    "proposal.activationIndexerClientSyncHash",
    "activationAuthority !== false",
]:
    assert phrase in governance_writer, f"Phase 13 governance Postgres writer missing: {phrase}"

governance_persist = (ROOT / "tools/indexer/phase13_governance_persist_cli_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "phase13.governance_persist_report.v1",
    "non_canonical_governance_persistence_operator",
    "governance_persistence_is_rebuildable_indexer_mirror_not_activation_or_chain_finality",
    "governance_diff_authority_invalid",
    "governance_diff_activation_authority_invalid",
    "governance_diff_empty",
    "PHASE08_INDEXER_DATABASE_URL",
]:
    assert phrase in governance_persist, f"Phase 13 governance persist CLI missing: {phrase}"

governance_api = (ROOT / "indexer/api/phase13_governance_sync_endpoint_20260608.ts").read_text(encoding="utf-8")
for phrase in [
    "PHASE13_GOVERNANCE_SYNC_PATH",
    "PHASE13_GOVERNANCE_PROPOSAL_PATH",
    "PHASE13_GOVERNANCE_VOTES_PATH",
    "non_canonical_governance_indexer_api",
    "createGovernanceDiff",
    "getProposal",
    "listVotes",
    "activationAuthority: false",
    "governance_api_is_rebuildable_not_activation_or_canon",
]:
    assert phrase in governance_api, f"Phase 13 governance API missing: {phrase}"

indexer_http_runtime = (ROOT / "indexer/runtime/phase08_indexer_http_server_20260526.ts").read_text(encoding="utf-8")
for phrase in [
    "Phase13GovernanceSyncEndpoint",
    "Phase13PostgresGovernanceReadModel",
    "Phase13LiveGovernancePostgresSink",
    "PHASE13_GOVERNANCE_INDEXER_BATCH_SIZE",
    "PHASE13_GOVERNANCE_REGISTRY_ADDRESSES",
    "decodePhase13GovernanceRegistryLog",
    "PHASE13_PROPOSAL_CONSENSUS_VOTER_EVIDENCE_RECORDED_TOPIC0",
    "PHASE13_PROPOSAL_ACTIVATION_READINESS_RECORDED_TOPIC0",
    "optionalString",
]:
    assert phrase in indexer_http_runtime, f"Phase 13 governance HTTP runtime wiring missing: {phrase}"

governance_runtime = (ROOT / f"engine/governance-runtime/phase13_governance_status_model_{VER}.gd").read_text(encoding="utf-8")
for phrase in [
    "phase13.governance_runtime_status.v1",
    "phase13.governance_runtime_indexer_diff_view.v1",
    "phase13.governance_runtime_policy.v1",
    "CLIENT_GOVERNANCE_STATUS_DISPLAY_NOT_CANONICAL",
    "interpret_proposal_mirror",
    "interpret_indexer_diff",
    "runtime_policy_snapshot",
    "client_can_activate_proposal",
    "governance_runtime_cannot_activate_or_approve_canon",
]:
    assert phrase in governance_runtime, f"Phase 13 governance runtime missing: {phrase}"

# Contract scaffolds must disclaim production authority, emit events, and enforce bootstrap executor/timelock guards
contract = (ROOT / f"chain/contracts/src/Phase13GovernanceProposalRegistry_{VER}.sol").read_text(encoding="utf-8")
for phrase in [
    "Not audited",
    "Not production-ready",
    "ProposalSubmitted",
    "ProposalActivated",
    "is UniverseAccess",
    "onlyGovernance",
    "whenNotPaused",
    "EmptyProposalId",
    "EmptyContentPackageHash",
    "EmptyValidationReportHash",
    "EmptyRiskReportHash",
    "EmptyRolloutPlanHash",
    "EmptyRollbackPlanHash",
    "SelfSupersession",
    "SupersessionKindRequired",
    "SupersededProposalNotFound",
    "SupersededProposalNotActive",
    "ProposalSuperseded",
    "TimelockNotExpired",
    "TimelockNotFuture",
    "TimelockDelayTooShort",
    "BOOTSTRAP_MIN_TIMELOCK_DELAY",
    "VotingPeriodNotClosed",
    "BOOTSTRAP_VOTING_PERIOD",
    "AppealDelayNotElapsed",
    "BOOTSTRAP_APPEAL_DELAY",
    "proposalAppealOpensAt",
    "BOOTSTRAP_MIN_REVIEW_ATTESTATIONS",
    "BOOTSTRAP_BPS_DENOMINATOR",
    "BOOTSTRAP_QUORUM_BPS",
    "BOOTSTRAP_APPROVAL_THRESHOLD_BPS",
    "REVIEW_KIND_AUTOMATED_VALIDATOR",
    "REVIEW_KIND_SECURITY",
    "REVIEW_KIND_BALANCE",
    "REVIEW_KIND_LORE",
    "REVIEW_KIND_MODERATION",
    "proposalReviewAttestationCount",
    "proposalReviewAttestationKindCount",
    "proposalReviewAttestationHashUsed",
    "proposalReviewAttesterUsed",
    "proposalReviewAttestationKindUsed",
    "bootstrapReviewAttesterApproved",
    "setBootstrapReviewAttester",
    "recordReviewAttestation",
    "ProposalReviewAttested",
    "BootstrapReviewAttesterSet",
    "EmptyReviewAttester",
    "EmptyReviewAttestationHash",
    "ReviewAttestationContentPackageMismatch",
    "reviewedContentPackageHash",
    "proposalContentPackageHash",
    "InvalidReviewAttestationKind",
    "DuplicateReviewAttestationHash",
    "DuplicateReviewAttester",
    "DuplicateReviewAttestationKind",
    "ReviewAttesterNotApproved",
    "ProposalNotInReviewForAttestation",
    "InsufficientReviewAttestations",
    "proposalConsensusTallyHash",
    "proposalConsensusTallyPassed",
    "proposalActivationReadinessContentHash",
    "proposalActivationSchemaSupportHash",
    "proposalActivationIndexerClientSyncHash",
    "proposalActivationReadinessRecorded",
    "recordActivationReadiness",
    "ProposalActivationReadinessRecorded",
    "recordConsensusTally",
    "recordConsensusRejectionTally",
    "ProposalConsensusTallyRecorded",
    "proposalConsensusEligibleVoterRootHash",
    "proposalConsensusVoteWeightRootHash",
    "proposalConsensusDelegationRootHash",
    "proposalConsensusVoterEvidenceRecorded",
    "recordConsensusVoterEvidence",
    "ProposalConsensusVoterEvidenceRecorded",
    "EmptyConsensusTallyHash",
    "ProposalNotVotingForConsensus",
    "ConsensusTallyBeforeVotingClosed",
    "ConsensusEligibleWeightZero",
    "ConsensusParticipationExceedsEligible",
    "ConsensusParticipationBelowQuorum",
    "ConsensusApprovalBelowThreshold",
    "ConsensusTallyAlreadyRecorded",
    "ConsensusTallyPassesApprovalThreshold",
    "ConsensusTallyPassedCannotReject",
    "ConsensusTallyRequiredForVotingRejection",
    "ConsensusTallyNotPassed",
    "EmptyConsensusEligibleVoterRootHash",
    "EmptyConsensusVoteWeightRootHash",
    "EmptyConsensusDelegationRootHash",
    "ProposalNotVotingForVoterEvidence",
    "ConsensusVoterEvidenceBeforeVotingClosed",
    "ConsensusVoterEvidenceAlreadyRecorded",
    "ConsensusVoterEvidenceNotRecorded",
    "EmptyActivationSchemaSupportHash",
    "EmptyActivationIndexerClientSyncHash",
    "ActivationReadinessContentPackageMismatch",
    "ActivationReadinessAlreadyRecorded",
    "ProposalNotTimelockedForActivationReadiness",
    "ActivationReadinessNotRecorded",
    "ProposalNotApproved",
    "ProposalNotTimelocked",
    "ProtectedLifecycleStatus",
    "InvalidPreApprovalLifecycleTransition",
    "ProposalNotVotingForApproval",
    "ProposalNotRejectableFromStatus",
    "ProposalNotRejectedForAppeal",
    "ProposalNotActiveForCanonRetirement",
    "EmptyStatusReasonHash",
    "ProposalStatus.Draft",
    "ProposalStatus.Submitted",
    "ProposalStatus.Rejected",
    "ProposalStatus.Appealed",
    "ProposalStatus.Paused",
    "ProposalStatus.Deprecated",
    "ProposalStatus.Migrated",
    "ProposalStatus.Superseded",
    "contentPackageProposalId",
    "DuplicateContentPackageHash",
    "proposalAppealContentPackageHash",
    "proposalAppealEvidenceHash",
    "proposalAppealEvidenceRecorded",
    "recordAppealEvidence",
    "ProposalAppealEvidenceRecorded",
    "EmptyAppealContentPackageHash",
    "EmptyAppealEvidenceHash",
    "AppealEvidenceAlreadyRecorded",
    "ProposalNotRejectedForAppealEvidence",
    "AppealEvidenceNotRecorded",
]:
    assert phrase in contract, f"Contract scaffold missing: {phrase}"

contract_tests = (ROOT / "chain/contracts/test/Phase13GovernanceProposalRegistry.t.sol").read_text(encoding="utf-8")
for phrase in [
    "Phase13GovernanceProposalRegistryTest",
    "testFuzzPhase13SubmissionRequiresProposalAndReviewHashes",
    "testFuzzPhase13SubmissionDeduplicatesContentPackageHash",
    "testFuzzPhase13SupersessionRequiresExistingDifferentProposal",
    "testFuzzPhase13SupersessionReferenceRequiresSupersessionKind",
    "testFuzzPhase13SupersessionLinksExistingProposalWithoutMutatingOriginal",
    "testFuzzPhase13SupersessionActivationRequiresActiveTarget",
    "testFuzzPhase13SupersessionActivationMarksOriginalSuperseded",
    "testFuzzPhase13GovernanceLifecycleRequiresExecutorAndTimelock",
    "testFuzzPhase13ActivationRequiresTimelockExpiry",
    "testFuzzPhase13ProtectedLifecycleStatusesRequireDedicatedFunctions",
    "testFuzzPhase13RejectedAndAppealedRequireReasonHash",
    "testFuzzPhase13AppealRecordsAndRequiresPlaceholderDelay",
    "testFuzzPhase13RejectionRequiresReviewOrVotingSource",
    "testFuzzPhase13RejectionRecordsReasonedReviewTransition",
    "testFuzzPhase13AppealRequiresRejectedProposal",
    "testFuzzPhase13AppealRequiresRecordedEvidence",
    "testFuzzPhase13PreApprovalLifecycleRequiresOrderedSource",
    "testFuzzPhase13ReviewAttestationRequiresExecutor",
    "testFuzzPhase13ReviewAttestationRequiresReviewStatus",
    "testFuzzPhase13ReviewAttestationRequiresEvidenceHash",
    "testFuzzPhase13ReviewAttestationRequiresMatchingContentPackageHash",
    "testFuzzPhase13ReviewAttesterApprovalRequiresGovernanceAndReviewer",
    "testFuzzPhase13ReviewAttestationRequiresReviewer",
    "testFuzzPhase13ReviewAttestationRequiresApprovedReviewer",
    "testFuzzPhase13ReviewAttestationDeduplicatesEvidenceHash",
    "testFuzzPhase13ReviewAttestationDeduplicatesReviewer",
    "testFuzzPhase13ReviewAttestationRequiresValidReviewKind",
    "testFuzzPhase13ReviewAttestationDeduplicatesReviewKind",
    "testFuzzPhase13VotingRequiresMinimumReviewAttestations",
    "testFuzzPhase13ConsensusTallyRequiresVotingClosedAndPassing",
    "testFuzzPhase13ConsensusTallyIsSingleAssignment",
    "testFuzzPhase13ConsensusRejectionTallyRequiresFailedOutcome",
    "testFuzzPhase13ConsensusRequiresRecordedVoterEvidence",
    "testFuzzInvalidConsensusVoterEvidenceDoesNotMutateConsensusState",
    "testFuzzPhase13ApprovalRequiresPassedConsensusTally",
    "testFuzzPhase13VotingRejectionRequiresFailedConsensusTally",
    "testFuzzPhase13PassedConsensusTallyBlocksVotingRejection",
    "testFuzzPhase13PreApprovalLifecycleRequiresReasonHash",
    "testFuzzPhase13VotingWindowRecordsPlaceholderPeriod",
    "testFuzzPhase13VotingDecisionRequiresClosedWindow",
    "testFuzzPhase13ApprovalRequiresVotingProposal",
    "testFuzzPhase13ApprovalRequiresReasonHash",
    "testFuzzPhase13CanonicalRetirementRequiresActiveProposal",
    "testFuzzPhase13CanonicalRetirementRequiresReasonHash",
    "testFuzzPhase13CanonicalRetirementRecordsReasonedActiveTransition",
    "protectedStatusKind",
    "protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Draft",
    "protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Submitted",
    "protectedStatus = Phase13GovernanceTypes_20260521.ProposalStatus.Superseded",
    "testFuzzPhase13TimelockScheduleRequiresApprovedFutureDelay",
    "testFuzzPhase13ActivationReadinessRequiresTimelockedMatchingEvidence",
    "testFuzzPhase13PauseBlocksSubmissionTimelockAndActivation",
    "UniverseAccess.NotGovernance.selector",
    "UniverseAccess.Paused.selector",
    "EmptyProposalId.selector",
    "EmptyContentPackageHash.selector",
    "EmptyValidationReportHash.selector",
    "EmptyRiskReportHash.selector",
    "EmptyRolloutPlanHash.selector",
    "EmptyRollbackPlanHash.selector",
    "DuplicateContentPackageHash.selector",
    "SelfSupersession.selector",
    "SupersessionKindRequired.selector",
    "SupersededProposalNotFound.selector",
    "SupersededProposalNotActive.selector",
    "ProposalSuperseded",
    "_nonSupersessionProposalKind",
    '"supersession-kind-invalid-replacement"',
    "assertEq(_supersedes(originalProposalId), bytes32(0))",
    "assertEq(registry.contentPackageProposalId(contentPackageHash), originalProposalId)",
    '"duplicate-content-replay"',
    "uint256(originalStatus)",
    "uint256(Phase13GovernanceTypes_20260521.ProposalStatus.Superseded)",
    'keccak256("ProposalSuperseded(bytes32,bytes32)")',
    "TimelockNotExpired.selector",
    "TimelockNotFuture.selector",
    "TimelockDelayTooShort.selector",
    "VotingPeriodNotClosed.selector",
    "AppealDelayNotElapsed.selector",
    "EmptyAppealContentPackageHash.selector",
    "EmptyAppealEvidenceHash.selector",
    "AppealEvidenceAlreadyRecorded.selector",
    "ProposalNotRejectedForAppealEvidence",
    "AppealEvidenceNotRecorded.selector",
    "EmptyReviewAttester.selector",
    "EmptyReviewAttestationHash.selector",
    "ReviewAttestationContentPackageMismatch",
    "InvalidReviewAttestationKind.selector",
    "DuplicateReviewAttestationHash.selector",
    "DuplicateReviewAttester.selector",
    "DuplicateReviewAttestationKind.selector",
    "ReviewAttesterNotApproved.selector",
    "ProposalNotInReviewForAttestation",
    "InsufficientReviewAttestations.selector",
    "EmptyConsensusTallyHash.selector",
    "ProposalNotVotingForConsensus",
    "ConsensusTallyBeforeVotingClosed",
    "ConsensusEligibleWeightZero",
    "ConsensusParticipationExceedsEligible",
    "ConsensusParticipationBelowQuorum",
    "ConsensusApprovalBelowThreshold",
    "ConsensusTallyAlreadyRecorded",
    "ConsensusTallyPassesApprovalThreshold",
    "ConsensusTallyPassedCannotReject",
    "ConsensusTallyRequiredForVotingRejection",
    "ConsensusTallyNotPassed",
    "EmptyConsensusEligibleVoterRootHash.selector",
    "EmptyConsensusVoteWeightRootHash.selector",
    "EmptyConsensusDelegationRootHash.selector",
    "ProposalNotVotingForVoterEvidence",
    "ConsensusVoterEvidenceBeforeVotingClosed",
    "ConsensusVoterEvidenceAlreadyRecorded",
    "ConsensusVoterEvidenceNotRecorded",
    "EmptyActivationSchemaSupportHash.selector",
    "EmptyActivationIndexerClientSyncHash.selector",
    "ActivationReadinessContentPackageMismatch",
    "ActivationReadinessAlreadyRecorded",
    "ProposalNotTimelockedForActivationReadiness",
    "ActivationReadinessNotRecorded",
    "ProposalNotApproved.selector",
    "ProtectedLifecycleStatus.selector",
    "InvalidPreApprovalLifecycleTransition",
    "ProposalNotVotingForApproval",
    "ProposalNotRejectableFromStatus",
    "ProposalNotRejectedForAppeal",
    "ProposalNotActiveForCanonRetirement",
    "EmptyStatusReasonHash.selector",
    'keccak256("validated-before-voting")',
    'keccak256("review-before-voting")',
    'keccak256("voting-before-approval")',
    "currentTimestamp + shortDelay",
    "registry.BOOTSTRAP_MIN_TIMELOCK_DELAY()",
    'keccak256("early-voting-decision")',
    'keccak256("closed-voting-decision")',
    'keccak256("early-appeal-evidence")',
    'keccak256("delayed-appeal-evidence")',
    '"appeal-evidence-content-package"',
    '"appeal-evidence-report"',
    '"appeal-without-recorded-evidence"',
    '"appeal-with-recorded-evidence"',
    '"appeal-evidence-atomicity"',
    '"atomic-unauthorized-appeal-evidence"',
    "assertFalse(registry.proposalAppealEvidenceRecorded(proposalId))",
    "assertEq(registry.proposalAppealContentPackageHash(proposalId), bytes32(0))",
    "_recordAppealEvidence",
    'keccak256("unauthorized-review-attestation")',
    'keccak256("wrong-status-review-attestation")',
    '"wrong-reviewed-content-package"',
    '"content-mismatch-attestation"',
    "_contentPackageHash",
    '"missing-reviewer-attestation"',
    '"unapproved-reviewer-attestation"',
    '"approved-reviewer-attestation"',
    '"duplicate-review-attestation"',
    '"reviewer-first-attestation"',
    '"reviewer-second-attestation"',
    '"invalid-review-kind-attestation"',
    '"review-attestation-atomicity"',
    '"atomic-review-attestation"',
    "assertEq(registry.proposalReviewAttestationCount(proposalId), 0)",
    "assertEq(registry.proposalReviewAttestationKindCount(proposalId), 0)",
    '"kind-first-attestation"',
    '"kind-second-attestation"',
    "assertTrue(registry.proposalReviewAttestationHashUsed",
    "assertTrue(registry.proposalReviewAttesterUsed",
    "assertTrue(registry.proposalReviewAttestationKindUsed",
    "assertTrue(registry.bootstrapReviewAttesterApproved",
    "assertFalse(registry.bootstrapReviewAttesterApproved",
    "_reviewAttesterForIndex",
    "_reviewKindForIndex",
    '"insufficient-review-attestation"',
    '"sufficient-review-attestation"',
    '"valid-consensus-tally"',
    '"single-assignment-consensus-tally"',
    '"valid-failed-consensus-tally"',
    '"consensus-voter-evidence-recorded"',
    '"tally-without-voter-evidence"',
    '"consensus-voter-evidence-atomicity"',
    '"atomic-tally-without-voter-evidence"',
    "assertEq(registry.proposalConsensusEligibleVoterRootHash(proposalId), bytes32(0))",
    "assertEq(registry.proposalConsensusVoteWeightRootHash(proposalId), bytes32(0))",
    "assertEq(registry.proposalConsensusDelegationRootHash(proposalId), bytes32(0))",
    "_recordConsensusVoterEvidence",
    '"approval-without-consensus-tally"',
    '"reject-without-failed-consensus-tally"',
    '"reject-after-failed-consensus-tally"',
    '"reject-after-passed-consensus-tally"',
    '"wrong-activation-readiness-content-package"',
    '"activation-schema-support"',
    '"activation-indexer-client-sync"',
    '"activation-readiness-atomicity"',
    '"atomic-unauthorized-indexer-client-sync"',
    "assertFalse(registry.proposalActivationReadinessRecorded(proposalId))",
    "assertEq(registry.proposalActivationReadinessContentHash(proposalId), bytes32(0))",
    '"paused-schema-support"',
    "_recordActivationReadiness",
    '"closed-voting-decision-tally"',
    '"closed-voting-rejection-tally"',
    "_recordPassingConsensusTally",
    "_recordFailingConsensusTally",
    'keccak256("valid-rejection-evidence")',
    'keccak256("valid-appeal-evidence")',
    'keccak256("valid-canon-retirement-evidence")',
    '"timelock-schedule-atomicity"',
    '"timelock-schedule-atomic-approved"',
    '"activation-atomicity"',
    '"activation-atomic-superseded-target"',
    '"activation-atomic-supersession-replacement"',
    '"activation-atomic-readiness"',
    "assertEq(uint256(afterStatus), uint256(beforeStatus))",
    "assertEq(afterTimelockEndsAt, beforeTimelockEndsAt)",
    "assertEq(uint256(afterSupersededStatus), uint256(beforeSupersededStatus))",
]:
    assert phrase in contract_tests, f"Phase 13 governance registry test missing: {phrase}"

print("Phase 13 validation passed: 13 check groups passed.")
