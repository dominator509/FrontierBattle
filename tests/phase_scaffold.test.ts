import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { createHash, generateKeyPairSync } from "node:crypto";
import {
  validatePhase13Proposal,
  validatePhase13ProposalSchema,
} from "../tools/proposal-builder/phase13_proposal_validator_20260521";
import { packageProposal } from "../tools/proposal-builder/phase13_proposal_packager_20260521";
import { runPhase13GovernanceProposalCli } from "../tools/proposal-builder/phase13_governance_proposal_cli_20260606";
import { runPhase13GovernanceProposalCustodyCli } from "../tools/proposal-builder/phase13_governance_proposal_custody_cli_20260606";
import {
  evaluatePhase13GovernanceProposalBreadthMatrix,
  parsePhase13GovernanceProposalBreadthMatrix,
  PHASE13_GOVERNANCE_PROPOSAL_BREADTH_MATRIX_PATH,
  PHASE13_REQUIRED_PROPOSAL_TYPES,
  runPhase13GovernanceProposalBreadthMatrixCli,
} from "../tools/proposal-builder/phase13_governance_proposal_breadth_matrix_20260606";
import {
  computePhase13GovernancePolicyCaseHash,
  evaluatePhase13GovernancePolicyMatrix,
  parsePhase13GovernancePolicyMatrix,
  PHASE13_GOVERNANCE_POLICY_MATRIX_PATH,
  PHASE13_REQUIRED_GOVERNANCE_POLICY_CASES,
  runPhase13GovernancePolicyMatrixCli,
} from "../tools/proposal-builder/phase13_governance_policy_matrix_20260607";
import {
  computePhase13ProposalModerationCaseHash,
  evaluatePhase13ProposalModerationMatrix,
  parsePhase13ProposalModerationMatrix,
  PHASE13_PROPOSAL_MODERATION_MATRIX_PATH,
  PHASE13_REQUIRED_MODERATION_CASES,
  PHASE13_REQUIRED_MODERATION_CATEGORIES,
  runPhase13ProposalModerationMatrixCli,
} from "../tools/proposal-builder/phase13_proposal_moderation_matrix_20260608";
import {
  decodePhase13GovernanceRegistryLog,
  GOVERNANCE_PROPOSAL_CREATED_TOPIC0,
  GOVERNANCE_PROPOSAL_STATUS_CHANGED_TOPIC0,
  GOVERNANCE_PROPOSAL_VOTE_CAST_TOPIC0,
  isPhase13GovernanceIndexerCanonicalAuthority,
  PHASE13_PROPOSAL_ACTIVATED_TOPIC0,
  Phase13GovernanceEventStore,
  type Phase13GovernanceIndexerDiff,
} from "../indexer/governance-indexer/phase13_governance_event_indexer_20260521";
import {
  computePhase10EncounterArchetypeCaseHash,
  evaluatePhase10EncounterArchetypeMatrix,
  parsePhase10EncounterArchetypeMatrix,
  PHASE10_ENCOUNTER_ARCHETYPE_MATRIX_PATH,
  PHASE10_REQUIRED_ARCHETYPES,
  runPhase10EncounterArchetypeMatrixCli,
} from "../tools/combat/phase10_encounter_archetype_matrix_20260606";
import {
  computePhase10CombatBalanceCaseHash,
  evaluatePhase10CombatBalanceMatrix,
  parsePhase10CombatBalanceMatrix,
  PHASE10_COMBAT_BALANCE_MATRIX_PATH,
  PHASE10_REQUIRED_COMBAT_BALANCE_CASES,
  runPhase10CombatBalanceMatrixCli,
} from "../tools/combat/phase10_combat_balance_matrix_20260607";
import {
  computePhase10DeathWorkflowCaseHash,
  evaluatePhase10DeathWorkflowMatrix,
  parsePhase10DeathWorkflowMatrix,
  PHASE10_DEATH_WORKFLOW_MATRIX_PATH,
  PHASE10_REQUIRED_DEATH_WORKFLOW_CASES,
  runPhase10DeathWorkflowMatrixCli,
} from "../tools/combat/phase10_death_workflow_matrix_20260608";
import {
  computePhase12RegionContentHash,
  evaluatePhase12RegionContentBreadthMatrix,
  parsePhase12RegionContentBreadthMatrix,
  PHASE12_REGION_CONTENT_BREADTH_MATRIX_PATH,
  PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES,
  runPhase12RegionContentBreadthMatrixCli,
} from "../tools/world/phase12_region_content_breadth_matrix_20260606";
import {
  buildPhase12ProceduralPreviewOutput,
  evaluatePhase12ProceduralPreviewPlan,
  parsePhase12ProceduralPreviewPlan,
  PHASE12_PROCEDURAL_PREVIEW_PLAN_PATH,
  PHASE12_REQUIRED_PROCEDURAL_ANCHOR_KINDS,
  runPhase12ProceduralPreviewCli,
} from "../tools/world/phase12_procedural_preview_generator_20260608";
import {
  computePhase12CoordinateChunkCollisionHash,
  computePhase12CoordinateChunkContentHash,
  computePhase12CoordinateRegionManifestHash,
  computePhase12CoordinateZoneManifestHash,
  evaluatePhase12CoordinateRegistryHookFixture,
  parsePhase12CoordinateRegistryHookFixture,
  PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH,
  runPhase12CoordinateRegistryHookCli,
} from "../tools/world/phase12_coordinate_registry_hook_validator_20260608";
import {
  buildPhase12TitleLocationHandoffPackage,
  runPhase12TitleLocationHandoffPackageCli,
} from "../tools/world/phase12_title_location_handoff_package_20260608";
import {
  evaluatePhase12ContentAddressedAssetManifest,
  fetchPhase12WorldAssetPackage,
  parsePhase12ContentAddressedAssetManifest,
  PHASE12_CONTENT_ADDRESSED_ASSET_MANIFEST_PATH,
  PHASE12_REQUIRED_WORLD_ASSET_KINDS,
  runPhase12ContentAddressedAssetFetchCli,
} from "../tools/world/phase12_content_addressed_asset_fetcher_20260608";
import {
  buildPhase12WorldRegionProposalIndexerDiffFromFixture,
  computePhase12RegionProposalEventManifestHash,
  decodePhase12WorldRegionOrProposalLog,
  isPhase12WorldRegionProposalIndexerCanonicalAuthority,
  parsePhase12RegionProposalIndexerFixture,
  PHASE12_REGION_PROPOSAL_INDEXER_FIXTURE_PATH,
  Phase12WorldRegionProposalEventStore,
  runPhase12WorldRegionProposalIndexerCli,
} from "../indexer/world-indexer/phase12_world_region_proposal_indexer_20260608";
import {
  computePhase11RpgBalanceCaseHash,
  evaluatePhase11RpgBalanceMatrix,
  parsePhase11RpgBalanceMatrix,
  PHASE11_REQUIRED_RPG_BALANCE_CASES,
  PHASE11_RPG_BALANCE_MATRIX_PATH,
  runPhase11RpgBalanceMatrixCli,
} from "../tools/rpg/phase11_rpg_balance_matrix_20260608";
import {
  evaluatePhase11EconomyTitleSettlementMatrix,
  parsePhase11EconomyTitleSettlementMatrix,
  PHASE11_ECONOMY_TITLE_SETTLEMENT_MATRIX_PATH,
  PHASE11_REQUIRED_ECONOMY_TITLE_CATEGORIES,
  runPhase11EconomyTitleSettlementMatrixCli,
} from "../tools/rpg/phase11_economy_title_settlement_matrix_20260608";
import {
  buildPhase11EconomyOperationHandoff,
  runPhase11EconomyOperationHandoffCli,
} from "../tools/rpg/phase11_economy_operation_handoff_cli_20260608";
import {
  evaluatePhase11PvpAntiFarmXpMatrix,
  parsePhase11PvpAntiFarmXpMatrix,
  PHASE11_PVP_ANTI_FARM_XP_MATRIX_PATH,
  PHASE11_REQUIRED_PVP_ANTI_FARM_XP_CASES,
  runPhase11PvpAntiFarmXpMatrixCli,
} from "../tools/rpg/phase11_pvp_anti_farm_xp_matrix_20260608";
import {
  evaluatePhase11SpeciesReadinessManifest,
  parsePhase11SpeciesReadinessManifest,
  PHASE11_SPECIES_READINESS_MANIFEST_PATH,
  runPhase11SpeciesReadinessManifestCli,
} from "../tools/rpg/phase11_species_readiness_manifest_20260608";
import { validatePhase15Evidence, canSettleCanonDirectly } from "../networking/session-validator/phase15_session_validator_20260521";
import { Phase15CommandRelay } from "../networking/relay/phase15_command_relay_20260521";
import {
  Phase15SessionRuntime,
  phase15StableHash,
  type Phase15ReplayEvidence,
  type Phase15RuntimeCommand,
} from "../networking/session-runtime/phase15_session_runtime_20260527";
import {
  buildPhase15NetworkIntegrityReview,
  isPhase15NetworkIntegrityReviewCanonicalAuthority,
} from "../networking/anti-cheat/phase15_network_integrity_monitor_20260521";
import {
  buildPhase15CommandLogHash,
  enforcePhase15AntiCheatReplay,
  isPhase15AntiCheatReplayEnforcementCanonicalAuthority,
} from "../networking/anti-cheat/phase15_anti_cheat_replay_enforcer_20260521";
import {
  buildPhase15ReplayOperatorReviewQueue,
  runPhase15ReplayOperatorReviewCli,
} from "../networking/anti-cheat/phase15_replay_operator_review_cli_20260608";
import {
  computePhase15Phase10ValidatorReplayCaseHash,
  evaluatePhase15Phase10ValidatorReplayFixture,
  parsePhase15Phase10ValidatorReplayFixture,
  PHASE15_PHASE10_VALIDATOR_REPLAY_FIXTURE_PATH,
  runPhase15Phase10ValidatorReplayHarnessCli,
  type Phase15Phase10ValidatorReplayFixture,
} from "../networking/anti-cheat/phase15_phase10_validator_replay_harness_20260608";
import {
  evaluatePhase15AccountDeviceSessionRiskPolicy,
  isPhase15AccountDeviceSessionRiskPolicyCanonicalAuthority,
} from "../networking/anti-cheat/phase15_account_device_session_risk_policy_20260601";
import {
  computePhase15TransportResyncSnapshotHash,
  computePhase15TransportSessionConfigHash,
  computePhase15TransportSimulationCaseHash,
  evaluatePhase15TransportSimulationMatrix,
  parsePhase15TransportSimulationMatrix,
  runPhase15TransportSimulationCli,
} from "../networking/transport/phase15_transport_simulation_harness_20260606";
import {
  buildPhase15TransportReplayStorageHandoff,
  runPhase15TransportReplayStorageHandoffCli,
} from "../networking/transport/phase15_transport_replay_storage_handoff_cli_20260608";
import {
  evaluatePhase15WalletAuthChallengeMatrix,
  parsePhase15WalletAuthChallengeMatrix,
  PHASE15_REQUIRED_WALLET_AUTH_CASES,
  PHASE15_WALLET_AUTH_CHALLENGE_PATH,
  runPhase15WalletAuthChallengeCli,
} from "../networking/auth/phase15_wallet_auth_challenge_cli_20260608";
import {
  computePhase16HostAbuseReputationCaseHash,
  evaluatePhase16HostAbuseReputationMatrix,
  parsePhase16HostAbuseReputationMatrix,
  PHASE16_HOST_ABUSE_REPUTATION_MATRIX_PATH,
  PHASE16_REQUIRED_HOST_ABUSE_CASES,
  runPhase16HostAbuseReputationMatrixCli,
} from "../networking/hosting/phase16_host_abuse_reputation_matrix_20260608";
import {
  buildPhase16HostDiscoveryHandoff,
  runPhase16HostDiscoveryHandoffCli,
} from "../networking/hosting/phase16_host_discovery_handoff_cli_20260608";
import {
  evaluatePhase21ManifestTrustBundle,
  parsePhase21ManifestTrustBundle,
  runPhase21ManifestTrustBundleCli,
} from "../tools/manifest-trust/phase21_manifest_trust_bundle_20260606";
import {
  acceptTelemetryReport,
  type Phase18TelemetryReport,
} from "../telemetry/backend/phase18_telemetry_ingest_api_20260521";
import {
  evaluatePhase18TelemetryPrivacyTriage,
  isPhase18TelemetryPrivacyTriageCanonicalAuthority,
  type Phase18TelemetryPrivacyOperations,
  type Phase18TelemetryTriageReport,
} from "../telemetry/backend/phase18_telemetry_privacy_triage_gate_20260525";
import {
  buildPhase18TelemetryAdminDashboardView,
  computePhase18TelemetrySymbolArtifactHash,
  computePhase18TelemetrySymbolSourceMapHash,
  isPhase18TelemetryAdminDashboardCanonicalAuthority,
} from "../telemetry/backend/phase18_admin_dashboard_model_20260521";
import {
  buildPhase18AdminDashboardCliReport,
  parsePhase18AdminDashboardFixture,
  runPhase18AdminDashboardCli,
  type Phase18AdminDashboardFixture,
} from "../telemetry/backend/phase18_admin_dashboard_cli_20260608";
import {
  evaluatePhase18CrashSymbolEvidence,
  parsePhase18CrashSymbolEvidenceInput,
  runPhase18CrashSymbolEvidenceCli,
} from "../telemetry/backend/phase18_crash_symbol_evidence_cli_20260606";
import {
  computePhase18CrashFamilyBundleHash,
  computePhase18CrashFamilyCaseHash,
  computePhase18CrashFamilySourceMapHash,
  computePhase18CrashFamilySymbolArtifactHash,
  evaluatePhase18CrashFamilyMatrix,
  parsePhase18CrashFamilyMatrix,
  PHASE18_CRASH_FAMILY_MATRIX_PATH,
  runPhase18CrashFamilyMatrixCli,
} from "../telemetry/backend/phase18_crash_family_matrix_cli_20260606";
import {
  evaluatePhase18PrivacyRequest,
  parsePhase18PrivacyRequestInput,
  runPhase18PrivacyRequestCli,
  type Phase18PrivacyRequestInput,
} from "../telemetry/backend/phase18_privacy_request_cli_20260606";
import {
  buildPhase18PrivacyRequestOperationReport,
  runPhase18PrivacyRequestOperationCli,
} from "../telemetry/backend/phase18_privacy_request_operation_cli_20260608";
import {
  buildPhase18RetentionJobReport,
  parsePhase18RetentionJobFixture,
  runPhase18RetentionJobCli,
  type Phase18RetentionJobFixture,
} from "../telemetry/backend/phase18_retention_job_cli_20260608";
import {
  buildPhase18ScreenshotPermissionReport,
  computePhase18ScreenshotAttachmentMetadataHash,
  parsePhase18ScreenshotPermissionFixture,
  runPhase18ScreenshotPermissionCli,
  type Phase18ScreenshotPermissionFixture,
} from "../telemetry/backend/phase18_screenshot_permission_cli_20260608";
import {
  evaluatePhase18TelemetryRestoreDrill,
  parsePhase18TelemetryRestoreFixture,
  runPhase18TelemetryRestoreDrillCli,
  type Phase18TelemetryRestoreFixture,
} from "../telemetry/backend/phase18_telemetry_restore_drill_cli_20260607";
import {
  buildPhase21SchemaFixtureMatrixReport,
  PHASE21_SCHEMA_FIXTURE_PAIRS,
  runPhase21SchemaFixtureMatrixCli,
} from "../tools/schema/phase21_schema_fixture_matrix_20260608";
import { evaluatePhase19SecurityGate } from "../tools/testing/phase19_security_gate_model_20260521";
import { validatePhase19TestMatrix } from "../tools/testing/phase19_test_registry_20260521";
import {
  evaluatePhase21ContractGasBudgets,
  evaluatePhase21FormalGasReviewReadiness,
  isPhase21ContractGasBudgetCanonicalAuthority,
  type Phase21FormalGasReviewEvidence,
  type Phase21ContractGasBudgetManifest,
} from "../tools/contracts/phase21_contract_gas_budget_gate_20260524";
import {
  buildPhase21ContractGasReviewPackageReport,
  runPhase21ContractGasReviewPackageCli,
} from "../tools/contracts/phase21_contract_gas_review_package_cli_20260601";
import {
  buildPhase21BaseSepoliaDeploymentArtifact,
  runPhase21BaseSepoliaDeploymentArtifactCli,
} from "../tools/contracts/phase21_base_sepolia_deployment_artifact_20260531";
import {
  buildPhase21BaseSepoliaDeployReport,
  runPhase21BaseSepoliaDeployCli,
} from "../tools/contracts/phase21_base_sepolia_deploy_cli_20260603";
import {
  buildPhase21BaseSepoliaIndexerHandoffReport,
  runPhase21BaseSepoliaIndexerHandoffCli,
} from "../tools/contracts/phase21_base_sepolia_indexer_handoff_20260531";
import {
  buildPhase21BaseSepoliaPostDeployReport,
  runPhase21BaseSepoliaPostDeployCheckCli,
} from "../tools/contracts/phase21_base_sepolia_post_deploy_check_20260531";
import {
  buildPhase21BaseSepoliaSourceVerificationReport,
  runPhase21BaseSepoliaSourceVerificationCli,
} from "../tools/contracts/phase21_base_sepolia_source_verification_cli_20260531";
import {
  evaluatePhase21ContractDeploymentEvidenceAudit,
  runPhase21ContractDeploymentEvidenceAuditCli,
} from "../tools/contracts/phase21_contract_deployment_evidence_audit_cli_20260607";
import {
  buildPhase21ContractAccessControlReviewReport,
  runPhase21ContractAccessControlReviewCli,
} from "../tools/contracts/phase21_contract_access_control_review_cli_20260608";
import {
  collectPhase21SecretScanFiles,
  evaluatePhase21SecretScan,
  isPhase21SecretScanCanonicalAuthority,
  type Phase21SecretScanFile,
} from "../tools/security/phase21_secret_scan_classifier_20260524";
import {
  evaluatePhase21ManagedSecretStorageReadiness,
  isPhase21ManagedSecretStorageCanonicalAuthority,
  type Phase21ManagedSecretReference,
} from "../tools/security/phase21_managed_secret_storage_gate_20260526";
import {
  evaluatePhase21ExternalScanAuditReadiness,
  isPhase21ExternalScanAuditCanonicalAuthority,
  type Phase21ExternalScanEvidence,
  type Phase21ExternalScanProvider,
} from "../tools/security/phase21_external_scan_audit_gate_20260526";
import {
  computePhase19LocalSecurityEvidenceRefHash,
  evaluatePhase19LocalSecurityEvidencePackage,
  parsePhase19LocalSecurityEvidencePackage,
  PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
  PHASE19_REQUIRED_EXTERNAL_SECURITY_BOUNDARIES,
  PHASE19_REQUIRED_SECURITY_EVIDENCE_CATEGORIES,
  runPhase19LocalSecurityEvidencePackageCli,
} from "../tools/security/phase19_local_security_evidence_package_20260606";
import {
  evaluatePhase20CiCdEvidence,
  evaluatePhase21ProductionEvidenceReadiness,
  evaluatePhase20ReleaseGates,
  isPhase20CiCdEvidenceCanonicalAuthority,
  isPhase21ProductionEvidenceCanonicalAuthority,
} from "../tools/release/phase20_release_gate_checker_20260521";
import {
  evaluatePhase21ExternalEvidenceOperatorChecklist,
  parsePhase21ExternalEvidenceOperatorChecklist,
  PHASE21_EXTERNAL_EVIDENCE_OPERATOR_CHECKLIST_PATH,
  PHASE21_REQUIRED_EXTERNAL_EVIDENCE_SECTIONS,
  runPhase21ExternalEvidenceOperatorChecklistCli,
} from "../tools/production-evidence/phase21_external_evidence_operator_checklist_20260606";
import {
  collectPhase21GodotProjectFiles,
  evaluatePhase21GodotExportReadiness,
  isPhase21GodotExportReadinessCanonicalAuthority,
} from "../tools/release/phase21_godot_export_readiness_20260525";
import {
  evaluatePhase21PlatformExportExecutionReadiness,
  isPhase21PlatformExportExecutionCanonicalAuthority,
  type Phase21PlatformExportArtifact,
  type Phase21PlatformExportTarget,
} from "../tools/release/phase21_platform_export_execution_gate_20260526";
import {
  buildPhase21GodotExportedRuntimeDriftReport,
  buildPhase21GodotExportExecutionReport,
  runPhase21GodotExportExecutionCli,
  type Phase21GodotExportExecutionCliReport,
  type Phase21GodotSupportingExportArtifact,
} from "../tools/release/phase21_godot_export_execution_cli_20260531";
import { runPhase21GodotExportedRuntimeDriftCli } from "../tools/release/phase21_godot_exported_runtime_drift_cli_20260605";
import {
  buildPhase21GodotRuntimeSnapshotCliReport,
  runPhase21GodotRuntimeSnapshotCli,
  type Phase21GodotRuntimeSnapshot,
} from "../tools/release/phase21_godot_runtime_snapshot_cli_20260607";
import {
  buildPhase21GodotWebExportSmokeReport,
  runPhase21GodotWebExportSmokeCli,
} from "../tools/release/phase21_godot_web_export_smoke_cli_20260605";
import {
  buildPhase21GodotWebExportEvidenceBundleReport,
  runPhase21GodotWebExportEvidenceBundleCli,
} from "../tools/release/phase21_godot_web_export_evidence_bundle_cli_20260608";
import {
  buildPhase21GodotPlatformExportEvidenceBundleReport,
  runPhase21GodotPlatformExportEvidenceBundleCli,
} from "../tools/release/phase21_godot_platform_export_evidence_bundle_cli_20260608";
import {
  buildPhase21GodotWebBrowserSmokeReport,
  runPhase21GodotWebBrowserSmokeCli,
} from "../tools/release/phase21_godot_web_browser_smoke_cli_20260605";
import {
  buildPhase21GodotPlatformPromotionEvidenceReport,
  runPhase21GodotPlatformPromotionEvidenceCli,
} from "../tools/release/phase21_godot_platform_promotion_evidence_cli_20260605";
import {
  buildPhase21GodotPromotionPipelineReport,
  runPhase21GodotPromotionPipelineCli,
} from "../tools/release/phase21_godot_promotion_pipeline_cli_20260605";
import {
  buildPhase21ReleaseManifestFromGodotExportReport,
  runPhase21ReleaseManifestFromGodotExportCli,
} from "../tools/release/phase21_release_manifest_from_godot_export_cli_20260605";
import {
  buildPhase21CanonPackageSignReport,
  isPhase21CanonPackageSigningCanonicalAuthority,
  runPhase21CanonPackageSignCli,
} from "../tools/release/phase21_canon_package_sign_cli_20260531";
import {
  buildPhase21ReleaseManifestSignReport,
  runPhase21ReleaseManifestSignCli,
} from "../tools/release/phase21_release_manifest_sign_cli_20260531";
import {
  buildPhase21PublicVerificationBundleReport,
  isPhase21PublicVerificationBundleCanonicalAuthority,
  runPhase21PublicVerificationBundleCli,
} from "../tools/release/phase21_public_verification_bundle_cli_20260531";
import {
  evaluatePhase21SignedArtifactEvidenceReadiness,
  isPhase21SignedArtifactEvidenceCanonicalAuthority,
  type Phase21SignedArtifactEvidence,
  type Phase21SignedArtifactTarget,
} from "../tools/release/phase21_signed_artifact_evidence_gate_20260526";
import {
  buildPhase21SignedArtifactEvidenceCliReport,
  runPhase21SignedArtifactEvidenceCli,
} from "../tools/release/phase21_signed_artifact_evidence_cli_20260605";
import {
  buildPhase21SignedArtifactEvidenceFromManifestReport,
  runPhase21SignedArtifactEvidenceFromManifestCli,
} from "../tools/release/phase21_signed_artifact_evidence_from_manifest_cli_20260605";
import {
  buildPhase21WorldSettlementHandoff,
  isPhase21WorldSettlementHandoffCanonicalAuthority,
  type Phase21WorldSettlementIntent,
} from "../tools/world/phase21_world_settlement_handoff_20260527";
import {
  computePhase21WorldStressCaseHash,
  evaluatePhase21WorldStreamingStressMatrix,
  parsePhase21WorldStreamingStressMatrix,
  PHASE21_REQUIRED_WORLD_PLATFORM_BUDGETS,
  PHASE21_REQUIRED_WORLD_STRESS_CASES,
  PHASE21_WORLD_STREAMING_STRESS_MATRIX_PATH,
  runPhase21WorldStreamingStressMatrixCli,
} from "../tools/world/phase21_world_streaming_stress_matrix_20260606";
import {
  computePhase11BuildLegalityCaseFixtureHash,
  computePhase11XpEdgeCaseFixtureHash,
  evaluatePhase11ProgressionEdgeMatrix,
  parsePhase11ProgressionEdgeMatrix,
  PHASE11_PROGRESSION_EDGE_MATRIX_PATH,
  runPhase11ProgressionEdgeMatrixCli,
} from "../tools/rpg/phase11_progression_edge_matrix_20260606";
import {
  buildPhase21OnChainSettlementPackage,
  isPhase21OnChainSettlementPackageCanonicalAuthority,
  type Phase21EconomyBalanceDelta,
  type Phase21OnChainSettlementPackage,
  type Phase21OnChainSettlementPackageInput,
} from "../tools/settlement/phase21_on_chain_settlement_package_20260531";
import { runPhase21SettlementPackageCli } from "../tools/settlement/phase21_settlement_package_cli_20260604";
import {
  evaluatePhase21SettlementValidatorService,
  isPhase21SettlementValidatorServiceCanonicalAuthority,
  type Phase21SettlementValidatorPolicy,
} from "../tools/settlement/phase21_settlement_validator_service_20260531";
import { runPhase21SettlementBroadcastCli } from "../tools/settlement/phase21_settlement_broadcast_cli_20260531";
import { runPhase21SettlementConfirmCli } from "../tools/settlement/phase21_settlement_confirm_cli_20260531";
import { runPhase21SettlementExecuteCli } from "../tools/settlement/phase21_settlement_execute_cli_20260604";
import { runPhase21SettlementPersistCli } from "../tools/settlement/phase21_settlement_persist_cli_20260531";
import { runPhase21SettlementValidatorCli } from "../tools/settlement/phase21_settlement_validator_cli_20260531";
import {
  PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH,
  PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH,
  Phase21SettlementValidatorHttpService,
  loadPhase21SettlementValidatorPolicyFromEnv,
} from "../tools/settlement/phase21_settlement_validator_http_server_20260531";
import {
  buildPhase21ReleaseExportManifest,
  isPhase21ReleaseExportSigningCanonicalAuthority,
  signPhase21ReleaseExportManifest,
  verifyPhase21ReleaseExportManifestSignature,
  type Phase21ReleaseExportArtifact,
  type Phase21ReleaseExportManifest,
  type Phase21ReleaseExportTarget,
} from "../tools/release/phase21_release_export_signing_20260531";
import {
  decodePhase21SettlementRegistryLog,
  ECONOMY_BALANCE_CHANGED_TOPIC0,
  isPhase21SettlementIndexerCanonicalAuthority,
  Phase21SettlementEventStore,
  SETTLEMENT_RECORDED_TOPIC0,
  type Phase21SettlementIndexerDiff,
} from "../indexer/settlement/phase21_settlement_event_indexer_20260531";
import {
  decodePhase21TitleRegistryLog,
  isPhase21TitleIndexerCanonicalAuthority,
  Phase21TitleEventStore,
  TITLE_SETTLEMENT_TRANSFERRED_TOPIC0,
  type Phase21IndexedTitleRecord,
  type Phase21TitleIndexerDiff,
} from "../indexer/title/phase21_title_event_indexer_20260604";
import {
  isPhase06LocalCanonPackageFlowCanonicalAuthority,
  runPhase06LocalCanonPackageFlow,
  type Phase06CanonManifest,
} from "../indexer/canon/phase06_local_canon_package_flow_20260525";
import {
  fetchPhase08ContentAddressedJsonPackage,
  phase08Sha256,
} from "../indexer/content/phase08_content_addressed_package_fetcher_20260526";
import {
  fetchPhase14VisualAssetPack,
  runPhase14VisualAssetPackFetchCli,
} from "../tools/visual/phase14_visual_asset_pack_fetch_cli_20260606";
import {
  computePhase14NativeIconHash,
  evaluatePhase14NativeIconAtlas,
  parsePhase14NativeIconAtlas,
  PHASE14_NATIVE_ICON_ATLAS_PATH,
  PHASE14_REQUIRED_ICON_CONCEPTS,
  runPhase14NativeIconAtlasCli,
} from "../tools/visual/phase14_native_icon_atlas_cli_20260608";
import {
  evaluatePhase17CreatorContentReadiness,
  isPhase17CreatorContentReadinessCanonicalAuthority,
  type Phase17EditorContentPack,
} from "../tools/content-validator/phase17_content_validation_pipeline_20260521";
import {
  PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH,
  evaluatePhase21DeviceAccessibilityMatrix,
  parsePhase21AccessibilitySurfaceMatrix,
  parsePhase21DeviceAccessibilityMatrix,
  PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH,
  PHASE21_REQUIRED_ACCESSIBILITY_SURFACE_IDS,
  PHASE21_REQUIRED_ASSISTIVE_FEATURES,
  PHASE21_REQUIRED_DEVICE_FAMILIES,
  runPhase21DeviceAccessibilityMatrixCli,
} from "../tools/accessibility/phase21_device_accessibility_matrix_20260606";
import { runPhase17CreatorContentCli } from "../tools/content-validator/phase17_creator_content_cli_20260606";
import {
  buildPhase17CreatorGovernanceHandoff,
  runPhase17CreatorGovernanceHandoffCli,
} from "../tools/proposal-builder/phase17_creator_governance_handoff_cli_20260608";
import { runPhase17CreatorManifestSignCli } from "../tools/proposal-builder/phase17_creator_manifest_sign_cli_20260608";
import { runPhase17CreatorOperatorPipelineCli } from "../tools/proposal-builder/phase17_creator_operator_pipeline_cli_20260608";
import { runPhase17CreatorSubmissionBundleCli } from "../tools/proposal-builder/phase17_creator_submission_bundle_cli_20260608";
import {
  evaluatePhase17AssetImportFixture,
  parsePhase17AssetImportFixture,
  PHASE17_ASSET_IMPORT_FIXTURE_PATH,
  runPhase17AssetImportTranscodeCli,
} from "../tools/editor/phase17_asset_import_transcode_cli_20260608";
import { runPhase17CreatorAssetCasCli } from "../tools/editor/phase17_creator_asset_cas_cli_20260608";
import {
  computePhase17BlockedModuleContentHash,
  computePhase17EditorFixtureHash,
  evaluatePhase17EditorFixtureLibrary,
  parsePhase17EditorFixtureLibrary,
  PHASE17_EDITOR_FIXTURE_LIBRARY_PATH,
  runPhase17EditorFixtureLibraryCli,
} from "../tools/editor/phase17_editor_fixture_library_20260606";
import {
  evaluatePhase21RepoLocalizationCatalog,
  parsePhase21RepoLocalizationCatalog,
  collectPhase21RepoLocalizationRequiredKeys,
  PHASE21_REPO_LOCALIZATION_CATALOG_PATH,
  PHASE21_REQUIRED_LOCALIZATION_SURFACES,
  runPhase21RepoLocalizationCatalogCli,
} from "../tools/localization/phase21_repo_localization_catalog_20260606";
import {
  evaluatePhase21RepoLocaleBundle,
  parsePhase21RepoLocaleBundle,
  PHASE21_REPO_LOCALE_BUNDLE_PATH,
  runPhase21RepoLocaleBundleCli,
} from "../tools/localization/phase21_repo_locale_bundle_20260606";
import {
  computePhase21GameplayCombatFixtureHash,
  computePhase21GameplayRpgLegalityFixtureHash,
  evaluatePhase21GameplayBreadthMatrix,
  parsePhase21GameplayBreadthMatrix,
  PHASE21_GAMEPLAY_BREADTH_MATRIX_PATH,
  PHASE21_REQUIRED_COMBAT_CASES,
  PHASE21_REQUIRED_RPG_LEGALITY_CASES,
  runPhase21GameplayBreadthMatrixCli,
} from "../tools/gameplay/phase21_gameplay_breadth_matrix_20260606";
import {
  computePhase21PlaytestScenarioHash,
  evaluatePhase21PlaytestBalanceMatrix,
  parsePhase21PlaytestBalanceMatrix,
  PHASE21_PLAYTEST_BALANCE_MATRIX_PATH,
  PHASE21_REQUIRED_PLAYTEST_SCENARIO_KINDS,
  runPhase21PlaytestBalanceMatrixCli,
} from "../tools/gameplay/phase21_playtest_balance_matrix_20260606";
import {
  evaluatePhase21OriginStartTutorials,
  parsePhase21OriginCanonPackage,
  PHASE21_ORIGIN_CANON_PACKAGE_PATH,
  PHASE21_REQUIRED_ORIGIN_ENCOUNTER_ACTIONS,
  PHASE21_REQUIRED_ORIGIN_TUTORIAL_STEPS,
  runPhase21OriginStartTutorialValidatorCli,
} from "../tools/gameplay/phase21_origin_start_tutorial_validator_20260608";
import type { Phase17AssetReference } from "../tools/content-validator/phase17_asset_reference_validator_20260521";
import { stableHashJson } from "../tools/proposal-builder/phase17_content_packager_20260521";
import { Phase08RebuildFromChainCommand } from "../indexer/commands/phase08_rebuild_from_chain_command_20260524";
import { Phase08FileBackedIndexerSyncHarness, Phase08IndexerSyncHarness } from "../indexer/api/phase08_indexer_sync_harness_20260523";
import {
  PHASE08_VERIFIED_CANON_SYNC_PATH,
  Phase08VerifiedCanonSyncEndpoint,
} from "../indexer/api/phase08_verified_canon_sync_endpoint_20260524";
import {
  PHASE09_GUI_MANIFEST_STATUS_PATH,
  Phase09GuiManifestStatusEndpoint,
  Phase09InMemoryGuiManifestStatusProvider,
  type Phase09GuiManifestMetadata,
} from "../indexer/api/phase09_gui_manifest_status_endpoint_20260607";
import {
  PHASE21_ECONOMY_BALANCE_PATH,
  PHASE21_SETTLEMENT_SYNC_PATH,
  Phase21SettlementSyncEndpoint,
} from "../indexer/api/phase21_settlement_sync_endpoint_20260531";
import {
  PHASE21_TITLES_BY_OWNER_PATH,
  PHASE21_TITLE_GET_PATH,
  Phase21TitleSyncEndpoint,
} from "../indexer/api/phase21_title_sync_endpoint_20260604";
import {
  PHASE13_GOVERNANCE_PROPOSAL_PATH,
  PHASE13_GOVERNANCE_SYNC_PATH,
  PHASE13_GOVERNANCE_VOTES_PATH,
  Phase13GovernanceSyncEndpoint,
} from "../indexer/api/phase13_governance_sync_endpoint_20260608";
import {
  buildPhase08DevCanonRegisteredEvent,
  Phase08FixtureChainEventSource,
} from "../indexer/rpc/phase08_fixture_chain_event_source_20260523";
import {
  CANON_RECORD_REGISTERED_TOPIC0,
  Phase08JsonRpcChainEventSource,
  type JsonRpcTransport,
  type Phase08JsonRpcLog,
} from "../indexer/rpc/phase08_json_rpc_chain_event_source_20260523";
import { Phase08JsonRpcReorgDetector } from "../indexer/rpc/phase08_json_rpc_reorg_detector_20260523";
import { evaluatePhase08IndexerHealth } from "../indexer/observability/phase08_indexer_health_monitor_20260523";
import {
  PHASE08_INDEXER_HEALTH_PATH,
  Phase08IndexerHealthEndpoint,
} from "../indexer/observability/phase08_indexer_health_endpoint_20260524";
import {
  evaluatePhase08IndexerDeploymentEvidence,
  evaluatePhase08IndexerOperationsReadiness,
  isPhase08IndexerOperationsReadinessCanonicalAuthority,
  PHASE08_INDEXER_OPERATIONS_RUNBOOK_REQUIRED_SECTIONS,
} from "../indexer/operations/phase08_indexer_operations_readiness_20260524";
import {
  evaluatePhase08IndexerLiveWiring,
  isPhase08IndexerLiveWiringCanonicalAuthority,
} from "../indexer/operations/phase08_indexer_live_wiring_gate_20260526";
import {
  isPhase08IndexerBackupRestoreDrillCanonicalAuthority,
  runPhase08IndexerBackupRestoreDrill,
} from "../indexer/operations/phase08_indexer_backup_restore_drill_20260525";
import { Phase08IndexerQueryLatencyProbe } from "../indexer/observability/phase08_indexer_query_latency_probe_20260524";
import {
  isPhase08IndexerAlertRouterCanonicalAuthority,
  routePhase08IndexerAlerts,
} from "../indexer/observability/phase08_indexer_alert_router_20260524";
import {
  evaluatePhase08DatabaseReadiness,
  PHASE08_POSTGRES_MIGRATION_ID,
  PHASE08_REQUIRED_POSTGRES_TABLES,
  validatePhase08PostgresMigration,
} from "../indexer/persistence/phase08_database_readiness_gate_20260524";
import {
  PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID,
  PHASE21_SETTLEMENT_REQUIRED_POSTGRES_TABLES,
  validatePhase21SettlementPostgresMigration,
} from "../indexer/persistence/phase21_settlement_database_readiness_20260531";
import {
  Phase08PostgresVerifiedRecordWriter,
  type Phase08PostgresStatement,
  type Phase08PostgresStatementLabel,
  type Phase08PostgresTransactionClient,
  type Phase08PostgresTransactionRunner,
} from "../indexer/persistence/phase08_postgres_verified_record_writer_20260524";
import { Phase21PostgresSettlementWriter } from "../indexer/persistence/phase21_postgres_settlement_writer_20260531";
import { Phase21PostgresTitleWriter } from "../indexer/persistence/phase21_postgres_title_writer_20260604";
import { Phase13PostgresGovernanceWriter } from "../indexer/persistence/phase13_postgres_governance_writer_20260608";
import {
  checksumMigration,
  Phase08PostgresMigrationExecutor,
} from "../indexer/persistence/phase08_postgres_migration_executor_20260524";
import { Phase21SettlementPostgresMigrationExecutor } from "../indexer/persistence/phase21_settlement_postgres_migration_executor_20260531";
import { Phase08PostgresDatabaseDryRun } from "../indexer/persistence/phase08_postgres_database_dry_run_20260524";
import {
  buildPhase21IndexerDatabaseDryRunReport,
  runPhase21IndexerDatabaseDryRunCli,
} from "../tools/indexer/phase21_indexer_database_dry_run_cli_20260531";
import {
  buildPhase21IndexerMonitorReport,
  runPhase21IndexerMonitorCli,
  type Phase21IndexerMonitorHttpRequest,
  type Phase21IndexerMonitorHttpResponse,
} from "../tools/indexer/phase21_indexer_monitor_cli_20260531";
import {
  buildPhase21IndexerPostgresRestoreDrillReport,
  runPhase21IndexerPostgresRestoreDrillCli,
  sanitizePostgresDumpForPgClient,
} from "../tools/indexer/phase21_indexer_postgres_restore_drill_cli_20260531";
import { runPhase21IndexerComposeSmokeCli } from "../tools/indexer/phase21_indexer_compose_smoke_cli_20260604";
import { runPhase21IndexerContainerPackageCli } from "../tools/indexer/phase21_indexer_container_package_cli_20260604";
import { handleMockBaseSepoliaJsonRpc } from "../tools/indexer/phase21_mock_base_sepolia_rpc_server_20260604";
import { runPhase21IndexerRebuildScriptCli } from "../tools/indexer/phase21_indexer_rebuild_script_cli_20260604";
import { runPhase21IndexerRuntimeEnvCli } from "../tools/indexer/phase21_indexer_runtime_env_cli_20260604";
import { runPhase21IndexerStartCli } from "../tools/indexer/phase21_indexer_start_cli_20260604";
import { runPhase21IndexerStartupSmokeCli } from "../tools/indexer/phase21_indexer_startup_smoke_cli_20260604";
import { runPhase21SettlementRebuildFromChainCli } from "../tools/indexer/phase21_settlement_rebuild_from_chain_cli_20260604";
import { runPhase21TitleRebuildFromChainCli } from "../tools/indexer/phase21_title_rebuild_from_chain_cli_20260604";
import { runPhase21TitlePersistCli } from "../tools/indexer/phase21_title_persist_cli_20260608";
import { runPhase13GovernancePersistCli } from "../tools/indexer/phase13_governance_persist_cli_20260608";
import { runPhase13GovernanceRebuildFromChainCli } from "../tools/indexer/phase13_governance_rebuild_from_chain_cli_20260608";
import {
  evaluatePhase21SettlementDatabaseReadiness,
  Phase21SettlementPostgresDatabaseDryRun,
} from "../indexer/persistence/phase21_settlement_postgres_database_dry_run_20260531";
import {
  Phase08NodePostgresTransactionRunner,
  type Phase08PgLikeClient,
  type Phase08PgLikePool,
} from "../indexer/persistence/phase08_node_postgres_transaction_runner_20260524";
import {
  isPhase08RetryablePostgresError,
  Phase08RetryingTransactionRunner,
} from "../indexer/persistence/phase08_retrying_transaction_runner_20260524";
import {
  evaluatePhase08IndexerRuntimeConfig,
  PHASE08_INDEXER_RUNTIME_ENV_KEYS,
} from "../indexer/runtime/phase08_indexer_runtime_config_20260524";
import { Phase08LiveIndexerWorker } from "../indexer/runtime/phase08_live_indexer_worker_20260526";
import { Phase08IndexerServiceRuntime } from "../indexer/runtime/phase08_indexer_service_runtime_20260524";
import {
  Phase08InMemoryVerifiedRecordStore,
  type PersistedPhase08CanonRecord,
} from "../indexer/persistence/phase08_verified_record_store_20260523";
import { Phase08ChainEventListener } from "../indexer/world-indexer/phase08_chain_event_listener_20260521";

const PHASE08_POSTGRES_MIGRATION_PATH =
  "indexer/persistence/migrations/20260524_phase08_verified_indexer_postgres.sql";
const PHASE21_SETTLEMENT_POSTGRES_MIGRATION_PATH =
  "indexer/persistence/migrations/20260531_phase21_settlement_indexer_postgres.sql";
const PHASE08_INDEXER_OPERATIONS_RUNBOOK_PATH =
  "indexer/operations/PHASE08_INDEXER_OPERATIONS_RUNBOOK_20260524.md";
const PHASE21_VALIDATOR_INDEXER_RUNBOOK_PATH =
  "indexer/operations/PHASE21_VALIDATOR_INDEXER_DEPLOYMENT_RUNBOOK_20260601.md";
const PHASE06_CANON_MANIFEST_PATH = "content/manifests/dev_seed_manifest_phase06.json";
const PHASE06_CANON_PACKAGE_PATH = "content/canon-packages/dev/dev_seed_universe_package.json";
const PHASE17_EDITOR_CONTENT_PACK_PATH = "content/mod-fixtures/dev_editor_content_pack_phase17_20260521.json";
const PHASE17_CONTENT_VALIDATION_REPORT_PATH =
  "content/mod-fixtures/dev_content_validation_report_phase17_20260521.json";
const PHASE21_CONTRACT_GAS_SNAPSHOT_PATH = "chain/contracts/.gas-snapshot";
const PHASE21_CONTRACT_GAS_BUDGETS_PATH = "chain/contracts/GAS_BUDGETS_PHASE21_20260524.json";
const PHASE20_CI_WORKFLOW_PATH = ".github/workflows/phase20_ci_plan_20260521.yml";
const READY_PHASE18_TELEMETRY_OPERATIONS: Phase18TelemetryPrivacyOperations = {
  privacyNoticePublished: true,
  telemetryCategoryListPublished: true,
  redactionPipelineEnabled: true,
  offlineQueueBehaviorDocumented: true,
  deletionExportProcessDocumented: true,
  attachmentConsentRequired: true,
  environmentEndpointsSeparated: true,
  clientTelemetrySecretsAbsent: true,
  abuseSpamThrottlingConfigured: true,
  adminAccessLoggingConfigured: true,
  crashSymbolHandlingConfigured: true,
  retentionJobConfigured: true,
};

async function seedPhase21GodotProductionSceneEvidence(projectPath: string): Promise<void> {
  await mkdir(join(projectPath, "src", "adapters"), { recursive: true });
  await mkdir(join(projectPath, "src", "runtime"), { recursive: true });
  await mkdir(join(projectPath, "src", "exported_runtime"), { recursive: true });
  await mkdir(join(projectPath, "assets"), { recursive: true });
  const repoRoot = join(projectPath, "..", "..", "..");
  await mkdir(join(repoRoot, "engine", "rpg-runtime"), { recursive: true });
  await mkdir(join(repoRoot, "engine", "network-runtime"), { recursive: true });
  await mkdir(join(repoRoot, "content", "canon-packages", "dev"), { recursive: true });
  await writeFile(
    join(repoRoot, "content", "canon-packages", "dev", "dev_seed_universe_package.json"),
    readFileSync("content/canon-packages/dev/dev_seed_universe_package.json", "utf8"),
    "utf8",
  );
  await writeFile(
    join(projectPath, "src", "runtime", "phase21_gameplay_flow_view_20260605.gd"),
    readFileSync("apps/godot-client/project/src/runtime/phase21_gameplay_flow_view_20260605.gd", "utf8"),
    "utf8",
  );
  await writeFile(
    join(projectPath, "src", "runtime", "phase21_origin_production_view_20260606.gd"),
    readFileSync("apps/godot-client/project/src/runtime/phase21_origin_production_view_20260606.gd", "utf8"),
    "utf8",
  );
  await writeFile(
    join(projectPath, "src", "runtime", "Phase21CanonPackageMirrorLoader.gd"),
    readFileSync("apps/godot-client/project/src/runtime/Phase21CanonPackageMirrorLoader.gd", "utf8"),
    "utf8",
  );
  await writeFile(
    join(projectPath, "src", "adapters", "Phase21IndexerApiAdapter.gd"),
    readFileSync("apps/godot-client/project/src/adapters/Phase21IndexerApiAdapter.gd", "utf8"),
    "utf8",
  );
  await writeFile(
    join(projectPath, "src", "adapters", "Phase21IndexerHttpClient.gd"),
    readFileSync("apps/godot-client/project/src/adapters/Phase21IndexerHttpClient.gd", "utf8"),
    "utf8",
  );
  await writeFile(
    join(projectPath, "assets", "phase21_gameplay_scene_manifest_20260605.json"),
    readFileSync("apps/godot-client/project/assets/phase21_gameplay_scene_manifest_20260605.json", "utf8"),
    "utf8",
  );
  await writeFile(
    join(projectPath, "assets", "phase21_frontier_panel.svg"),
    readFileSync("apps/godot-client/project/assets/phase21_frontier_panel.svg", "utf8"),
    "utf8",
  );
  for (const { fileName, sourcePath } of [
    {
      fileName: "phase11_progression_review_handoff_20260521.gd",
      sourcePath: "engine/rpg-runtime/phase11_progression_review_handoff_20260521.gd",
    },
    {
      fileName: "phase15_network_risk_gate_20260521.gd",
      sourcePath: "engine/network-runtime/phase15_network_risk_gate_20260521.gd",
    },
    {
      fileName: "phase15_settlement_pipeline_client_20260521.gd",
      sourcePath: "engine/network-runtime/phase15_settlement_pipeline_client_20260521.gd",
    },
  ]) {
    const sourceText = readFileSync(sourcePath, "utf8");
    await writeFile(
      join(projectPath, "src", "exported_runtime", fileName),
      sourceText,
      "utf8",
    );
    await writeFile(
      join(repoRoot, sourcePath),
      sourceText,
      "utf8",
    );
  }
}

function generateHash(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

function buildPhase21GodotRuntimeSnapshotFixture(
  overrides: Partial<Phase21GodotRuntimeSnapshot> = {},
): Phase21GodotRuntimeSnapshot {
  return {
    schema_version: "phase21.godot_runtime_snapshot.v1",
    authority: "PHASE21_GODOT_RUNTIME_SNAPSHOT_NOT_CANONICAL",
    canonical_authority: false,
    settlement_authority: false,
    status: "passed",
    flow_hash: "sha256:" + "a".repeat(64),
    origin_pipeline_hash: "sha256:" + "b".repeat(64),
    handoff_matrix_hash: "sha256:" + "c".repeat(64),
    species_resolution_count: 17,
    starting_area_count: 17,
    act_i_progression_preview_count: 16,
    parallax_destination_preview_count: 16,
    origin_encounter_chain_count: 16,
    origin_pipeline_all_ok: true,
    handoff_matrix_all_ok: true,
    checks: [
      "phase21_default_flow_executed",
      "phase21_origin_pipeline_snapshot_emitted",
      "phase21_handoff_matrix_snapshot_emitted",
    ],
    blockers: [],
    warnings: [
      "runtime_snapshot_is_headless_local_evidence_not_device_or_platform_approval",
      "signed_platform_exports_and_external_approvals_remain_external",
    ],
    ...overrides,
  };
}

function buildPhase21GodotExportReportFixture(targets: Phase21ReleaseExportTarget[]) {
  return {
    schemaVersion: "phase21.godot_export_execution_cli.v1",
    authority: "non_canonical_godot_export_executor",
    canonicalAuthority: false,
    status: "passed",
    projectPath: "apps/godot-client/project",
    selectedTargets: targets,
    iosCredentialBoundary: {
      requiredForSelectedExport: targets.includes("ios"),
      appleTeamIdConfigured: targets.includes("ios"),
      provisioningProfileUuidConfigured: targets.includes("ios"),
      codeSignIdentityConfigured: targets.includes("ios"),
      exportPresetPatchedForExecution: targets.includes("ios"),
      checks: [],
      blockers: [],
      warnings: ["ios_export_still_requires_apple_signing_assets_and_platform_review"],
    },
    productionSceneEvidence: {
      schemaVersion: "phase21.godot_production_scene_export_evidence.v1",
      authority: "non_canonical_godot_production_scene_export_evidence",
      canonicalAuthority: false,
      settlementAuthority: false,
      mainScene: "res://scenes/bootstrap.tscn",
      mainSceneExpected: "res://scenes/bootstrap.tscn",
      mainSceneWired: true,
      integratedFlowResource: "res://src/runtime/phase21_gameplay_flow_view_20260605.gd",
      integratedFlowResourcePresent: true,
      integratedFlowResourceSha256: "sha256:" + "1".repeat(64),
      contentManifestPath: "res://assets/phase21_gameplay_scene_manifest_20260605.json",
      contentManifestPresent: true,
      contentManifestSha256: "sha256:" + "2".repeat(64),
      contentManifestSchema: "phase21.gameplay_scene_content.v1",
      contentManifestId: "phase21_integrated_gameplay_scene_content_20260605",
      contentManifestCanonicalAuthority: false,
      contentManifestSettlementAuthority: false,
      contentAssetPath: "res://assets/phase21_frontier_panel.svg",
      contentAssetPresent: true,
      contentAssetSha256: "sha256:" + "3".repeat(64),
      originCanonPackagePath: "content/canon-packages/dev/dev_seed_universe_package.json",
      originCanonPackagePresent: true,
      originCanonPackageSha256: "sha256:" + "7".repeat(64),
      originResolverHash: "sha256:" + "8".repeat(64),
      startingAreaContentHash: "sha256:" + "9".repeat(64),
      actIQuestHash: "sha256:" + "a".repeat(64),
      originStartTutorialHash: "sha256:" + "b".repeat(64),
      originStartPresentationHash: "sha256:" + "c".repeat(64),
      npcFactionLawHash: "sha256:" + "b".repeat(64),
      convergenceEquationHash: "sha256:" + "c".repeat(64),
      originNativeAssetHash: "sha256:" + "d".repeat(64),
      runtimeDependencies: [
        {
          resourcePath: "res://src/adapters/Phase21IndexerApiAdapter.gd",
          present: true,
          sha256: "sha256:" + "e".repeat(64),
          canonicalAuthority: false,
          settlementAuthority: false,
        },
        {
          resourcePath: "res://src/adapters/Phase21IndexerHttpClient.gd",
          present: true,
          sha256: "sha256:" + "f".repeat(64),
          canonicalAuthority: false,
          settlementAuthority: false,
        },
        {
          resourcePath: "res://src/runtime/Phase21CanonPackageMirrorLoader.gd",
          present: true,
          sha256: "sha256:" + "1".repeat(64),
          canonicalAuthority: false,
          settlementAuthority: false,
        },
        {
          resourcePath: "res://src/runtime/phase21_origin_production_view_20260606.gd",
          present: true,
          sha256: "sha256:" + "0".repeat(64),
          canonicalAuthority: false,
          settlementAuthority: false,
        },
      ],
      exportedRuntimeDependencies: [
        {
          resourcePath: "res://src/exported_runtime/phase11_progression_review_handoff_20260521.gd",
          sourcePath: "engine/rpg-runtime/phase11_progression_review_handoff_20260521.gd",
          present: true,
          sha256: "sha256:" + "4".repeat(64),
          sourceSha256: "sha256:" + "4".repeat(64),
          exportedComparableSha256: "sha256:" + "4".repeat(64),
          sourceComparableSha256: "sha256:" + "4".repeat(64),
          sourceLogicMatchesExported: true,
          canonicalAuthority: false,
          settlementAuthority: false,
        },
        {
          resourcePath: "res://src/exported_runtime/phase15_network_risk_gate_20260521.gd",
          sourcePath: "engine/network-runtime/phase15_network_risk_gate_20260521.gd",
          present: true,
          sha256: "sha256:" + "5".repeat(64),
          sourceSha256: "sha256:" + "5".repeat(64),
          exportedComparableSha256: "sha256:" + "5".repeat(64),
          sourceComparableSha256: "sha256:" + "5".repeat(64),
          sourceLogicMatchesExported: true,
          canonicalAuthority: false,
          settlementAuthority: false,
        },
        {
          resourcePath: "res://src/exported_runtime/phase15_settlement_pipeline_client_20260521.gd",
          sourcePath: "engine/network-runtime/phase15_settlement_pipeline_client_20260521.gd",
          present: true,
          sha256: "sha256:" + "6".repeat(64),
          sourceSha256: "sha256:" + "6".repeat(64),
          exportedComparableSha256: "sha256:" + "6".repeat(64),
          sourceComparableSha256: "sha256:" + "6".repeat(64),
          sourceLogicMatchesExported: true,
          canonicalAuthority: false,
          settlementAuthority: false,
        },
      ],
      checks: [],
      blockers: [],
      warnings: [],
    },
    preExportSmoke: {
      phaseScaffoldCommand: ["godot", "--headless"],
      phaseScaffoldExitCode: 0,
      headlessBootstrapCommand: ["godot", "--headless", "--quit"],
      headlessBootstrapExitCode: 0,
      checks: ["godot_phase_scaffold_pre_export_smoke_passed"],
      blockers: [],
      warnings: [],
    },
    exportCommands: [],
    artifacts: targets.map((target, index) => ({
      target,
      artifactPath: target === "web" ? "build/exports/web/index.html" : `build/exports/${target}/frontierbattle-${target}.artifact`,
      sha256: `sha256:${String(index + 1).repeat(64)}`,
      sizeBytes: 2048 + index,
      unsignedDevProfile: true,
      executedExport: true,
      smokeTestPassed: true,
      signingEvidencePresent: false,
      notarizationEvidencePresent: false,
      platformPolicyReviewPresent: false,
      secretsBundled: false,
    })),
    supportingArtifacts: [],
    webBundleStaticSmoke: [],
    platformReview: {
      schemaVersion: "phase21.platform_export_execution.v1",
      authority: "non_canonical_platform_export_execution_gate",
      status: "blocked",
      checks: [],
      blockers: [],
      warnings: [],
      requiredTargets: ["android", "ios", "windows", "macos", "linux", "web"],
      canonicalAuthority: false,
    },
    checks: [],
    blockers: [],
    warnings: [],
  };
}

function buildPhase21GodotWebSmokeReportFixture(overrides: Record<string, unknown> = {}) {
  return {
    schemaVersion: "phase21.godot_web_export_smoke.v1",
    authority: "non_canonical_godot_web_export_smoke",
    canonicalAuthority: false,
    status: "passed",
    exportReportPath: "godot-export.json",
    webRoot: "build/exports/web",
    localServer: {
      url: "http://127.0.0.1:49152",
      crossOriginOpenerPolicy: "same-origin",
      crossOriginEmbedderPolicy: "require-corp",
    },
    probes: [
      "/index.html",
      "/index.js",
      "/index.wasm",
      "/index.pck",
      "/index.audio.worklet.js",
      "/index.audio.position.worklet.js",
      "/index.icon.png",
      "/index.apple-touch-icon.png",
      "/index.png",
    ].map((path, index) => ({
      path,
      statusCode: 200,
      contentType: path.endsWith(".wasm")
        ? "application/wasm"
        : path.endsWith(".png")
          ? "image/png"
          : path.endsWith(".pck")
            ? "application/octet-stream"
            : path.endsWith(".html")
              ? "text/html; charset=utf-8"
              : "application/javascript; charset=utf-8",
      contentLength: 2048 + index,
      sha256: `sha256:${String(index + 1).repeat(64)}`,
      crossOriginOpenerPolicy: "same-origin",
      crossOriginEmbedderPolicy: "require-corp",
      passed: true,
      blockers: [],
    })),
    checks: [],
    blockers: [],
    warnings: ["godot_web_export_smoke_is_local_http_probe_not_browser_device_or_platform_approval"],
    ...overrides,
  };
}

function buildPhase21GodotWebBrowserSmokeReportFixture(overrides: Record<string, unknown> = {}) {
  return {
    schemaVersion: "phase21.godot_web_browser_smoke.v1",
    authority: "non_canonical_godot_web_browser_smoke",
    canonicalAuthority: false,
    status: "passed",
    exportReportPath: "godot-export.json",
    webRoot: "build/exports/web",
    browserExecutablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    localServer: {
      url: "http://127.0.0.1:49221",
      crossOriginOpenerPolicy: "same-origin",
      crossOriginEmbedderPolicy: "require-corp",
    },
    page: {
      url: "http://127.0.0.1:49221/index.html",
      statusCode: 200,
      title: "FrontierBattle",
      readyState: "complete",
      scriptCount: 1,
      canvasCount: 1,
      bodyTextLength: 14,
      consoleErrors: [],
      pageErrors: [],
    },
    checks: ["godot_web_browser_page_smoke_passed"],
    blockers: [],
    warnings: ["godot_web_browser_smoke_is_local_browser_not_device_store_or_platform_approval"],
    ...overrides,
  };
}

describe("Phase scaffold authority boundaries", () => {
  it("rejects self-canonizing Phase 13 proposals", () => {
    const findings = validatePhase13Proposal({
      schema_version: "phase13.20260521",
      proposal_id: "proposal_dev",
      content_package_hash: "sha256:abc",
      status: "active",
      rollback_plan: ["deprecate"],
      risk_disclosures: ["no_active_canon_claim"],
    });

    expect(findings.some((finding) => finding.code === "SELF_CANONIZATION")).toBe(true);
  });

  it("validates Phase 13 governance proposals with JSON Schema and non-canonical package hashes", () => {
    const proposal = JSON.parse(
      readFileSync("content/governance-fixtures/dev_governance_proposal_phase13_20260521.json", "utf8"),
    );
    const schemaReport = validatePhase13ProposalSchema(proposal);
    const findings = validatePhase13Proposal(proposal);
    const packaged = packageProposal(proposal);

    expect(schemaReport).toMatchObject({
      schemaPath: "content/schemas/governance_proposal_phase13_20260521.schema.json",
      ok: true,
      errorCount: 0,
      errors: [],
    });
    expect(findings.filter((finding) => finding.severity === "error")).toEqual([]);
    expect(packaged).toMatchObject({
      schema_version: "phase13.package.20260521",
      authority: "non_canonical_governance_proposal_package",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: "ready_for_governance_review",
      proposal_id: "proposal_dev_region_echo_vale_phase13_20260521",
      proposal_type: "region_expansion",
      blockers: [],
    });
    expect(packaged.canonical_payload_hash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(packaged.package_hash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(packageProposal(proposal).package_hash).toBe(packaged.package_hash);
    expect(packaged.checks).toContain("governance_proposal_json_schema_valid");
    expect(packaged.checks).toContain("governance_proposal_boundaries_valid");
    expect(packaged.warnings).toContain("governance_proposal_package_is_preview_only");
  });

  it("blocks Phase 13 governance proposals with schema drift or authority claims", () => {
    const proposal = JSON.parse(
      readFileSync("content/governance-fixtures/dev_governance_proposal_phase13_20260521.json", "utf8"),
    );
    const unsafeProposal = {
      ...proposal,
      status: "active_canon",
      content_package_hash: "sha256:abc",
      manifest_hashes: ["sha256:" + "b".repeat(64), "not-a-hash"],
      validation_reports: {
        ...proposal.validation_reports,
        moderation: "missing-hash",
      },
      risk_disclosures: ["hostile_zone_warning_required"],
      governance: {
        ...proposal.governance,
        quorum_percent: 0,
        approval_threshold_percent: 50,
      },
    };
    const packaged = packageProposal(unsafeProposal);

    expect(packaged.status).toBe("blocked");
    expect(packaged.blockers).toEqual(
      expect.arrayContaining([
        "SCHEMA:enum",
        "SCHEMA:pattern",
        "SELF_CANONIZATION",
        "STATUS",
        "CANON_BOUNDARY",
        "PACKAGE_HASH",
        "MANIFEST_HASH",
        "VALIDATION_REPORT_HASH",
        "GOVERNANCE_THRESHOLDS",
      ]),
    );
    expect(packaged.canonicalAuthority).toBe(false);
    expect(packaged.activationAuthority).toBe(false);
  });

  it("runs the Phase 13 governance proposal CLI and writes a review package", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase13-governance-proposal-"));
    try {
      const outPath = join(tempDir, "report.json");
      const packageOutPath = join(tempDir, "package.json");
      const stdout: string[] = [];
      const stderr: string[] = [];
      const report = await runPhase13GovernanceProposalCli(
        [
          "--proposal",
          "content/governance-fixtures/dev_governance_proposal_phase13_20260521.json",
          "--out",
          outPath,
          "--package-out",
          packageOutPath,
          "--pretty",
        ],
        {
          stdout: (text) => stdout.push(text),
          stderr: (text) => stderr.push(text),
        },
      );

      expect(report).toMatchObject({
        schemaVersion: "phase13.governance_proposal_cli.v1",
        authority: "non_canonical_governance_proposal_operator_cli",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
        status: "ready_for_governance_review",
        blockers: [],
      });
      expect(report.checks).toContain("governance_proposal_cli_preserves_non_canonical_boundary");
      expect(report.packageHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(stderr).toEqual([]);
      expect(await readFile(outPath, "utf8")).toContain("phase13.governance_proposal_cli.v1");
      expect(await readFile(packageOutPath, "utf8")).toContain("phase13.package.20260521");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs Phase 13 governance proposal custody through signature verification, local CAS, and duplicate detection", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase13-governance-proposal-custody-"));
    try {
      const { privateKey: signingKey, publicKey } = generateKeyPairSync("ed25519");
      const signingKeyPath = join(tempDir, "proposal-test-signing.pem");
      const publicKeyPath = join(tempDir, "proposal-test-public.pem");
      const outPath = join(tempDir, "custody-report.json");
      const packageOutPath = join(tempDir, "custody-package.json");
      const casDir = join(tempDir, "cas");
      await writeFile(signingKeyPath, signingKey.export({ type: "pkcs8", format: "pem" }), "utf8");
      await writeFile(publicKeyPath, publicKey.export({ type: "spki", format: "pem" }), "utf8");

      const report = await runPhase13GovernanceProposalCustodyCli(
        [
          "--proposal",
          "content/governance-fixtures/dev_governance_proposal_phase13_20260521.json",
          "--signing-key",
          signingKeyPath,
          "--public-key",
          publicKeyPath,
          "--cas-dir",
          casDir,
          "--out",
          outPath,
          "--package-out",
          packageOutPath,
          "--pretty",
        ],
        { stderr: () => undefined },
      );

      expect(report).toMatchObject({
        schemaVersion: "phase13.governance_proposal_custody.v1",
        authority: "non_canonical_governance_proposal_custody_rehearsal",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
        status: "ready_for_governance_review",
        blockers: [],
        signingKeyPath: "<redacted>",
        publicKeyPath: "<redacted>",
        signatureAlgorithm: "ed25519",
        signatureScope: "phase13_governance_proposal_package_hash",
      });
      expect(report.checks).toContain("governance_proposal_signature_verified");
      expect(report.checks).toContain("governance_proposal_cas_upload_fetch_verified");
      expect(report.checks).toContain("governance_proposal_duplicate_index_updated");
      expect(report.signatureBase64).toMatch(/^[A-Za-z0-9+/=]+$/);
      expect(report.publicKeyFingerprint).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.casUri).toBe(`local-cas://phase13/governance-proposals/${report.packageHash}`);
      expect(report.casFetchHash).toBe(report.packageHash);
      expect(report.custodyEvidenceHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(await readFile(outPath, "utf8")).toContain("phase13.governance_proposal_custody.v1");
      expect(await readFile(packageOutPath, "utf8")).toContain("phase13.package.20260521");

      const duplicate = await runPhase13GovernanceProposalCustodyCli(
        [
          "--proposal",
          "content/governance-fixtures/dev_governance_proposal_phase13_20260521.json",
          "--signing-key",
          signingKeyPath,
          "--public-key",
          publicKeyPath,
          "--cas-dir",
          casDir,
        ],
        { stderr: () => undefined, stdout: () => undefined },
      );
      expect(duplicate.status).toBe("blocked");
      expect(duplicate.blockers).toContain("duplicate_proposal_id_detected");
      expect(duplicate.blockers).toContain("duplicate_package_hash_detected");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 13 governance proposal custody before reads when required inputs are missing", async () => {
    const report = await runPhase13GovernanceProposalCustodyCli([], {
      readText: async () => {
        throw new Error("read_not_expected");
      },
      readBytes: async () => {
        throw new Error("read_not_expected");
      },
      stdout: () => undefined,
      stderr: () => undefined,
    });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(
      expect.arrayContaining(["proposal_path_missing", "signing_key_path_missing", "public_key_path_missing", "cas_dir_missing"]),
    );
  });

  it("validates Phase 13 governance proposal breadth for every schema proposal type", () => {
    const matrix = parsePhase13GovernanceProposalBreadthMatrix(
      readFileSync(PHASE13_GOVERNANCE_PROPOSAL_BREADTH_MATRIX_PATH, "utf8"),
    );
    const schema = JSON.parse(
      readFileSync("content/schemas/governance_proposal_phase13_20260521.schema.json", "utf8"),
    );
    const report = evaluatePhase13GovernanceProposalBreadthMatrix(matrix, schema);

    expect(report).toMatchObject({
      schemaVersion: "phase13.governance_proposal_breadth_matrix_report.v1",
      authority: "non_canonical_governance_proposal_breadth_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: "passed",
      blockers: [],
    });
    expect(report.caseCount).toBe(PHASE13_REQUIRED_PROPOSAL_TYPES.length);
    expect(report.coveredProposalTypes).toEqual([...PHASE13_REQUIRED_PROPOSAL_TYPES].sort());
    expect(report.missingProposalTypes).toEqual([]);
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.cases.every((entry) => entry.status === "ready_for_governance_review")).toBe(true);
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "matrix_required_type_declarations_present",
        "matrix_required_proposal_types_present",
        "governance_proposal_cases_packaged",
      ]),
    );
  });

  it("blocks Phase 13 governance proposal breadth matrices with missing types or activation authority", () => {
    const matrix = JSON.parse(
      readFileSync(PHASE13_GOVERNANCE_PROPOSAL_BREADTH_MATRIX_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase13GovernanceProposalBreadthMatrix>;
    const schema = JSON.parse(
      readFileSync("content/schemas/governance_proposal_phase13_20260521.schema.json", "utf8"),
    );
    matrix.activationAuthority = true as false;
    matrix.validationPolicy.clientCanActivateProposal = true as false;
    matrix.cases = matrix.cases.filter(([proposalType]) => proposalType !== "emergency_pause");

    const report = evaluatePhase13GovernanceProposalBreadthMatrix(matrix, schema);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("matrix_claims_activation_authority");
    expect(report.blockers).toContain("policy_allows_client_activation");
    expect(report.blockers).toContain("matrix_missing_required_proposal_types");
    expect(report.missingProposalTypes).toEqual(["emergency_pause"]);
  });

  it("runs the Phase 13 governance proposal breadth CLI", async () => {
    const writes = new Map<string, string>();
    let stdout = "";
    let stderr = "";

    const report = await runPhase13GovernanceProposalBreadthMatrixCli(["--out", "proposal-breadth.json", "--pretty"], {
      readText: async (path) => readFileSync(path, "utf8"),
      writeText: async (path, text) => {
        writes.set(path, text);
      },
      stdout: (text) => {
        stdout += text;
      },
      stderr: (text) => {
        stderr += text;
      },
    });

    expect(report.status).toBe("passed");
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(writes.get("proposal-breadth.json")).toContain("phase13.governance_proposal_breadth_matrix_report.v1");
    expect(writes.get("proposal-breadth.json")).toContain("emergency_pause");
    expect(writes.get("proposal-breadth.json")).toContain("\"activationAuthority\": false");
  });

  it("validates Phase 13 governance policy matrix consensus previews", () => {
    const matrix = parsePhase13GovernancePolicyMatrix(
      readFileSync(PHASE13_GOVERNANCE_POLICY_MATRIX_PATH, "utf8"),
    );
    const report = evaluatePhase13GovernancePolicyMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase13.governance_policy_matrix_check.v1",
      authority: "non_canonical_governance_policy_matrix_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: "passed",
      matrixId: "phase13_governance_policy_matrix_20260607",
      caseCount: PHASE13_REQUIRED_GOVERNANCE_POLICY_CASES.length,
      missingCaseIds: [],
      duplicateCaseIds: [],
      blockers: [],
    });
    expect(report.coveredCaseIds).toEqual([...PHASE13_REQUIRED_GOVERNANCE_POLICY_CASES].sort());
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "matrix_required_policy_cases_present",
        "governance_consensus_preview_cases_verified",
      ]),
    );
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const policyCase of matrix.cases) {
      expect(policyCase.caseHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(policyCase.caseHash).toBe(computePhase13GovernancePolicyCaseHash(policyCase));
    }
  });

  it("blocks Phase 13 governance policy matrices with unsafe authority or policy drift", () => {
    const matrix = parsePhase13GovernancePolicyMatrix(
      readFileSync(PHASE13_GOVERNANCE_POLICY_MATRIX_PATH, "utf8"),
    );
    const unsafeMatrix = JSON.parse(JSON.stringify(matrix));
    unsafeMatrix.activationAuthority = true;
    unsafeMatrix.validationPolicy.clientCanActivateProposal = true;
    unsafeMatrix.validationPolicy.clientCanSetGovernancePolicy = true;
    unsafeMatrix.cases[0].expected.wouldPass = false;
    unsafeMatrix.cases[1].policy.quorumPercent = 0;
    unsafeMatrix.cases[2].reviewRequirements = [];

    const blocked = evaluatePhase13GovernancePolicyMatrix(unsafeMatrix);

    expect(blocked.status).toBe("blocked");
    expect(blocked.blockers).toEqual(
      expect.arrayContaining([
        "matrix_claims_activation_authority",
        "policy_allows_client_activation",
        "policy_allows_client_governance_policy_mutation",
        "governance_policy_case:standard_region_quorum_and_threshold_pass:would_pass_preview_mismatch",
        "governance_policy_case:standard_region_quorum_fail:quorum_percent_out_of_bounds",
        "governance_policy_case:balance_patch_threshold_fail:governor_timelock_audit_boundary_missing",
        "governance_policy_case:balance_patch_threshold_fail:production_key_custody_boundary_missing",
        "governance_policy_case:balance_patch_threshold_fail:on_chain_activation_boundary_missing",
      ]),
    );
  });

  it("runs the Phase 13 governance policy matrix CLI", async () => {
    const output: string[] = [];
    const errorOutput: string[] = [];
    const report = await runPhase13GovernancePolicyMatrixCli(["--pretty"], {
      stdout: (text) => output.push(text),
      stderr: (text) => errorOutput.push(text),
    });

    expect(report.status).toBe("passed");
    expect(errorOutput).toEqual([]);
    expect(output.join("")).toContain("phase13.governance_policy_matrix_check.v1");
    expect(output.join("")).toContain("phase13_governance_policy_matrix_20260607");
  });

  it("blocks Phase 13 governance policy matrices with mismatched case hashes", () => {
    const matrix = parsePhase13GovernancePolicyMatrix(
      readFileSync(PHASE13_GOVERNANCE_POLICY_MATRIX_PATH, "utf8"),
    );
    const mismatchedHashMatrix = JSON.parse(JSON.stringify(matrix));
    mismatchedHashMatrix.cases[1].caseHash = "sha256:" + "f".repeat(64);

    const mismatchedHashReport = evaluatePhase13GovernancePolicyMatrix(mismatchedHashMatrix);

    expect(mismatchedHashReport.status).toBe("blocked");
    expect(mismatchedHashReport.blockers).toContain(
      "governance_policy_case:standard_region_quorum_fail:case_hash_mismatch",
    );
  });

  it("validates Phase 13 proposal moderation rejection and review coverage", () => {
    const matrix = parsePhase13ProposalModerationMatrix(
      readFileSync(PHASE13_PROPOSAL_MODERATION_MATRIX_PATH, "utf8"),
    );
    const report = evaluatePhase13ProposalModerationMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase13.proposal_moderation_matrix_report.v1",
      authority: "non_canonical_proposal_moderation_rehearsal_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      productionModerationAuthority: false,
      status: "passed",
      matrixId: "phase13_proposal_moderation_matrix_20260608",
      caseCount: PHASE13_REQUIRED_MODERATION_CASES.length,
      missingCaseIds: [],
      missingReviewCategories: [],
      blockers: [],
    });
    expect(report.coveredCaseIds).toEqual([...PHASE13_REQUIRED_MODERATION_CASES].sort());
    expect(report.coveredReviewCategories).toEqual([...PHASE13_REQUIRED_MODERATION_CATEGORIES].sort());
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.cases.find((entry) => entry.caseId === "clean_region_lore_ready_for_review")?.decision).toBe(
      "ready_for_governance_review",
    );
    expect(report.cases.find((entry) => entry.caseId === "duplicate_region_content_blocked")?.reasonCodes).toEqual([
      "duplicate_content",
    ]);
    expect(report.cases.find((entry) => entry.caseId === "creator_script_payload_rejected")?.reasonCodes).toEqual([
      "unsafe_executable_payload",
    ]);
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "matrix_required_moderation_cases_present",
        "matrix_required_moderation_categories_present",
        "proposal_moderation_clean_case_reaches_governance_review",
        "proposal_moderation_blocking_reasons_verified",
      ]),
    );
    for (const moderationCase of matrix.cases) {
      expect(moderationCase.caseHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(moderationCase.caseHash).toBe(computePhase13ProposalModerationCaseHash(moderationCase));
    }
  });

  it("blocks Phase 13 proposal moderation matrices with authority claims or missing coverage", () => {
    const matrix = parsePhase13ProposalModerationMatrix(
      readFileSync(PHASE13_PROPOSAL_MODERATION_MATRIX_PATH, "utf8"),
    );
    const unsafeMatrix = JSON.parse(JSON.stringify(matrix));
    unsafeMatrix.productionModerationAuthority = true;
    unsafeMatrix.activationAuthority = true;
    unsafeMatrix.validationPolicy.clientCanApproveProductionModeration = true;
    unsafeMatrix.validationPolicy.clientCanActivateProposal = true;
    unsafeMatrix.requiredReviewCategories = unsafeMatrix.requiredReviewCategories.filter(
      (category: string) => category !== "legal_review",
    );
    unsafeMatrix.cases = unsafeMatrix.cases.filter(
      (entry: { caseId: string }) => entry.caseId !== "unsafe_content_rating_blocked",
    );
    unsafeMatrix.cases[0].expected.decision = "blocked_before_vote";
    unsafeMatrix.cases[0].reviewRequirements = [];

    const report = evaluatePhase13ProposalModerationMatrix(unsafeMatrix);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "matrix_claims_activation_authority",
        "matrix_claims_production_moderation_authority",
        "policy_allows_client_production_moderation",
        "policy_allows_client_activation",
        "policy_missing_required_review_category_declarations",
        "matrix_missing_required_moderation_cases",
        "proposal_moderation_case:clean_region_lore_ready_for_review:decision_mismatch",
        "proposal_moderation_case:clean_region_lore_ready_for_review:legal_or_ip_boundary_missing",
      ]),
    );
    expect(report.missingCaseIds).toEqual(["unsafe_content_rating_blocked"]);
  });

  it("runs the Phase 13 proposal moderation matrix CLI", async () => {
    const writes = new Map<string, string>();
    const output: string[] = [];
    const errorOutput: string[] = [];
    const report = await runPhase13ProposalModerationMatrixCli(["--out", "moderation-report.json", "--pretty"], {
      readText: async (path) => readFileSync(path, "utf8"),
      writeText: async (path, text) => {
        writes.set(path, text);
      },
      stdout: (text) => output.push(text),
      stderr: (text) => errorOutput.push(text),
    });

    expect(report.status).toBe("passed");
    expect(output).toEqual([]);
    expect(errorOutput).toEqual([]);
    expect(writes.get("moderation-report.json")).toContain("phase13.proposal_moderation_matrix_report.v1");
    expect(writes.get("moderation-report.json")).toContain("unsafe_executable_payload");
    expect(writes.get("moderation-report.json")).toContain("\"productionModerationAuthority\": false");
  });

  it("blocks Phase 13 proposal moderation matrices with mismatched case hashes", () => {
    const matrix = parsePhase13ProposalModerationMatrix(
      readFileSync(PHASE13_PROPOSAL_MODERATION_MATRIX_PATH, "utf8"),
    );
    const mismatchedHashMatrix = JSON.parse(JSON.stringify(matrix));
    mismatchedHashMatrix.cases[3].caseHash = "sha256:" + "f".repeat(64);

    const mismatchedHashReport = evaluatePhase13ProposalModerationMatrix(mismatchedHashMatrix);

    expect(mismatchedHashReport.status).toBe("blocked");
    expect(mismatchedHashReport.blockers).toContain(
      "proposal_moderation_case:creator_script_payload_rejected:case_hash_mismatch",
    );
  });

  it("indexes Phase 13 governance proposal events into a non-canonical mirror", async () => {
    const store = new Phase13GovernanceEventStore();
    const proposalId = "0x" + "a".repeat(64);
    const proposer = "0x1111111111111111111111111111111111111111";
    await store.acceptVerifiedEvent({
      chainId: 84532,
      blockNumber: 100,
      transactionHash: "0x" + "1".repeat(64),
      logIndex: 1,
      contractAddress: "0x2222222222222222222222222222222222222222",
      kind: "GOVERNANCE_PROPOSAL_REGISTERED",
      recordId: proposalId,
      manifestHash: `sha256:${"b".repeat(64)}`,
      schemaVersion: "phase13.governance_event.v1",
      payload: {
        eventName: "ProposalCreated",
        targetRecordId: "0x" + "c".repeat(64),
        proposer,
        votingStartsAt: "100",
        votingEndsAt: "200",
      },
    });
    await store.acceptVerifiedEvent({
      chainId: 84532,
      blockNumber: 101,
      transactionHash: "0x" + "2".repeat(64),
      logIndex: 2,
      contractAddress: "0x2222222222222222222222222222222222222222",
      kind: "GOVERNANCE_PROPOSAL_REGISTERED",
      recordId: proposalId,
      schemaVersion: "phase13.governance_event.v1",
      payload: {
        eventName: "ProposalVoteCast",
        voter: "0x3333333333333333333333333333333333333333",
        supportVote: true,
        weight: "7",
      },
    });
    await store.acceptVerifiedEvent({
      chainId: 84532,
      blockNumber: 102,
      transactionHash: "0x" + "3".repeat(64),
      logIndex: 3,
      contractAddress: "0x2222222222222222222222222222222222222222",
      kind: "GOVERNANCE_PROPOSAL_REGISTERED",
      recordId: proposalId,
      schemaVersion: "phase13.governance_event.v1",
      payload: {
        eventName: "ProposalStatusChanged",
        previousStatus: "PROPOSED",
        nextStatus: "APPROVED",
        reasonHash: "0x" + "d".repeat(64),
      },
    });

    expect(store.getProposal(proposalId)).toMatchObject({
      proposalId,
      proposer,
      manifestHash: `sha256:${"b".repeat(64)}`,
      status: "APPROVED",
      previousStatus: "PROPOSED",
      yesVotes: "7",
      noVotes: "0",
      voteCount: 1,
      canonicalAuthority: false,
      lastEventName: "ProposalStatusChanged",
    });
    expect(store.getVotes(proposalId)).toHaveLength(1);
    const diff = store.createDiff("phase13-governance-empty", 84532);
    expect(diff).toMatchObject({
      schemaVersion: "phase13.governance_indexer_diff.v1",
      authority: "non_canonical_governance_indexer_mirror",
      chainId: 84532,
      canonicalAuthority: false,
      activationAuthority: false,
    });
    expect(diff.changedProposals).toHaveLength(1);
    expect(diff.changedVotes).toHaveLength(1);
    expect(diff.warnings).toContain("governance_indexer_is_rebuildable_not_canonical");
    expect(isPhase13GovernanceIndexerCanonicalAuthority()).toBe(false);
  });

  it("persists Phase 13 governance proposal/vote mirrors through Postgres without activation authority", async () => {
    const runner = new FakePhase08PostgresTransactionRunner();
    const writer = new Phase13PostgresGovernanceWriter(runner);
    const diff = buildReadyPhase13GovernanceIndexerDiff();

    const result = await writer.writeGovernanceDiff(diff);

    expect(result).toMatchObject({
      authority: "non_canonical_governance_indexer_mirror",
      chainId: 84532,
      proposalCount: 1,
      voteCount: 1,
      statementLabels: [
        "upsert_phase13_governance_metadata",
        "upsert_phase13_governance_proposal",
        "upsert_phase13_governance_vote",
      ],
    });
    expect(runner.transactions).toHaveLength(1);
    expect(runner.transactions[0][1].text).toContain("INSERT INTO phase13_governance_proposals");
    expect(runner.transactions[0][2].text).toContain("INSERT INTO phase13_governance_votes");
    expect(runner.transactions[0][1].values).toContain(diff.changedProposals[0].proposalId);
    expect(runner.transactions[0][2].values).toContain(diff.changedVotes[0].vote.voter);
  });

  it("persists Phase 13 governance diffs through the governance persist CLI with redacted database reporting", async () => {
    const diff = buildReadyPhase13GovernanceIndexerDiff();
    const pool = new FakePhase08PgPool();
    const stdout: string[] = [];
    const stderr: string[] = [];
    let poolCreates = 0;

    const report = await runPhase13GovernancePersistCli(
      [
        "--diff",
        "governance-diff.json",
        "--database-url",
        "postgresql://user:password@localhost/frontier",
        "--out",
        "governance-persist-report.json",
        "--pretty",
      ],
      {
        readText: async () => JSON.stringify(diff),
        writeText: async (_path, text) => {
          stdout.push(text);
        },
        createPool: () => {
          poolCreates++;
          return pool;
        },
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
        env: {},
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase13.governance_persist_report.v1",
      authority: "non_canonical_governance_persistence_operator",
      canonicalAuthority: false,
      activationAuthority: false,
      status: "persisted",
      chainId: 84532,
      proposalCount: 1,
      voteCount: 1,
      proposalIds: [diff.changedProposals[0].proposalId],
      voterKeys: [`${diff.changedVotes[0].proposalId}:${diff.changedVotes[0].vote.voter}`],
      blockers: [],
    });
    expect(report.databaseUrlRedacted).toBe("<redacted-database-url>");
    expect(report.warnings).toContain("governance_persistence_is_rebuildable_indexer_mirror_not_activation_or_chain_finality");
    expect(report.warnings).toContain("governance_indexer_is_rebuildable_not_canonical");
    expect(poolCreates).toBe(1);
    expect(pool.client.queries.map((query) => query.text)).toEqual([
      "BEGIN",
      expect.stringContaining("INSERT INTO phase21_settlement_indexer_metadata"),
      expect.stringContaining("INSERT INTO phase13_governance_proposals"),
      expect.stringContaining("INSERT INTO phase13_governance_votes"),
      "COMMIT",
    ]);
    expect(stderr).toEqual([]);
    expect(stdout.join("")).toContain("<redacted-database-url>");
    expect(stdout.join("")).not.toContain("password");
  });

  it("rebuilds Phase 13 governance chain mirrors from chain into Postgres without activation authority", async () => {
    const proposalId = "0x" + "4".repeat(64);
    const targetRecordId = "0x" + "5".repeat(64);
    const manifestHash = "0x" + "6".repeat(64);
    const proposer = "0x7777777777777777777777777777777777777777";
    const voter = "0x8888888888888888888888888888888888888888";
    const registryAddress = "0x9999999999999999999999999999999999999999";
    const pool = new FakePhase08PgPool();
    const stdout: string[] = [];
    const stderr: string[] = [];
    const sourceCalls: { fromBlock: number; toBlock: number }[] = [];
    let poolCreates = 0;

    const report = await runPhase13GovernanceRebuildFromChainCli(
      [
        "--rpc-url",
        "https://example.invalid/rpc-secret",
        "--database-url",
        "postgresql://user:password@localhost/frontier",
        "--governance-registry",
        registryAddress,
        "--chain-id",
        "84532",
        "--from-block",
        "100",
        "--to-block",
        "101",
        "--out",
        "governance-rebuild-report.json",
        "--pretty",
      ],
      {
        writeText: async (_path, text) => {
          stdout.push(text);
        },
        createPool: () => {
          poolCreates++;
          return pool;
        },
        createSource: () => ({
          readEvents: async (fromBlock, toBlock) => {
            sourceCalls.push({ fromBlock, toBlock });
            return [
              decodePhase13GovernanceRegistryLog(
                {
                  address: registryAddress,
                  blockNumber: "0x64",
                  transactionHash: "0x" + "a".repeat(64),
                  logIndex: "0x1",
                  topics: [GOVERNANCE_PROPOSAL_CREATED_TOPIC0, proposalId, targetRecordId, abiAddress(proposer)],
                  data: abiWords([manifestHash, abiUint(100), abiUint(200)]),
                },
                { chainId: 84532 },
              )!,
              decodePhase13GovernanceRegistryLog(
                {
                  address: registryAddress,
                  blockNumber: "0x65",
                  transactionHash: "0x" + "b".repeat(64),
                  logIndex: "0x2",
                  topics: [GOVERNANCE_PROPOSAL_VOTE_CAST_TOPIC0, proposalId, abiAddress(voter)],
                  data: abiWords([abiUint(1), abiUint(9)]),
                },
                { chainId: 84532 },
              )!,
            ];
          },
        }),
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
        env: {},
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase13.governance_rebuild_from_chain_report.v1",
      authority: "non_canonical_governance_rebuild_operator",
      canonicalAuthority: false,
      activationAuthority: false,
      status: "rebuilt",
      chainId: 84532,
      fromBlock: 100,
      toBlock: 101,
      batchesProcessed: 1,
      eventsIngested: 2,
      proposalCount: 1,
      voteCount: 1,
      proposalIds: [proposalId],
      voteKeys: [`${proposalId}:${voter}`],
      statementLabels: [
        "upsert_phase13_governance_metadata",
        "upsert_phase13_governance_proposal",
        "upsert_phase13_governance_vote",
      ],
      blockers: [],
    });
    expect(report.rpcUrlRedacted).toBe("<redacted-rpc-url>");
    expect(report.databaseUrlRedacted).toBe("<redacted-database-url>");
    expect(report.warnings).toContain(
      "governance_rebuild_is_rebuildable_indexer_mirror_not_activation_or_canonical_authority",
    );
    expect(report.warnings).toContain("governance_indexer_is_rebuildable_not_canonical");
    expect(sourceCalls).toEqual([{ fromBlock: 100, toBlock: 101 }]);
    expect(poolCreates).toBe(1);
    expect(pool.client.queries.map((query) => query.text)).toEqual([
      "BEGIN",
      expect.stringContaining("INSERT INTO phase21_settlement_indexer_metadata"),
      expect.stringContaining("INSERT INTO phase13_governance_proposals"),
      expect.stringContaining("INSERT INTO phase13_governance_votes"),
      "COMMIT",
    ]);
    expect(pool.client.queries[2]?.values).toContain(proposalId);
    expect(pool.client.queries[3]?.values).toContain(voter);
    expect(stderr).toEqual([]);
    expect(stdout.join("")).toContain("<redacted-database-url>");
    expect(stdout.join("")).not.toContain("password");
    expect(stdout.join("")).not.toContain("rpc-secret");
  });

  it("blocks Phase 13 governance chain rebuild before RPC reads or database transactions when config is incomplete", async () => {
    let poolCreates = 0;
    let sourceCreates = 0;
    const stdout: string[] = [];
    const stderr: string[] = [];

    const report = await runPhase13GovernanceRebuildFromChainCli(
      [
        "--rpc-url",
        "https://example.invalid/rpc-secret",
        "--governance-registry",
        "0x" + "9".repeat(40),
        "--chain-id",
        "84532",
        "--from-block",
        "101",
        "--to-block",
        "100",
        "--pretty",
      ],
      {
        writeText: async (_path, text) => {
          stdout.push(text);
        },
        createPool: () => {
          poolCreates++;
          throw new Error("should not open pool");
        },
        createSource: () => {
          sourceCreates++;
          throw new Error("should not read chain");
        },
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
        env: {},
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(["block_range_invalid", "database_url_missing"]);
    expect(report.databaseUrlRedacted).toBe("<missing-database-url>");
    expect(report.activationAuthority).toBe(false);
    expect(poolCreates).toBe(0);
    expect(sourceCreates).toBe(0);
    expect(stderr.join("")).toContain("Phase 13 governance rebuild blocked");
    expect(stdout.join("")).not.toContain("rpc-secret");
  });

  it("blocks Phase 13 governance persist before database transactions when diff authority or config is invalid", async () => {
    const unsafeDiff = {
      ...buildReadyPhase13GovernanceIndexerDiff(),
      authority: "canonical_governance_authority",
      canonicalAuthority: true,
      activationAuthority: true,
      changedProposals: [],
      changedVotes: [],
    };
    const stdout: string[] = [];
    const stderr: string[] = [];
    let poolCreates = 0;

    const report = await runPhase13GovernancePersistCli(
      ["--diff", "governance-diff.json", "--pretty"],
      {
        readText: async () => JSON.stringify(unsafeDiff),
        writeText: async (_path, text) => {
          stdout.push(text);
        },
        createPool: () => {
          poolCreates++;
          throw new Error("should not open pool");
        },
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
        env: {},
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "database_url_missing",
      "governance_diff_activation_authority_invalid",
      "governance_diff_authority_invalid",
      "governance_diff_canonical_authority_invalid",
      "governance_diff_empty",
    ]);
    expect(poolCreates).toBe(0);
    expect(stderr.join("")).toContain("Phase 13 governance persistence blocked");
  });

  it("serves Phase 13 governance proposal and vote mirrors through a non-canonical API", () => {
    const diff = buildReadyPhase13GovernanceIndexerDiff();
    const proposal = diff.changedProposals[0];
    const vote = diff.changedVotes[0];
    const endpoint = new Phase13GovernanceSyncEndpoint({
      createGovernanceDiff: (fromVersion, chainId) => ({ ...diff, fromVersion, chainId }),
      getProposal: (chainId, proposalId) =>
        chainId === 84532 && proposalId === proposal.proposalId ? proposal : undefined,
      listVotes: (chainId, proposalId) => (chainId === 84532 && proposalId === vote.proposalId ? [vote.vote] : []),
    });

    const syncResponse = endpoint.handle({
      method: "POST",
      path: PHASE13_GOVERNANCE_SYNC_PATH,
      body: { chainId: 84532, fromVersion: "phase13-governance-empty" },
    });
    const proposalResponse = endpoint.handle({
      method: "POST",
      path: PHASE13_GOVERNANCE_PROPOSAL_PATH,
      body: { chainId: 84532, proposalId: proposal.proposalId },
    });
    const votesResponse = endpoint.handle({
      method: "POST",
      path: PHASE13_GOVERNANCE_VOTES_PATH,
      body: { chainId: 84532, proposalId: proposal.proposalId },
    });
    const invalidResponse = endpoint.handle({
      method: "GET",
      path: PHASE13_GOVERNANCE_PROPOSAL_PATH,
      body: { chainId: 84532, proposalId: proposal.proposalId },
    });

    expect(endpoint.isCanonicalAuthority()).toBe(false);
    expect(endpoint.isActivationAuthority()).toBe(false);
    expect(syncResponse).toMatchObject({
      statusCode: 200,
      headers: {
        "x-phase13-authority": "non_canonical_governance_indexer_api",
        "x-canonical-authority": "false",
        "x-activation-authority": "false",
      },
      body: {
        authority: "non_canonical_governance_indexer_api",
        endpoint: PHASE13_GOVERNANCE_SYNC_PATH,
        diff: {
          schemaVersion: "phase13.governance_indexer_diff.v1",
          authority: "non_canonical_governance_indexer_mirror",
          changedProposals: [{ proposalId: proposal.proposalId }],
          changedVotes: [{ proposalId: proposal.proposalId }],
          canonicalAuthority: false,
          activationAuthority: false,
        },
      },
    });
    expect(proposalResponse).toMatchObject({
      statusCode: 200,
      body: {
        authority: "non_canonical_governance_indexer_api",
        endpoint: PHASE13_GOVERNANCE_PROPOSAL_PATH,
        found: true,
        canonicalAuthority: false,
        activationAuthority: false,
        proposal: {
          proposalId: proposal.proposalId,
          status: "APPROVED",
          canonicalAuthority: false,
        },
      },
    });
    expect(votesResponse).toMatchObject({
      statusCode: 200,
      body: {
        authority: "non_canonical_governance_indexer_api",
        endpoint: PHASE13_GOVERNANCE_VOTES_PATH,
        canonicalAuthority: false,
        activationAuthority: false,
        votes: [{ voter: vote.vote.voter, canonicalAuthority: false }],
      },
    });
    expect(invalidResponse).toMatchObject({
      statusCode: 405,
      body: {
        ok: false,
        errors: ["phase13_governance_proposal_requires_post"],
      },
    });
  });

  it("decodes Phase 13 governance registry logs and rejects out-of-order mirror updates", async () => {
    const proposalId = "0x" + "4".repeat(64);
    const targetRecordId = "0x" + "5".repeat(64);
    const manifestHash = "0x" + "6".repeat(64);
    const proposer = "0x7777777777777777777777777777777777777777";
    const voter = "0x8888888888888888888888888888888888888888";
    const created = decodePhase13GovernanceRegistryLog(
      {
        address: "0x9999999999999999999999999999999999999999",
        blockNumber: "0x64",
        transactionHash: "0x" + "a".repeat(64),
        logIndex: "0x1",
        topics: [GOVERNANCE_PROPOSAL_CREATED_TOPIC0, proposalId, targetRecordId, abiAddress(proposer)],
        data: abiWords([manifestHash, abiUint(100), abiUint(200)]),
      },
      { chainId: 84532 },
    );
    expect(created).toMatchObject({
      kind: "GOVERNANCE_PROPOSAL_REGISTERED",
      recordId: proposalId,
      manifestHash: `sha256:${"6".repeat(64)}`,
      schemaVersion: "phase13.governance_event.v1",
      payload: {
        eventName: "ProposalCreated",
        targetRecordId,
        proposer,
        votingStartsAt: "100",
        votingEndsAt: "200",
      },
    });

    const vote = decodePhase13GovernanceRegistryLog(
      {
        address: "0x9999999999999999999999999999999999999999",
        blockNumber: "0x65",
        transactionHash: "0x" + "b".repeat(64),
        logIndex: "0x2",
        topics: [GOVERNANCE_PROPOSAL_VOTE_CAST_TOPIC0, proposalId, abiAddress(voter)],
        data: abiWords([abiUint(1), abiUint(9)]),
      },
      { chainId: 84532 },
    );
    const status = decodePhase13GovernanceRegistryLog(
      {
        address: "0x9999999999999999999999999999999999999999",
        blockNumber: "0x66",
        transactionHash: "0x" + "c".repeat(64),
        logIndex: "0x3",
        topics: [GOVERNANCE_PROPOSAL_STATUS_CHANGED_TOPIC0, proposalId],
        data: abiWords([abiUint(2), abiUint(5)]),
      },
      { chainId: 84532 },
    );
    const activated = decodePhase13GovernanceRegistryLog(
      {
        address: "0x9999999999999999999999999999999999999999",
        blockNumber: "0x67",
        transactionHash: "0x" + "d".repeat(64),
        logIndex: "0x4",
        topics: [PHASE13_PROPOSAL_ACTIVATED_TOPIC0, proposalId],
        data: abiWords(["0x" + "e".repeat(64)]),
      },
      { chainId: 84532 },
    );
    expect(vote?.payload).toMatchObject({ eventName: "ProposalVoteCast", supportVote: true, weight: "9" });
    expect(status?.payload).toMatchObject({
      eventName: "ProposalStatusChanged",
      previousStatus: "PROPOSED",
      nextStatus: "APPROVED",
    });
    expect(activated).toMatchObject({ kind: "GOVERNANCE_PROPOSAL_APPROVED" });

    const store = new Phase13GovernanceEventStore();
    await expect(store.acceptVerifiedEvent(vote!)).rejects.toThrow("unknown governance proposal");
    await store.acceptVerifiedEvent(created!);
    await store.acceptVerifiedEvent(vote!);
    await store.acceptVerifiedEvent(status!);
    await store.acceptVerifiedEvent(activated!);
    expect(store.getProposal(proposalId)).toMatchObject({
      status: "ACTIVE",
      previousStatus: "APPROVED",
      yesVotes: "9",
      contentPackageHash: "0x" + "e".repeat(64),
      lastEventName: "ProposalActivated",
    });
  });

  it("validates Phase 10 encounter archetype matrix coverage", () => {
    const matrix = parsePhase10EncounterArchetypeMatrix(
      readFileSync(PHASE10_ENCOUNTER_ARCHETYPE_MATRIX_PATH, "utf8"),
    );
    const report = evaluatePhase10EncounterArchetypeMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase10.encounter_archetype_matrix_check.v1",
      authority: "non_canonical_phase10_encounter_archetype_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      matrixId: "phase10_encounter_archetype_matrix_20260606",
      fixtureRef: "content/combat-fixtures/dev_encounter_fixture_phase10_20260527.json",
      caseCount: 6,
      missingArchetypes: [],
      duplicateCaseIds: [],
      blockers: [],
    });
    for (const archetype of PHASE10_REQUIRED_ARCHETYPES) {
      expect(report.coveredArchetypes).toContain(archetype);
    }
    expect(report.checks).toContain("matrix_required_archetype_cases_present");
    expect(report.checks).toContain("matrix_required_archetypes_declared");
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const encounterCase of matrix.cases) {
      expect(encounterCase.reviewRequirements).toContain("anti_cheat_replay_required");
      expect(encounterCase.reviewRequirements).toContain("validator_review_for_rewards");
      expect(encounterCase.riskFlags).toContain("no_settlement");
      expect(encounterCase.riskFlags).toContain("validator_required_for_rewards");
      expect(encounterCase.caseHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(encounterCase.caseHash).toBe(computePhase10EncounterArchetypeCaseHash(encounterCase));
    }
  });

  it("blocks Phase 10 encounter archetype matrices with missing cases or unsafe authority", () => {
    const matrix = parsePhase10EncounterArchetypeMatrix(
      readFileSync(PHASE10_ENCOUNTER_ARCHETYPE_MATRIX_PATH, "utf8"),
    );
    const unsafeMatrix = JSON.parse(JSON.stringify(matrix));
    unsafeMatrix.canonicalAuthority = true;
    unsafeMatrix.settlementAuthority = true;
    unsafeMatrix.validationPolicy.clientCanApplyOfficialRewards = true;
    unsafeMatrix.validationPolicy.clientCanSettleCombat = true;
    unsafeMatrix.validationPolicy.requiresAntiCheatReplay = false;
    unsafeMatrix.requiredArchetypes = matrix.requiredArchetypes.filter((item) => item !== "nonlethal_resolution");
    unsafeMatrix.cases = matrix.cases
      .filter((item) => item.caseId !== "nonlethal_capture_resolution")
      .map((item, index) =>
        index === 0
          ? {
              ...item,
              board: { ...item.board, blockedCells: [] },
              reviewRequirements: [],
              riskFlags: [],
              caseHash: "not-a-hash",
            }
          : item,
      );
    const blocked = evaluatePhase10EncounterArchetypeMatrix(unsafeMatrix);

    expect(blocked.status).toBe("blocked");
    expect(blocked.missingArchetypes).toContain("nonlethal_resolution");
    expect(blocked.blockers).toEqual(
      expect.arrayContaining([
        "matrix_claims_canonical_authority",
        "matrix_claims_settlement_authority",
        "matrix_policy_missing_anti_cheat_replay",
        "matrix_policy_allows_client_rewards",
        "matrix_policy_allows_client_settlement",
        "matrix_missing_required_archetype_declarations",
        "matrix_missing_required_archetype_cases",
        "encounter_case:ranged_blocked_line_of_sight:blocked_terrain_missing",
        "encounter_case:ranged_blocked_line_of_sight:anti_cheat_replay_review_missing",
        "encounter_case:ranged_blocked_line_of_sight:validator_reward_review_missing",
        "encounter_case:ranged_blocked_line_of_sight:no_settlement_flag_missing",
        "encounter_case:ranged_blocked_line_of_sight:validator_reward_flag_missing",
        "encounter_case:ranged_blocked_line_of_sight:case_hash_invalid",
      ]),
    );

    const mismatchedHashMatrix = JSON.parse(JSON.stringify(matrix));
    mismatchedHashMatrix.cases = mismatchedHashMatrix.cases.map((item: { caseId: string }) =>
      item.caseId === "melee_engagement_pin"
        ? { ...item, caseHash: `sha256:${"1".repeat(64)}` }
        : item,
    );
    const mismatchedHash = evaluatePhase10EncounterArchetypeMatrix(mismatchedHashMatrix);
    expect(mismatchedHash.status).toBe("blocked");
    expect(mismatchedHash.blockers).toContain("encounter_case:melee_engagement_pin:case_hash_mismatch");
  });

  it("runs the Phase 10 encounter archetype matrix CLI", async () => {
    const output: string[] = [];
    const errorOutput: string[] = [];
    const report = await runPhase10EncounterArchetypeMatrixCli(["--pretty"], {
      stdout: (text) => output.push(text),
      stderr: (text) => errorOutput.push(text),
    });

    expect(report.status).toBe("passed");
    expect(errorOutput).toEqual([]);
    expect(output.join("")).toContain("phase10.encounter_archetype_matrix_check.v1");
    expect(output.join("")).toContain("phase10_encounter_archetype_matrix_20260606");
  });

  it("validates Phase 10 combat balance matrix formula and RPG budget coverage", () => {
    const matrix = parsePhase10CombatBalanceMatrix(
      readFileSync(PHASE10_COMBAT_BALANCE_MATRIX_PATH, "utf8"),
    );
    const report = evaluatePhase10CombatBalanceMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase10.combat_balance_matrix_check.v1",
      authority: "non_canonical_phase10_combat_balance_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      matrixId: "phase10_combat_balance_matrix_20260607",
      caseCount: PHASE10_REQUIRED_COMBAT_BALANCE_CASES.length,
      missingCaseIds: [],
      duplicateCaseIds: [],
      blockers: [],
    });
    expect(report.coveredCaseIds).toEqual([...PHASE10_REQUIRED_COMBAT_BALANCE_CASES].sort());
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "matrix_required_balance_cases_present",
        "matrix_combat_formula_outputs_verified",
      ]),
    );
    expect(report.maxObservedPowerScore).toBeGreaterThan(0);
    expect(report.maxObservedDamagePreview).toBeGreaterThan(0);
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const combatCase of matrix.cases) {
      expect(combatCase.reviewRequirements).toContain("manifest_formula_inputs_required");
      expect(combatCase.reviewRequirements).toContain("anti_cheat_replay_required");
      expect(combatCase.reviewRequirements).toContain("validator_review_for_rewards");
      expect(combatCase.reviewRequirements).toContain("settlement_required_before_official_reward");
      expect(combatCase.expected.officialRewardsAllowed).toBe(false);
      expect(combatCase.caseHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(combatCase.caseHash).toBe(computePhase10CombatBalanceCaseHash(combatCase));
    }
  });

  it("blocks Phase 10 combat balance matrices with formula drift or unsafe reward authority", () => {
    const matrix = parsePhase10CombatBalanceMatrix(
      readFileSync(PHASE10_COMBAT_BALANCE_MATRIX_PATH, "utf8"),
    );
    const unsafeMatrix = JSON.parse(JSON.stringify(matrix));
    unsafeMatrix.validationPolicy.clientCanApplyOfficialRewards = true;
    unsafeMatrix.validationPolicy.clientCanApplyOfficialProgression = true;
    unsafeMatrix.validationPolicy.clientCanSettleCombat = true;
    unsafeMatrix.formula.requiresManifestDrivenInputs = false;
    unsafeMatrix.cases[0].expected.damagePreview += 1;
    unsafeMatrix.cases[0].expected.officialRewardsAllowed = true;
    unsafeMatrix.cases[0].reviewRequirements = [];
    unsafeMatrix.cases[1].powerBudget.maxPowerScore = 1;

    const blocked = evaluatePhase10CombatBalanceMatrix(unsafeMatrix);

    expect(blocked.status).toBe("blocked");
    expect(blocked.blockers).toEqual(
      expect.arrayContaining([
        "matrix_manifest_formula_input_missing",
        "matrix_policy_allows_official_rewards",
        "matrix_policy_allows_official_progression",
        "matrix_policy_allows_client_settlement",
        "case:human_engineer_rifle_budget:damage_preview_mismatch",
        "case:human_engineer_rifle_budget:official_reward_boundary_missing",
        "case:human_engineer_rifle_budget:manifest_formula_input_missing",
        "case:human_engineer_rifle_budget:anti_cheat_replay_review_missing",
        "case:human_engineer_rifle_budget:validator_reward_review_missing",
        "case:human_engineer_rifle_budget:settlement_reward_boundary_missing",
        "case:grey_psion_status_budget:budget_flag_mismatch",
        "case:grey_psion_status_budget:power_budget_exceeded",
      ]),
    );
  });

  it("runs the Phase 10 combat balance matrix CLI", async () => {
    const output: string[] = [];
    const errorOutput: string[] = [];
    const report = await runPhase10CombatBalanceMatrixCli(["--pretty"], {
      stdout: (text) => output.push(text),
      stderr: (text) => errorOutput.push(text),
    });

    expect(report.status).toBe("passed");
    expect(errorOutput).toEqual([]);
    expect(output.join("")).toContain("phase10.combat_balance_matrix_check.v1");
    expect(output.join("")).toContain("phase10_combat_balance_matrix_20260607");
  });

  it("blocks Phase 10 combat balance matrices with mismatched case hashes", () => {
    const matrix = parsePhase10CombatBalanceMatrix(
      readFileSync(PHASE10_COMBAT_BALANCE_MATRIX_PATH, "utf8"),
    );
    const mismatchedHashMatrix = JSON.parse(JSON.stringify(matrix));
    mismatchedHashMatrix.cases[1].caseHash = "sha256:" + "f".repeat(64);

    const mismatchedHashReport = evaluatePhase10CombatBalanceMatrix(mismatchedHashMatrix);

    expect(mismatchedHashReport.status).toBe("blocked");
    expect(mismatchedHashReport.blockers).toContain("case:grey_psion_status_budget:case_hash_mismatch");
  });

  it("validates Phase 10 death workflow matrix corpse, ghost, and hardcore handoffs", () => {
    const matrix = parsePhase10DeathWorkflowMatrix(
      readFileSync(PHASE10_DEATH_WORKFLOW_MATRIX_PATH, "utf8"),
    );
    const report = evaluatePhase10DeathWorkflowMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase10.death_workflow_matrix_check.v1",
      authority: "non_canonical_phase10_death_workflow_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      matrixId: "phase10_death_workflow_matrix_20260608",
      caseCount: PHASE10_REQUIRED_DEATH_WORKFLOW_CASES.length,
      missingCaseIds: [],
      duplicateCaseIds: [],
      blockers: [],
    });
    expect(report.coveredCaseIds).toEqual([...PHASE10_REQUIRED_DEATH_WORKFLOW_CASES].sort());
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "matrix_required_death_workflow_cases_present",
        "matrix_death_state_outputs_verified",
        "matrix_corpse_ghost_workflow_covered",
        "matrix_hardcore_review_hold_covered",
      ]),
    );
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const deathCase of matrix.cases) {
      expect(deathCase.expected.officialLootAllowed).toBe(false);
      expect(deathCase.expected.hardcoreFinalityAllowed).toBe(false);
      expect(deathCase.expected.requiresSettlement).toBe(true);
      expect(deathCase.reviewRequirements).toContain("anti_cheat_replay_required");
      expect(deathCase.reviewRequirements).toContain("validator_death_review_required");
      expect(deathCase.reviewRequirements).toContain("settlement_required_before_official_loot");
      expect(deathCase.reviewRequirements).toContain("settlement_required_before_hardcore_finality");
      expect(deathCase.caseHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(deathCase.caseHash).toBe(computePhase10DeathWorkflowCaseHash(deathCase));
    }
  });

  it("blocks Phase 10 death workflow matrices with unsafe death or loot authority", () => {
    const matrix = parsePhase10DeathWorkflowMatrix(
      readFileSync(PHASE10_DEATH_WORKFLOW_MATRIX_PATH, "utf8"),
    );
    const unsafeMatrix = JSON.parse(JSON.stringify(matrix));
    unsafeMatrix.workflowPolicy.clientCanApplyOfficialLoot = true;
    unsafeMatrix.workflowPolicy.clientCanApplyHardcoreFinality = true;
    unsafeMatrix.workflowPolicy.clientCanTransferOwnership = true;
    unsafeMatrix.workflowPolicy.clientCanSettleDeath = true;
    unsafeMatrix.cases[0].expected.deathState = "DEAD";
    unsafeMatrix.cases[0].expected.officialLootAllowed = true;
    unsafeMatrix.cases[0].expected.hardcoreFinalityAllowed = true;
    unsafeMatrix.cases[0].expected.requiresSettlement = false;
    unsafeMatrix.cases[0].reviewRequirements = [];
    unsafeMatrix.cases[1].timers.corpseEscrowSeconds = 0;

    const blocked = evaluatePhase10DeathWorkflowMatrix(unsafeMatrix);

    expect(blocked.status).toBe("blocked");
    expect(blocked.blockers).toEqual(
      expect.arrayContaining([
        "matrix_policy_allows_client_loot",
        "matrix_policy_allows_hardcore_finality",
        "matrix_policy_allows_ownership_transfer",
        "matrix_policy_allows_client_death_settlement",
        "case:downed_revival_window_preview:death_state_mismatch",
        "case:downed_revival_window_preview:official_loot_boundary_missing",
        "case:downed_revival_window_preview:hardcore_finality_boundary_missing",
        "case:downed_revival_window_preview:settlement_requirement_missing",
        "case:downed_revival_window_preview:anti_cheat_replay_required_missing",
        "case:downed_revival_window_preview:validator_death_review_required_missing",
        "case:downed_revival_window_preview:settlement_required_before_official_loot_missing",
        "case:downed_revival_window_preview:settlement_required_before_hardcore_finality_missing",
        "case:lootable_corpse_escrow_handoff:corpse_escrow_timer_missing",
      ]),
    );
  });

  it("runs the Phase 10 death workflow matrix CLI", async () => {
    const output: string[] = [];
    const errorOutput: string[] = [];
    const report = await runPhase10DeathWorkflowMatrixCli(["--pretty"], {
      stdout: (text) => output.push(text),
      stderr: (text) => errorOutput.push(text),
    });

    expect(report.status).toBe("passed");
    expect(errorOutput).toEqual([]);
    expect(output.join("")).toContain("phase10.death_workflow_matrix_check.v1");
    expect(output.join("")).toContain("phase10_death_workflow_matrix_20260608");
  });

  it("blocks Phase 10 death workflow matrices with mismatched case hashes", () => {
    const matrix = parsePhase10DeathWorkflowMatrix(
      readFileSync(PHASE10_DEATH_WORKFLOW_MATRIX_PATH, "utf8"),
    );
    const mismatchedHashMatrix = JSON.parse(JSON.stringify(matrix));
    mismatchedHashMatrix.cases[2].caseHash = "sha256:" + "f".repeat(64);

    const mismatchedHashReport = evaluatePhase10DeathWorkflowMatrix(mismatchedHashMatrix);

    expect(mismatchedHashReport.status).toBe("blocked");
    expect(mismatchedHashReport.blockers).toContain(
      "case:ghost_guardian_timer_handoff:case_hash_mismatch",
    );
  });

  it("keeps Phase 15 validation evidence from settling canon directly", () => {
    const validHash = "sha256:" + "a".repeat(64);
    expect(
      validatePhase15Evidence({
        session_id: "dev_session",
        canon_manifest_hash: validHash,
        ruleset_hash: validHash,
        pre_state_hash: validHash,
        command_log_hash: validHash,
        post_state_hash: validHash,
        replay_hash: validHash,
      }),
    ).toEqual([]);
    expect(canSettleCanonDirectly()).toBe(false);
  });

  it("validates Phase 21 repo localization catalog coverage", () => {
    const catalog = parsePhase21RepoLocalizationCatalog(
      readFileSync(PHASE21_REPO_LOCALIZATION_CATALOG_PATH, "utf8"),
    );
    const report = evaluatePhase21RepoLocalizationCatalog(catalog);

    expect(report).toMatchObject({
      schemaVersion: "phase21.repo_localization_catalog_check.v1",
      authority: "non_canonical_repo_localization_catalog_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      blockers: [],
      missingKeys: [],
      emptyKeys: [],
      missingSurfaceIds: [],
    });
    expect(report.requiredSurfaceCount).toBe(PHASE21_REQUIRED_LOCALIZATION_SURFACES.length);
    expect(report.requiredKeyCount).toBeGreaterThanOrEqual(70);
    expect(report.entryCount).toBeGreaterThanOrEqual(report.requiredKeyCount);
    const creatorSurface = PHASE21_REQUIRED_LOCALIZATION_SURFACES.find((surface) => surface.surfaceId === "phase17_creator");
    expect(creatorSurface?.requiredKeys).toEqual(
      expect.arrayContaining([
        "phase17.creator.identity",
        "phase17.creator.workflow",
        "phase17.creator.warnings",
        "phase17.creator.blockers",
        "phase17.creator.action.start_authoring",
        "phase17.creator.action.refresh_readiness",
        "phase17.creator.action.build_proposal",
      ]),
    );
    const gameplaySurface = PHASE21_REQUIRED_LOCALIZATION_SURFACES.find((surface) => surface.surfaceId === "phase21_gameplay_flow");
    expect(gameplaySurface?.requiredKeys).toEqual(
      expect.arrayContaining([
        "phase21.gameplay_flow.nav.creator",
        "phase21.gameplay_flow.nav.telemetry",
        "phase21.gameplay_flow.section.creator",
        "phase21.gameplay_flow.section.telemetry",
        "phase21.gameplay_flow.action.review_creator_pipeline",
        "phase21.gameplay_flow.action.review_telemetry_admin",
      ]),
    );
    expect(report.coveredSurfaceIds.sort()).toEqual(
      PHASE21_REQUIRED_LOCALIZATION_SURFACES.map((surface) => surface.surfaceId).sort(),
    );
    expect(report.coveredSurfaceIds).toEqual(
      expect.arrayContaining([
        "phase09_gui_manifest",
        "phase14_icon_atlas",
        "phase17_editor_fixture_library",
        "phase21_origin_local_warnings",
      ]),
    );
    expect(report.catalogHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.discoveredExtraKeys.length).toBeGreaterThanOrEqual(report.requiredKeyCount);
    expect(report.checks).toContain("catalog_discovered_keys_fully_covered");
    for (const surface of PHASE21_REQUIRED_LOCALIZATION_SURFACES) {
      expect(readFileSync(surface.sourcePath, "utf8").length).toBeGreaterThan(0);
    }
  });

  it("reports discovered repo localization keys from repo-wide surfaces", () => {
    const discovered = collectPhase21RepoLocalizationRequiredKeys();
    const catalog = parsePhase21RepoLocalizationCatalog(readFileSync(PHASE21_REPO_LOCALIZATION_CATALOG_PATH, "utf8"));
    const report = evaluatePhase21RepoLocalizationCatalog(catalog);
    expect(discovered.length).toBeGreaterThanOrEqual(PHASE21_REQUIRED_LOCALIZATION_SURFACES.flatMap((surface) => surface.requiredKeys).length);
    expect(report.discoveredExtraKeys.length).toBe(discovered.length);
    expect(report.missingDiscoveredKeys).toEqual([]);
    expect(report.blockers).not.toContain("catalog_discovered_keys_not_present");
    expect(report.checks).toContain("catalog_discovered_keys_fully_covered");
    expect(report.blockers).not.toContain("catalog_missing_required_keys");
  });

  it("blocks Phase 21 repo localization catalogs with missing or empty required copy", () => {
    const catalog = parsePhase21RepoLocalizationCatalog(
      readFileSync(PHASE21_REPO_LOCALIZATION_CATALOG_PATH, "utf8"),
    );
    const missing = {
      ...catalog,
      entries: { ...catalog.entries },
    };
    delete missing.entries["phase21.gameplay_flow.title"];
    const missingReport = evaluatePhase21RepoLocalizationCatalog(missing);
    expect(missingReport.status).toBe("blocked");
    expect(missingReport.blockers).toContain("catalog_missing_required_keys");
    expect(missingReport.missingKeys).toContain("phase21.gameplay_flow.title");

    const empty = {
      ...catalog,
      entries: { ...catalog.entries, "phase10.combat.result": "   " },
    };
    const emptyReport = evaluatePhase21RepoLocalizationCatalog(empty);
    expect(emptyReport.status).toBe("blocked");
    expect(emptyReport.blockers).toContain("catalog_empty_entries_present");
    expect(emptyReport.emptyKeys).toContain("phase10.combat.result");
  });

  it("runs the Phase 21 repo localization catalog CLI", async () => {
    const output: string[] = [];
    const report = await runPhase21RepoLocalizationCatalogCli(["--catalog", PHASE21_REPO_LOCALIZATION_CATALOG_PATH], {
      stdout: (text) => output.push(text),
      stderr: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(output.join("")).toContain("phase21.repo_localization_catalog_check.v1");
    expect(output.join("")).toContain("phase21_repo_en_US_catalog_20260606");
  });

  it("validates Phase 21 repo locale bundle coverage", async () => {
    const bundle = parsePhase21RepoLocaleBundle(readFileSync(PHASE21_REPO_LOCALE_BUNDLE_PATH, "utf8"));
    const report = await evaluatePhase21RepoLocaleBundle(bundle);

    expect(report).toMatchObject({
      schemaVersion: "phase21.repo_locale_bundle_check.v1",
      authority: "non_canonical_repo_locale_bundle_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      blockers: [],
      missingRequiredLocales: [],
      duplicateCatalogLocales: [],
    });
    expect(report.requiredLocales.sort()).toEqual(["en_US", "es_ES", "fr_FR"].sort());
    expect(report.catalogLocales.sort()).toEqual(["en_US", "es_ES", "fr_FR"].sort());
    expect(report.requiredKeyCount).toBeGreaterThanOrEqual(70);
    expect(report.checks).toContain("locale_catalogs_validated");
    expect(report.checks).toContain("bundle_base_catalog_complete");
    expect(report.bundleHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const localeReport of report.localeReports) {
      expect(localeReport.blockers).toEqual([]);
      expect(localeReport.missingKeys).toEqual([]);
      expect(localeReport.emptyKeys).toEqual([]);
      expect(localeReport.catalogHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    }
  });

  it("blocks unsafe or incomplete Phase 21 repo locale bundles", async () => {
    const bundle = parsePhase21RepoLocaleBundle(readFileSync(PHASE21_REPO_LOCALE_BUNDLE_PATH, "utf8"));
    const missingLocaleReport = await evaluatePhase21RepoLocaleBundle({
      ...bundle,
      catalogRefs: bundle.catalogRefs.filter((ref) => ref.locale !== "fr_FR"),
    });
    expect(missingLocaleReport.status).toBe("blocked");
    expect(missingLocaleReport.blockers).toContain("bundle_missing_required_locales");
    expect(missingLocaleReport.missingRequiredLocales).toContain("fr_FR");

    const unsafePolicyReport = await evaluatePhase21RepoLocaleBundle({
      ...bundle,
      fallbackPolicy: { ...bundle.fallbackPolicy, clientCanSettleLocale: true },
    });
    expect(unsafePolicyReport.status).toBe("blocked");
    expect(unsafePolicyReport.blockers).toContain("bundle_policy_allows_client_settlement");

    const baseCatalogText = readFileSync(PHASE21_REPO_LOCALIZATION_CATALOG_PATH, "utf8");
    const baseCatalog = parsePhase21RepoLocalizationCatalog(baseCatalogText);
    const tamperedBaseCatalog = {
      ...baseCatalog,
      entries: { ...baseCatalog.entries },
    };
    delete tamperedBaseCatalog.entries["phase21.origin.halls.title"];
    const missingKeyReport = await evaluatePhase21RepoLocaleBundle(bundle, {
      readText: async (path) => {
        if (path === PHASE21_REPO_LOCALIZATION_CATALOG_PATH) return JSON.stringify(tamperedBaseCatalog);
        return readFileSync(path, "utf8");
      },
    });
    expect(missingKeyReport.status).toBe("blocked");
    expect(missingKeyReport.blockers).toContain("locale_catalogs_invalid");
    expect(missingKeyReport.missingRequiredKeysByLocale.en_US).toContain("phase21.origin.halls.title");
  });

  it("runs the Phase 21 repo locale bundle CLI", async () => {
    const output: string[] = [];
    const report = await runPhase21RepoLocaleBundleCli(["--bundle", PHASE21_REPO_LOCALE_BUNDLE_PATH], {
      stdout: (text) => output.push(text),
      stderr: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(output.join("")).toContain("phase21.repo_locale_bundle_check.v1");
    expect(output.join("")).toContain("phase21_repo_locale_bundle_20260606");
    expect(output.join("")).toContain("fr_FR");
  });

  it("validates Phase 21 device accessibility matrix coverage", () => {
    const matrix = parsePhase21DeviceAccessibilityMatrix(
      readFileSync(PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH, "utf8"),
    );
    const sourceSurfaceMatrix = parsePhase21AccessibilitySurfaceMatrix(
      readFileSync(PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH, "utf8"),
    );
    const report = evaluatePhase21DeviceAccessibilityMatrix(
      matrix,
      PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH,
      sourceSurfaceMatrix,
      PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH,
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.device_accessibility_matrix_check.v1",
      authority: "non_canonical_device_accessibility_matrix_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      certificationAuthority: false,
      status: "passed",
      blockers: [],
      missingDeviceFamilies: [],
      missingAssistiveFeatures: [],
      sourceSurfaceMatrixPath: PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH,
      sourceSurfaceCoverageCount: PHASE21_REQUIRED_ACCESSIBILITY_SURFACE_IDS.length,
    });
    expect(report.coveredDeviceFamilies.sort()).toEqual([...PHASE21_REQUIRED_DEVICE_FAMILIES].sort());
    expect(report.coveredAssistiveFeatures).toEqual(expect.arrayContaining([...PHASE21_REQUIRED_ASSISTIVE_FEATURES]));
    expect(report.deviceProfileCount).toBeGreaterThanOrEqual(4);
    expect(report.requiredSurfaceCount).toBe(PHASE21_REQUIRED_ACCESSIBILITY_SURFACE_IDS.length);
    expect(report.checks).toContain("matrix_profiles_validated");
    expect(report.checks).toContain("source_surface_matrix_controller_navigation_valid");
    expect(report.checks).toContain("source_surface_matrix_required_surfaces_present");
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.sourceSurfaceMatrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const profileReport of report.profileReports) {
      expect(profileReport.blockers).toEqual([]);
      expect(profileReport.missingSurfaceIds).toEqual([]);
      expect(profileReport.profileHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    }
  });

  it("blocks incomplete or self-certifying Phase 21 device accessibility matrices", () => {
    const matrix = parsePhase21DeviceAccessibilityMatrix(
      readFileSync(PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH, "utf8"),
    );
    const sourceSurfaceMatrix = parsePhase21AccessibilitySurfaceMatrix(
      readFileSync(PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH, "utf8"),
    );
    const missingFamilyReport = evaluatePhase21DeviceAccessibilityMatrix({
      ...matrix,
      deviceProfiles: matrix.deviceProfiles.filter((profile) => profile.deviceFamily !== "web"),
    }, PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH, sourceSurfaceMatrix, PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH);
    expect(missingFamilyReport.status).toBe("blocked");
    expect(missingFamilyReport.blockers).toContain("matrix_missing_device_families");
    expect(missingFamilyReport.missingDeviceFamilies).toContain("web");

    const unsafeCertificationReport = evaluatePhase21DeviceAccessibilityMatrix({
      ...matrix,
      certificationAuthority: true as false,
      certificationBoundary: { ...matrix.certificationBoundary, clientCanSelfCertify: true },
    }, PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH, sourceSurfaceMatrix, PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH);
    expect(unsafeCertificationReport.status).toBe("blocked");
    expect(unsafeCertificationReport.blockers).toContain("matrix_claims_certification_authority");
    expect(unsafeCertificationReport.blockers).toContain("matrix_allows_client_self_certification");

    const missingSurfaceReport = evaluatePhase21DeviceAccessibilityMatrix({
      ...matrix,
      deviceProfiles: [
        {
          ...matrix.deviceProfiles[0],
          coveredSurfaceIds: matrix.deviceProfiles[0].coveredSurfaceIds.filter(
            (surfaceId) => surfaceId !== "phase21_origin_production",
          ),
        },
        ...matrix.deviceProfiles.slice(1),
      ],
    }, PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH, sourceSurfaceMatrix, PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH);
    expect(missingSurfaceReport.status).toBe("blocked");
    expect(missingSurfaceReport.blockers).toContain("matrix_profile_blockers_present");
    expect(missingSurfaceReport.profileReports[0].blockers).toContain("profile_missing_surface_coverage");

    const brokenSourceSurfaceReport = evaluatePhase21DeviceAccessibilityMatrix(
      matrix,
      PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH,
      {
        ...sourceSurfaceMatrix,
        all_controller_navigation_ok: false,
        surfaces: sourceSurfaceMatrix.surfaces.map((surface) =>
          surface.surface_id === "phase21_gameplay_flow"
            ? {
                ...surface,
                controller_navigation: {
                  ...surface.controller_navigation,
                  controller_navigation_ok: false,
                },
              }
            : surface,
        ),
      },
      PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH,
    );
    expect(brokenSourceSurfaceReport.status).toBe("blocked");
    expect(brokenSourceSurfaceReport.blockers).toContain("source_surface_matrix_controller_navigation_not_proven");
    expect(brokenSourceSurfaceReport.blockers).toContain("matrix_profile_blockers_present");
    expect(
      brokenSourceSurfaceReport.profileReports.find((profile) => profile.profileId === "windows_desktop_keyboard_controller_narrator")?.blockers,
    ).toContain("profile_surface_controller_navigation_not_proven");
  });

  it("runs the Phase 21 device accessibility matrix CLI", async () => {
    const output: string[] = [];
    const report = await runPhase21DeviceAccessibilityMatrixCli(
      [
        "--matrix",
        PHASE21_DEVICE_ACCESSIBILITY_MATRIX_PATH,
        "--surface-matrix",
        PHASE21_ACCESSIBILITY_SURFACE_MATRIX_PATH,
      ],
      {
        stdout: (text) => output.push(text),
        stderr: (text) => output.push(text),
      },
    );

    expect(report.status).toBe("passed");
    expect(output.join("")).toContain("phase21.device_accessibility_matrix_check.v1");
    expect(output.join("")).toContain("phase21_device_accessibility_matrix_20260606");
    expect(output.join("")).toContain("matrix_not_certification");
    expect(output.join("")).toContain("phase21_accessibility_surface_matrix_20260616.json");
  });

  it("validates Phase 21 manifest trust records across GUI, visual, canon, and content manifests", async () => {
    const bundle = parsePhase21ManifestTrustBundle(
      readFileSync("content/manifest-trust/phase21_manifest_trust_bundle_20260606.json", "utf8"),
    );
    const report = await evaluatePhase21ManifestTrustBundle(bundle);

    expect(report).toMatchObject({
      schemaVersion: "phase21.manifest_trust_bundle_report.v1",
      authority: "non_canonical_manifest_trust_bundle_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      manifestCount: 4,
      coveredManifestKinds: ["canon", "content", "gui", "visual"],
      missingManifestKinds: [],
      blockers: [],
    });
    expect(report.checks).toContain("bundle_required_manifest_kinds_covered");
    expect(report.checks).toContain("bundle_all_trusted_records_verified");
    expect(report.bundleHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const entry of report.entryReports) {
      expect(entry.ok).toBe(true);
      expect(entry.computedPayloadHash).toBe(entry.signedPayloadHash);
      expect(entry.trustRootId).toBe("local_non_production_test_root");
      expect(entry.checks).toContain("trusted_record_payload_hash_matches");
      expect(entry.checks).toContain("trusted_record_signature_verified");
      expect(entry.publicKeyFingerprint).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(entry.manifestTrustHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    }
  });

  it("blocks Phase 21 manifest trust records with missing kinds, bad hashes, or unsafe authority", async () => {
    const bundle = parsePhase21ManifestTrustBundle(
      readFileSync("content/manifest-trust/phase21_manifest_trust_bundle_20260606.json", "utf8"),
    );
    const blocked = await evaluatePhase21ManifestTrustBundle({
      ...bundle,
      canonicalAuthority: true as false,
      validationPolicy: {
        ...bundle.validationPolicy,
        clientCanPromoteTrustRoot: true,
      },
      manifests: [
        {
          ...bundle.manifests[0],
          trustedRecord: {
            ...bundle.manifests[0].trustedRecord!,
            signedPayloadHash: "sha256:" + "0".repeat(64),
          },
        },
      ],
    });

    expect(blocked.status).toBe("blocked");
    expect(blocked.blockers).toContain("bundle_claims_canonical_authority");
    expect(blocked.blockers).toContain("policy_allows_client_trust_root_promotion");
    expect(blocked.blockers).toContain("bundle_missing_required_manifest_kinds");
    expect(blocked.blockers).toContain("phase09_gui_dev_manifest:trusted_record_payload_hash_mismatch");
    expect(blocked.missingManifestKinds).toEqual(["visual", "canon", "content"]);
  });

  it("blocks Phase 21 manifest trust records with tampered local signatures", async () => {
    const bundle = parsePhase21ManifestTrustBundle(
      readFileSync("content/manifest-trust/phase21_manifest_trust_bundle_20260606.json", "utf8"),
    );
    const blocked = await evaluatePhase21ManifestTrustBundle({
      ...bundle,
      manifests: [
        {
          ...bundle.manifests[0],
          trustedRecord: {
            ...bundle.manifests[0].trustedRecord!,
            signature: Buffer.from("tampered-local-signature").toString("base64"),
          },
        },
        ...bundle.manifests.slice(1),
      ],
    });

    expect(blocked.status).toBe("blocked");
    expect(blocked.blockers).toContain("phase09_gui_dev_manifest:trusted_record_signature_verification_failed");
  });

  it("runs the Phase 21 manifest trust bundle CLI", async () => {
    let stdout = "";
    const report = await runPhase21ManifestTrustBundleCli(["--pretty"], {
      stdout: (text) => {
        stdout += text;
      },
      stderr: () => undefined,
    });

    expect(report.status).toBe("passed");
    expect(stdout).toContain("phase21.manifest_trust_bundle_report.v1");
    expect(stdout).toContain("phase09_gui_dev_manifest");
  });

  it("validates Phase 11 progression edge matrix coverage", () => {
    const matrix = parsePhase11ProgressionEdgeMatrix(readFileSync(PHASE11_PROGRESSION_EDGE_MATRIX_PATH, "utf8"));
    const report = evaluatePhase11ProgressionEdgeMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase11.progression_edge_matrix_check.v1",
      authority: "non_canonical_rpg_progression_edge_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      blockers: [],
      missingXpEdgeCaseIds: [],
      missingBuildCaseIds: [],
    });
    expect(report.xpEdgeCaseCount).toBeGreaterThanOrEqual(6);
    expect(report.buildLegalityCaseCount).toBeGreaterThanOrEqual(4);
    expect(report.checks).toContain("xp_negative_values_clamped");
    expect(report.checks).toContain("xp_max_level_cap_enforced");
    expect(report.checks).toContain("build_legality_allowed_case_present");
    expect(report.checks).toContain("build_legality_blocked_case_present");
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const edgeCase of matrix.xpEdgeCases) {
      expect(edgeCase.fixtureHash).toBe(computePhase11XpEdgeCaseFixtureHash(edgeCase));
    }
    for (const buildCase of matrix.buildLegalityCases) {
      expect(buildCase.fixtureHash).toBe(computePhase11BuildLegalityCaseFixtureHash(buildCase));
    }
    expect(report.xpResults.find((item) => item.caseId === "exact_level_two_threshold")).toMatchObject({
      afterXp: 400,
      afterLevel: 2,
      levelsGained: 1,
      passed: true,
    });
    expect(report.xpResults.find((item) => item.caseId === "max_level_cap_holds")?.afterLevel).toBe(20);
    expect(report.buildResults.find((item) => item.caseId === "species_equipment_tag_restricted")).toMatchObject({
      legal: false,
      passed: true,
    });
  });

  it("blocks Phase 11 progression edge matrices with unsafe authority or formula drift", async () => {
    const matrix = parsePhase11ProgressionEdgeMatrix(readFileSync(PHASE11_PROGRESSION_EDGE_MATRIX_PATH, "utf8"));
    const unsafe = {
      ...matrix,
      canonicalAuthority: true,
      validationPolicy: {
        ...matrix.validationPolicy,
        clientCanApplyOfficialProgression: true,
      },
      xpCurve: {
        ...matrix.xpCurve,
        formula: "linear" as const,
      },
      xpEdgeCases: matrix.xpEdgeCases.filter((item) => item.caseId !== "max_level_cap_holds"),
    };
    const report = evaluatePhase11ProgressionEdgeMatrix(
      unsafe as unknown as Parameters<typeof evaluatePhase11ProgressionEdgeMatrix>[0],
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("matrix_claims_canonical_authority");
    expect(report.blockers).toContain("policy_allows_official_progression");
    expect(report.blockers).toContain("xp_formula_drift");
    expect(report.blockers).toContain("matrix_missing_required_xp_edge_cases");
    expect(report.missingXpEdgeCaseIds).toContain("max_level_cap_holds");

    const tamperedHashReport = evaluatePhase11ProgressionEdgeMatrix({
      ...matrix,
      xpEdgeCases: [
        {
          ...matrix.xpEdgeCases[0],
          fixtureHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
        ...matrix.xpEdgeCases.slice(1),
      ],
      buildLegalityCases: [
        {
          ...matrix.buildLegalityCases[0],
          fixtureHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
        ...matrix.buildLegalityCases.slice(1),
      ],
    });
    expect(tamperedHashReport.status).toBe("blocked");
    expect(tamperedHashReport.blockers).toContain("xp_case:negative_total_clamps_to_level_one:fixture_hash_mismatch");
    expect(tamperedHashReport.blockers).toContain("build_case:human_engineer_systems_allowed:fixture_hash_mismatch");

    const tempDir = await mkdtemp(join(tmpdir(), "phase11-progression-edge-"));
    try {
      const matrixPath = join(tempDir, "progression-edge.json");
      const reportPath = join(tempDir, "progression-edge-report.json");
      await writeFile(matrixPath, JSON.stringify(unsafe), "utf8");
      const cliReport = await runPhase11ProgressionEdgeMatrixCli(
        ["--matrix", matrixPath, "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      expect(cliReport.status).toBe("blocked");
      expect(await readFile(reportPath, "utf8")).toContain("policy_allows_official_progression");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs the Phase 11 progression edge matrix CLI", async () => {
    const output: string[] = [];
    const report = await runPhase11ProgressionEdgeMatrixCli(["--matrix", PHASE11_PROGRESSION_EDGE_MATRIX_PATH], {
      stdout: (text) => output.push(text),
      stderr: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(output.join("")).toContain("phase11.progression_edge_matrix_check.v1");
    expect(output.join("")).toContain("phase11_progression_edge_matrix_20260606");
  });

  it("validates Phase 11 RPG balance matrix tuning caps and cadence", () => {
    const matrix = parsePhase11RpgBalanceMatrix(readFileSync(PHASE11_RPG_BALANCE_MATRIX_PATH, "utf8"));
    const report = evaluatePhase11RpgBalanceMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase11.rpg_balance_matrix_check.v1",
      authority: "non_canonical_rpg_balance_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      matrixId: "phase11_rpg_balance_matrix_20260608",
      caseCount: PHASE11_REQUIRED_RPG_BALANCE_CASES.length,
      missingCaseIds: [],
      duplicateCaseIds: [],
      blockers: [],
    });
    expect(report.coveredCaseIds).toEqual([...PHASE11_REQUIRED_RPG_BALANCE_CASES].sort());
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "matrix_required_rpg_balance_cases_present",
        "xp_reward_caps_enforced",
        "reputation_caps_enforced",
        "skill_point_cadence_exercised",
        "rpg_balance_outputs_within_caps",
      ]),
    );
    expect(report.maxObservedAwardedXp).toBe(1200);
    expect(report.maxObservedReputationDelta).toBe(25);
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.results.find((item) => item.caseId === "act_i_completion_midband_skill_point")).toMatchObject({
      awardedXp: 1200,
      afterLevel: 5,
      skillPointsAwarded: 1,
      passed: true,
    });
    for (const balanceCase of matrix.cases) {
      expect(balanceCase.expected.officialRewardsAllowed).toBe(false);
      expect(balanceCase.reviewRequirements).toContain("validator_review_for_rewards");
      expect(balanceCase.reviewRequirements).toContain("indexer_review_for_progression");
      expect(balanceCase.reviewRequirements).toContain("settlement_required_before_official_reward");
      expect(balanceCase.caseHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(balanceCase.caseHash).toBe(computePhase11RpgBalanceCaseHash(balanceCase));
    }
  });

  it("blocks Phase 11 RPG balance matrices with formula drift or reward authority", () => {
    const matrix = parsePhase11RpgBalanceMatrix(readFileSync(PHASE11_RPG_BALANCE_MATRIX_PATH, "utf8"));
    const unsafe = JSON.parse(JSON.stringify(matrix));
    unsafe.balancePolicy.clientCanApplyOfficialProgression = true;
    unsafe.balancePolicy.clientCanApplyOfficialRewards = true;
    unsafe.balancePolicy.clientCanSettleEconomy = true;
    unsafe.tuning.xpCurveFormula = "linear";
    unsafe.cases[0].expected.awardedXp += 1;
    unsafe.cases[0].expected.officialRewardsAllowed = true;
    unsafe.cases[0].reviewRequirements = [];
    unsafe.cases = unsafe.cases.filter((item: { caseId: string }) => item.caseId !== "high_risk_pvp_reward_cap");

    const report = evaluatePhase11RpgBalanceMatrix(unsafe);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "policy_allows_official_progression",
        "policy_allows_official_rewards",
        "policy_allows_client_economy_settlement",
        "xp_curve_formula_drift",
        "matrix_missing_required_rpg_balance_cases",
        "case:origin_tutorial_level_two_award:official_reward_boundary_missing",
        "case:origin_tutorial_level_two_award:validator_review_for_rewards_missing",
        "case:origin_tutorial_level_two_award:indexer_review_for_progression_missing",
        "case:origin_tutorial_level_two_award:settlement_required_before_official_reward_missing",
        "case_failed:origin_tutorial_level_two_award:awarded_xp_mismatch|official_reward_boundary_missing",
      ]),
    );
    expect(report.missingCaseIds).toContain("high_risk_pvp_reward_cap");

    const mismatchedHash = JSON.parse(JSON.stringify(matrix));
    mismatchedHash.cases = mismatchedHash.cases.map((item: { caseId: string }) =>
      item.caseId === "late_game_story_reward_cap"
        ? { ...item, caseHash: `sha256:${"2".repeat(64)}` }
        : item,
    );
    const mismatchedHashReport = evaluatePhase11RpgBalanceMatrix(mismatchedHash);
    expect(mismatchedHashReport.status).toBe("blocked");
    expect(mismatchedHashReport.blockers).toContain("case:late_game_story_reward_cap:case_hash_mismatch");
  });

  it("runs the Phase 11 RPG balance matrix CLI", async () => {
    const output: string[] = [];
    const errorOutput: string[] = [];
    const report = await runPhase11RpgBalanceMatrixCli(["--pretty"], {
      stdout: (text) => output.push(text),
      stderr: (text) => errorOutput.push(text),
    });

    expect(report.status).toBe("passed");
    expect(errorOutput).toEqual([]);
    expect(output.join("")).toContain("phase11.rpg_balance_matrix_check.v1");
    expect(output.join("")).toContain("phase11_rpg_balance_matrix_20260608");
  });

  it("validates Phase 11 species readiness manifest coverage against canon species", () => {
    const manifest = parsePhase11SpeciesReadinessManifest(readFileSync(PHASE11_SPECIES_READINESS_MANIFEST_PATH, "utf8"));
    const canonPackage = JSON.parse(readFileSync(PHASE06_CANON_PACKAGE_PATH, "utf8"));
    const report = evaluatePhase11SpeciesReadinessManifest(manifest, canonPackage);

    expect(report).toMatchObject({
      schemaVersion: "phase11.species_readiness_manifest_check.v1",
      authority: "non_canonical_species_readiness_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      manifestId: "phase11_species_readiness_manifest_20260608",
      canonSpeciesCount: 18,
      profileCount: 18,
      missingSpeciesIds: [],
      extraSpeciesIds: [],
      duplicateSpeciesIds: [],
      blockers: [],
      maxTotalBudget: 18,
    });
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "manifest_covers_all_canon_playable_species",
        "species_sidegrade_budget_caps_enforced",
        "species_profile_hashes_emitted",
        "avatar_rig_metadata_does_not_claim_final_art_approval",
        "equipment_restrictions_not_client_bypassable",
        "environment_rewards_require_validator_review",
      ]),
    );
    expect(report.coveredSpeciesIds).toEqual(
      [
        "android",
        "angel",
        "anunnaki",
        "arcturian",
        "djinn",
        "dwarf",
        "elf",
        "elohim",
        "grey_alien",
        "human_terran",
        "mantid",
        "naga",
        "nephilim",
        "pleiadian",
        "reptilian",
        "sirian",
        "starseed",
        "white_alien",
      ].sort(),
    );
    expect(report.profileResults.every((item) => item.profileHash.match(/^sha256:[a-f0-9]{64}$/))).toBe(true);
    expect(report.profileResults.find((item) => item.speciesId === "starseed")).toMatchObject({
      profileKind: "soul_overlay_species",
      passed: true,
    });
    expect(report.manifestHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("blocks Phase 11 species readiness manifests with missing profiles or unsafe authority", () => {
    const manifest = parsePhase11SpeciesReadinessManifest(readFileSync(PHASE11_SPECIES_READINESS_MANIFEST_PATH, "utf8"));
    const canonPackage = JSON.parse(readFileSync(PHASE06_CANON_PACKAGE_PATH, "utf8"));
    const unsafe = JSON.parse(JSON.stringify(manifest));
    unsafe.canonicalAuthority = true;
    unsafe.balancePolicy.clientCanApplyOfficialTraits = true;
    unsafe.balancePolicy.clientCanBypassEquipmentRestrictions = true;
    unsafe.profiles[0].avatarRig.requiresFinalArtApproval = true;
    unsafe.profiles[0].equipmentCompatibility.clientCanBypassRestrictions = true;
    unsafe.profiles[0].balanceBudget.totalBudget += 1;
    unsafe.profiles = unsafe.profiles.filter((profile: { speciesId: string }) => profile.speciesId !== "android");

    const report = evaluatePhase11SpeciesReadinessManifest(unsafe, canonPackage);

    expect(report.status).toBe("blocked");
    expect(report.missingSpeciesIds).toContain("android");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "manifest_claims_canonical_authority",
        "policy_allows_client_official_traits",
        "policy_allows_equipment_bypass",
        "manifest_missing_canon_species_profiles",
        "profile_failed:human_terran:avatar_claims_final_art_approval|equipment_bypass_boundary_missing|budget_total_mismatch",
      ]),
    );
  });

  it("runs the Phase 11 species readiness manifest CLI", async () => {
    const output: string[] = [];
    const errorOutput: string[] = [];
    const report = await runPhase11SpeciesReadinessManifestCli(["--pretty"], {
      stdout: (text) => output.push(text),
      stderr: (text) => errorOutput.push(text),
    });

    expect(report.status).toBe("passed");
    expect(errorOutput).toEqual([]);
    expect(output.join("")).toContain("phase11.species_readiness_manifest_check.v1");
    expect(output.join("")).toContain("phase11_species_readiness_manifest_20260608");
  });

  it("validates Phase 11 PvP anti-farm XP review coverage", () => {
    const matrix = parsePhase11PvpAntiFarmXpMatrix(readFileSync(PHASE11_PVP_ANTI_FARM_XP_MATRIX_PATH, "utf8"));
    const report = evaluatePhase11PvpAntiFarmXpMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase11.pvp_anti_farm_xp_matrix_check.v1",
      authority: "non_canonical_pvp_anti_farm_xp_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      matrixId: "phase11_pvp_anti_farm_xp_matrix_20260608",
      caseCount: PHASE11_REQUIRED_PVP_ANTI_FARM_XP_CASES.length,
      missingCaseIds: [],
      duplicateCaseIds: [],
      blockers: [],
      maxRequestedXp: 900,
      maxPreviewXp: 320,
    });
    expect(report.coveredCaseIds).toEqual([...PHASE11_REQUIRED_PVP_ANTI_FARM_XP_CASES].sort());
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "matrix_required_pvp_anti_farm_xp_cases_present",
        "pvp_xp_clean_review_path_covered",
        "pvp_xp_high_value_hold_covered",
        "pvp_xp_repeated_pair_quarantine_covered",
        "pvp_xp_official_reward_boundary_preserved",
        "pvp_xp_preview_caps_enforced",
      ]),
    );
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);

    const quarantine = report.caseReports.find((item) => item.caseId === "lootable_arena_repeated_pair_xp_quarantine");
    expect(quarantine).toMatchObject({
      antiFarmDecision: "quarantine_xp",
      previewXp: 0,
      repeatedPairEvents: 5,
      riskPolicyMode: "quarantine",
    });
    expect(quarantine?.riskFlags).toEqual(
      expect.arrayContaining([
        "duplicate_device_session_risk",
        "high_value_reward_attempt",
        "pvp_xp_anti_farm_quarantine",
        "repeated_pair_events_threshold_exceeded",
        "risk_confirmation_missing",
      ]),
    );

    const hold = report.caseReports.find((item) => item.caseId === "hostile_zone_restricted_trust_xp_hold");
    expect(hold).toMatchObject({
      antiFarmDecision: "hold_for_review",
      previewXp: 150,
      officialXpAllowed: false,
    });
    expect(hold?.riskFlags).toContain("pvp_xp_anti_farm_hold");
  });

  it("blocks Phase 11 PvP anti-farm XP matrices with unsafe reward authority", () => {
    const matrix = parsePhase11PvpAntiFarmXpMatrix(readFileSync(PHASE11_PVP_ANTI_FARM_XP_MATRIX_PATH, "utf8"));
    const unsafe = JSON.parse(JSON.stringify(matrix));
    unsafe.policy.clientCanApplyOfficialXp = true;
    unsafe.policy.clientCanBypassAntiFarm = true;
    unsafe.policy.clientCanSettleRewards = true;
    unsafe.thresholds.repeatedPairEventThreshold = 0;
    unsafe.cases[0].officialXpAllowed = true;
    unsafe.cases[0].reviewRequirements = [];
    unsafe.cases[1].expectedPreviewXp = 900;
    unsafe.cases = unsafe.cases.filter((item: { caseId: string }) => item.caseId !== "hostile_zone_restricted_trust_xp_hold");

    const report = evaluatePhase11PvpAntiFarmXpMatrix(unsafe);

    expect(report.status).toBe("blocked");
    expect(report.missingCaseIds).toContain("hostile_zone_restricted_trust_xp_hold");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "policy_allows_client_official_xp",
        "policy_allows_client_anti_farm_bypass",
        "policy_allows_client_reward_settlement",
        "repeated_pair_event_threshold_invalid",
        "matrix_missing_required_pvp_anti_farm_xp_cases",
        "pvp_anti_farm_case:ranked_pvp_clean_xp_review:official_xp_boundary_missing",
        "pvp_anti_farm_case:ranked_pvp_clean_xp_review:review_requirement_missing:anti_cheat_replay_required",
        "pvp_anti_farm_case:ranked_pvp_clean_xp_review:review_requirement_missing:validator_review_for_rewards",
        "pvp_anti_farm_case:lootable_arena_repeated_pair_xp_quarantine:preview_xp_mismatch",
      ]),
    );
  });

  it("runs the Phase 11 PvP anti-farm XP matrix CLI", async () => {
    const output: string[] = [];
    const errorOutput: string[] = [];
    const report = await runPhase11PvpAntiFarmXpMatrixCli(["--pretty"], {
      stdout: (text) => output.push(text),
      stderr: (text) => errorOutput.push(text),
    });

    expect(report.status).toBe("passed");
    expect(errorOutput).toEqual([]);
    expect(output.join("")).toContain("phase11.pvp_anti_farm_xp_matrix_check.v1");
    expect(output.join("")).toContain("phase11_pvp_anti_farm_xp_matrix_20260608");
  });

  it("validates Phase 11 economy title settlement matrix coverage", () => {
    const matrix = parsePhase11EconomyTitleSettlementMatrix(
      readFileSync(PHASE11_ECONOMY_TITLE_SETTLEMENT_MATRIX_PATH, "utf8"),
    );
    const report = evaluatePhase11EconomyTitleSettlementMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase11.economy_title_settlement_matrix_check.v1",
      authority: "non_canonical_phase11_economy_title_settlement_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      caseCount: 9,
      missingCategories: [],
      blockers: [],
    });
    expect(report.coveredCategories).toEqual([...PHASE11_REQUIRED_ECONOMY_TITLE_CATEGORIES].sort());
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "marketplace_and_shop_review_covered",
        "land_claim_title_review_covered",
        "crafting_upgrade_economy_review_covered",
        "all_economy_title_handoffs_review_ready",
      ]),
    );
    expect(report.caseReports.every((item) => item.handoffHash.startsWith("sha256:"))).toBe(true);
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("blocks Phase 11 economy title settlement matrices with unsafe client authority", () => {
    const matrix = parsePhase11EconomyTitleSettlementMatrix(
      readFileSync(PHASE11_ECONOMY_TITLE_SETTLEMENT_MATRIX_PATH, "utf8"),
    );
    const unsafeMatrix = {
      ...matrix,
      canonicalAuthority: true as false,
      validationPolicy: {
        ...matrix.validationPolicy,
        clientCanSettleEconomy: true,
        clientCanApplyCraftingOutcome: true,
      },
      cases: [
        {
          ...matrix.cases[0]!,
          requiredReviews: ["validator_evidence"],
          clientRequestedCanonicalSettlement: true,
          expectedSettlementTargets: ["land_deed_title_review" as const],
        },
        ...matrix.cases.slice(1).filter((item) => item.category !== "crafting_upgrade"),
      ],
    };
    const report = evaluatePhase11EconomyTitleSettlementMatrix(unsafeMatrix);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("matrix_claims_canonical_authority");
    expect(report.blockers).toContain("policy_allows_client_economy_settlement");
    expect(report.blockers).toContain("policy_allows_client_crafting_outcome");
    expect(report.blockers).toContain("matrix_missing_required_economy_title_categories");
    expect(report.blockers).toContain("economy_title_case:marketplace_shop_purchase_review:required_review_missing:indexer_mirror");
    expect(report.blockers).toContain("economy_title_case:marketplace_shop_purchase_review:settlement_registry_record_missing");
    expect(report.blockers).toContain("economy_title_case:marketplace_shop_purchase_review:client_requested_canonical_settlement");
    expect(report.blockers).toContain(
      "economy_title_case:marketplace_shop_purchase_review:expected_settlement_target_missing:land_deed_title_review",
    );
  });

  it("runs the Phase 11 economy title settlement matrix CLI", async () => {
    const output: string[] = [];
    const report = await runPhase11EconomyTitleSettlementMatrixCli(["--pretty"], {
      stdout: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(report.caseCount).toBe(9);
    expect(output.join("")).toContain("phase11.economy_title_settlement_matrix_check.v1");
    expect(output.join("")).toContain("phase11_economy_title_settlement_matrix_20260608");
  });

  it("builds Phase 11 economy operation handoff packages from a passed matrix report", () => {
    const matrix = parsePhase11EconomyTitleSettlementMatrix(
      readFileSync(PHASE11_ECONOMY_TITLE_SETTLEMENT_MATRIX_PATH, "utf8"),
    );
    const sourceReport = evaluatePhase11EconomyTitleSettlementMatrix(matrix);
    const handoff = buildPhase11EconomyOperationHandoff(sourceReport, "economy-title-report.json");

    expect(handoff).toMatchObject({
      schemaVersion: "phase11.economy_operation_handoff.v1",
      authority: "non_canonical_phase11_economy_operation_handoff",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionServiceAuthority: false,
      status: "ready_for_operator_review",
      sourceReportPath: "economy-title-report.json",
      matrixId: "phase11_economy_title_settlement_matrix_20260608",
      operationCount: 9,
      marketplaceOrShopCount: 2,
      craftingCount: 1,
      titleOrStorageCount: 2,
      mixedEconomyTitleCount: 4,
      blockers: [],
    });
    expect(handoff.sourceReportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(handoff.handoffHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(handoff.checks).toEqual(
      expect.arrayContaining([
        "source_economy_title_report_passed",
        "economy_operation_handoff_items_built",
        "marketplace_shop_operations_packaged",
        "crafting_operations_packaged",
        "title_registry_operations_packaged",
        "economy_operation_handoff_non_canonical",
      ]),
    );
    expect(handoff.warnings).toEqual(
      expect.arrayContaining([
        "economy_operation_handoff_is_local_review_not_production_marketplace_service",
        "official_economy_outcomes_require_validator_indexer_and_settlement_registry",
        "official_ownership_outcomes_require_title_registry_and_on_chain_confirmation",
        "production_marketplace_shop_crafting_services_remain_external",
      ]),
    );
    expect(handoff.operations.find((item) => item.caseId === "crafting_upgrade_economy_review")).toMatchObject({
      operationKind: "crafting",
      requiredOperatorActions: expect.arrayContaining([
        "production_crafting_service_required",
        "settlement_registry_record_required",
        "on_chain_confirmation_required_for_official_state",
      ]),
      canonicalAuthority: false,
      settlementAuthority: false,
      productionServiceAuthority: false,
    });
    expect(handoff.operations.find((item) => item.caseId === "land_deed_claim_review")).toMatchObject({
      operationKind: "mixed_economy_title",
      requiredOperatorActions: expect.arrayContaining([
        "title_registry_review_required",
        "settlement_registry_record_required",
      ]),
    });
    expect(handoff.operations.every((item) => item.operationHash.match(/^sha256:[a-f0-9]{64}$/))).toBe(true);
  });

  it("blocks Phase 11 economy operation handoff for unsafe source reports", () => {
    const matrix = parsePhase11EconomyTitleSettlementMatrix(
      readFileSync(PHASE11_ECONOMY_TITLE_SETTLEMENT_MATRIX_PATH, "utf8"),
    );
    const sourceReport = evaluatePhase11EconomyTitleSettlementMatrix(matrix);
    const handoff = buildPhase11EconomyOperationHandoff({
      ...sourceReport,
      status: "blocked",
      canonicalAuthority: true as false,
      matrixHash: "sha256:invalid",
      caseReports: [
        {
          ...sourceReport.caseReports[0],
          accepted: false,
          handoffHash: "sha256:invalid",
        },
      ],
    });

    expect(handoff.status).toBe("blocked");
    expect(handoff.blockers).toEqual(
      expect.arrayContaining([
        "source_report_not_passed",
        "source_report_claims_canonical_authority",
        "source_report_matrix_hash_invalid",
        "economy_operation:marketplace_shop_purchase_review:source_case_not_accepted",
        "economy_operation:marketplace_shop_purchase_review:source_handoff_hash_invalid",
      ]),
    );
  });

  it("runs the Phase 11 economy operation handoff CLI with persisted output", async () => {
    const matrix = parsePhase11EconomyTitleSettlementMatrix(
      readFileSync(PHASE11_ECONOMY_TITLE_SETTLEMENT_MATRIX_PATH, "utf8"),
    );
    const sourceReport = evaluatePhase11EconomyTitleSettlementMatrix(matrix);
    const writes = new Map<string, string>();
    let stdout = "";
    let stderr = "";

    const handoff = await runPhase11EconomyOperationHandoffCli(
      ["--report", "economy-title-report.json", "--out", "economy-operation-handoff.json", "--pretty"],
      {
        readText: async (path) => {
          expect(path).toBe("economy-title-report.json");
          return JSON.stringify(sourceReport);
        },
        writeText: async (path, text) => {
          writes.set(path, text);
        },
        stdout: (text) => {
          stdout += text;
        },
        stderr: (text) => {
          stderr += text;
        },
      },
    );

    expect(handoff.status).toBe("ready_for_operator_review");
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(writes.get("economy-operation-handoff.json")).toContain("phase11.economy_operation_handoff.v1");
    expect(writes.get("economy-operation-handoff.json")).toContain("non_canonical_phase11_economy_operation_handoff");
    expect(writes.get("economy-operation-handoff.json")).toContain("production_marketplace_shop_crafting_services_remain_external");
  });

  it("validates Phase 21 gameplay breadth matrix coverage", () => {
    const matrix = parsePhase21GameplayBreadthMatrix(readFileSync(PHASE21_GAMEPLAY_BREADTH_MATRIX_PATH, "utf8"));
    const report = evaluatePhase21GameplayBreadthMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase21.gameplay_breadth_matrix_check.v1",
      authority: "non_canonical_gameplay_breadth_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      blockers: [],
      missingCombatCaseIds: [],
      missingRpgLegalityCaseIds: [],
      duplicateCaseIds: [],
    });
    expect(report.coveredCombatCaseIds.sort()).toEqual([...PHASE21_REQUIRED_COMBAT_CASES].sort());
    expect(report.coveredRpgLegalityCaseIds.sort()).toEqual([...PHASE21_REQUIRED_RPG_LEGALITY_CASES].sort());
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const combatCase of matrix.combatCases) {
      expect(combatCase.riskFlags).toContain("no_settlement");
      expect(combatCase.reviewRequirements).toContain("anti_cheat_replay_required");
      expect(combatCase.fixtureHash).toBe(computePhase21GameplayCombatFixtureHash(combatCase));
      expect(readFileSync(combatCase.fixtureRef, "utf8").length).toBeGreaterThan(0);
    }
    for (const rpgCase of matrix.rpgLegalityCases) {
      expect(rpgCase.canonicalAuthority).toBe(false);
      expect(rpgCase.reviewRequirements).toContain("indexer_review_for_progression");
      expect(rpgCase.fixtureHash).toBe(computePhase21GameplayRpgLegalityFixtureHash(rpgCase));
    }
  });

  it("blocks Phase 21 gameplay breadth matrices missing required authority or cases", () => {
    const matrix = parsePhase21GameplayBreadthMatrix(readFileSync(PHASE21_GAMEPLAY_BREADTH_MATRIX_PATH, "utf8"));
    const missingCase = {
      ...matrix,
      combatCases: matrix.combatCases.filter((item) => item.caseId !== "nonlethal_resolution"),
    };
    const missingReport = evaluatePhase21GameplayBreadthMatrix(missingCase);
    expect(missingReport.status).toBe("blocked");
    expect(missingReport.blockers).toContain("matrix_missing_required_combat_cases");
    expect(missingReport.missingCombatCaseIds).toContain("nonlethal_resolution");

    const unsafeProgression = {
      ...matrix,
      validationPolicy: {
        ...matrix.validationPolicy,
        clientCanApplyOfficialProgression: true,
      },
    };
    const unsafeReport = evaluatePhase21GameplayBreadthMatrix(unsafeProgression);
    expect(unsafeReport.status).toBe("blocked");
    expect(unsafeReport.blockers).toContain("matrix_policy_allows_official_progression");

    const tamperedHashReport = evaluatePhase21GameplayBreadthMatrix({
      ...matrix,
      combatCases: [
        {
          ...matrix.combatCases[0],
          fixtureHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
        ...matrix.combatCases.slice(1),
      ],
      rpgLegalityCases: [
        {
          ...matrix.rpgLegalityCases[0],
          fixtureHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
        ...matrix.rpgLegalityCases.slice(1),
      ],
    });
    expect(tamperedHashReport.status).toBe("blocked");
    expect(tamperedHashReport.blockers).toContain("combat_case:ranged_blocked_los:fixture_hash_mismatch");
    expect(tamperedHashReport.blockers).toContain("rpg_case:species_class_equipment_allowed:fixture_hash_mismatch");
  });

  it("runs the Phase 21 gameplay breadth matrix CLI", async () => {
    const output: string[] = [];
    const report = await runPhase21GameplayBreadthMatrixCli(["--matrix", PHASE21_GAMEPLAY_BREADTH_MATRIX_PATH], {
      stdout: (text) => output.push(text),
      stderr: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(output.join("")).toContain("phase21.gameplay_breadth_matrix_check.v1");
    expect(output.join("")).toContain("phase21_gameplay_breadth_matrix_20260606");
  });

  it("validates Phase 21 playtest balance matrix coverage", () => {
    const matrix = parsePhase21PlaytestBalanceMatrix(readFileSync(PHASE21_PLAYTEST_BALANCE_MATRIX_PATH, "utf8"));
    const report = evaluatePhase21PlaytestBalanceMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase21.playtest_balance_matrix_check.v1",
      authority: "non_canonical_playtest_balance_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      blockers: [],
      missingScenarioKinds: [],
      missingOriginFamilies: [],
      duplicateScenarioIds: [],
    });
    expect(report.coveredScenarioKinds).toEqual(expect.arrayContaining([...PHASE21_REQUIRED_PLAYTEST_SCENARIO_KINDS]));
    expect(report.scenarioCount).toBeGreaterThanOrEqual(matrix.metricBudgets.minScenarioCount);
    expect(report.maxObservedPreviewRewardDelta).toBeLessThanOrEqual(matrix.metricBudgets.maxPreviewRewardDelta);
    expect(report.maxObservedExpectedDownedUnits).toBeLessThanOrEqual(matrix.metricBudgets.maxExpectedDownedUnits);
    expect(report.maxObservedExpectedTurnCount).toBeLessThanOrEqual(matrix.metricBudgets.maxExpectedTurnCount);
    expect(report.nonlethalScenarioCount).toBeGreaterThanOrEqual(matrix.metricBudgets.minNonlethalScenarioCount);
    expect(report.worldTraversalScenarioCount).toBeGreaterThanOrEqual(matrix.metricBudgets.minWorldTraversalScenarioCount);
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const scenario of matrix.scenarios) {
      expect(scenario.validatorReviewRequired).toBe(true);
      expect(scenario.indexerProgressionReviewRequired).toBe(true);
      expect(scenario.settlementRequiredBeforeOfficialReward).toBe(true);
      expect(scenario.scenarioHash).toBe(computePhase21PlaytestScenarioHash(scenario));
    }
  });

  it("blocks Phase 21 playtest balance matrices with missing coverage or unsafe authority", () => {
    const matrix = parsePhase21PlaytestBalanceMatrix(readFileSync(PHASE21_PLAYTEST_BALANCE_MATRIX_PATH, "utf8"));
    const missingOriginReport = evaluatePhase21PlaytestBalanceMatrix({
      ...matrix,
      scenarios: matrix.scenarios.filter((scenario) => !scenario.originFamilyCoverage.includes("android_synthetic")),
    });
    expect(missingOriginReport.status).toBe("blocked");
    expect(missingOriginReport.blockers).toContain("matrix_missing_origin_family_coverage");
    expect(missingOriginReport.missingOriginFamilies).toContain("android_synthetic");

    const overBudgetReport = evaluatePhase21PlaytestBalanceMatrix({
      ...matrix,
      scenarios: [
        { ...matrix.scenarios[0], previewRewardDelta: matrix.metricBudgets.maxPreviewRewardDelta + 1 },
        ...matrix.scenarios.slice(1),
      ],
    });
    expect(overBudgetReport.status).toBe("blocked");
    expect(overBudgetReport.blockers).toContain("matrix_preview_reward_delta_over_budget");

    const unsafeReport = evaluatePhase21PlaytestBalanceMatrix({
      ...matrix,
      validationPolicy: { ...matrix.validationPolicy, clientCanApplyOfficialRewards: true },
    });
    expect(unsafeReport.status).toBe("blocked");
    expect(unsafeReport.blockers).toContain("matrix_policy_allows_official_rewards");

    const tamperedHashReport = evaluatePhase21PlaytestBalanceMatrix({
      ...matrix,
      scenarios: [
        {
          ...matrix.scenarios[0],
          scenarioHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
        ...matrix.scenarios.slice(1),
      ],
    });
    expect(tamperedHashReport.status).toBe("blocked");
    expect(tamperedHashReport.blockers).toContain("scenario:human_first_hall_field_drill:scenario_hash_mismatch");
  });

  it("runs the Phase 21 playtest balance matrix CLI", async () => {
    const output: string[] = [];
    const report = await runPhase21PlaytestBalanceMatrixCli(["--matrix", PHASE21_PLAYTEST_BALANCE_MATRIX_PATH], {
      stdout: (text) => output.push(text),
      stderr: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(output.join("")).toContain("phase21.playtest_balance_matrix_check.v1");
    expect(output.join("")).toContain("phase21_playtest_balance_matrix_20260606");
  });

  it("validates Phase 21 origin start tutorials for every Act I origin start", () => {
    const canonPackage = parsePhase21OriginCanonPackage(readFileSync(PHASE21_ORIGIN_CANON_PACKAGE_PATH, "utf8"));
    const report = evaluatePhase21OriginStartTutorials(canonPackage);

    expect(report).toMatchObject({
      schemaVersion: "phase21.origin_start_tutorial_validation.v1",
      authority: "non_canonical_origin_start_tutorial_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      requiredOriginAreaCount: 16,
      tutorialScriptCount: 16,
      validatedTutorialCount: 16,
      missingTutorialAreaIds: [],
      duplicateTutorialAreaIds: [],
      blockedTutorialIds: [],
      blockers: [],
    });
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "origin_tutorial_required_areas_present",
        "origin_tutorial_area_ids_unique",
        "origin_tutorial_scripts_playable_preview_ready",
        "origin_tutorials_preserve_client_authority_boundaries",
      ]),
    );
    expect(report.tutorialMatrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const tutorialReport of report.tutorialReports) {
      expect(tutorialReport.stepCount).toBe(PHASE21_REQUIRED_ORIGIN_TUTORIAL_STEPS.length);
      expect(tutorialReport.encounterActionCount).toBe(PHASE21_REQUIRED_ORIGIN_ENCOUNTER_ACTIONS.length);
      expect(tutorialReport.hasAreaMap).toBe(true);
      expect(tutorialReport.hasActIQuest).toBe(true);
      expect(tutorialReport.hasLocalLaw).toBe(true);
      expect(tutorialReport.hasPresentationProfile).toBe(true);
      expect(tutorialReport.canApplyRewardsLocally).toBe(false);
      expect(tutorialReport.canApplyReputationLocally).toBe(false);
      expect(tutorialReport.canApplyWorldStateLocally).toBe(false);
      expect(tutorialReport.tutorialHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    }
  });

  it("blocks Phase 21 origin start tutorials with missing actions or unsafe authority", () => {
    const canonPackage = parsePhase21OriginCanonPackage(readFileSync(PHASE21_ORIGIN_CANON_PACKAGE_PATH, "utf8"));
    const unsafe = JSON.parse(JSON.stringify(canonPackage));
    unsafe.origin_start_tutorial_scripts[0].tutorial_steps = unsafe.origin_start_tutorial_scripts[0].tutorial_steps.filter(
      (step: { step_id: string }) => step.step_id !== "safe_return_confirmed",
    );
    unsafe.origin_start_tutorial_scripts[0].encounter_script.tutorial_actions = ["guard"];
    unsafe.origin_start_tutorial_scripts[0].preview_outcomes.can_apply_rewards_locally = true;
    unsafe.origin_start_tutorial_scripts[0].canonical_authority = true;

    const report = evaluatePhase21OriginStartTutorials(unsafe);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("origin_tutorial_script_validation_failed");
    expect(report.blockers).toContain("origin_tutorial_authority_boundary_failed");
    expect(report.blockedTutorialIds).toContain("origin_start_tutorial_alpha_primus_aurelion_gate");
    const blockedTutorial = report.tutorialReports.find(
      (entry) => entry.scriptId === "origin_start_tutorial_alpha_primus_aurelion_gate",
    );
    expect(blockedTutorial?.blockers).toEqual(
      expect.arrayContaining([
        "claims_canonical_authority",
        "required_tutorial_steps_missing",
        "required_tutorial_actions_missing",
        "encounter_required_actions_missing",
        "preview_allows_local_rewards",
      ]),
    );
  });

  it("runs the Phase 21 origin start tutorial validator CLI", async () => {
    const writes = new Map<string, string>();
    const output: string[] = [];
    const report = await runPhase21OriginStartTutorialValidatorCli(["--out", "origin-tutorial-report.json", "--pretty"], {
      readText: (path) => readFile(path, "utf8"),
      writeText: async (path, text) => {
        writes.set(path, text);
      },
      stdout: (text) => output.push(text),
      stderr: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(output).toEqual([]);
    expect(writes.get("origin-tutorial-report.json")).toContain("phase21.origin_start_tutorial_validation.v1");
    expect(writes.get("origin-tutorial-report.json")).toContain("origin_tutorial_scripts_playable_preview_ready");
  });

  it("validates Phase 12 region content breadth matrix coverage", () => {
    const matrix = parsePhase12RegionContentBreadthMatrix(
      readFileSync(PHASE12_REGION_CONTENT_BREADTH_MATRIX_PATH, "utf8"),
    );
    const report = evaluatePhase12RegionContentBreadthMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase12.region_content_breadth_matrix_check.v1",
      authority: "non_canonical_phase12_region_content_breadth_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      matrixId: "phase12_region_content_breadth_matrix_20260606",
      caseCount: 5,
      missingCategories: [],
      duplicateCaseIds: [],
      blockers: [],
    });
    for (const category of PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES) {
      expect(report.coveredCategories).toContain(category);
    }
    expect(report.checks).toContain("matrix_required_category_cases_present");
    expect(report.checks).toContain("matrix_required_categories_declared");
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const contentCase of matrix.cases) {
      expect(contentCase.travelWarnings.length).toBeGreaterThan(0);
      expect(contentCase.encounterAnchors.length).toBeGreaterThan(0);
      expect(contentCase.mapEvents.length).toBeGreaterThan(0);
      expect(contentCase.memoryEstimateBytes).toBeGreaterThan(0);
      expect(contentCase.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(contentCase.contentHash).toBe(computePhase12RegionContentHash(contentCase));
    }
  });

  it("blocks Phase 12 region content breadth matrices with missing cases or unsafe authority", () => {
    const matrix = parsePhase12RegionContentBreadthMatrix(
      readFileSync(PHASE12_REGION_CONTENT_BREADTH_MATRIX_PATH, "utf8"),
    );
    const unsafeMatrix = JSON.parse(JSON.stringify(matrix));
    unsafeMatrix.canonicalAuthority = true;
    unsafeMatrix.settlementAuthority = true;
    unsafeMatrix.validationPolicy.clientCanCanonizeRegion = true;
    unsafeMatrix.validationPolicy.clientCanSettleLocation = true;
    unsafeMatrix.validationPolicy.requiresTravelWarnings = false;
    unsafeMatrix.requiredCategories = matrix.requiredCategories.filter((item) => item !== "ship_layout");
    unsafeMatrix.cases = matrix.cases
      .filter((item) => item.caseId !== "ship_layout_transit_and_docking")
      .map((item, index) =>
        index === 0
          ? {
              ...item,
              travelWarnings: [],
              encounterAnchors: [],
              mapEvents: [],
              memoryEstimateBytes: 0,
              contentHash: "not-a-hash",
            }
          : item,
      );
    const report = evaluatePhase12RegionContentBreadthMatrix(unsafeMatrix);

    expect(report.status).toBe("blocked");
    expect(report.missingCategories).toContain("ship_layout");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "matrix_claims_canonical_authority",
        "matrix_claims_settlement_authority",
        "matrix_policy_missing_travel_warnings",
        "matrix_policy_allows_client_canon",
        "matrix_policy_allows_client_location_settlement",
        "matrix_missing_required_category_declarations",
        "matrix_missing_required_category_cases",
        "region_content_case:terrain_biome_safe_town_grid:travel_warnings_missing",
        "region_content_case:terrain_biome_safe_town_grid:encounter_anchors_missing",
        "region_content_case:terrain_biome_safe_town_grid:map_events_missing",
        "region_content_case:terrain_biome_safe_town_grid:memory_estimate_invalid",
        "region_content_case:terrain_biome_safe_town_grid:content_hash_invalid",
      ]),
    );

    const mismatchedHashMatrix = JSON.parse(JSON.stringify(matrix));
    mismatchedHashMatrix.cases = mismatchedHashMatrix.cases.map((entry: { caseId: string; contentHash: string }) =>
      entry.caseId === "ship_layout_transit_and_docking"
        ? { ...entry, contentHash: "sha256:" + "f".repeat(64) }
        : entry,
    );
    const mismatchedHashReport = evaluatePhase12RegionContentBreadthMatrix(mismatchedHashMatrix);
    expect(mismatchedHashReport.status).toBe("blocked");
    expect(mismatchedHashReport.blockers).toContain(
      "region_content_case:ship_layout_transit_and_docking:content_hash_mismatch",
    );
  });

  it("runs the Phase 12 region content breadth matrix CLI", async () => {
    const output: string[] = [];
    const errorOutput: string[] = [];
    const report = await runPhase12RegionContentBreadthMatrixCli(["--pretty"], {
      stdout: (text) => output.push(text),
      stderr: (text) => errorOutput.push(text),
    });

    expect(report.status).toBe("passed");
    expect(errorOutput).toEqual([]);
    expect(output.join("")).toContain("phase12.region_content_breadth_matrix_check.v1");
    expect(output.join("")).toContain("phase12_region_content_breadth_matrix_20260606");
  });

  it("validates Phase 12 procedural preview generation", () => {
    const plan = parsePhase12ProceduralPreviewPlan(readFileSync(PHASE12_PROCEDURAL_PREVIEW_PLAN_PATH, "utf8"));
    const output = buildPhase12ProceduralPreviewOutput(plan);
    const replay = buildPhase12ProceduralPreviewOutput(plan);
    const report = evaluatePhase12ProceduralPreviewPlan(plan);

    expect(report).toMatchObject({
      schemaVersion: "phase12.procedural_preview_check.v1",
      authority: "non_canonical_phase12_procedural_preview_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      planId: "phase12_procedural_preview_plan_20260608",
      chunkCount: 9,
      tileCount: 144,
      blockers: [],
    });
    expect(output.previewHash).toBe(replay.previewHash);
    expect(output.previewHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(output.authority).toBe("PROCEDURAL_PREVIEW_OUTPUT_NOT_CANONICAL");
    expect(output.canonicalAuthority).toBe(false);
    expect(output.settlementAuthority).toBe(false);
    expect(output.walkableTileCount).toBeGreaterThanOrEqual(plan.constraints.minWalkableTiles);
    expect(output.memoryEstimateBytes).toBeLessThanOrEqual(plan.constraints.memoryBudgetBytes);
    for (const anchorKind of PHASE12_REQUIRED_PROCEDURAL_ANCHOR_KINDS) {
      expect(output.anchorKinds).toContain(anchorKind);
    }
    expect(report.checks).toContain("procedural_preview_hash_deterministic");
    expect(report.checks).toContain("procedural_preview_result_hash_present");
    expect(report.warnings).toContain("procedural_preview_requires_protocol_approval");
  });

  it("blocks Phase 12 procedural preview plans with unsafe authority or output policy", () => {
    const plan = parsePhase12ProceduralPreviewPlan(readFileSync(PHASE12_PROCEDURAL_PREVIEW_PLAN_PATH, "utf8"));
    const unsafePlan = JSON.parse(JSON.stringify(plan));
    unsafePlan.canonicalAuthority = true;
    unsafePlan.settlementAuthority = true;
    unsafePlan.generator.authority = "canonical_generator";
    unsafePlan.generator.requiresProtocolApproval = false;
    unsafePlan.activationPolicy.requiresOutputValidation = false;
    unsafePlan.activationPolicy.requiresResultHash = false;
    unsafePlan.activationPolicy.clientCanRegisterCanonRegion = true;
    unsafePlan.activationPolicy.clientCanSettleLocation = true;
    unsafePlan.activationPolicy.clientCanMintRewards = true;
    unsafePlan.constraints.requiredAnchorKinds = ["safe_return"];
    unsafePlan.constraints.memoryBudgetBytes = 1;

    const report = evaluatePhase12ProceduralPreviewPlan(unsafePlan);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "plan_claims_canonical_authority",
        "plan_claims_settlement_authority",
        "generator_not_local_preview_only",
        "generator_protocol_approval_boundary_missing",
        "output_validation_missing",
        "result_hash_missing",
        "client_region_registration_allowed",
        "client_location_settlement_allowed",
        "client_reward_minting_allowed",
        "required_anchor_kind_missing:encounter",
        "generated_memory_budget_exceeded",
      ]),
    );
  });

  it("runs the Phase 12 procedural preview CLI", async () => {
    const output: string[] = [];
    const report = await runPhase12ProceduralPreviewCli(["--pretty"], {
      stdout: (text) => output.push(text),
      stderr: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(output.join("")).toContain("phase12.procedural_preview_check.v1");
    expect(output.join("")).toContain("phase12_procedural_preview_plan_20260608");
  });

  it("mirrors Phase 12 world region proposal indexer events without canon authority", async () => {
    const fixture = parsePhase12RegionProposalIndexerFixture(
      readFileSync(PHASE12_REGION_PROPOSAL_INDEXER_FIXTURE_PATH, "utf8"),
    );
    const diff = await buildPhase12WorldRegionProposalIndexerDiffFromFixture(fixture);

    expect(diff).toMatchObject({
      schemaVersion: "phase12.world_region_proposal_indexer_diff.v1",
      authority: "non_canonical_world_region_proposal_indexer_mirror",
      canonicalAuthority: false,
      activationAuthority: false,
      settlementAuthority: false,
      chainId: 84532,
      fromVersion: "phase12-world-region-empty",
    });
    expect(diff.changedRegionRecords).toHaveLength(2);
    expect(diff.changedRegionRecords.map((record) => record.recordType).sort()).toEqual(["Region", "Zone"]);
    expect(diff.changedRegionRecords.every((record) => record.canonicalAuthority === false)).toBe(true);
    expect(diff.changedRegionProposals).toHaveLength(1);
    expect(diff.changedRegionProposals[0]).toMatchObject({
      proposalKind: "REGION_EXPANSION",
      status: "SUBMITTED",
      canonicalAuthority: false,
      activationAuthority: false,
      settlementAuthority: false,
    });
    for (const event of fixture.events) {
      expect(event.manifestHash).toBe(computePhase12RegionProposalEventManifestHash(event));
    }
    expect(diff.warnings).toContain("world_region_proposal_indexer_is_rebuildable_not_canonical");
    expect(isPhase12WorldRegionProposalIndexerCanonicalAuthority()).toBe(false);
  });

  it("blocks Phase 12 world region proposal indexer fixtures that claim authority", async () => {
    const fixture = parsePhase12RegionProposalIndexerFixture(
      readFileSync(PHASE12_REGION_PROPOSAL_INDEXER_FIXTURE_PATH, "utf8"),
    );
    const unsafeFixture = {
      ...fixture,
      canonicalAuthority: true as false,
    };

    await expect(buildPhase12WorldRegionProposalIndexerDiffFromFixture(unsafeFixture)).rejects.toThrow(
      "fixture_claims_authority",
    );

    const mismatchedManifestFixture = {
      ...fixture,
      events: [
        {
          ...fixture.events[0],
          manifestHash: "sha256:" + "0".repeat(64),
        },
        ...fixture.events.slice(1),
      ],
    };
    await expect(buildPhase12WorldRegionProposalIndexerDiffFromFixture(mismatchedManifestFixture)).rejects.toThrow(
      "event_manifest_hash_mismatch",
    );
  });

  it("decodes Phase 12 world region proposal indexer canon logs and ignores non-world canon records", async () => {
    const rawRegionLog = buildCanonRecordRegisteredRpcLog({
      address: "0x" + "a".repeat(40),
      blockNumber: 221,
      logIndex: 3,
      recordId: "0x" + "b".repeat(64),
      contentKind: 4,
      contentUri: "cid://frontier/region",
      manifestHash: "0x" + "c".repeat(64),
      schemaVersion: 12n,
      rulesetVersion: 21n,
      creator: "0x" + "d".repeat(40),
    });
    const decoded = decodePhase12WorldRegionOrProposalLog(rawRegionLog, { chainId: 84532 });

    expect(decoded?.kind).toBe("CANON_REGISTERED");
    expect(decoded?.payload.recordType).toBe("Region");
    expect(decoded?.manifestHash).toBe("sha256:" + "c".repeat(64));

    const rawItemLog = buildCanonRecordRegisteredRpcLog({
      address: "0x" + "a".repeat(40),
      blockNumber: 221,
      logIndex: 4,
      recordId: "0x" + "e".repeat(64),
      contentKind: 17,
      contentUri: "cid://frontier/item",
      manifestHash: "0x" + "f".repeat(64),
      schemaVersion: 12n,
      rulesetVersion: 21n,
      creator: "0x" + "d".repeat(40),
    });
    expect(decodePhase12WorldRegionOrProposalLog(rawItemLog, { chainId: 84532 })).toBeUndefined();

    const store = new Phase12WorldRegionProposalEventStore();
    await store.acceptVerifiedEvent(decoded!);
    const mirror = store.createDiff("empty");
    expect(mirror.changedRegionRecords[0]?.recordId).toBe("0x" + "b".repeat(64));
    expect(mirror.changedRegionRecords[0]?.settlementAuthority).toBe(false);
  });

  it("runs the Phase 12 world region proposal indexer CLI", async () => {
    const output: string[] = [];
    const diff = await runPhase12WorldRegionProposalIndexerCli(["--pretty"], {
      stdout: (text) => output.push(text),
    });

    expect(diff.changedRegionRecords).toHaveLength(2);
    expect(diff.changedRegionProposals).toHaveLength(1);
    expect(output.join("")).toContain("phase12.world_region_proposal_indexer_diff.v1");
    expect(output.join("")).toContain("non_canonical_world_region_proposal_indexer_mirror");
  });

  it("fetches Phase 12 content-addressed world asset packages from local CAS", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase12-world-asset-fetch-"));
    try {
      const manifest = parsePhase12ContentAddressedAssetManifest(
        readFileSync(PHASE12_CONTENT_ADDRESSED_ASSET_MANIFEST_PATH, "utf8"),
      );
      const firstPackage = manifest.assetPackages[0]!;
      const bytes = new TextEncoder().encode("frontierbattle-phase12-region-manifest-v1");
      const hash = firstPackage.expectedSha256.replace("sha256:", "");
      await mkdir(join(tempDir, "sha256", hash), { recursive: true });
      await writeFile(join(tempDir, "sha256", hash, "asset.bin"), bytes);

      const fetched = await fetchPhase12WorldAssetPackage(firstPackage, {
        localCasDirectory: tempDir,
      });

      expect(fetched).toMatchObject({
        packageId: "frontier_region_manifest_preview",
        kind: "region_manifest",
        expectedSha256: firstPackage.expectedSha256,
        sha256: firstPackage.expectedSha256,
        resolvedUri: firstPackage.contentUri,
        canonicalAuthority: false,
        settlementAuthority: false,
      });
      expect(fetched.byteLength).toBe(bytes.byteLength);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs Phase 12 content-addressed world asset fetch CLI with redacted local CAS evidence", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase12-world-asset-fetch-cli-"));
    try {
      const manifest = parsePhase12ContentAddressedAssetManifest(
        readFileSync(PHASE12_CONTENT_ADDRESSED_ASSET_MANIFEST_PATH, "utf8"),
      );
      const packageBytes: Record<string, string> = {
        frontier_region_manifest_preview: "frontierbattle-phase12-region-manifest-v1",
        frontier_chunk_catalog_preview: "frontierbattle-phase12-chunk-catalog-v1",
        frontier_collision_layer_preview: "frontierbattle-phase12-collision-layer-v1",
        frontier_minimap_tile_preview: "frontierbattle-phase12-minimap-tile-v1",
      };
      for (const record of manifest.assetPackages) {
        const bytes = new TextEncoder().encode(packageBytes[record.packageId]);
        await writeFile(join(tempDir, record.expectedSha256.replace("sha256:", "")), bytes);
      }
      const output: string[] = [];
      const outPath = join(tempDir, "world-asset-fetch-report.json");
      const report = await runPhase12ContentAddressedAssetFetchCli(
        [
          "--manifest",
          PHASE12_CONTENT_ADDRESSED_ASSET_MANIFEST_PATH,
          "--local-cas",
          tempDir,
          "--out",
          outPath,
          "--pretty",
        ],
        {
          stdout: (text) => output.push(text),
          stderr: (text) => output.push(text),
        },
      );
      const persisted = await readFile(outPath, "utf8");

      expect(report).toMatchObject({
        schemaVersion: "phase12.content_addressed_asset_fetch.v1",
        authority: "non_canonical_world_asset_fetch_rehearsal",
        canonicalAuthority: false,
        settlementAuthority: false,
        status: "ready_for_world_streaming_review",
        manifestId: "phase12_content_addressed_asset_package_manifest_20260608",
        assetPackageCount: PHASE12_REQUIRED_WORLD_ASSET_KINDS.length,
        fetchedPackageCount: PHASE12_REQUIRED_WORLD_ASSET_KINDS.length,
        missingKinds: [],
        blockers: [],
      });
      expect(report.coveredKinds).toEqual([...PHASE12_REQUIRED_WORLD_ASSET_KINDS].sort());
      expect(report.localCasDirectory).toBe("<redacted-local-cas>");
      expect(report.checks).toEqual(
        expect.arrayContaining([
          "phase12_world_asset_all_packages_fetched",
          "phase12_world_asset_hashes_verified",
          "phase12_world_asset_required_kinds_present",
          "phase12_world_asset_authority_boundary_preserved",
        ]),
      );
      expect(report.reportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(persisted).toContain("phase12.content_addressed_asset_fetch.v1");
      expect(persisted).not.toContain(tempDir.replaceAll("\\", "\\\\"));
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 12 content-addressed world asset fetch on hash drift or authority claims", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase12-world-asset-fetch-blocked-"));
    try {
      const manifest = parsePhase12ContentAddressedAssetManifest(
        readFileSync(PHASE12_CONTENT_ADDRESSED_ASSET_MANIFEST_PATH, "utf8"),
      );
      const unsafe = JSON.parse(JSON.stringify(manifest));
      unsafe.canonicalAuthority = true;
      unsafe.storagePolicy.clientCanCanonizeFetchedContent = true;
      unsafe.assetPackages[0].canonicalAuthority = true;
      unsafe.assetPackages[0].requiredReview = [];
      unsafe.assetPackages = unsafe.assetPackages.filter((record: { kind: string }) => record.kind !== "minimap_tile");
      await writeFile(join(tempDir, unsafe.assetPackages[1].expectedSha256.replace("sha256:", "")), "tampered");

      const evaluation = await evaluatePhase12ContentAddressedAssetManifest(unsafe, {
        localCasDirectory: tempDir,
      });

      expect(evaluation.blockers).toEqual(
        expect.arrayContaining([
          "manifest_claims_canonical_authority",
          "policy_allows_client_canon_from_fetch",
          "manifest_missing_required_world_asset_kinds",
          "frontier_region_manifest_preview:asset_package_claims_canonical_authority",
          "frontier_region_manifest_preview:required_review_missing:world_manifest_hash_check",
        ]),
      );
      expect(
        evaluation.blockers.some((blocker) =>
          blocker.startsWith("frontier_chunk_catalog_preview:world_asset_fetch_failed:"),
        ),
      ).toBe(true);
      expect(evaluation.fetchedPackages.some((record) => record.kind === "minimap_tile")).toBe(false);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("validates Phase 12 coordinate registry hook fixtures without canon authority", () => {
    const fixture = parsePhase12CoordinateRegistryHookFixture(
      readFileSync(PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH, "utf8"),
    );
    const report = evaluatePhase12CoordinateRegistryHookFixture(fixture);

    expect(report).toMatchObject({
      schemaVersion: "phase12.coordinate_registry_hook_check.v1",
      authority: "non_canonical_phase12_coordinate_registry_hook_validator",
      canonicalAuthority: false,
      activationAuthority: false,
      settlementAuthority: false,
      status: "passed",
      regionCount: 1,
      zoneCount: 2,
      chunkCount: 2,
      titleLocationHandoffCount: 2,
    });
    expect(report.checks).toContain("coordinate_bounds_nested");
    expect(report.checks).toContain("chunk_coordinates_inside_zones");
    expect(report.checks).toContain("title_location_handoffs_review_bound");
    expect(report.warnings).toContain("coordinate_registry_hook_is_local_not_deployed");
    expect(report.coordinateRegistryHookHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const region of fixture.regions) {
      expect(region.manifestHash).toBe(computePhase12CoordinateRegionManifestHash(region));
    }
    for (const zone of fixture.zones) {
      expect(zone.manifestHash).toBe(computePhase12CoordinateZoneManifestHash(zone));
    }
    for (const chunk of fixture.chunks) {
      expect(chunk.contentHash).toBe(computePhase12CoordinateChunkContentHash(chunk));
      expect(chunk.collisionHash).toBe(computePhase12CoordinateChunkCollisionHash(chunk));
    }
  });

  it("blocks Phase 12 coordinate registry hooks that claim authority or leave bounds", () => {
    const fixture = parsePhase12CoordinateRegistryHookFixture(
      readFileSync(PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH, "utf8"),
    );
    const unsafeFixture = {
      ...fixture,
      canonicalAuthority: true as false,
      registryPolicy: {
        ...fixture.registryPolicy,
        clientCanSettleLocation: true,
      },
      zones: [
        {
          ...fixture.zones[0]!,
          bounds: { minX: -64, maxX: 7, minY: -8, maxY: 7, minLayer: 0, maxLayer: 0 },
        },
      ],
      titleLocationHandoffs: [
        {
          ...fixture.titleLocationHandoffs[0]!,
          requiredReviews: ["validator_review"],
          clientCanSettleLocation: true as false,
        },
      ],
    };
    const report = evaluatePhase12CoordinateRegistryHookFixture(unsafeFixture);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("fixture_claims_canonical_authority");
    expect(report.blockers).toContain("policy_allows_client_location_settlement");
    expect(report.blockers).toContain("zone:dev_zone_safe_town:bounds_outside_parent_region");
    expect(report.blockers).toContain(
      "title_location_handoff:safe_town_land_deed_location_preview:required_review_missing:indexer_mirror_confirmation",
    );
    expect(report.blockers).toContain(
      "title_location_handoff:safe_town_land_deed_location_preview:required_review_missing:on_chain_title_registry_setTitleLocation",
    );
    expect(report.blockers).toContain("title_location_handoff:safe_town_land_deed_location_preview:client_can_settle_location");

    const mismatchedHashFixture = JSON.parse(JSON.stringify(fixture));
    mismatchedHashFixture.regions[0].manifestHash = "sha256:" + "f".repeat(64);
    mismatchedHashFixture.zones[0].manifestHash = "sha256:" + "f".repeat(64);
    mismatchedHashFixture.chunks[0].contentHash = "sha256:" + "f".repeat(64);
    mismatchedHashFixture.chunks[1].collisionHash = "sha256:" + "f".repeat(64);
    const mismatchedHashReport = evaluatePhase12CoordinateRegistryHookFixture(mismatchedHashFixture);
    expect(mismatchedHashReport.status).toBe("blocked");
    expect(mismatchedHashReport.blockers).toContain("region:dev_region_borderlands:manifest_hash_mismatch");
    expect(mismatchedHashReport.blockers).toContain("zone:dev_zone_safe_town:manifest_hash_mismatch");
    expect(mismatchedHashReport.blockers).toContain(
      "chunk:dev_region_borderlands/dev_zone_safe_town/0/0/0:content_hash_mismatch",
    );
    expect(mismatchedHashReport.blockers).toContain(
      "chunk:dev_region_borderlands/dev_zone_frontier_ring/1/0/0:collision_hash_mismatch",
    );
  });

  it("runs the Phase 12 coordinate registry hook CLI", async () => {
    const output: string[] = [];
    const report = await runPhase12CoordinateRegistryHookCli(["--pretty"], {
      stdout: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(report.regionCount).toBe(1);
    expect(report.zoneCount).toBe(2);
    expect(output.join("")).toContain("phase12.coordinate_registry_hook_check.v1");
    expect(output.join("")).toContain("non_canonical_phase12_coordinate_registry_hook_validator");
  });

  it("packages Phase 12 title location handoffs for governance execution only", () => {
    const fixture = parsePhase12CoordinateRegistryHookFixture(
      readFileSync(PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH, "utf8"),
    );
    const report = buildPhase12TitleLocationHandoffPackage({
      fixture,
      titleRegistryAddress: "0x1234567890123456789012345678901234567890",
    });

    expect(report).toMatchObject({
      schemaVersion: "phase12.title_location_handoff_package.v1",
      authority: "non_canonical_title_location_handoff_packager",
      canonicalAuthority: false,
      activationAuthority: false,
      settlementAuthority: false,
      locationSettlementAuthority: false,
      status: "ready",
      handoffCount: 2,
      callPackageCount: 2,
      blockers: [],
    });
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "coordinate_fixture_validated",
        "title_registry_address_valid",
        "all_title_location_handoffs_packaged",
        "call_package_hashes_emitted",
      ]),
    );
    expect(report.warnings).toContain("title_location_handoff_package_is_not_location_finality");
    expect(report.packageHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.callPackages[0]).toMatchObject({
      contractName: "TitleRegistry",
      functionSignature: "setTitleLocation(bytes32,bytes32)",
      requiredSigner: "governance",
      callArgs: {
        titleId: "0x1212121212121212121212121212121212121212121212121212121212121212",
        locationId: "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
      },
    });
    expect(report.callPackages[0]?.castCalldataCommand).toContain("setTitleLocation(bytes32,bytes32)");
    expect(report.callPackages[0]?.castSendCommandTemplate).toContain("<governance-signer-profile>");
    expect(report.callPackages.every((item) => item.packageHash.match(/^sha256:[a-f0-9]{64}$/))).toBe(true);
  });

  it("blocks Phase 12 title location handoff packages without governance target or safe reviews", () => {
    const fixture = parsePhase12CoordinateRegistryHookFixture(
      readFileSync(PHASE12_COORDINATE_REGISTRY_HOOK_FIXTURE_PATH, "utf8"),
    );
    const unsafe = JSON.parse(JSON.stringify(fixture));
    unsafe.canonicalAuthority = true;
    unsafe.titleLocationHandoffs[0].requiredReviews = ["validator_review"];
    unsafe.titleLocationHandoffs[0].clientCanSettleLocation = true;
    unsafe.titleLocationHandoffs[1].targetLocationId = "0x" + "9".repeat(64);

    const report = buildPhase12TitleLocationHandoffPackage({ fixture: unsafe });

    expect(report.status).toBe("blocked");
    expect(report.callPackageCount).toBe(0);
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "coordinate_fixture_blocked:fixture_claims_canonical_authority",
        "coordinate_fixture_blocked:title_location_handoff:safe_town_land_deed_location_preview:required_review_missing:indexer_mirror_confirmation",
        "coordinate_fixture_blocked:title_location_handoff:safe_town_land_deed_location_preview:required_review_missing:on_chain_title_registry_setTitleLocation",
        "coordinate_fixture_blocked:title_location_handoff:safe_town_land_deed_location_preview:client_can_settle_location",
        "title_registry_address_missing_or_invalid",
        "handoff:safe_town_land_deed_location_preview:required_review_missing:indexer_mirror_confirmation",
        "handoff:safe_town_land_deed_location_preview:required_review_missing:on_chain_title_registry_setTitleLocation",
        "handoff:safe_town_land_deed_location_preview:client_location_settlement_boundary_missing",
        "handoff:frontier_vehicle_title_location_preview:target_location_not_in_coordinate_fixture",
      ]),
    );
  });

  it("runs the Phase 12 title location handoff package CLI", async () => {
    const output: string[] = [];
    const errorOutput: string[] = [];
    const report = await runPhase12TitleLocationHandoffPackageCli(
      ["--title-registry", "0x1234567890123456789012345678901234567890", "--pretty"],
      {
        stdout: (text) => output.push(text),
        stderr: (text) => errorOutput.push(text),
      },
    );

    expect(report.status).toBe("ready");
    expect(errorOutput).toEqual([]);
    expect(output.join("")).toContain("phase12.title_location_handoff_package.v1");
    expect(output.join("")).toContain("non_canonical_title_location_handoff_packager");
    expect(output.join("")).toContain("setTitleLocation(bytes32,bytes32)");
  });

  it("validates Phase 21 world streaming stress matrix coverage", () => {
    const matrix = parsePhase21WorldStreamingStressMatrix(
      readFileSync(PHASE21_WORLD_STREAMING_STRESS_MATRIX_PATH, "utf8"),
    );
    const report = evaluatePhase21WorldStreamingStressMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase21.world_streaming_stress_matrix_check.v1",
      authority: "non_canonical_world_streaming_stress_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      blockers: [],
      missingStressCaseIds: [],
      missingPlatformBudgetIds: [],
      duplicateCaseIds: [],
    });
    expect(report.coveredStressCaseIds.sort()).toEqual([...PHASE21_REQUIRED_WORLD_STRESS_CASES].sort());
    expect(report.coveredPlatformBudgetIds.sort()).toEqual([...PHASE21_REQUIRED_WORLD_PLATFORM_BUDGETS].sort());
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const stressCase of matrix.stressCases) {
      expect(stressCase.warnings).toContain("client_cache_not_canonical");
      expect(stressCase.warnings).toContain("procedural_preview_requires_canon_approval");
      expect(stressCase.expectedOutcomes).toContain("anchor_projection_stable");
      expect(stressCase.expectedOutcomes).toContain("minimap_projection_stable");
      expect(stressCase.proceduralGenerator.authority).toBe("local_preview_only");
      expect(stressCase.proceduralGenerator.requiresCanonApproval).toBe(true);
      expect(stressCase.stressHash).toBe(computePhase21WorldStressCaseHash(stressCase));
      expect(readFileSync(stressCase.regionManifestRef, "utf8").length).toBeGreaterThan(0);
      expect(readFileSync(stressCase.chunkFixtureRef, "utf8").length).toBeGreaterThan(0);
    }
  });

  it("blocks Phase 21 world streaming stress matrices with missing cases or unsafe authority", () => {
    const matrix = parsePhase21WorldStreamingStressMatrix(
      readFileSync(PHASE21_WORLD_STREAMING_STRESS_MATRIX_PATH, "utf8"),
    );
    const missingCase = {
      ...matrix,
      stressCases: matrix.stressCases.filter((item) => item.caseId !== "web_export_streaming_cap"),
    };
    const missingReport = evaluatePhase21WorldStreamingStressMatrix(missingCase);
    expect(missingReport.status).toBe("blocked");
    expect(missingReport.blockers).toContain("matrix_missing_required_stress_cases");
    expect(missingReport.missingStressCaseIds).toContain("web_export_streaming_cap");

    const unsafeAuthority = {
      ...matrix,
      validationPolicy: {
        ...matrix.validationPolicy,
        clientCanSettleLocation: true,
      },
    };
    const unsafeReport = evaluatePhase21WorldStreamingStressMatrix(unsafeAuthority);
    expect(unsafeReport.status).toBe("blocked");
    expect(unsafeReport.blockers).toContain("matrix_policy_allows_location_settlement");

    const overBudget = {
      ...matrix,
      stressCases: matrix.stressCases.map((item) =>
        item.caseId === "web_export_streaming_cap"
          ? {
              ...item,
              memoryEstimate: { ...item.memoryEstimate, estimatedBytes: 900_000 },
            }
          : item,
      ),
    };
    const overBudgetReport = evaluatePhase21WorldStreamingStressMatrix(overBudget);
    expect(overBudgetReport.status).toBe("blocked");
    expect(overBudgetReport.blockers).toContain("stress_case:web_export_streaming_cap:memory_exceeds_web_export");

    const mismatchedHash = {
      ...matrix,
      stressCases: matrix.stressCases.map((item) =>
        item.caseId === "anchor_dense_mobile_pathing" ? { ...item, stressHash: `sha256:${"f".repeat(64)}` } : item,
      ),
    };
    const mismatchedHashReport = evaluatePhase21WorldStreamingStressMatrix(mismatchedHash);
    expect(mismatchedHashReport.status).toBe("blocked");
    expect(mismatchedHashReport.blockers).toContain("stress_case:anchor_dense_mobile_pathing:stress_hash_mismatch");
  });

  it("runs the Phase 21 world streaming stress matrix CLI", async () => {
    const output: string[] = [];
    const report = await runPhase21WorldStreamingStressMatrixCli(
      ["--matrix", PHASE21_WORLD_STREAMING_STRESS_MATRIX_PATH],
      {
        stdout: (text) => output.push(text),
        stderr: (text) => output.push(text),
      },
    );

    expect(report.status).toBe("passed");
    expect(output.join("")).toContain("phase21.world_streaming_stress_matrix_check.v1");
    expect(output.join("")).toContain("phase21_world_streaming_stress_matrix_20260606");
  });

  it("wires Phase 08 fixture chain events through persistence into client sync", async () => {
    const harness = new Phase08IndexerSyncHarness([buildPhase08DevCanonRegisteredEvent()]);

    await expect(harness.ingestRange(100, 100)).resolves.toBe(1);
    expect(harness.isCanonicalAuthority()).toBe(false);
    expect(harness.store.isCanonicalAuthority()).toBe(false);

    const response = harness.getSync({
      clientVersion: "phase08-dev-client",
      schemaVersion: "phase08.sync.v1",
      localCanonVersion: "phase08-empty",
      chainId: 84532,
    });

    expect(response.ok).toBe(true);
    expect(response.diff?.changedRecords).toHaveLength(1);
    expect(response.diff?.changedRecords[0]?.recordId).toBe("dev-region-record");
    expect(response.diff?.changedRecords[0]?.manifestHash).toMatch(/^sha256:/);
    expect(harness.store.getCursor()?.lastProcessedBlock).toBe(100);
  });

  it("runs Phase 06 local canon package flow through non-canonical content-addressed sync", async () => {
    const storePath = await mkdtemp(join(tmpdir(), "phase06-canon-package-"));
    try {
      const manifest = JSON.parse(readFileSync(PHASE06_CANON_MANIFEST_PATH, "utf8")) as Phase06CanonManifest;
      const result = await runPhase06LocalCanonPackageFlow({
        repositoryRoot: process.cwd(),
        manifestPath: PHASE06_CANON_MANIFEST_PATH,
        contentAddressedStorePath: storePath,
        chainId: 84532,
      });

      expect(isPhase06LocalCanonPackageFlowCanonicalAuthority()).toBe(false);
      expect(result).toMatchObject({
        status: "ready_for_local_client_sync",
        manifestId: "dev_seed_manifest_phase06",
        canonStatus: "draft_local",
        packageSha256: manifest.package_sha256,
        contentAddress: `sha256:${manifest.package_sha256}`,
        contentUri: `local-cas://sha256/${manifest.package_sha256}`,
        settlementAuthority: false,
        sync: {
          endpoint: PHASE08_VERIFIED_CANON_SYNC_PATH,
          endpointAuthority: "non_canonical_indexer_api",
          statusCode: 200,
          changedRecordCount: 1,
          recordManifestHash: `sha256:${manifest.package_sha256}`,
          recordContentUri: `local-cas://sha256/${manifest.package_sha256}`,
          cacheCanonicalAuthority: false,
        },
        clientVerification: {
          expectedManifestHash: `sha256:${manifest.package_sha256}`,
          actualManifestHash: `sha256:${manifest.package_sha256}`,
          loadedPackageId: "dev_seed_universe_package",
          loadedFromContentAddressedStore: true,
          verified: true,
          canonicalAuthority: false,
        },
      });
      expect(result.checks).toEqual(
        expect.arrayContaining([
          "phase06_manifest_schema_fields_present",
          "phase06_package_hash_verified",
          "phase06_package_staged_in_content_addressed_store",
          "phase08_indexer_ingested_local_canon_package_event",
          "phase08_sync_endpoint_and_indexer_non_canonical",
          "client_hash_verification_matches_indexer_record",
        ]),
      );
    } finally {
      await rm(storePath, { recursive: true, force: true });
    }
  });

  it("blocks Phase 06 local canon package flow before sync when package hash is tampered", async () => {
    const storePath = await mkdtemp(join(tmpdir(), "phase06-canon-package-bad-"));
    try {
      const manifest = JSON.parse(readFileSync(PHASE06_CANON_MANIFEST_PATH, "utf8")) as Phase06CanonManifest;
      const result = await runPhase06LocalCanonPackageFlow({
        repositoryRoot: process.cwd(),
        manifestPath: PHASE06_CANON_MANIFEST_PATH,
        contentAddressedStorePath: storePath,
        manifestOverride: {
          ...manifest,
          package_sha256: "0".repeat(64),
        },
      });

      expect(result.status).toBe("blocked");
      expect(result.blockers).toContain("package_sha256_mismatch");
      expect(result.sync.changedRecordCount).toBe(0);
      expect(result.clientVerification).toMatchObject({
        loadedFromContentAddressedStore: false,
        verified: false,
        canonicalAuthority: false,
      });
      expect(result.settlementAuthority).toBe(false);
    } finally {
      await rm(storePath, { recursive: true, force: true });
    }
  });

  it("signs and verifies Phase 06 canon packages through a Phase 21 operator CLI", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-canon-package-sign-"));
    const privateKeyPath = join(tempDir, "canon-private-key.pem");
    const publicKeyPath = join(tempDir, "canon-public-key.pem");
    const reportOut = join(tempDir, "canon-package-sign-report.json");
    const signatureOut = join(tempDir, "frontierbattle-canon-package.sig");
    const manifest = JSON.parse(readFileSync(PHASE06_CANON_MANIFEST_PATH, "utf8")) as Phase06CanonManifest;
    const { publicKey, privateKey } = generateKeyPairSync("ed25519");

    try {
      await writeFile(privateKeyPath, privateKey.export({ type: "pkcs8", format: "pem" }).toString(), "utf8");
      await writeFile(publicKeyPath, publicKey.export({ type: "spki", format: "pem" }).toString(), "utf8");

      const report = await runPhase21CanonPackageSignCli(
        [
          "--manifest",
          PHASE06_CANON_MANIFEST_PATH,
          "--package",
          manifest.package_path,
          "--private-key-pem",
          privateKeyPath,
          "--public-key-pem",
          publicKeyPath,
          "--signature-path",
          "release/signatures/frontierbattle-canon-package.sig",
          "--signature-out",
          signatureOut,
          "--out",
          reportOut,
          "--pretty",
        ],
        {
          readBinary: (path) => readFile(path),
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = await readFile(reportOut, "utf8");
      const signatureFile = await readFile(signatureOut, "utf8");

      expect(isPhase21CanonPackageSigningCanonicalAuthority()).toBe(false);
      expect(report).toMatchObject({
        schemaVersion: "phase21.canon_package_sign_cli.v1",
        authority: "non_canonical_canon_package_signer",
        canonicalAuthority: false,
        status: "signed",
        packageSha256: `sha256:${manifest.package_sha256}`,
        verificationPassed: true,
      });
      expect(report.checks).toEqual([
        "canon_package_manifest_loaded",
        "canon_package_file_loaded",
        "private_key_loaded_from_external_path",
        "public_key_loaded_from_external_path",
        "canon_package_hash_matches_manifest",
        "canon_package_signed",
        "canon_package_signature_verified",
        "signature_file_written",
      ]);
      expect(report.privateKeyPathRedacted).toBe("<external-key:canon-private-key.pem>");
      expect(report.publicKeyPathRedacted).toBe("<external-key:canon-public-key.pem>");
      expect(report.signedCanonPackage).toMatchObject({
        schemaVersion: "phase21.signed_canon_package.v1",
        canonicalAuthority: false,
        manifestId: manifest.manifest_id,
        packageSha256: `sha256:${manifest.package_sha256}`,
        signaturePath: "release/signatures/frontierbattle-canon-package.sig",
      });
      expect(signatureFile.trim()).toBe(report.signedCanonPackage?.signatureBase64);
      expect(persisted).toContain("phase21.canon_package_sign_cli.v1");
      expect(persisted).not.toContain("BEGIN PRIVATE KEY");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks canon package signing before input reads when required paths are missing", async () => {
    let reads = 0;
    const report = await buildPhase21CanonPackageSignReport(
      {},
      {
        readBinary: async () => {
          reads++;
          throw new Error("should not read package");
        },
        readText: async () => {
          reads++;
          throw new Error("should not read text");
        },
        writeText: async () => undefined,
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "manifest_path_missing",
      "package_path_missing",
      "private_key_path_missing",
      "public_key_path_missing",
      "signature_path_missing",
      "report_output_missing",
    ]);
    expect(report.verificationPassed).toBe(false);
    expect(reads).toBe(0);
  });

  it("fetches Phase 08 content-addressed packages from local CAS and verifies hashes", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-cas-"));
    try {
      const packageJson = JSON.stringify({ package_id: "phase08-local-cas", records: [{ id: "zone-a" }] });
      const sha256 = phase08Sha256(packageJson);
      const hash = sha256.replace("sha256:", "");
      await writeFile(join(tempDir, `${hash}.json`), packageJson, "utf8");

      const fetched = await fetchPhase08ContentAddressedJsonPackage<{ package_id: string }>({
        contentUri: `local-cas://sha256/${hash}`,
        localCasDirectory: tempDir,
      });

      expect(fetched.resolvedUri).toBe(`local-cas://sha256/${hash}`);
      expect(fetched.sha256).toBe(sha256);
      expect(fetched.json.package_id).toBe("phase08-local-cas");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("falls back across Phase 08 content mirrors and rejects tampered packages", async () => {
    const canonicalJson = JSON.stringify({ package_id: "phase08-mirrored-package" });
    const tamperedJson = JSON.stringify({ package_id: "tampered" });
    const expectedSha256 = phase08Sha256(canonicalJson);
    const requestedUrls: string[] = [];

    const fetched = await fetchPhase08ContentAddressedJsonPackage<{ package_id: string }>({
      contentUri: "ipfs://bafyfrontier/package.json",
      expectedSha256,
      mirrors: ["https://mirror.example/frontier/package.json"],
      ipfsGatewayBaseUrl: "https://gateway.example/ipfs",
      fetchBytes: async (url) => {
        requestedUrls.push(url);
        return new TextEncoder().encode(url.includes("mirror.example") ? canonicalJson : tamperedJson);
      },
    });

    expect(requestedUrls).toEqual([
      "https://gateway.example/ipfs/bafyfrontier/package.json",
      "https://mirror.example/frontier/package.json",
    ]);
    expect(fetched.resolvedUri).toBe("https://mirror.example/frontier/package.json");
    expect(fetched.sha256).toBe(expectedSha256);
    expect(fetched.json.package_id).toBe("phase08-mirrored-package");

    await expect(
      fetchPhase08ContentAddressedJsonPackage({
        contentUri: "https://mirror.example/frontier/package.json",
        expectedSha256,
        fetchBytes: async () => new TextEncoder().encode(tamperedJson),
      }),
    ).rejects.toThrow("sha256_mismatch");
  });

  it("fetches Phase 14 visual asset packs from local CAS and verifies hashes", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase14-visual-asset-cas-"));
    try {
      const assetBytes = new TextEncoder().encode("frontier phase14 native icon atlas fixture");
      const sha256 = phase08Sha256(assetBytes);
      const hash = sha256.replace("sha256:", "");
      await mkdir(join(tempDir, "sha256", hash), { recursive: true });
      await writeFile(join(tempDir, "sha256", hash, "asset-pack.bin"), assetBytes);

      const fetched = await fetchPhase14VisualAssetPack(
        {
          pack_id: "dev_ui_icons_phase14",
          status: "placeholder",
          content_hash: sha256,
        },
        { localCasDirectory: tempDir },
      );

      expect(fetched).toMatchObject({
        packId: "dev_ui_icons_phase14",
        expectedSha256: sha256,
        resolvedUri: `local-cas://sha256/${hash}`,
        sha256,
        byteLength: assetBytes.byteLength,
        canonicalAuthority: false,
        settlementAuthority: false,
      });
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs Phase 14 visual asset pack fetch CLI with redacted local CAS evidence", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase14-visual-asset-fetch-"));
    try {
      const localCasDir = join(tempDir, "cas");
      const packs = [
        { pack_id: "dev_ui_icons_phase14", bytes: "frontier native icon atlas fixture" },
        { pack_id: "dev_warning_frames_phase14", bytes: "frontier native warning frame fixture" },
      ].map((pack) => {
        const bytes = new TextEncoder().encode(pack.bytes);
        return { ...pack, rawBytes: bytes, content_hash: phase08Sha256(bytes) };
      });
      await mkdir(localCasDir, { recursive: true });
      for (const pack of packs) {
        await writeFile(join(localCasDir, pack.content_hash.replace("sha256:", "")), pack.rawBytes);
      }
      const manifestPath = join(tempDir, "visual-manifest.json");
      const outPath = join(tempDir, "visual-fetch-report.json");
      await writeFile(
        manifestPath,
        JSON.stringify({
          manifest_version: "phase14-20260521-dev",
          manifest_id: "dev_visual_identity_phase14",
          authority_boundary: { presentation_only: true, cannot_control: ["xp", "loot", "ownership"] },
          asset_packs: packs.map((pack) => ({
            pack_id: pack.pack_id,
            status: "placeholder",
            content_hash: pack.content_hash,
          })),
        }),
        "utf8",
      );

      const report = await runPhase14VisualAssetPackFetchCli(
        ["--manifest", manifestPath, "--local-cas", localCasDir, "--out", outPath, "--pretty"],
        { stderr: () => undefined },
      );

      expect(report).toMatchObject({
        schemaVersion: "phase14.visual_asset_pack_fetch.v1",
        authority: "non_canonical_visual_asset_pack_fetch",
        canonicalAuthority: false,
        settlementAuthority: false,
        status: "ready_for_visual_review",
        localCasDirectory: "<redacted-local-cas>",
        assetPackCount: 2,
        fetchedPackCount: 2,
        blockers: [],
      });
      expect(report.checks).toContain("visual_asset_pack_all_packs_fetched");
      expect(report.checks).toContain("visual_asset_pack_hashes_verified");
      expect(report.fetchedPacks.map((pack) => pack.packId).sort()).toEqual([
        "dev_ui_icons_phase14",
        "dev_warning_frames_phase14",
      ]);
      expect(report.reportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      const persisted = await readFile(outPath, "utf8");
      expect(persisted).toContain("phase14.visual_asset_pack_fetch.v1");
      expect(persisted).not.toContain(localCasDir);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 14 visual asset pack fetch on hash drift or authority claims", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase14-visual-asset-blocked-"));
    try {
      const actualBytes = new TextEncoder().encode("tampered visual pack bytes");
      const expectedSha256 = phase08Sha256(new TextEncoder().encode("expected visual pack bytes"));
      await writeFile(join(tempDir, expectedSha256.replace("sha256:", "")), actualBytes);
      const manifestPath = join(tempDir, "visual-manifest.json");
      await writeFile(
        manifestPath,
        JSON.stringify({
          manifest_version: "phase14-20260521-dev",
          manifest_id: "unsafe_visual_identity_phase14",
          authority_boundary: { presentation_only: false },
          asset_packs: [
            {
              pack_id: "unsafe_visual_pack",
              content_hash: expectedSha256,
              canonical_authority: true,
            },
            {
              pack_id: "tampered_visual_pack",
              content_hash: expectedSha256,
            },
          ],
        }),
        "utf8",
      );

      const report = await runPhase14VisualAssetPackFetchCli(
        ["--manifest", manifestPath, "--local-cas", tempDir],
        { stderr: () => undefined, stdout: () => undefined },
      );

      expect(report.status).toBe("blocked");
      expect(report.blockers).toContain("visual_asset_manifest_claims_authority");
      expect(report.blockers).toContain("unsafe_visual_pack:asset_pack_claims_canonical_authority");
      expect(report.blockers.some((blocker) => blocker.startsWith("tampered_visual_pack:asset_pack_fetch_failed:"))).toBe(true);
      expect(report.fetchedPackCount).toBe(0);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("validates Phase 14 native icon atlas coverage", async () => {
    const atlas = parsePhase14NativeIconAtlas(await readFile(PHASE14_NATIVE_ICON_ATLAS_PATH, "utf8"));
    const report = evaluatePhase14NativeIconAtlas(atlas);

    expect(report).toMatchObject({
      schemaVersion: "phase14.native_icon_atlas_check.v1",
      authority: "non_canonical_native_icon_atlas_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "ready_for_visual_review",
      iconCount: PHASE14_REQUIRED_ICON_CONCEPTS.length,
      missingConcepts: [],
      duplicateConcepts: [],
      blockers: [],
    });
    expect(report.coveredConcepts).toEqual([...PHASE14_REQUIRED_ICON_CONCEPTS].sort());
    expect(report.checks).toContain("native_icon_atlas_all_required_concepts_present");
    expect(report.checks).toContain("native_icon_atlas_display_rules_verified");
    expect(report.checks).toContain("native_icon_atlas_not_final_art");
    expect(report.atlasHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(atlas.icons.every((icon) => icon.displayRule === "icon_plus_label_plus_tooltip_not_color_only")).toBe(true);
    expect(atlas.icons.every((icon) => icon.reviewStatus === "local_native_review_asset")).toBe(true);
    for (const icon of atlas.icons) {
      expect(icon.iconHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(icon.iconHash).toBe(computePhase14NativeIconHash(icon));
    }
  });

  it("blocks Phase 14 native icon atlas authority or display drift", async () => {
    const atlas = parsePhase14NativeIconAtlas(await readFile(PHASE14_NATIVE_ICON_ATLAS_PATH, "utf8"));
    const unsafe = structuredClone(atlas) as any;
    unsafe.finalArtAuthority = true;
    unsafe.displayPolicy.colorOnlyIndicatorsAllowed = true;
    unsafe.icons = unsafe.icons.slice(1);
    unsafe.icons[0].iconKey = "icon_wrong";
    unsafe.icons[0].displayRule = "color_only";
    unsafe.icons[0].reviewStatus = "final_art";

    const report = evaluatePhase14NativeIconAtlas(unsafe);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("atlas_claims_final_art_authority");
    expect(report.blockers).toContain("atlas_policy_allows_color_only");
    expect(report.blockers).toContain("atlas_missing_required_icon_concepts");
    expect(report.blockers).toContain("icon_registry_key_mismatch");
    expect(report.blockers).toContain("entry_display_rule_missing");
    expect(report.blockers).toContain("entry_review_status_not_local_native");

    const mismatchedHashAtlas = structuredClone(atlas) as any;
    mismatchedHashAtlas.icons = mismatchedHashAtlas.icons.map((icon: { concept: string; iconHash: string }) =>
      icon.concept === "safe_zone" ? { ...icon, iconHash: "sha256:" + "f".repeat(64) } : icon,
    );
    const mismatchedHashReport = evaluatePhase14NativeIconAtlas(mismatchedHashAtlas);
    expect(mismatchedHashReport.status).toBe("blocked");
    expect(mismatchedHashReport.blockers).toContain("icon:safe_zone:icon_hash_mismatch");
  });

  it("runs the Phase 14 native icon atlas CLI", async () => {
    let stdout = "";
    const report = await runPhase14NativeIconAtlasCli(["--pretty"], {
      stdout: (text) => {
        stdout += text;
      },
      stderr: () => undefined,
    });

    expect(report.status).toBe("ready_for_visual_review");
    expect(stdout).toContain("phase14.native_icon_atlas_check.v1");
    expect(stdout).toContain("phase14_native_icon_atlas_20260608");
  });

  it("evaluates Phase 17 creator content as proposal-review evidence only", () => {
    const manifest = {
      modules: [
        {
          module_id: "dev-private-test-map",
          module_type: "map",
          content_hash: "sha256:" + "9".repeat(64),
        },
        {
          module_id: "dev-private-test-quest",
          module_type: "quest",
          content_hash: "sha256:" + "a".repeat(64),
        },
      ],
      schema_version: "phase17_20260521",
    };
    const assetReferences: Phase17AssetReference[] = [
      { assetId: "dev-map-tiles", contentHash: "sha256:" + "1".repeat(64), licenseStatus: "original" },
      { assetId: "dev-quest-copy", contentHash: "sha256:" + "2".repeat(64), licenseStatus: "licensed" },
    ];
    const assetManifest = {
      assets: assetReferences,
      schema_version: "phase17_20260521",
    };
    const contentPack = {
      ...(JSON.parse(readFileSync(PHASE17_EDITOR_CONTENT_PACK_PATH, "utf8")) as Phase17EditorContentPack),
      canon_status: "submitted",
      manifest_hash: `sha256:${stableHashJson(manifest)}`,
      asset_manifest_hash: `sha256:${stableHashJson(assetManifest)}`,
    };
    const validationReport = {
      ...JSON.parse(readFileSync(PHASE17_CONTENT_VALIDATION_REPORT_PATH, "utf8")),
      can_submit_proposal: true,
      findings: [
        {
          severity: "info",
          code: "LOCAL_CONTENT_NON_CANONICAL",
          message: "Content may be reviewed but cannot activate canon directly.",
        },
      ],
    };

    const report = evaluatePhase17CreatorContentReadiness({
      contentPack,
      manifest,
      assetManifest,
      assetReferences,
      validationReport,
    });

    expect(isPhase17CreatorContentReadinessCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase17.creator_content_readiness.v1",
      authority: "non_canonical_creator_content_validator",
      status: "ready_for_proposal_review",
      contentPackId: "dev-local-content-pack-phase17",
      blockers: [],
      canSubmitProposal: true,
      canonicalActivationAllowed: false,
      settlementAuthority: false,
    });
    expect(report.checks).toEqual([
      "creator_content_pack_shape_valid",
      "creator_required_capabilities_present",
      "creator_validation_requirements_present",
      "creator_canon_boundary_declared",
      "creator_manifest_hash_matches_content",
      "creator_asset_manifest_hash_matches_assets",
      "creator_content_modules_reference_hashes",
      "creator_asset_references_proposal_safe",
      "creator_validation_report_preserves_non_canonical_boundary",
    ]);
    expect(report.warnings).toContain("creator_content_readiness_gate_is_not_canonical_activation");
  });

  it("blocks Phase 17 creator content on unsafe assets, hash drift, or self-activation", () => {
    const fixture = JSON.parse(readFileSync(PHASE17_EDITOR_CONTENT_PACK_PATH, "utf8")) as Phase17EditorContentPack;
    const report = evaluatePhase17CreatorContentReadiness({
      contentPack: {
        ...fixture,
        canon_status: "active",
        activation_status: "active",
        declares_no_canonical_effect: false,
        warnings: [],
        manifest_hash: "sha256:" + "0".repeat(64),
        asset_manifest_hash: "sha256:" + "0".repeat(64),
        content_modules: [
          ...fixture.content_modules,
          { module_type: "quest", module_id: fixture.content_modules[0]?.module_id ?? "duplicate", content_hash: "bad-hash" },
        ],
      },
      manifest: { modules: [] },
      assetManifest: { assets: [] },
      assetReferences: [{ assetId: "blocked-source-art", contentHash: "", licenseStatus: "blocked" }],
      validationReport: {
        schema_version: "phase17_20260521",
        content_pack_id: fixture.content_pack_id,
        content_hash: "sha256:" + "b".repeat(64),
        asset_package_hash: "sha256:" + "c".repeat(64),
        can_submit_proposal: true,
        canonical_activation_allowed: true,
        findings: [{ severity: "error", code: "UNSAFE_CONTENT", message: "Unsafe creator content." }],
      },
    });

    expect(report.status).toBe("blocked");
    expect(report.canSubmitProposal).toBe(false);
    expect(report.canonicalActivationAllowed).toBe(false);
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "creator_non_canonical_warning_missing",
        "creator_pack_must_not_self_activate_canon",
        "creator_manifest_hash_mismatch",
        "creator_asset_manifest_hash_mismatch",
        `creator_duplicate_module_id:${fixture.content_modules[0]?.module_id}`,
        "creator_module_shape_invalid:dev-private-test-map",
        "unsafe_creator_asset_reference:blocked-source-art",
        "creator_validation_report_must_not_allow_canonical_activation",
        "creator_validation_report_has_submit_with_errors",
      ]),
    );
  });

  it("runs Phase 17 creator content CLI through schema validation, packaging, and proposal preview", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase17-creator-content-"));
    try {
      const manifest = {
        schema_version: "phase17_20260521",
        modules: [
          {
            module_id: "dev-private-test-map",
            module_type: "map",
            content_hash: "sha256:" + "9".repeat(64),
          },
          {
            module_id: "dev-private-test-quest",
            module_type: "quest",
            content_hash: "sha256:" + "a".repeat(64),
          },
        ],
      };
      const assetManifest = {
        schema_version: "phase17_20260521",
        assets: [
          { assetId: "dev-map-tiles", contentHash: "sha256:" + "1".repeat(64), licenseStatus: "original" },
          { assetId: "dev-quest-copy", contentHash: "sha256:" + "2".repeat(64), licenseStatus: "licensed" },
        ],
      };
      const contentPack = {
        ...(JSON.parse(readFileSync(PHASE17_EDITOR_CONTENT_PACK_PATH, "utf8")) as Phase17EditorContentPack),
        canon_status: "local",
        manifest_hash: "sha256:" + "0".repeat(64),
        asset_manifest_hash: "sha256:" + "0".repeat(64),
      };
      const validationReport = {
        ...JSON.parse(readFileSync(PHASE17_CONTENT_VALIDATION_REPORT_PATH, "utf8")),
        content_pack_id: contentPack.content_pack_id,
        can_submit_proposal: true,
        findings: [
          {
            severity: "info",
            code: "LOCAL_CONTENT_NON_CANONICAL",
            message: "Content may be reviewed but cannot activate canon directly.",
          },
        ],
      };
      const contentPackPath = join(tempDir, "pack.json");
      const manifestPath = join(tempDir, "manifest.json");
      const assetManifestPath = join(tempDir, "asset-manifest.json");
      const validationReportPath = join(tempDir, "validation-report.json");
      const proposalPath = join(tempDir, "proposal-preview.json");
      await writeFile(contentPackPath, JSON.stringify(contentPack), "utf8");
      await writeFile(manifestPath, JSON.stringify(manifest), "utf8");
      await writeFile(assetManifestPath, JSON.stringify(assetManifest), "utf8");
      await writeFile(validationReportPath, JSON.stringify(validationReport), "utf8");

      const output: string[] = [];
      const report = await runPhase17CreatorContentCli(
        [
          "--content-pack",
          contentPackPath,
          "--manifest",
          manifestPath,
          "--asset-manifest",
          assetManifestPath,
          "--validation-report",
          validationReportPath,
          "--proposal-out",
          proposalPath,
        ],
        {
          stdout: (text) => output.push(text),
          stderr: (text) => output.push(text),
        },
      );

      expect(report).toMatchObject({
        schemaVersion: "phase17.creator_content_cli.v1",
        authority: "non_canonical_creator_content_operator_cli",
        canonicalAuthority: false,
        settlementAuthority: false,
        status: "ready_for_proposal_review",
        blockers: [],
      });
      expect(report.schemaValidation.contentPack.ok).toBe(true);
      expect(report.schemaValidation.validationReport.ok).toBe(true);
      expect(report.checks).toContain("content_pack_json_schema_valid");
      expect(report.checks).toContain("validation_report_json_schema_valid");
      expect(report.readiness?.canSubmitProposal).toBe(true);
      expect(report.contentPackage?.manifestHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.proposalPreview).toMatchObject({
        contentPackId: contentPack.content_pack_id,
        requestedAction: "submit_for_review",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
      });
      expect(output.join("")).toContain("phase17.creator_content_cli.v1");
      expect(await readFile(proposalPath, "utf8")).toContain("submit_for_review");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 17 creator content CLI on schema and asset authority failures", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase17-creator-content-blocked-"));
    try {
      const contentPack = {
        ...(JSON.parse(readFileSync(PHASE17_EDITOR_CONTENT_PACK_PATH, "utf8")) as Phase17EditorContentPack),
        declares_no_canonical_effect: false,
        warnings: [],
      };
      const manifest = { schema_version: "phase17_20260521", modules: [] };
      const assetManifest = {
        schema_version: "phase17_20260521",
        assets: [{ assetId: "blocked-source-art", contentHash: "", licenseStatus: "blocked" }],
      };
      const validationReport = {
        ...JSON.parse(readFileSync(PHASE17_CONTENT_VALIDATION_REPORT_PATH, "utf8")),
        canonical_activation_allowed: true,
      };
      const contentPackPath = join(tempDir, "pack.json");
      const manifestPath = join(tempDir, "manifest.json");
      const assetManifestPath = join(tempDir, "asset-manifest.json");
      const validationReportPath = join(tempDir, "validation-report.json");
      await writeFile(contentPackPath, JSON.stringify(contentPack), "utf8");
      await writeFile(manifestPath, JSON.stringify(manifest), "utf8");
      await writeFile(assetManifestPath, JSON.stringify(assetManifest), "utf8");
      await writeFile(validationReportPath, JSON.stringify(validationReport), "utf8");

      const report = await runPhase17CreatorContentCli(
        [
          "--content-pack",
          contentPackPath,
          "--manifest",
          manifestPath,
          "--asset-manifest",
          assetManifestPath,
          "--validation-report",
          validationReportPath,
        ],
        {
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );

      expect(report.status).toBe("blocked");
      expect(report.schemaValidation.contentPack.ok).toBe(false);
      expect(report.schemaValidation.validationReport.ok).toBe(false);
      expect(report.blockers).toEqual(
        expect.arrayContaining([
          "content_pack_schema:/declares_no_canonical_effect:const:must be equal to constant",
          "validation_report_schema:/canonical_activation_allowed:const:must be equal to constant",
          "creator_non_canonical_warning_missing",
          "unsafe_creator_asset_reference:blocked-source-art",
          "creator_validation_report_must_not_allow_canonical_activation",
        ]),
      );
      expect(report.proposalPreview).toBeUndefined();
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("builds Phase 17 creator governance handoff packages from ready creator reports", () => {
    const creatorReport = {
      schemaVersion: "phase17.creator_content_cli.v1",
      authority: "non_canonical_creator_content_operator_cli",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "ready_for_proposal_review",
      contentPackId: "dev-local-content-pack-phase17",
      schemaValidation: {
        contentPack: { schemaPath: "pack.schema.json", ok: true, errorCount: 0, errors: [] },
        validationReport: { schemaPath: "report.schema.json", ok: true, errorCount: 0, errors: [] },
      },
      readiness: {
        schemaVersion: "phase17.creator_content_readiness.v1",
        authority: "non_canonical_creator_content_validator",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
        status: "ready_for_proposal_review",
        contentPackId: "dev-local-content-pack-phase17",
        blockers: [],
        warnings: ["creator_content_readiness_gate_is_not_canonical_activation"],
        checks: ["creator_content_pack_shape_valid"],
      },
      proposalPreview: {
        proposalTitle: "Creator content review: dev-local-content-pack-phase17",
        contentPackId: "dev-local-content-pack-phase17",
        manifestHash: "sha256:" + "1".repeat(64),
        validationReportHash: "sha256:" + "2".repeat(64),
        requestedAction: "submit_for_review",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
      },
      blockers: [],
      warnings: ["creator_content_cli_is_non_canonical_preview"],
      checks: ["content_pack_json_schema_valid"],
    } as any;

    const handoff = buildPhase17CreatorGovernanceHandoff(creatorReport, "creator-report.json");

    expect(handoff).toMatchObject({
      schemaVersion: "phase17.creator_governance_handoff.v1",
      authority: "non_canonical_creator_governance_submission_handoff",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: "ready_for_operator_review",
      contentPackId: "dev-local-content-pack-phase17",
      handoffActionCount: 6,
      blockers: [],
    });
    expect(handoff.actions.map((action) => action.actionKind)).toEqual([
      "creator_content_review",
      "identity_and_wallet_review",
      "moderation_legal_ip_review",
      "phase13_packaging",
      "custody_signature_cas",
      "governance_submission_external",
    ]);
    expect(handoff.actions.every((action) => action.actionHash.match(/^sha256:[a-f0-9]{64}$/))).toBe(true);
    expect(handoff.checks).toEqual(
      expect.arrayContaining([
        "creator_governance_handoff_ready_for_operator_review",
        "creator_governance_handoff_proposal_preview_bound",
        "creator_governance_handoff_readiness_hash_bound",
        "phase13_governance_submission_requires_external_execution",
      ]),
    );
    expect(handoff.externalBoundaries).toEqual(
      expect.arrayContaining([
        "moderation_legal_ip_review_required",
        "phase13_governance_transaction_submission_required",
        "on_chain_activation_and_indexer_confirmation_required",
      ]),
    );
    expect(handoff.handoffHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("runs Phase 17 creator governance handoff CLI and blocks unsafe source reports", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase17-creator-governance-handoff-"));
    try {
      const readyReport = {
        schemaVersion: "phase17.creator_content_cli.v1",
        authority: "non_canonical_creator_content_operator_cli",
        canonicalAuthority: false,
        settlementAuthority: false,
        status: "ready_for_proposal_review",
        contentPackId: "dev-local-content-pack-phase17",
        schemaValidation: {
          contentPack: { schemaPath: "pack.schema.json", ok: true, errorCount: 0, errors: [] },
          validationReport: { schemaPath: "report.schema.json", ok: true, errorCount: 0, errors: [] },
        },
        readiness: {
          schemaVersion: "phase17.creator_content_readiness.v1",
          authority: "non_canonical_creator_content_validator",
          canonicalAuthority: false,
          settlementAuthority: false,
          activationAuthority: false,
          status: "ready_for_proposal_review",
          contentPackId: "dev-local-content-pack-phase17",
          blockers: [],
          warnings: [],
          checks: ["creator_content_pack_shape_valid"],
        },
        proposalPreview: {
          proposalTitle: "Creator content review: dev-local-content-pack-phase17",
          contentPackId: "dev-local-content-pack-phase17",
          manifestHash: "sha256:" + "1".repeat(64),
          validationReportHash: "sha256:" + "2".repeat(64),
          requestedAction: "submit_for_review",
          canonicalAuthority: false,
          settlementAuthority: false,
          activationAuthority: false,
        },
        blockers: [],
        warnings: [],
        checks: [],
      };
      const readyPath = join(tempDir, "creator-report.json");
      const outPath = join(tempDir, "handoff.json");
      await writeFile(readyPath, JSON.stringify(readyReport), "utf8");

      const output: string[] = [];
      const handoff = await runPhase17CreatorGovernanceHandoffCli(
        ["--creator-report", readyPath, "--out", outPath, "--pretty"],
        {
          stdout: (text) => output.push(text),
          stderr: (text) => output.push(text),
        },
      );

      expect(handoff.status).toBe("ready_for_operator_review");
      expect(handoff.handoffActionCount).toBe(6);
      expect(await readFile(outPath, "utf8")).toContain("phase17.creator_governance_handoff.v1");

      const blockedPath = join(tempDir, "blocked-report.json");
      await writeFile(
        blockedPath,
        JSON.stringify({
          ...readyReport,
          status: "blocked",
          canonicalAuthority: true,
          proposalPreview: { ...readyReport.proposalPreview, activationAuthority: true },
          blockers: ["unsafe_content"],
        }),
        "utf8",
      );
      const blocked = await runPhase17CreatorGovernanceHandoffCli(["--creator-report", blockedPath], {
        stdout: () => undefined,
        stderr: () => undefined,
      });
      expect(blocked.status).toBe("blocked");
      expect(blocked.blockers).toEqual(
        expect.arrayContaining([
          "creator_report_not_ready_for_proposal_review",
          "creator_report_claims_canonical_authority",
          "creator_report_claims_activation_authority",
          "creator_report_has_blockers",
        ]),
      );
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs Phase 17 creator manifest signing with local key verification", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase17-creator-manifest-sign-"));
    try {
      const { privateKey, publicKey } = generateKeyPairSync("ed25519");
      const privateKeyPath = join(tempDir, "creator-test-private.pem");
      const publicKeyPath = join(tempDir, "creator-test-public.pem");
      await writeFile(privateKeyPath, privateKey.export({ type: "pkcs8", format: "pem" }), "utf8");
      await writeFile(publicKeyPath, publicKey.export({ type: "spki", format: "pem" }), "utf8");

      const readyReport = {
        schemaVersion: "phase17.creator_content_cli.v1",
        authority: "non_canonical_creator_content_operator_cli",
        canonicalAuthority: false,
        settlementAuthority: false,
        status: "ready_for_proposal_review",
        contentPackId: "dev-local-content-pack-phase17",
        schemaValidation: {
          contentPack: { schemaPath: "pack.schema.json", ok: true, errorCount: 0, errors: [] },
          validationReport: { schemaPath: "report.schema.json", ok: true, errorCount: 0, errors: [] },
        },
        readiness: {
          schemaVersion: "phase17.creator_content_readiness.v1",
          authority: "non_canonical_creator_content_validator",
          canonicalAuthority: false,
          settlementAuthority: false,
          activationAuthority: false,
          status: "ready_for_proposal_review",
          contentPackId: "dev-local-content-pack-phase17",
          blockers: [],
          warnings: [],
          checks: ["creator_content_pack_shape_valid"],
        },
        proposalPreview: {
          proposalTitle: "Creator content review: dev-local-content-pack-phase17",
          contentPackId: "dev-local-content-pack-phase17",
          manifestHash: "sha256:" + "1".repeat(64),
          validationReportHash: "sha256:" + "2".repeat(64),
          requestedAction: "submit_for_review",
          canonicalAuthority: false,
          settlementAuthority: false,
          activationAuthority: false,
        },
        blockers: [],
        warnings: [],
        checks: [],
      };
      const creatorReportPath = join(tempDir, "creator-report.json");
      const signedOutPath = join(tempDir, "signed-creator-manifest.json");
      const signatureOutPath = join(tempDir, "creator-signature.sig");
      await writeFile(creatorReportPath, JSON.stringify(readyReport), "utf8");

      const report = await runPhase17CreatorManifestSignCli(
        [
          "--creator-report",
          creatorReportPath,
          "--private-key-pem",
          privateKeyPath,
          "--public-key-pem",
          publicKeyPath,
          "--out",
          signedOutPath,
          "--signature-out",
          signatureOutPath,
          "--pretty",
        ],
        {
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );

      expect(report).toMatchObject({
        schemaVersion: "phase17.creator_manifest_sign_cli.v1",
        authority: "non_canonical_creator_manifest_signer",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
        status: "signed",
        verificationPassed: true,
        contentPackId: "dev-local-content-pack-phase17",
        blockers: [],
      });
      expect(report.privateKeyPathRedacted).toBe("<external-key:creator-test-private.pem>");
      expect(report.publicKeyPathRedacted).toBe("<external-key:creator-test-public.pem>");
      expect(report.signatureArtifact).toMatchObject({
        schemaVersion: "phase17.creator_manifest_signature.v1",
        signatureScope: "phase17_creator_governance_handoff_hash",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
      });
      expect(report.signatureArtifact?.signatureBase64).toMatch(/^[A-Za-z0-9+/=]+$/);
      expect(report.signatureArtifact?.publicKeyFingerprint).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.signatureArtifact?.signaturePayloadHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.checks).toEqual(
        expect.arrayContaining([
          "creator_manifest_signature_verified",
          "creator_manifest_signature_file_written",
          "creator_manifest_signer_preserves_non_canonical_boundary",
        ]),
      );
      expect(await readFile(signedOutPath, "utf8")).toContain("phase17.creator_manifest_signature.v1");
      expect((await readFile(signatureOutPath, "utf8")).trim()).toBe(report.signatureArtifact?.signatureBase64);

      const blockedReportPath = join(tempDir, "blocked-report.json");
      await writeFile(
        blockedReportPath,
        JSON.stringify({
          ...readyReport,
          status: "blocked",
          canonicalAuthority: true,
          blockers: ["unsafe_content"],
        }),
        "utf8",
      );
      const blocked = await runPhase17CreatorManifestSignCli(
        [
          "--creator-report",
          blockedReportPath,
          "--private-key-pem",
          privateKeyPath,
          "--public-key-pem",
          publicKeyPath,
          "--out",
          join(tempDir, "blocked-signature-report.json"),
        ],
        {
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      expect(blocked.status).toBe("blocked");
      expect(blocked.verificationPassed).toBe(false);
      expect(blocked.signatureArtifact).toBeUndefined();
      expect(blocked.blockers).toEqual(
        expect.arrayContaining([
          "creator_report_not_ready_for_proposal_review",
          "creator_report_claims_canonical_authority",
          "creator_report_has_blockers",
          "creator_governance_handoff_not_ready",
        ]),
      );
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("validates Phase 17 editor fixture library breadth", () => {
    const library = parsePhase17EditorFixtureLibrary(readFileSync(PHASE17_EDITOR_FIXTURE_LIBRARY_PATH, "utf8"));
    const report = evaluatePhase17EditorFixtureLibrary(library);

    expect(report).toMatchObject({
      schemaVersion: "phase17.editor_fixture_library_check.v1",
      authority: "non_canonical_editor_fixture_library_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: "passed",
      blockers: [],
      missingSurfaceIds: [],
      missingBlockedCaseIds: [],
    });
    expect(report.projectFixtureCount).toBe(1);
    expect(report.mapFixtureCount).toBe(2);
    expect(report.questFixtureCount).toBe(2);
    expect(report.itemFixtureCount).toBe(2);
    expect(report.surfaceFixtureCount).toBe(4);
    expect(report.blockedModuleFixtureCount).toBe(2);
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "library_required_editor_surfaces_present",
        "library_required_blocked_module_cases_present",
        "map_risk_warning_positive_case_present",
        "map_risk_warning_negative_case_present",
        "quest_reward_authority_boundary_preserved",
        "item_balance_shape_cases_passed",
        "executable_script_block_case_present",
        "authority_claim_block_case_present",
      ]),
    );
    expect(report.libraryHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const fixture of library.projectFixtures) {
      expect(fixture.fixtureHash).toBe(computePhase17EditorFixtureHash(fixture));
    }
    for (const fixture of library.mapDrafts) {
      expect(fixture.fixtureHash).toBe(computePhase17EditorFixtureHash(fixture));
    }
    for (const fixture of library.questDrafts) {
      expect(fixture.fixtureHash).toBe(computePhase17EditorFixtureHash(fixture));
    }
    for (const fixture of library.itemDrafts) {
      expect(fixture.fixtureHash).toBe(computePhase17EditorFixtureHash(fixture));
    }
    for (const fixture of library.editorSurfaceFixtures) {
      expect(fixture.fixtureHash).toBe(computePhase17EditorFixtureHash(fixture));
    }
    for (const fixture of library.blockedModuleFixtures) {
      expect(fixture.contentHash).toBe(computePhase17BlockedModuleContentHash(fixture));
      expect(fixture.fixtureHash).toBe(computePhase17EditorFixtureHash(fixture));
    }
    expect(report.caseResults.every((result) => result.passed)).toBe(true);
  });

  it("blocks Phase 17 editor fixture libraries with missing surfaces or unsafe policy", () => {
    const library = parsePhase17EditorFixtureLibrary(readFileSync(PHASE17_EDITOR_FIXTURE_LIBRARY_PATH, "utf8"));
    const unsafe = {
      ...library,
      canonicalAuthority: true,
      validationPolicy: {
        ...library.validationPolicy,
        clientCanActivateCanon: true,
        rejectsExecutableScripts: false,
      },
      editorSurfaceFixtures: library.editorSurfaceFixtures.filter((fixture) => fixture.surfaceId !== "item_editor"),
      blockedModuleFixtures: library.blockedModuleFixtures.filter((fixture) => fixture.caseId !== "authority_claim_rejected"),
      itemDrafts: [
        {
          ...library.itemDrafts[0],
          transferable: true,
          drawbacks: [],
          expectedHasBalanceShape: true,
        },
      ],
    };
    const report = evaluatePhase17EditorFixtureLibrary(
      unsafe as unknown as Parameters<typeof evaluatePhase17EditorFixtureLibrary>[0],
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "library_claims_canonical_authority",
        "policy_does_not_reject_executable_scripts",
        "policy_allows_client_canon_activation",
        "library_missing_required_editor_surfaces",
        "library_missing_required_blocked_module_cases",
        "balanced_local_tool:item_balance_shape_expectation_mismatch",
        "balanced_local_tool:item_fixture_must_remain_nontransferable",
      ]),
    );
    expect(report.missingSurfaceIds).toContain("item_editor");
    expect(report.missingBlockedCaseIds).toContain("authority_claim_rejected");

    const tamperedHashReport = evaluatePhase17EditorFixtureLibrary({
      ...library,
      projectFixtures: [
        {
          ...library.projectFixtures[0],
          fixtureHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
      ],
      blockedModuleFixtures: [
        {
          ...library.blockedModuleFixtures[0],
          fixtureHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
        ...library.blockedModuleFixtures.slice(1),
      ],
    });
    expect(tamperedHashReport.status).toBe("blocked");
    expect(tamperedHashReport.blockers).toContain("phase17-local-editor-project:project_fixture_hash_mismatch");
    expect(tamperedHashReport.blockers).toContain("script_module_rejected:editor_fixture_hash_mismatch");

    const tamperedContentHashReport = evaluatePhase17EditorFixtureLibrary({
      ...library,
      blockedModuleFixtures: [
        {
          ...library.blockedModuleFixtures[0],
          contentHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
        ...library.blockedModuleFixtures.slice(1),
      ],
    });
    expect(tamperedContentHashReport.status).toBe("blocked");
    expect(tamperedContentHashReport.blockers).toContain("script_module_rejected:editor_fixture_content_hash_mismatch");
    expect(tamperedContentHashReport.blockers).toContain("script_module_rejected:editor_fixture_hash_mismatch");
  });

  it("runs the Phase 17 editor fixture library CLI", async () => {
    const output: string[] = [];
    const report = await runPhase17EditorFixtureLibraryCli(["--library", PHASE17_EDITOR_FIXTURE_LIBRARY_PATH], {
      stdout: (text) => output.push(text),
      stderr: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(report.schemaValidation?.ok).toBe(true);
    expect(report.schemaValidation?.errors).toEqual([]);
    expect(report.checks).toContain("library_json_schema_valid");
    expect(output.join("")).toContain("phase17.editor_fixture_library_check.v1");
    expect(output.join("")).toContain("phase17_editor_fixture_library_20260606");
  });

  it("blocks the Phase 17 editor fixture library CLI when schema validation fails", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase17-editor-fixture-schema-"));
    try {
      const invalidPath = join(tempDir, "invalid-editor-fixture-library.json");
      const baseline = JSON.parse(readFileSync(PHASE17_EDITOR_FIXTURE_LIBRARY_PATH, "utf8")) as Record<string, unknown>;
      const invalidFixture = { ...baseline, authority: "CANONICAL_EDITOR_FIXTURE_LIBRARY" };
      await writeFile(invalidPath, `${JSON.stringify(invalidFixture, null, 2)}\n`, "utf8");

      const report = await runPhase17EditorFixtureLibraryCli(["--library", invalidPath], {
        stdout: () => undefined,
        stderr: () => undefined,
      });

    expect(report.status).toBe("blocked");
    expect(report.schemaValidation?.ok).toBe(false);
    expect(report.schemaValidation?.errors).toEqual(expect.arrayContaining(["/authority:const:must be equal to constant"]));
      expect(report.blockers).toEqual(expect.arrayContaining(["library_schema_validation:/authority:const:must be equal to constant"]));
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("validates Phase 17 creator asset import and transcode rehearsal", async () => {
    const fixture = parsePhase17AssetImportFixture(readFileSync(PHASE17_ASSET_IMPORT_FIXTURE_PATH, "utf8"));
    const report = await evaluatePhase17AssetImportFixture(fixture);

    expect(report).toMatchObject({
      schemaVersion: "phase17.asset_import_transcode_report.v1",
      authority: "non_canonical_creator_asset_import_transcode",
      canonicalAuthority: false,
      settlementAuthority: false,
      activationAuthority: false,
      status: "passed",
      blockers: [],
      importedAssetCount: 3,
      blockedAssetCount: 0,
    });
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "phase17_frontier_panel_svg:asset_svg_safe_normalized",
        "phase17_editor_content_pack_json:asset_json_stable_canonical",
        "phase17_asset_pipeline_text:asset_text_utf8_normalized",
        "phase17_creator_asset_import_transcodes_verified",
        "phase17_creator_asset_import_hashes_bound",
        "phase17_creator_asset_import_clean_room_metadata_checked",
        "phase17_creator_asset_import_preserves_non_canonical_boundary",
      ]),
    );
    expect(report.importedAssets.every((asset) => asset.contentAddress === asset.normalizedHash)).toBe(true);
    expect(report.importReportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.externalEvidenceRequired).toContain("legal_ip_review_required");
    expect(report.externalEvidenceRequired).toContain("durable_content_addressed_storage_upload_required");
  });

  it("blocks Phase 17 creator asset import on unsafe SVG or authority claims", async () => {
    const tempDir = await mkdtemp(join(process.cwd(), ".tmp-phase17-asset-"));
    try {
      const unsafeSvgPath = join(tempDir, "unsafe.svg");
      await writeFile(unsafeSvgPath, "<svg onload=\"alert(1)\"><rect width=\"1\" height=\"1\" /></svg>", "utf8");
      const fixture = parsePhase17AssetImportFixture(readFileSync(PHASE17_ASSET_IMPORT_FIXTURE_PATH, "utf8"));
      const unsafe = {
        ...fixture,
        canonicalAuthority: true,
        importPolicy: {
          ...fixture.importPolicy,
          executableContentAllowed: true,
          clientCanUploadToProductionStorage: true,
        },
        assets: [
          {
            ...fixture.assets[0],
            sourcePath: unsafeSvgPath.replace(`${process.cwd()}\\`, "").replaceAll("\\", "/"),
            licenseStatus: "blocked",
            cleanRoomProvenance: "blocked_source",
          },
        ],
      };
      const report = await evaluatePhase17AssetImportFixture(
        unsafe as unknown as Parameters<typeof evaluatePhase17AssetImportFixture>[0],
      );

      expect(report.status).toBe("blocked");
      expect(report.blockers).toEqual(
        expect.arrayContaining([
          "asset_import_fixture_claims_canonical_authority",
          "asset_import_executable_content_allowed",
          "asset_import_production_upload_authority_claimed",
          "phase17_frontier_panel_svg:asset_license_not_proposal_safe",
          "phase17_frontier_panel_svg:asset_clean_room_provenance_missing",
          "phase17_frontier_panel_svg:asset_svg_executable_payload_rejected",
        ]),
      );
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs the Phase 17 creator asset import CLI and writes staged outputs", async () => {
    const tempDir = await mkdtemp(join(process.cwd(), ".tmp-phase17-asset-cli-"));
    try {
      const outPath = join(tempDir, "asset-import-report.json");
      const outDir = join(tempDir, "staged");
      const code = await runPhase17AssetImportTranscodeCli([
        "--fixture",
        PHASE17_ASSET_IMPORT_FIXTURE_PATH,
        "--out",
        outPath,
        "--out-dir",
        outDir,
        "--pretty",
      ]);

      expect(code).toBe(0);
      const reportText = await readFile(outPath, "utf8");
      expect(reportText).toContain("phase17.asset_import_transcode_report.v1");
      expect(reportText).toContain("non_canonical_creator_asset_import_transcode");
      await expect(readFile(join(outDir, "phase17_frontier_panel.normalized.svg"), "utf8")).resolves.toContain("<svg");
      await expect(readFile(join(outDir, "dev_editor_content_pack_phase17_20260521.canonical.json"), "utf8")).resolves.toContain(
        "\"schema_version\":\"phase17_20260521\"",
      );
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs Phase 17 creator asset CAS upload and fetch rehearsal", async () => {
    const tempDir = await mkdtemp(join(process.cwd(), ".tmp-phase17-asset-cas-"));
    try {
      const outPath = join(tempDir, "asset-cas-report.json");
      const report = await runPhase17CreatorAssetCasCli(
        [
          "--fixture",
          PHASE17_ASSET_IMPORT_FIXTURE_PATH,
          "--local-cas",
          tempDir,
          "--out",
          outPath,
          "--pretty",
        ],
        { stdout: () => undefined, stderr: () => undefined },
      );

      expect(report).toMatchObject({
        schemaVersion: "phase17.creator_asset_cas_upload.v1",
        authority: "non_canonical_creator_asset_local_cas_rehearsal",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
        productionStorageAuthority: false,
        status: "passed",
        uploadedAssetCount: 3,
        blockedAssetCount: 0,
        blockers: [],
      });
      expect(report.checks).toContain("creator_asset_cas_upload_fetch_verified");
      expect(report.checks).toContain("creator_asset_cas_production_upload_remains_external");
      expect(report.externalEvidenceRequired).toContain("production_content_addressed_storage_gateway_required");
      expect(report.externalEvidenceRequired).toContain("durable_storage_upload_required");
      expect(report.entries.every((entry) => entry.fetchedHash === entry.normalizedHash)).toBe(true);
      expect(report.entries.every((entry) => entry.casUri.startsWith("local-cas://phase17/creator-assets/"))).toBe(true);
      expect(report.entries.every((entry) => entry.casPath.startsWith("<local-cas>"))).toBe(true);
      expect(report.casManifestHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(await readFile(outPath, "utf8")).toContain("phase17.creator_asset_cas_upload.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 17 creator asset CAS before upload when local CAS is missing", async () => {
    const report = await runPhase17CreatorAssetCasCli(["--fixture", PHASE17_ASSET_IMPORT_FIXTURE_PATH], {
      stdout: () => undefined,
      stderr: () => undefined,
    });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("local_cas_directory_missing");
    expect(report.authority).toBe("non_canonical_creator_asset_local_cas_rehearsal");
    expect(report.productionStorageAuthority).toBe(false);
    expect(report.checks).toContain("creator_asset_cas_preserves_non_canonical_boundary");
  });

  it("runs Phase 17 creator submission bundle through local portal packaging only", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase17-creator-submission-"));
    try {
      const manifest = {
        schema_version: "phase17_20260521",
        modules: [
          {
            module_id: "dev-private-test-map",
            module_type: "map",
            content_hash: "sha256:" + "9".repeat(64),
          },
          {
            module_id: "dev-private-test-quest",
            module_type: "quest",
            content_hash: "sha256:" + "a".repeat(64),
          },
        ],
      };
      const assetManifest = {
        schema_version: "phase17_20260521",
        assets: [
          { assetId: "dev-map-tiles", contentHash: "sha256:" + "1".repeat(64), licenseStatus: "original" },
          { assetId: "dev-quest-copy", contentHash: "sha256:" + "2".repeat(64), licenseStatus: "licensed" },
        ],
      };
      const contentPack = {
        ...(JSON.parse(readFileSync(PHASE17_EDITOR_CONTENT_PACK_PATH, "utf8")) as Phase17EditorContentPack),
        canon_status: "local",
        manifest_hash: "sha256:" + "0".repeat(64),
        asset_manifest_hash: "sha256:" + "0".repeat(64),
      };
      const validationReport = {
        ...JSON.parse(readFileSync(PHASE17_CONTENT_VALIDATION_REPORT_PATH, "utf8")),
        content_pack_id: contentPack.content_pack_id,
        can_submit_proposal: true,
        findings: [
          {
            severity: "info",
            code: "LOCAL_CONTENT_NON_CANONICAL",
            message: "Content may be reviewed but cannot activate canon directly.",
          },
        ],
      };
      const contentPackPath = join(tempDir, "pack.json");
      const manifestPath = join(tempDir, "manifest.json");
      const assetManifestPath = join(tempDir, "asset-manifest.json");
      const validationReportPath = join(tempDir, "validation-report.json");
      const outPath = join(tempDir, "submission-bundle.json");
      await writeFile(contentPackPath, JSON.stringify(contentPack), "utf8");
      await writeFile(manifestPath, JSON.stringify(manifest), "utf8");
      await writeFile(assetManifestPath, JSON.stringify(assetManifest), "utf8");
      await writeFile(validationReportPath, JSON.stringify(validationReport), "utf8");

      const report = await runPhase17CreatorSubmissionBundleCli(
        [
          "--content-pack",
          contentPackPath,
          "--manifest",
          manifestPath,
          "--asset-manifest",
          assetManifestPath,
          "--validation-report",
          validationReportPath,
          "--asset-import-fixture",
          PHASE17_ASSET_IMPORT_FIXTURE_PATH,
          "--out",
          outPath,
          "--pretty",
        ],
        { stdout: () => undefined, stderr: () => undefined },
      );

      expect(report).toMatchObject({
        schemaVersion: "phase17.creator_submission_bundle.v1",
        authority: "non_canonical_creator_portal_submission_bundle",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
        marketplaceAuthority: false,
        status: "ready_for_operator_review",
        contentPackId: "dev-local-content-pack-phase17",
        blockers: [],
      });
      expect(report.contentReport?.status).toBe("ready_for_proposal_review");
      expect(report.assetImportReport?.status).toBe("passed");
      expect(report.governanceHandoff?.status).toBe("ready_for_operator_review");
      expect(report.checks).toContain("creator_submission_content_report_bound");
      expect(report.checks).toContain("creator_submission_asset_import_report_bound");
      expect(report.checks).toContain("creator_submission_governance_handoff_bound");
      expect(report.externalBoundaries).toContain("marketplace_revenue_and_live_publishing_remain_external");
      expect(report.bundleHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(await readFile(outPath, "utf8")).toContain("phase17.creator_submission_bundle.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 17 creator submission bundle before opening missing inputs", async () => {
    const report = await runPhase17CreatorSubmissionBundleCli([], {
      stdout: () => undefined,
      stderr: () => undefined,
    });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "content_pack_path_missing",
        "manifest_path_missing",
        "asset_manifest_path_missing",
        "validation_report_path_missing",
      ]),
    );
    expect(report.authority).toBe("non_canonical_creator_portal_submission_bundle");
    expect(report.canonicalAuthority).toBe(false);
    expect(report.marketplaceAuthority).toBe(false);
  });

  it("runs Phase 17 creator operator pipeline through submission bundle and operator boundary checks", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase17-creator-operator-pipeline-"));
    try {
      const manifest = {
        schema_version: "phase17_20260521",
        modules: [
          {
            module_id: "dev-private-test-map",
            module_type: "map",
            content_hash: "sha256:" + "9".repeat(64),
          },
          {
            module_id: "dev-private-test-quest",
            module_type: "quest",
            content_hash: "sha256:" + "a".repeat(64),
          },
        ],
      };
      const assetManifest = {
        schema_version: "phase17_20260521",
        assets: [
          { assetId: "dev-map-tiles", contentHash: "sha256:" + "1".repeat(64), licenseStatus: "original" },
          { assetId: "dev-quest-copy", contentHash: "sha256:" + "2".repeat(64), licenseStatus: "licensed" },
        ],
      };
      const contentPack = {
        ...(JSON.parse(readFileSync(PHASE17_EDITOR_CONTENT_PACK_PATH, "utf8")) as Phase17EditorContentPack),
        canon_status: "local",
        manifest_hash: "sha256:" + "0".repeat(64),
        asset_manifest_hash: "sha256:" + "0".repeat(64),
      };
      const validationReport = {
        ...JSON.parse(readFileSync(PHASE17_CONTENT_VALIDATION_REPORT_PATH, "utf8")),
        content_pack_id: contentPack.content_pack_id,
        can_submit_proposal: true,
        findings: [
          {
            severity: "info",
            code: "LOCAL_CONTENT_NON_CANONICAL",
            message: "Content may be reviewed but cannot activate canon directly.",
          },
        ],
      };

      const contentPackPath = join(tempDir, "pack.json");
      const manifestPath = join(tempDir, "manifest.json");
      const assetManifestPath = join(tempDir, "asset-manifest.json");
      const validationReportPath = join(tempDir, "validation-report.json");
      const pipelineOutPath = join(tempDir, "creator-operator-report.json");
      const submissionBundleOutPath = join(tempDir, "creator-submission-bundle.json");
      const contentReportOutPath = join(tempDir, "creator-content-report.json");
      const creatorManifestOutPath = join(tempDir, "creator-manifest-signed.json");
      await writeFile(contentPackPath, JSON.stringify(contentPack), "utf8");
      await writeFile(manifestPath, JSON.stringify(manifest), "utf8");
      await writeFile(assetManifestPath, JSON.stringify(assetManifest), "utf8");
      await writeFile(validationReportPath, JSON.stringify(validationReport), "utf8");

      const report = await runPhase17CreatorOperatorPipelineCli(
        [
          "--content-pack",
          contentPackPath,
          "--manifest",
          manifestPath,
          "--asset-manifest",
          assetManifestPath,
          "--validation-report",
          validationReportPath,
          "--asset-import-fixture",
          PHASE17_ASSET_IMPORT_FIXTURE_PATH,
          "--submission-bundle-out",
          submissionBundleOutPath,
          "--content-report-out",
          contentReportOutPath,
          "--out",
          pipelineOutPath,
          "--pretty",
        ],
        { stdout: () => undefined, stderr: () => undefined },
      );

      expect(report).toMatchObject({
        schemaVersion: "phase17.creator_operator_pipeline.v1",
        authority: "non_canonical_creator_operator_pipeline",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
        marketplaceAuthority: false,
        status: "ready_for_operator_review",
        contentPackPath,
        manifestPath,
        assetManifestPath,
        validationReportPath,
        blockers: [],
      });
      expect(report.submissionBundle?.status).toBe("ready_for_operator_review");
      expect(report.submissionBundleHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.submissionBundle?.assetImportFixturePath).toBe(PHASE17_ASSET_IMPORT_FIXTURE_PATH);
      expect(report.checks).toContain("creator_operator_pipeline_submission_bundle_stage_executed");
      expect(report.checks).toContain("creator_operator_pipeline_ready_for_operator_review");
      expect(report.externalBoundaries).toContain("live_governance_transaction_submission_external");
      expect(report.outputs).toMatchObject({
        submissionBundlePath: submissionBundleOutPath,
        contentReportPath: contentReportOutPath,
      });
      expect(await readFile(pipelineOutPath, "utf8")).toContain("phase17.creator_operator_pipeline.v1");
      expect(await readFile(submissionBundleOutPath, "utf8")).toContain("phase17.creator_submission_bundle.v1");
      expect(await readFile(contentReportOutPath, "utf8")).toContain("phase17.creator_content_cli.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 17 creator operator pipeline with missing required inputs", async () => {
    const report = await runPhase17CreatorOperatorPipelineCli([], {
      stdout: () => undefined,
      stderr: () => undefined,
    });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "content_pack_path_missing",
        "manifest_path_missing",
        "asset_manifest_path_missing",
        "validation_report_path_missing",
      ]),
    );
    expect(report.authority).toBe("non_canonical_creator_operator_pipeline");
    expect(report.canonicalAuthority).toBe(false);
    expect(report.marketplaceAuthority).toBe(false);
  });

  it("runs Phase 17 creator operator pipeline with local Ed25519 manifest signature", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase17-creator-operator-pipeline-sign-"));
    try {
      const { privateKey, publicKey } = generateKeyPairSync("ed25519");
      const privateKeyPath = join(tempDir, "creator-test-private.pem");
      const publicKeyPath = join(tempDir, "creator-test-public.pem");
      const manifest = {
        schema_version: "phase17_20260521",
        modules: [
          {
            module_id: "dev-private-test-map",
            module_type: "map",
            content_hash: "sha256:" + "9".repeat(64),
          },
          {
            module_id: "dev-private-test-quest",
            module_type: "quest",
            content_hash: "sha256:" + "a".repeat(64),
          },
        ],
      };
      const assetManifest = {
        schema_version: "phase17_20260521",
        assets: [
          { assetId: "dev-map-tiles", contentHash: "sha256:" + "1".repeat(64), licenseStatus: "original" },
          { assetId: "dev-quest-copy", contentHash: "sha256:" + "2".repeat(64), licenseStatus: "licensed" },
        ],
      };
      const contentPack = {
        ...(JSON.parse(readFileSync(PHASE17_EDITOR_CONTENT_PACK_PATH, "utf8")) as Phase17EditorContentPack),
        canon_status: "local",
        manifest_hash: "sha256:" + "0".repeat(64),
        asset_manifest_hash: "sha256:" + "0".repeat(64),
      };
      const validationReport = {
        ...JSON.parse(readFileSync(PHASE17_CONTENT_VALIDATION_REPORT_PATH, "utf8")),
        content_pack_id: contentPack.content_pack_id,
        can_submit_proposal: true,
        findings: [
          {
            severity: "info",
            code: "LOCAL_CONTENT_NON_CANONICAL",
            message: "Content may be reviewed but cannot activate canon directly.",
          },
        ],
      };
      await writeFile(privateKeyPath, privateKey.export({ type: "pkcs8", format: "pem" }), "utf8");
      await writeFile(publicKeyPath, publicKey.export({ type: "spki", format: "pem" }), "utf8");

      const contentPackPath = join(tempDir, "pack.json");
      const manifestPath = join(tempDir, "manifest.json");
      const assetManifestPath = join(tempDir, "asset-manifest.json");
      const validationReportPath = join(tempDir, "validation-report.json");
      const pipelineOutPath = join(tempDir, "creator-operator-report.json");
      const contentReportOutPath = join(tempDir, "creator-content-report.json");
      const creatorManifestOutPath = join(tempDir, "creator-manifest-signed.json");
      const signatureOutPath = join(tempDir, "creator-signature.sig");
      await writeFile(contentPackPath, JSON.stringify(contentPack), "utf8");
      await writeFile(manifestPath, JSON.stringify(manifest), "utf8");
      await writeFile(assetManifestPath, JSON.stringify(assetManifest), "utf8");
      await writeFile(validationReportPath, JSON.stringify(validationReport), "utf8");

      const report = await runPhase17CreatorOperatorPipelineCli(
        [
          "--content-pack",
          contentPackPath,
          "--manifest",
          manifestPath,
          "--asset-manifest",
          assetManifestPath,
          "--validation-report",
          validationReportPath,
          "--sign-manifest",
          "--private-key-pem",
          privateKeyPath,
          "--public-key-pem",
          publicKeyPath,
          "--asset-import-fixture",
          PHASE17_ASSET_IMPORT_FIXTURE_PATH,
          "--content-report-out",
          contentReportOutPath,
          "--creator-manifest-out",
          creatorManifestOutPath,
          "--signature-out",
          signatureOutPath,
          "--out",
          pipelineOutPath,
          "--pretty",
        ],
        { stdout: () => undefined, stderr: () => undefined },
      );

      expect(report).toMatchObject({
        schemaVersion: "phase17.creator_operator_pipeline.v1",
        authority: "non_canonical_creator_operator_pipeline",
        status: "ready_for_operator_review",
        canonicalAuthority: false,
        settlementAuthority: false,
        activationAuthority: false,
        marketplaceAuthority: false,
        blockers: [],
      });
      expect(report.manifestSignature?.status).toBe("signed");
      expect(report.manifestSignature?.verificationPassed).toBe(true);
      expect(report.outputs.creatorManifestPath).toBe(creatorManifestOutPath);
      expect(report.outputs.signaturePath).toBe(signatureOutPath);
      expect(report.checks).toContain("creator_operator_pipeline_manifest_signature_stage_executed");
      expect(report.checks).toContain("creator_operator_pipeline_manifest_signature_ready");
      expect(report.manifestSignature?.privateKeyPathRedacted).toBe("<external-key:creator-test-private.pem>");
      expect(report.manifestSignature?.publicKeyPathRedacted).toBe("<external-key:creator-test-public.pem>");
      expect((await readFile(signatureOutPath, "utf8")).trim()).toBe(report.manifestSignature?.signatureArtifact?.signatureBase64);
      expect(await readFile(creatorManifestOutPath, "utf8")).toContain("phase17.creator_manifest_signature.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("validates Phase 21 schema fixture matrix with Ajv 2020", async () => {
    const report = await buildPhase21SchemaFixtureMatrixReport();

    expect(report).toMatchObject({
      schemaVersion: "phase21.schema_fixture_matrix.v1",
      authority: "non_canonical_repo_json_schema_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      pairCount: PHASE21_SCHEMA_FIXTURE_PAIRS.length,
      blockedCount: 0,
      schemaInventoryCount: PHASE21_SCHEMA_FIXTURE_PAIRS.length,
      uncoveredSchemaPaths: [],
    });
    expect(report.phasesCovered).toEqual(["06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18"]);
    expect(report.checks).toContain("repo_json_schema_validation_uses_ajv_2020");
    expect(report.checks).toContain("all_schema_fixture_pairs_valid");
    expect(report.checks).toContain("required_schema_fixture_phases_covered");
    expect(report.checks).toContain("all_content_schemas_have_fixture_pairs");
    expect(report.cases.every((entry) => entry.schemaHash?.match(/^sha256:[a-f0-9]{64}$/))).toBe(true);
    expect(report.cases.every((entry) => entry.fixtureHash?.match(/^sha256:[a-f0-9]{64}$/))).toBe(true);
    expect(report.externalEvidenceRequired).toContain("deployed_validator_schema_enforcement_required_for_live_services");
  });

  it("blocks Phase 21 schema fixture matrix when fixtures drift from schema", async () => {
    const report = await buildPhase21SchemaFixtureMatrixReport({
      pairs: [
        {
          schemaPath: "content/schemas/network_command_phase15_20260521.schema.json",
          fixturePath: "content/network-fixtures/dev_network_command_phase15_20260521.json",
          phase: "15",
        },
      ],
      readText: async (path) => {
        const text = await readFile(path, "utf8");
        if (path.endsWith("dev_network_command_phase15_20260521.json")) {
          const fixture = JSON.parse(text) as Record<string, unknown>;
          delete fixture.command_signature;
          return JSON.stringify(fixture);
        }
        return text;
      },
    });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("schema_fixture_pair_blocked:content/network-fixtures/dev_network_command_phase15_20260521.json");
    expect(report.cases[0]?.validationErrors.join("\n")).toContain("required");
    expect(report.cases[0]?.status).toBe("blocked");
    expect(report.settlementAuthority).toBe(false);
  });

  it("blocks Phase 21 schema fixture matrix when a content schema lacks fixture coverage", async () => {
    const report = await buildPhase21SchemaFixtureMatrixReport({
      schemaPaths: [
        ...PHASE21_SCHEMA_FIXTURE_PAIRS.map((pair) => pair.schemaPath),
        "content/schemas/uncovered_future_phase.schema.json",
      ],
    });

    expect(report.status).toBe("blocked");
    expect(report.uncoveredSchemaPaths).toEqual(["content/schemas/uncovered_future_phase.schema.json"]);
    expect(report.blockers).toContain("schema_fixture_schema_uncovered:content/schemas/uncovered_future_phase.schema.json");
    expect(report.checks).not.toContain("all_content_schemas_have_fixture_pairs");
    expect(report.canonicalAuthority).toBe(false);
  });

  it("runs the Phase 21 schema fixture matrix CLI", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-schema-fixture-matrix-"));
    const outputPath = join(tempDir, "schema-fixture-report.json");
    try {
      const stdout: string[] = [];
      const stderr: string[] = [];
      const report = await runPhase21SchemaFixtureMatrixCli(["--out", outputPath, "--pretty"], {
        readText: (path) => readFile(path, "utf8"),
        writeText: (path, text) => writeFile(path, text, "utf8"),
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
      });
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("passed");
      expect(persisted).toContain("phase21.schema_fixture_matrix.v1");
      expect(persisted).toContain("non_canonical_repo_json_schema_validator");
      expect(stdout).toEqual([]);
      expect(stderr).toEqual([]);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("serves Phase 08 verified canon sync through a non-canonical API endpoint", async () => {
    const harness = new Phase08IndexerSyncHarness([buildPhase08DevCanonRegisteredEvent()]);
    await expect(harness.ingestRange(100, 100)).resolves.toBe(1);
    const endpoint = new Phase08VerifiedCanonSyncEndpoint(harness.api);

    const httpResponse = endpoint.handle({
      method: "POST",
      path: PHASE08_VERIFIED_CANON_SYNC_PATH,
      body: JSON.stringify({
        clientVersion: "phase08-dev-client",
        schemaVersion: "phase08.sync.v1",
        localCanonVersion: "phase08-empty",
        chainId: 84532,
      }),
    });

    expect(endpoint.isCanonicalAuthority()).toBe(false);
    expect(httpResponse.statusCode).toBe(200);
    expect(httpResponse.headers).toMatchObject({
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-phase08-authority": "non_canonical_indexer_api",
      "x-canonical-authority": "false",
    });
    expect("response" in httpResponse.body ? httpResponse.body.response.ok : false).toBe(true);
    expect("response" in httpResponse.body ? httpResponse.body.response.diff?.changedRecords : []).toHaveLength(1);
    expect(
      "response" in httpResponse.body ? httpResponse.body.response.diff?.changedRecords[0]?.manifestHash : undefined,
    ).toMatch(/^sha256:/);
    expect("response" in httpResponse.body ? httpResponse.body.response.diff?.repairRequired : true).toBe(false);
  });

  it("rejects invalid Phase 08 verified canon sync endpoint requests before reading cache", () => {
    const harness = new Phase08IndexerSyncHarness([]);
    const endpoint = new Phase08VerifiedCanonSyncEndpoint(harness.api);

    expect(
      endpoint.handle({
        method: "GET",
        path: PHASE08_VERIFIED_CANON_SYNC_PATH,
        body: {},
      }),
    ).toMatchObject({
      statusCode: 405,
      body: {
        authority: "non_canonical_indexer_api",
        ok: false,
        errors: ["phase08_verified_canon_sync_requires_post"],
      },
    });

    expect(
      endpoint.handle({
        method: "POST",
        path: PHASE08_VERIFIED_CANON_SYNC_PATH,
        body: { schemaVersion: "phase08.sync.v1", chainId: 0 },
      }),
    ).toMatchObject({
      statusCode: 400,
      body: {
        authority: "non_canonical_indexer_api",
        ok: false,
        errors: ["clientVersion is required", "chainId must be a positive integer"],
      },
    });
    expect(harness.store.getCursor()).toBeUndefined();
  });

  it("serves Phase 09 GUI manifest status through a non-canonical indexer endpoint", async () => {
    const endpoint = new Phase09GuiManifestStatusEndpoint(
      new Phase09InMemoryGuiManifestStatusProvider([buildPhase09GuiManifestMetadata()]),
    );

    const response = await endpoint.handle({
      method: "POST",
      path: PHASE09_GUI_MANIFEST_STATUS_PATH,
      body: {
        manifestId: "phase09_gui_dev_manifest",
        manifestKind: "gui",
        clientVersion: "0.0.1-phase09",
      },
    });

    expect(endpoint.isCanonicalAuthority()).toBe(false);
    expect(response.statusCode).toBe(200);
    expect(response.headers).toMatchObject({
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-phase09-authority": "non_canonical_gui_manifest_status_api",
      "x-canonical-authority": "false",
    });
    expect(response.body).toMatchObject({
      schemaVersion: "phase09.gui_manifest_status.v1",
      authority: "non_canonical_gui_manifest_status_api",
      canonicalAuthority: false,
      settlementAuthority: false,
      ok: true,
      blockers: [],
    });
    expect("manifests" in response.body ? response.body.manifests : []).toEqual([
      expect.objectContaining({
        manifestId: "phase09_gui_dev_manifest",
        manifestKind: "gui",
        manifestVersion: "phase09-20260521",
        minimumClientVersion: "0.0.1-phase09",
        approvedStatus: "draft",
        packageHash: "sha256:" + "3".repeat(64),
        trustedRecordStatus: "verified_local_fixture",
        trustRootId: "local_non_production_test_root",
        localFixture: true,
        canonicalAuthority: false,
        settlementAuthority: false,
      }),
    ]);
    expect("statusHash" in response.body ? response.body.statusHash : "").toMatch(/^sha256:/);
    expect(JSON.stringify(response.body)).toContain("gui_manifest_status_is_indexer_metadata_not_canonical_authority");
  });

  it("rejects non-GUI manifest status requests before provider lookup", async () => {
    const endpoint = new Phase09GuiManifestStatusEndpoint(new Phase09InMemoryGuiManifestStatusProvider([]));

    const response = await endpoint.handle({
      method: "POST",
      path: PHASE09_GUI_MANIFEST_STATUS_PATH,
      body: { manifestKind: "visual" },
    });

    expect(response).toMatchObject({
      statusCode: 400,
      body: {
        authority: "non_canonical_gui_manifest_status_api",
        endpoint: PHASE09_GUI_MANIFEST_STATUS_PATH,
        ok: false,
        errors: ["phase09_gui_manifest_status_only_supports_gui_kind"],
      },
    });
  });

  it("profiles Phase 08 verified canon sync query latency as non-canonical telemetry", async () => {
    const harness = new Phase08IndexerSyncHarness([buildPhase08DevCanonRegisteredEvent()]);
    await expect(harness.ingestRange(100, 100)).resolves.toBe(1);
    const endpoint = new Phase08VerifiedCanonSyncEndpoint(harness.api);
    const probe = new Phase08IndexerQueryLatencyProbe({
      endpoint,
      request: {
        method: "POST",
        path: PHASE08_VERIFIED_CANON_SYNC_PATH,
        body: {
          clientVersion: "phase08-dev-client",
          schemaVersion: "phase08.sync.v1",
          localCanonVersion: "phase08-empty",
          chainId: 84532,
        },
      },
      warnAfterMs: 50,
      failAfterMs: 100,
      now: steppedClock([1_000, 1_018]),
    });

    const report = await probe.run();

    expect(probe.isCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase08.indexer.query_latency.v1",
      authority: "non_canonical_indexer_query_latency_probe",
      status: "passed",
      queryPath: PHASE08_VERIFIED_CANON_SYNC_PATH,
      latencyMs: 18,
      statusCode: 200,
      checks: [
        "indexer_query_endpoint_responded",
        "indexer_query_status_ok",
        "indexer_query_latency_within_budget",
      ],
      warnings: [],
      blockers: [],
    });
    expect(report.telemetry).toMatchObject({
      classification: "PHASE08_INDEXER_QUERY_LATENCY",
      severity: "info",
      context: {
        authority: "non_canonical_indexer_query_latency_probe",
        query_path: PHASE08_VERIFIED_CANON_SYNC_PATH,
        latency_ms: 18,
      },
    });
    expect(acceptTelemetryReport(report.telemetry).accepted).toBe(true);
  });

  it("flags slow or failing Phase 08 indexer queries for deployed monitoring", async () => {
    const harness = new Phase08IndexerSyncHarness([]);
    const endpoint = new Phase08VerifiedCanonSyncEndpoint(harness.api);
    const slowProbe = new Phase08IndexerQueryLatencyProbe({
      endpoint,
      request: {
        method: "POST",
        path: PHASE08_VERIFIED_CANON_SYNC_PATH,
        body: {
          clientVersion: "phase08-dev-client",
          schemaVersion: "phase08.sync.v1",
          localCanonVersion: "phase08-empty",
          chainId: 84532,
        },
      },
      warnAfterMs: 50,
      failAfterMs: 100,
      now: steppedClock([2_000, 2_080]),
    });
    const failingProbe = new Phase08IndexerQueryLatencyProbe({
      endpoint,
      request: {
        method: "GET",
        path: PHASE08_VERIFIED_CANON_SYNC_PATH,
      },
      warnAfterMs: 50,
      failAfterMs: 100,
      now: steppedClock([3_000, 3_010]),
    });

    const slowReport = await slowProbe.run();
    const failingReport = await failingProbe.run();

    expect(slowReport.status).toBe("degraded");
    expect(slowReport.warnings).toEqual(["indexer_query_latency_warn_threshold_exceeded"]);
    expect(slowReport.telemetry.severity).toBe("warning");
    expect(acceptTelemetryReport(slowReport.telemetry).accepted).toBe(true);

    expect(failingReport.status).toBe("failed");
    expect(failingReport.statusCode).toBe(405);
    expect(failingReport.blockers).toEqual(["indexer_query_status_not_ok"]);
    expect(failingReport.telemetry.severity).toBe("error");
    expect(acceptTelemetryReport(failingReport.telemetry).accepted).toBe(true);
  });

  it("routes Phase 08 indexer alerts without granting settlement authority", async () => {
    const healthTelemetry = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      readiness: {
        productionRpcConfigured: false,
        productionDatabaseConfigured: false,
        deployedServiceConfigured: false,
        alertingConfigured: true,
      },
      records: [],
    }).telemetry;
    const harness = new Phase08IndexerSyncHarness([]);
    const latencyTelemetry = (
      await new Phase08IndexerQueryLatencyProbe({
        endpoint: new Phase08VerifiedCanonSyncEndpoint(harness.api),
        request: {
          method: "POST",
          path: PHASE08_VERIFIED_CANON_SYNC_PATH,
          body: {
            clientVersion: "phase08-dev-client",
            schemaVersion: "phase08.sync.v1",
            localCanonVersion: "phase08-empty",
            chainId: 84532,
          },
        },
        warnAfterMs: 50,
        failAfterMs: 100,
        now: steppedClock([4_000, 4_075]),
      }).run()
    ).telemetry;

    const result = routePhase08IndexerAlerts({
      alertingConfigured: true,
      routes: [
        { routeId: "indexer-ops", minimumSeverity: "warning", enabled: true },
        { routeId: "critical-page", minimumSeverity: "critical", enabled: true },
      ],
      telemetryReports: [healthTelemetry, latencyTelemetry],
    });

    expect(isPhase08IndexerAlertRouterCanonicalAuthority()).toBe(false);
    expect(result.status).toBe("ready");
    expect(result.checks).toEqual([
      "alerting_configured",
      "alert_route_configured",
      "phase08_indexer_telemetry_validated",
    ]);
    expect(result.blockers).toEqual([]);
    expect(result.droppedReportCount).toBe(0);
    expect(result.routedAlerts.map((alert) => [alert.routeId, alert.classification, alert.severity])).toEqual([
      ["indexer-ops", "PHASE08_INDEXER_HEALTH", "error"],
      ["indexer-ops", "PHASE08_INDEXER_QUERY_LATENCY", "warning"],
    ]);
    expect(result.routedAlerts.every((alert) => alert.settlementAuthority === false)).toBe(true);
    expect(result.routedAlerts[0]?.contextSummary).toMatchObject({
      status: "blocked",
      blockerCount: 4,
    });
    expect(JSON.stringify(result)).not.toContain("private_key");
  });

  it("blocks Phase 08 alert routing when routes are missing and rejects unsafe telemetry", () => {
    const result = routePhase08IndexerAlerts({
      alertingConfigured: false,
      routes: [],
      telemetryReports: [
        {
          schema_version: "phase18_20260521",
          classification: "PHASE08_INDEXER_HEALTH",
          severity: "error",
          message: "private_key marker must be rejected",
          context: { authority: "non_canonical_indexer_observability" },
        },
        {
          schema_version: "phase18_20260521",
          classification: "UNRELATED_TELEMETRY",
          severity: "warning",
          message: "not an indexer alert",
          context: {},
        },
      ],
    });

    expect(result).toMatchObject({
      schemaVersion: "phase08.indexer.alert_routing.v1",
      authority: "non_canonical_indexer_alert_router",
      status: "blocked",
      blockers: ["alerting_not_configured", "alert_route_not_configured"],
      routedAlerts: [],
      droppedReportCount: 2,
    });
    expect(result.warnings).toEqual([
      "telemetry_report_rejected_by_privacy_gate:PHASE08_INDEXER_HEALTH",
      "unsupported_telemetry_classification:UNRELATED_TELEMETRY",
    ]);
  });

  it("monitors live indexer health and sync endpoints through a redacted operator report", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 188,
        lastProcessedBlock: 200,
        lastProcessedLogIndex: 2,
      },
      currentHeadBlock: 205,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "monitor-region", status: "ACTIVE", blockNumber: 200 })],
    });
    const calls: Phase21IndexerMonitorHttpRequest[] = [];
    const expectedTitleId = "0x" + "9".repeat(64);
    const expectedTitleOwner = "0x0000000000000000000000000000000000000009";
    const expectedSettlementId = "0x" + "7".repeat(64);
    const expectedEconomyAccount = "0x0000000000000000000000000000000000000007";
    const expectedEconomyAssetId = "0x" + "8".repeat(64);
    const expectedGovernance = buildReadyPhase13GovernanceIndexerDiff();
    const expectedGovernanceProposalId = expectedGovernance.changedProposals[0].proposalId;
    const expectedGovernanceVoter = expectedGovernance.changedVotes[0].vote.voter;
    const report = await buildPhase21IndexerMonitorReport(
      {
        baseUrl: "https://indexer:secret-token@indexer.example/frontier/",
        settlementValidatorBaseUrl: "https://validator:validator-secret@validator.example/ops/",
        chainId: 84532,
        warnAfterMs: 50,
        failAfterMs: 100,
        alertRouteId: "indexer-ops",
        alertMinimumSeverity: "info",
        expectedTitleId,
        expectedTitleOwner,
        expectedSettlementId,
        expectedEconomyAccount,
        expectedEconomyAssetId,
        expectedEconomyBalance: "105",
        expectedGovernanceProposalId,
        expectedGovernanceVoter,
      },
      {
        now: steppedClock([
          1_000, 1_040, 2_000, 2_045, 3_000, 3_042, 4_000, 4_043, 5_000, 5_044, 6_000, 6_045, 7_000, 7_046,
        ]),
        requestJson: async (request) => {
          calls.push(request);
          return monitorResponseForRequest(request, healthReport.telemetry);
        },
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.indexer_monitor.v1",
      authority: "non_canonical_indexer_monitor",
      canonicalAuthority: false,
      status: "passed",
      targetBaseUrlRedacted: "https://<redacted>@indexer.example/frontier",
      settlementValidatorBaseUrlRedacted: "https://<redacted>@validator.example/ops",
      routedAlertCount: 9,
    });
    expect(report.health).toMatchObject({
      endpoint: PHASE08_INDEXER_HEALTH_PATH,
      statusCode: 200,
      readyForTraffic: true,
      healthStatus: "healthy",
      telemetryAccepted: true,
    });
    expect(report.phase08CanonSyncLatency?.status).toBe("passed");
    expect(report.phase21SettlementSyncLatency?.status).toBe("passed");
    expect(report.phase21EconomyBalanceLatency?.status).toBe("passed");
    expect(report.phase21TitleGetLatency?.status).toBe("passed");
    expect(report.phase21TitlesByOwnerLatency?.status).toBe("passed");
    expect(report.phase13GovernanceSyncLatency?.status).toBe("passed");
    expect(report.phase13GovernanceProposalLatency?.status).toBe("passed");
    expect(report.phase13GovernanceVotesLatency?.status).toBe("passed");
    expect(report.expectedTitleData).toMatchObject({
      titleId: expectedTitleId,
      owner: expectedTitleOwner,
      getFound: true,
      ownerFound: true,
    });
    expect(report.expectedSettlementData).toMatchObject({
      settlementId: expectedSettlementId,
      found: true,
    });
    expect(report.expectedEconomyData).toMatchObject({
      account: expectedEconomyAccount,
      assetId: expectedEconomyAssetId,
      expectedBalance: "105",
      found: true,
    });
    expect(report.checks).toContain("phase21_expected_title_mirror_visible");
    expect(report.checks).toContain("phase21_expected_title_owner_mirror_visible");
    expect(report.warnings).toContain("phase21_expected_title_mirror_is_monitor_probe_not_canonical");
    expect(report.checks).toContain("phase21_expected_settlement_mirror_visible");
    expect(report.checks).toContain("phase21_expected_economy_balance_mirror_visible");
    expect(report.warnings).toContain("phase21_expected_settlement_mirror_is_monitor_probe_not_canonical");
    expect(report.warnings).toContain("phase21_expected_economy_balance_mirror_is_monitor_probe_not_canonical");
    expect(report.expectedGovernanceData).toMatchObject({
      proposalId: expectedGovernanceProposalId,
      voter: expectedGovernanceVoter,
      proposalFound: true,
      voteFound: true,
    });
    expect(report.checks).toContain("phase13_expected_governance_proposal_mirror_visible");
    expect(report.checks).toContain("phase13_expected_governance_vote_mirror_visible");
    expect(report.warnings).toContain("phase13_expected_governance_mirror_is_monitor_probe_not_activation_or_canon");
    expect(report.settlementValidatorHealth).toMatchObject({
      endpoint: PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH,
      statusCode: 200,
      readyForTraffic: true,
      policyLoaded: true,
    });
    expect(report.alertRouting.status).toBe("ready");
    expect(report.alertRouting.routedAlerts.map((alert) => alert.contextSummary.queryPath).filter(Boolean)).toEqual(
      expect.arrayContaining([
        PHASE08_VERIFIED_CANON_SYNC_PATH,
        PHASE21_SETTLEMENT_SYNC_PATH,
        PHASE21_ECONOMY_BALANCE_PATH,
        PHASE21_TITLE_GET_PATH,
        PHASE21_TITLES_BY_OWNER_PATH,
        PHASE13_GOVERNANCE_SYNC_PATH,
        PHASE13_GOVERNANCE_PROPOSAL_PATH,
        PHASE13_GOVERNANCE_VOTES_PATH,
      ]),
    );
    expect(calls.map((call) => new URL(call.url).pathname)).toEqual(
      expect.arrayContaining([
        "/frontier/phase08/indexer/health",
        "/ops/phase21/settlement-validator/health",
        "/frontier/phase08/verified-canon/sync",
        "/frontier/phase21/settlement/sync",
        "/frontier/phase21/economy/balance",
        "/frontier/phase21/title/get",
        "/frontier/phase21/title/by-owner",
        "/frontier/phase13/governance/sync",
        "/frontier/phase13/governance/proposal",
        "/frontier/phase13/governance/votes",
      ]),
    );
    expect(calls.find((call) => new URL(call.url).pathname.endsWith(PHASE21_TITLE_GET_PATH))?.body).toMatchObject({
      titleId: expectedTitleId,
    });
    expect(calls.find((call) => new URL(call.url).pathname.endsWith(PHASE21_TITLES_BY_OWNER_PATH))?.body).toMatchObject({
      owner: expectedTitleOwner,
    });
    expect(calls.find((call) => new URL(call.url).pathname.endsWith(PHASE21_ECONOMY_BALANCE_PATH))?.body).toMatchObject({
      account: expectedEconomyAccount,
      assetId: expectedEconomyAssetId,
    });
    expect(calls.find((call) => new URL(call.url).pathname.endsWith(PHASE21_SETTLEMENT_SYNC_PATH))?.body).toMatchObject({
      chainId: 84532,
    });
    expect(calls.find((call) => new URL(call.url).pathname.endsWith(PHASE13_GOVERNANCE_PROPOSAL_PATH))?.body).toMatchObject({
      proposalId: expectedGovernanceProposalId,
    });
    expect(calls.find((call) => new URL(call.url).pathname.endsWith(PHASE13_GOVERNANCE_VOTES_PATH))?.body).toMatchObject({
      proposalId: expectedGovernanceProposalId,
    });
    expect(JSON.stringify(report)).not.toContain("secret-token");
    expect(JSON.stringify(report)).not.toContain("validator-secret");
  });

  it("uses hosted warning labels when running indexer monitor in hosted mode", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-region", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await runPhase21IndexerMonitorCli(
      [
        "--hosted",
        "--hosted-profile",
        "indexer-hosted-prod",
        "--hosted-auth-header",
        "Authorization",
        "--hosted-auth-scheme",
        "Bearer",
        "--hosted-auth-token-env",
        "INDEXER_MONITOR_TOKEN",
        "--base-url",
        "https://indexer.example/frontier/",
        "--alert-min-severity",
        "info",
        "--warn-after-ms",
        "30000",
        "--fail-after-ms",
        "60000",
        "--expect-settlement-id",
        "0x" + "7".repeat(64),
        "--expect-title-id",
        "0x" + "9".repeat(64),
        "--expect-title-owner",
        "0x0000000000000000000000000000000000000009",
      ],
      {
        requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_MONITOR_TOKEN: "monitor-token",
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );

    expect(report.status).toBe("passed");
    expect(report.hostedProfile).toBe("indexer-hosted-prod");
    expect(report.hostedAuthHeaderName).toBe("Authorization");
    expect(report.hostedAuthScheme).toBe("Bearer");
    expect(report.hostedAuthTokenConfigured).toBe(true);
    expect(report.warnings).toContain("phase21_expected_settlement_mirror_is_hosted_deployment_not_canonical");
    expect(report.warnings).toContain("phase21_expected_title_mirror_is_hosted_deployment_not_canonical");
    expect(report.warnings).toContain("phase21_expected_title_owner_mirror_is_hosted_deployment_not_canonical");
    expect(report.warnings).not.toContain("phase21_expected_settlement_mirror_is_monitor_probe_not_canonical");
    expect(report.warnings).not.toContain("phase21_expected_title_mirror_is_monitor_probe_not_canonical");
    expect(report.warnings).not.toContain("phase21_expected_title_owner_mirror_is_monitor_probe_not_canonical");
  });

  it("supports hosted auth/profile settings via environment fallbacks", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-env", status: "ACTIVE", blockNumber: 100 })],
    });

    const requests: Array<{ headers?: Record<string, string> }> = [];
    const report = await runPhase21IndexerMonitorCli(
      ["--hosted", "--base-url", "https://indexer.example/frontier/", "--expect-settlement-id", "0x" + "7".repeat(64)],
      {
        requestJson: async (request) => {
          requests.push(request);
          return monitorResponseForRequest(request, healthReport.telemetry);
        },
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_HOSTED_PROFILE: "indexer-hosted-prod",
          INDEXER_HOSTED_AUTH_HEADER_NAME: "Authorization",
          INDEXER_HOSTED_AUTH_SCHEME: "Bearer",
          INDEXER_HOSTED_AUTH_TOKEN_ENV: "INDEXER_MONITOR_TOKEN",
          INDEXER_MONITOR_TOKEN: "monitor-token",
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );

    expect(report.status).toBe("passed");
    expect(report.hostedProfile).toBe("indexer-hosted-prod");
    expect(report.hostedAuthHeaderName).toBe("Authorization");
    expect(report.hostedAuthScheme).toBe("Bearer");
    expect(report.hostedAuthTokenConfigured).toBe(true);
    expect(requests.length).toBeGreaterThan(5);
    expect(requests.every((request) => request.headers?.Authorization === "Bearer monitor-token")).toBe(true);
    expect(report.warnings).toContain("phase21_expected_settlement_mirror_is_hosted_deployment_not_canonical");
  });

  it("merges hosted profile metadata for hosted monitor auth and proof settings", async () => {
    const metadata = JSON.stringify({
      profileId: "indexer-hosted-metadata",
      hostedAuthHeaderName: "X-Monitor-Token",
      hostedAuthScheme: "Token",
      hostedAuthTokenEnv: "INDEXER_METADATA_TOKEN",
      hostedDeployProofHeader: "x-hosted-proof",
      hostedDeployProofValue: "proof-ok",
      requireHostedDeployProof: true,
    });
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-metadata", status: "ACTIVE", blockNumber: 100 })],
    });

    const requests: Array<{ headers?: Record<string, string> }> = [];
    const report = await runPhase21IndexerMonitorCli(
      [
        "--hosted",
        "--hosted-profile-metadata",
        metadata,
        "--base-url",
        "https://indexer.example/frontier/",
        "--expect-settlement-id",
        "0x" + "7".repeat(64),
      ],
      {
        requestJson: async (request) => {
          requests.push(request);
          return monitorResponseForRequest(
            request,
            healthReport.telemetry,
            {
              [PHASE08_INDEXER_HEALTH_PATH]: {
                "x-hosted-proof": "proof-ok",
              },
            },
          );
        },
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_HOSTED_PROFILE: "indexer-hosted-env",
          INDEXER_METADATA_TOKEN: "metadata-token",
          INDEXER_MONITOR_TOKEN: "wrong-token",
          INDEXER_HOSTED_PROFILE_METADATA: metadata,
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );

    expect(report.status).toBe("passed");
    expect(report.hostedProfile).toBe("indexer-hosted-metadata");
    expect(report.hostedProfileMetadataConfigured).toBe(true);
    expect(report.hostedAuthHeaderName).toBe("X-Monitor-Token");
    expect(report.hostedAuthScheme).toBe("Token");
    expect(report.hostedDeployProofRequired).toBe(true);
    expect(report.hostedDeployProofStatus).toBe("configured_matched");
    expect(requests.every((request) => request.headers?.["X-Monitor-Token"] === "Token metadata-token")).toBe(true);
  });

  it("uses hosted profile metadata to enforce deploy-proof requirements", async () => {
    const metadata = JSON.stringify({
      profileId: "indexer-hosted-metadata",
      hostedAuthHeaderName: "Authorization",
      hostedAuthScheme: "Bearer",
      hostedAuthTokenEnv: "INDEXER_MONITOR_TOKEN",
      requireHostedDeployProof: true,
    });
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-metadata-proof-required", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await runPhase21IndexerMonitorCli(
      [
        "--hosted",
        "--hosted-profile-metadata",
        metadata,
        "--base-url",
        "https://indexer.example/frontier/",
        "--expect-settlement-id",
        "0x" + "8".repeat(64),
      ],
      {
        requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_MONITOR_TOKEN: "monitor-token",
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_header_value_or_none_required");
    expect(report.hostedDeployProofRequired).toBe(true);
  });

  it("blocks hosted monitor when metadata profile id does not match explicit CLI profile", async () => {
    const metadata = JSON.stringify({
      profileId: "indexer-hosted-metadata",
      hostedAuthHeaderName: "Authorization",
      hostedAuthScheme: "Bearer",
      hostedAuthTokenEnv: "INDEXER_MONITOR_TOKEN",
      hostedDeployProofHeader: "x-hosted-proof",
      hostedDeployProofValue: "proof-ok",
    });
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-metadata-mismatch", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await runPhase21IndexerMonitorCli(
      [
        "--hosted",
        "--hosted-profile",
        "indexer-hosted-cli",
        "--hosted-profile-metadata",
        metadata,
        "--base-url",
        "https://indexer.example/frontier/",
        "--expect-settlement-id",
        "0x" + "8".repeat(64),
      ],
      {
        requestJson: async (request) => {
          return monitorResponseForRequest(
            request,
            healthReport.telemetry,
            {
              [PHASE08_INDEXER_HEALTH_PATH]: {
                "x-hosted-proof": "proof-ok",
              },
            },
          );
        },
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_MONITOR_TOKEN: "monitor-token",
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("phase21_hosted_indexer_monitor_hosted_profile_metadata_mismatch");
    expect(report.hostedProfile).toBe("indexer-hosted-metadata");
  });

  it("adds hosted auth headers to monitor probes", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-headers", status: "ACTIVE", blockNumber: 100 })],
    });

    const requests: Array<{ headers?: Record<string, string> }> = [];
    const report = await runPhase21IndexerMonitorCli(
      [
        "--hosted",
        "--hosted-profile",
        "indexer-hosted-prod",
        "--hosted-auth-header",
        "Authorization",
        "--hosted-auth-scheme",
        "Bearer",
        "--hosted-auth-token-env",
        "INDEXER_MONITOR_TOKEN",
        "--base-url",
        "https://indexer.example/frontier/",
        "--expect-settlement-id",
        "0x" + "7".repeat(64),
      ],
      {
        requestJson: async (request) => {
          requests.push(request);
          return monitorResponseForRequest(request, healthReport.telemetry);
        },
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_MONITOR_TOKEN: "header-test-token",
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );

    expect(report.status).toBe("passed");
    expect(requests.length).toBeGreaterThan(8);
    expect(requests.every((request) => request.headers?.Authorization === "Bearer header-test-token")).toBe(true);
  });

  it("validates hosted deploy-proof headers on health responses when configured", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-proof", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await runPhase21IndexerMonitorCli(
      [
        "--hosted",
        "--hosted-profile",
        "indexer-hosted-prod",
        "--hosted-auth-header",
        "Authorization",
        "--hosted-auth-scheme",
        "Bearer",
        "--hosted-auth-token-env",
        "INDEXER_MONITOR_TOKEN",
        "--hosted-deploy-proof-header",
        "x-hosted-deploy-proof",
        "--hosted-deploy-proof-value",
        "proof-ok",
        "--base-url",
        "https://indexer.example/frontier/",
        "--expect-settlement-id",
        "0x" + "7".repeat(64),
      ],
      {
        requestJson: async (request) =>
          monitorResponseForRequest(request, healthReport.telemetry, {
            [PHASE08_INDEXER_HEALTH_PATH]: {
              "x-hosted-deploy-proof": "proof-ok",
            },
          }),
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_MONITOR_TOKEN: "monitor-token",
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );

    expect(report.status).toBe("passed");
    expect(report.hostedDeployProofStatus).toBe("configured_matched");
    expect(report.hostedDeployProofMatched).toBe(true);
    expect(report.hostedDeployProofHeader).toBe("x-hosted-deploy-proof");
    expect(report.hostedDeployProofValueConfigured).toBe(true);
    expect(report.hostedDeployProofCheckedEndpoint).toBe("health");
    expect(report.checks).toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_matched");
    expect(report.blockers).not.toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_mismatch");
    expect(report.blockers).not.toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_header_missing");
  });

  it("validates hosted deploy-proof headers from a custom proof endpoint when provided", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-proof-endpoint", status: "ACTIVE", blockNumber: 100 })],
    });
    const proofEndpoint = "/phase21/indexer/deploy-proof";

    const report = await runPhase21IndexerMonitorCli(
      [
        "--hosted",
        "--hosted-profile",
        "indexer-hosted-prod",
        "--hosted-auth-header",
        "Authorization",
        "--hosted-auth-scheme",
        "Bearer",
        "--hosted-auth-token-env",
        "INDEXER_MONITOR_TOKEN",
        "--hosted-deploy-proof-header",
        "x-hosted-proof",
        "--hosted-deploy-proof-value",
        "proof-ok",
        "--hosted-deploy-proof-endpoint",
        proofEndpoint,
        "--base-url",
        "https://indexer.example/frontier/",
        "--expect-settlement-id",
        "0x" + "7".repeat(64),
      ],
      {
        requestJson: async (request) => {
          const response = monitorResponseForRequest(request, healthReport.telemetry, {
            [PHASE08_INDEXER_HEALTH_PATH]: {
              "x-hosted-proof": "wrong-proof",
            },
            [proofEndpoint]: {
              "x-hosted-proof": "proof-ok",
            },
          });
          if (process.env.MONITOR_PROOF_TRACE === "1") {
            console.log("MONITOR_PROOF_TRACE monitorResponseForRequestObject", JSON.stringify(response.headers));
          }
          return response;
        },
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_MONITOR_TOKEN: "monitor-token",
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );
    if (process.env.MONITOR_EVIDENCE_DEBUG === "1") {
      console.log(
        JSON.stringify(
          {
            hostedDeployProofStatus: report.hostedDeployProofStatus,
            hostedDeployProofMatched: report.hostedDeployProofMatched,
            blockers: report.blockers,
            warnings: report.warnings,
          },
          null,
          2,
        ),
      );
    }

    expect(report.status).toBe("passed");
    expect(report.hostedDeployProofStatus).toBe("configured_matched");
    expect(report.hostedDeployProofMatched).toBe(true);
    expect(report.hostedDeployProofCheckedEndpoint).toBe(proofEndpoint);
    expect(report.hostedDeployProofEndpoint).toBe(proofEndpoint);
    expect(report.checks).toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_matched");
    expect(report.blockers).not.toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_mismatch");
  });

  it("fails hosted deploy-proof matching when the configured custom proof endpoint mismatches", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-proof-endpoint-mismatch", status: "ACTIVE", blockNumber: 100 })],
    });
    const proofEndpoint = "/phase21/indexer/deploy-proof";

    const report = await runPhase21IndexerMonitorCli(
      [
        "--hosted",
        "--hosted-profile",
        "indexer-hosted-prod",
        "--hosted-auth-header",
        "Authorization",
        "--hosted-auth-scheme",
        "Bearer",
        "--hosted-auth-token-env",
        "INDEXER_MONITOR_TOKEN",
        "--hosted-deploy-proof-header",
        "x-hosted-proof",
        "--hosted-deploy-proof-value",
        "proof-ok",
        "--hosted-deploy-proof-endpoint",
        proofEndpoint,
        "--base-url",
        "https://indexer.example/frontier/",
        "--expect-settlement-id",
        "0x" + "7".repeat(64),
      ],
      {
        requestJson: async (request) =>
          monitorResponseForRequest(request, healthReport.telemetry, {
            [PHASE08_INDEXER_HEALTH_PATH]: {
              "x-hosted-proof": "proof-ok",
            },
            [proofEndpoint]: {
              "x-hosted-proof": "wrong-proof",
            },
          }),
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_MONITOR_TOKEN: "monitor-token",
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );
    if (process.env.MONITOR_EVIDENCE_DEBUG === "1") {
      console.log(
        JSON.stringify(
          {
            hostedDeployProofStatus: report.hostedDeployProofStatus,
            hostedDeployProofMatched: report.hostedDeployProofMatched,
            blockers: report.blockers,
            warnings: report.warnings,
          },
          null,
          2,
        ),
      );
    }

    expect(report.status).toBe("failed");
    expect(report.hostedDeployProofStatus).toBe("configured_mismatch");
    expect(report.hostedDeployProofMatched).toBe(false);
    expect(report.hostedDeployProofCheckedEndpoint).toBe(proofEndpoint);
    expect(report.blockers).toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_mismatch");
  });

  it("reports hosted deploy-proof mismatch when configured response header value does not match", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-proof-mismatch", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await runPhase21IndexerMonitorCli(
      [
        "--hosted",
        "--hosted-profile",
        "indexer-hosted-prod",
        "--hosted-auth-header",
        "Authorization",
        "--hosted-auth-scheme",
        "Bearer",
        "--hosted-auth-token-env",
        "INDEXER_MONITOR_TOKEN",
        "--hosted-deploy-proof-header",
        "x-hosted-deploy-proof",
        "--hosted-deploy-proof-value",
        "proof-ok",
        "--base-url",
        "https://indexer.example/frontier/",
        "--expect-settlement-id",
        "0x" + "7".repeat(64),
      ],
      {
        requestJson: async (request) =>
          monitorResponseForRequest(request, healthReport.telemetry, {
            [PHASE08_INDEXER_HEALTH_PATH]: {
              "x-hosted-deploy-proof": "proof-wrong",
            },
          }),
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_MONITOR_TOKEN: "monitor-token",
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );

    expect(report.status).toBe("failed");
    expect(report.hostedDeployProofStatus).toBe("configured_mismatch");
    expect(report.hostedDeployProofMatched).toBe(false);
    expect(report.checks).toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_configured");
    expect(report.blockers).toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_mismatch");
    expect(report.warnings).toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_value_mismatch");
  });

  it("requires both hosted deploy-proof header and value when either is configured", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-proof-required", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await runPhase21IndexerMonitorCli(
      [
        "--hosted",
        "--hosted-profile",
        "indexer-hosted-prod",
        "--hosted-auth-header",
        "Authorization",
        "--hosted-auth-scheme",
        "Bearer",
        "--hosted-auth-token-env",
        "INDEXER_MONITOR_TOKEN",
        "--hosted-deploy-proof-header",
        "x-hosted-deploy-proof",
        "--base-url",
        "https://indexer.example/frontier/",
      ],
      {
        requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
        env: {
          INDEXER_BASE_URL: "https://indexer.example/frontier/",
          INDEXER_MONITOR_TOKEN: "monitor-token",
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        now: steppedClock([3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015]),
      },
    );

    expect(report.blockers).toContain("phase21_hosted_indexer_monitor_hosted_deploy_proof_header_value_or_none_required");
    expect(report.hostedDeployProofStatus).toBe("not_configured");
  });

  it("validates hosted indexer endpoint posture for public HTTPS URLs", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-posture", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await buildPhase21IndexerMonitorReport(
      {
        baseUrl: "http://localhost:8080",
        chainId: 84532,
        hosted: true,
        hostedProfile: "indexer-hosted-prod",
        hostedAuthHeaderName: "Authorization",
        hostedAuthScheme: "Bearer",
        hostedAuthTokenEnv: "INDEXER_MONITOR_TOKEN",
        hostedAuthToken: "monitor-token",
        hostedDeployProofHeader: "x-hosted-deploy-proof",
        hostedDeployProofValue: "proof-ok",
        expectedSettlementId: "0x" + "7".repeat(64),
        warnAfterMs: 50,
        failAfterMs: 100,
        alertRouteId: "indexer-ops",
        alertMinimumSeverity: "warning",
      },
      {
        requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
        now: steppedClock([1_000, 1_010, 2_000, 2_011, 3_000, 3_012, 4_000, 4_013, 5_000, 5_014, 6_000, 6_015]),
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("phase21_hosted_indexer_base_url_must_be_https");
    expect(report.blockers).toContain("phase21_hosted_indexer_base_url_must_be_public_not_local_or_private");
  });

  it("validates hosted settlement-validator endpoint posture for public HTTPS URLs", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-validator-posture", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await buildPhase21IndexerMonitorReport(
      {
        baseUrl: "https://indexer.example",
        settlementValidatorBaseUrl: "http://localhost:9000",
        chainId: 84532,
        hosted: true,
        hostedProfile: "indexer-hosted-prod",
        hostedAuthHeaderName: "Authorization",
        hostedAuthScheme: "Bearer",
        hostedAuthTokenEnv: "INDEXER_MONITOR_TOKEN",
        hostedAuthToken: "monitor-token",
        warnAfterMs: 50,
        failAfterMs: 100,
        alertRouteId: "indexer-ops",
        alertMinimumSeverity: "warning",
      },
      {
        now: steppedClock([1_000, 1_010, 2_000, 2_011, 3_000, 3_012, 4_000, 4_013, 5_000, 5_014, 6_000, 6_015]),
        requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("phase21_hosted_settlement_validator_base_url_must_be_https");
    expect(report.blockers).toContain("phase21_hosted_settlement_validator_base_url_must_be_public_not_local_or_private");
  });

  it("validates hosted deploy-proof endpoint posture for absolute URLs", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-proof-endpoint-posture", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await buildPhase21IndexerMonitorReport(
      {
        baseUrl: "https://indexer.example",
        chainId: 84532,
        hosted: true,
        hostedProfile: "indexer-hosted-prod",
        hostedAuthHeaderName: "Authorization",
        hostedAuthScheme: "Bearer",
        hostedAuthTokenEnv: "INDEXER_MONITOR_TOKEN",
        hostedAuthToken: "monitor-token",
        hostedDeployProofHeader: "x-hosted-proof",
        hostedDeployProofValue: "proof-ok",
        hostedDeployProofEndpoint: "http://127.0.0.1:8080/health",
        expectedSettlementId: "0x" + "7".repeat(64),
        warnAfterMs: 50,
        failAfterMs: 100,
        alertRouteId: "indexer-ops",
        alertMinimumSeverity: "warning",
      },
      {
        now: steppedClock([1_000, 1_010, 2_000, 2_011, 3_000, 3_012, 4_000, 4_013, 5_000, 5_014, 6_000, 6_015]),
        requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("phase21_hosted_deploy_proof_endpoint_must_be_https");
    expect(report.blockers).toContain("phase21_hosted_deploy_proof_endpoint_must_be_public_not_local_or_private");
  });

  it("requires at least one expected-data probe when hosted mode is enabled", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-no-probes", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await buildPhase21IndexerMonitorReport(
      {
        baseUrl: "https://indexer.example/frontier/",
        chainId: 84532,
        hosted: true,
        hostedProfile: "indexer-hosted-prod",
        hostedAuthHeaderName: "Authorization",
        hostedAuthScheme: "Bearer",
        hostedAuthTokenEnv: "INDEXER_MONITOR_TOKEN",
        hostedAuthToken: "monitor-token",
        warnAfterMs: 50,
        failAfterMs: 100,
        alertRouteId: "indexer-ops",
        alertMinimumSeverity: "warning",
      },
      {
        now: steppedClock([1_000, 1_010, 2_000, 2_011, 3_000, 3_012, 4_000, 4_013, 5_000, 5_014]),
        requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("phase21_hosted_indexer_monitor_expected_probe_required");
    expect(report.checks).toContain("phase21_hosted_indexer_monitor_expected_probe_not_configured");
    expect(report.expectedSettlementData).toBeUndefined();
    expect(report.expectedEconomyData).toBeUndefined();
    expect(report.expectedTitleData).toBeUndefined();
    expect(report.expectedGovernanceData).toBeUndefined();
    expect(report.checks).toContain("phase21_settlement_expected_data_optional_not_configured");
    expect(report.checks).toContain("phase21_economy_expected_data_optional_not_configured");
    expect(report.checks).toContain("phase21_title_expected_data_optional_not_configured");
    expect(report.checks).toContain("phase13_governance_expected_data_optional_not_configured");
    expect(report.warnings).not.toContain("phase21_expected_settlement_mirror_is_hosted_deployment_not_canonical");
    expect(report.warnings).not.toContain("phase21_expected_economy_balance_mirror_is_hosted_deployment_not_canonical");
    expect(report.warnings).not.toContain("phase21_expected_title_mirror_is_hosted_deployment_not_canonical");
    expect(report.warnings).not.toContain("phase13_expected_governance_mirror_is_hosted_deployment_not_activation_or_canon");
  });

  it("requires hosted profile and token settings when hosted mode is requested", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-profile-missing", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await buildPhase21IndexerMonitorReport(
      {
        baseUrl: "https://indexer.example",
        chainId: 84532,
        hosted: true,
        warnAfterMs: 50,
        failAfterMs: 100,
        alertRouteId: "indexer-ops",
        alertMinimumSeverity: "warning",
        hostedAuthHeaderName: "Authorization",
        hostedAuthScheme: "Bearer",
        hostedAuthTokenEnv: "INDEXER_MONITOR_TOKEN",
        hostedAuthToken: "monitor-token",
      },
      {
        now: () => 0,
        requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
      },
    );

    expect(report.blockers).toContain("phase21_hosted_indexer_monitor_hosted_profile_missing");
    expect(report.blockers).not.toContain("phase21_hosted_indexer_monitor_hosted_profile_configured");
    expect(report.blockers).not.toContain("phase21_hosted_indexer_monitor_auth_token_env_missing");
    expect(report.blockers).not.toContain("phase21_hosted_indexer_monitor_auth_token_missing");
    expect(report.checks).toContain("phase21_hosted_indexer_monitor_auth_header_name_configured");
    expect(report.checks).toContain("phase21_hosted_indexer_monitor_auth_token_env_configured");
    expect(report.checks).toContain("phase21_hosted_indexer_monitor_auth_token_configured");
  });

  it("requires hosted token environment value when hosted auth env variable is configured", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-token-missing-value", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await buildPhase21IndexerMonitorReport(
      {
        baseUrl: "https://indexer.example",
        chainId: 84532,
        hosted: true,
        hostedProfile: "indexer-hosted-prod",
        hostedAuthHeaderName: "Authorization",
        hostedAuthScheme: "Bearer",
        hostedAuthTokenEnv: "INDEXER_MONITOR_TOKEN",
        hostedAuthToken: undefined,
        warnAfterMs: 50,
        failAfterMs: 100,
        alertRouteId: "indexer-ops",
        alertMinimumSeverity: "warning",
      },
      {
        now: steppedClock([1_000, 1_010, 2_000, 2_011, 3_000, 3_012]),
        requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
      },
    );

    expect(report.blockers).toContain("phase21_hosted_indexer_monitor_auth_token_missing");
    expect(report.hostedAuthTokenConfigured).toBe(false);
  });

  it("requires hosted auth scheme when hosted mode is requested", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-hosted-scheme-missing", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await buildPhase21IndexerMonitorReport(
      {
        baseUrl: "https://indexer.example",
        chainId: 84532,
        hosted: true,
        hostedProfile: "indexer-hosted-prod",
        hostedAuthHeaderName: "Authorization",
        hostedAuthScheme: undefined,
        hostedAuthTokenEnv: "INDEXER_MONITOR_TOKEN",
        hostedAuthToken: "monitor-token",
        hostedDeployProofHeader: "x-hosted-proof",
        hostedDeployProofValue: "proof-ok",
        hostedDeployProofEndpoint: "/phase08/indexer/health",
        warnAfterMs: 50,
        failAfterMs: 100,
        alertRouteId: "indexer-ops",
        alertMinimumSeverity: "warning",
      },
      {
        now: steppedClock([1_000, 1_010, 2_000, 2_011, 3_000, 3_012]),
        requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
      },
    );

    expect(report.blockers).toContain("phase21_hosted_indexer_monitor_auth_scheme_missing");
    expect(report.checks).not.toContain("phase21_hosted_indexer_monitor_auth_scheme_configured");
    expect(report.blockers).not.toContain("phase21_hosted_indexer_monitor_auth_token_missing");
    expect(report.blockers).not.toContain("phase21_hosted_indexer_monitor_auth_token_env_missing");
  });

  it("blocks the indexer monitor before network calls when no base URL is configured", async () => {
    let calls = 0;
    const report = await buildPhase21IndexerMonitorReport(
      {
        chainId: 84532,
        warnAfterMs: 50,
        failAfterMs: 100,
        alertRouteId: "indexer-ops",
        alertMinimumSeverity: "warning",
      },
      {
        now: () => 0,
        requestJson: async () => {
          calls++;
          throw new Error("network should not be called");
        },
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(["indexer_base_url_not_configured"]);
    expect(report.health.blockers).toEqual(["health_endpoint_not_checked"]);
    expect(report.routedAlertCount).toBe(0);
    expect(calls).toBe(0);
  });

  it("requires all economy expected probe args", async () => {
    await expect(
      runPhase21IndexerMonitorCli(
        [
          "--base-url",
          "https://indexer.example",
          "--expect-economy-account",
          "0x0000000000000000000000000000000000000007",
          "--expect-economy-asset-id",
          "0x" + "8".repeat(64),
        ],
        {
          env: {},
          requestJson: async () => {
            throw new Error("request should not be called");
          },
          writeText: async () => undefined,
          stdout: () => undefined,
          stderr: () => undefined,
          now: () => 0,
        },
      ),
    ).rejects.toThrow(
      "Expected economy balance probe requires --expect-economy-account, --expect-economy-asset-id, and --expect-economy-balance",
    );
  });

  it("runs the indexer monitor CLI with output persistence and target URL redaction", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-indexer-monitor-"));
    const outputPath = join(tempDir, "monitor-report.json");
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "cli-monitor-region", status: "ACTIVE", blockNumber: 100 })],
    });
    try {
      const report = await runPhase21IndexerMonitorCli(
        ["--out", outputPath, "--pretty", "--alert-min-severity", "info"],
        {
          requestJson: async (request) => monitorResponseForRequest(request, healthReport.telemetry),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
        env: {
          INDEXER_BASE_URL: "https://monitor-user:monitor-secret@indexer.example",
          SETTLEMENT_VALIDATOR_BASE_URL: "https://validator-user:validator-secret@validator.example",
          INDEXER_HOSTED_PROFILE: "indexer-hosted-cli",
          INDEXER_HOSTED_AUTH_HEADER_NAME: "X-Operator-Session",
          INDEXER_HOSTED_AUTH_SCHEME: "Bearer",
          INDEXER_HOSTED_AUTH_TOKEN_ENV: "INDEXER_MONITOR_TOKEN",
          INDEXER_MONITOR_TOKEN: "proof-session-token",
          INDEXER_HOSTED_DEPLOY_PROOF_HEADER: "x-hosted-deploy-proof",
          INDEXER_HOSTED_DEPLOY_PROOF_VALUE: "proof-secret",
        },
        now: steppedClock([
            3_000, 3_010, 4_000, 4_011, 5_000, 5_012, 6_000, 6_013, 7_000, 7_014, 8_000, 8_015, 9_000, 9_016,
          ]),
        },
      );
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("passed");
      expect(persisted).toContain("phase21.indexer_monitor.v1");
        expect(persisted).toContain("https://<redacted>@indexer.example");
        expect(persisted).toContain("https://<redacted>@validator.example");
        expect(persisted).not.toContain("monitor-secret");
        expect(persisted).not.toContain("validator-secret");
        expect(persisted).not.toContain("proof-secret");
      } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("fails the indexer monitor when configured hosted settlement validator health is not ready", async () => {
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 98,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 101,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "validator-monitor-region", status: "ACTIVE", blockNumber: 100 })],
    });

    const report = await buildPhase21IndexerMonitorReport(
      {
        baseUrl: "https://indexer.example",
        settlementValidatorBaseUrl: "https://validator.example",
        chainId: 84532,
        warnAfterMs: 50,
        failAfterMs: 100,
        alertRouteId: "indexer-ops",
        alertMinimumSeverity: "warning",
      },
      {
        now: steppedClock([
          1_000, 1_010, 2_000, 2_011, 3_000, 3_012, 4_000, 4_013, 5_000, 5_014, 6_000, 6_015, 7_000, 7_016,
        ]),
        requestJson: async (request) => {
          if (new URL(request.url).pathname.endsWith(PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH)) {
            return {
              statusCode: 503,
              headers: { "content-type": "application/json" },
              body: {
                authority: "non_canonical_settlement_validator_http_service",
                endpoint: PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH,
                readyForTraffic: false,
                policyLoaded: false,
                canonicalAuthority: false,
                checks: ["settlement_validator_http_service_non_canonical"],
                blockers: ["settlement_validator_policy_not_configured"],
                warnings: ["settlement_validator_http_service_is_prebroadcast_not_chain_authority"],
              },
            };
          }
          return monitorResponseForRequest(request, healthReport.telemetry);
        },
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toEqual([
      "settlement_validator_not_ready_for_traffic",
      "settlement_validator_policy_not_configured",
    ]);
    expect(report.settlementValidatorHealth?.statusCode).toBe(503);
  });

  it("rebuilds Phase 08 indexer mirror from chain events in deterministic batches", async () => {
    const source = new Phase08FixtureChainEventSource([
      buildPhase08DevCanonRegisteredEvent({
        blockNumber: 100,
        logIndex: 0,
        recordId: "rebuild-region-a",
        manifestHash: "sha256:" + "1".repeat(64),
      }),
      buildPhase08DevCanonRegisteredEvent({
        blockNumber: 101,
        logIndex: 0,
        recordId: "rebuild-region-b",
        manifestHash: "sha256:" + "2".repeat(64),
      }),
      buildPhase08DevCanonRegisteredEvent({
        blockNumber: 103,
        logIndex: 1,
        recordId: "rebuild-region-c",
        manifestHash: "sha256:" + "3".repeat(64),
      }),
    ]);
    const store = new Phase08InMemoryVerifiedRecordStore();
    const command = new Phase08RebuildFromChainCommand({
      chainId: 84532,
      fromBlock: 100,
      toBlock: 103,
      batchSize: 2,
      source,
      sink: store,
    });

    const result = await command.run();

    expect(command.isCanonicalAuthority()).toBe(false);
    expect(result).toMatchObject({
      authority: "non_canonical_indexer_rebuild",
      chainId: 84532,
      fromBlock: 100,
      toBlock: 103,
      batchSize: 2,
      batchesProcessed: 2,
      eventsIngested: 3,
      warnings: [],
    });
    expect(result.batchSummaries).toEqual([
      { fromBlock: 100, toBlock: 101, eventsIngested: 2 },
      { fromBlock: 102, toBlock: 103, eventsIngested: 1 },
    ]);
    expect(result.finalCursor).toMatchObject({
      chainId: 84532,
      lastProcessedBlock: 103,
      lastProcessedLogIndex: 1,
    });
    expect(store.isCanonicalAuthority()).toBe(false);
    expect(store.listRecords().map((record) => record.recordId)).toEqual([
      "rebuild-region-a",
      "rebuild-region-b",
      "rebuild-region-c",
    ]);
  });

  it("rejects invalid Phase 08 rebuild ranges before ingestion", () => {
    const source = new Phase08FixtureChainEventSource([]);
    const store = new Phase08InMemoryVerifiedRecordStore();

    expect(
      () =>
        new Phase08RebuildFromChainCommand({
          chainId: 84532,
          fromBlock: 105,
          toBlock: 100,
          source,
          sink: store,
        }),
    ).toThrow("toBlock must be >= fromBlock");
    expect(store.getCursor()).toBeUndefined();
  });

  it("runs Phase 08 live indexer ticks against finalized RPC ranges", async () => {
    const source = new Phase08FixtureChainEventSource([
      buildPhase08DevCanonRegisteredEvent({
        blockNumber: 100,
        logIndex: 0,
        recordId: "live-region-a",
        manifestHash: "sha256:" + "4".repeat(64),
      }),
      buildPhase08DevCanonRegisteredEvent({
        blockNumber: 101,
        logIndex: 0,
        recordId: "live-region-b",
        manifestHash: "sha256:" + "5".repeat(64),
      }),
      buildPhase08DevCanonRegisteredEvent({
        blockNumber: 108,
        logIndex: 0,
        recordId: "unfinalized-region",
        manifestHash: "sha256:" + "6".repeat(64),
      }),
    ]);
    const store = new Phase08InMemoryVerifiedRecordStore();
    const worker = new Phase08LiveIndexerWorker({
      chainId: 84532,
      deploymentStartBlock: 100,
      confirmationDepth: 5,
      batchSize: 2,
      source,
      sink: store,
      cursorReader: { getCursor: async () => store.getCursor() },
      headReader: { getCurrentHeadBlock: async () => 106 },
    });

    const firstTick = await worker.tick();

    expect(firstTick).toEqual({
      chainId: 84532,
      fromBlock: 100,
      toBlock: 101,
      finalizedHeadBlock: 101,
      batchesProcessed: 1,
      eventsIngested: 2,
      skipped: false,
    });
    expect(store.listRecords().map((record) => record.recordId)).toEqual(["live-region-a", "live-region-b"]);

    const secondTick = await worker.tick();
    expect(secondTick.fromBlock).toBe(101);
    expect(secondTick.finalizedHeadBlock).toBe(101);
    expect(secondTick.eventsIngested).toBe(1);
    expect(store.listRecords().map((record) => record.recordId)).toEqual(["live-region-a", "live-region-b"]);
  });

  it("rejects Phase 08 live indexer events from the wrong chain", async () => {
    const source = new Phase08FixtureChainEventSource([
      buildPhase08DevCanonRegisteredEvent({
        chainId: 1,
        blockNumber: 100,
        recordId: "wrong-chain-region",
      }),
    ]);
    const store = new Phase08InMemoryVerifiedRecordStore();
    const worker = new Phase08LiveIndexerWorker({
      chainId: 84532,
      deploymentStartBlock: 100,
      confirmationDepth: 0,
      source,
      sink: store,
      cursorReader: { getCursor: async () => undefined },
      headReader: { getCurrentHeadBlock: async () => 100 },
    });

    await expect(worker.tick()).rejects.toThrow("event chainId mismatch");
    expect(store.listRecords()).toEqual([]);
  });

  it("recovers Phase 08 durable indexer records and cursor state", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-phase08-"));
    const storePath = join(tempDir, "verified-record-store.json");
    try {
      const firstRun = new Phase08FileBackedIndexerSyncHarness(
        [
          buildPhase08DevCanonRegisteredEvent(),
          buildPhase08DevCanonRegisteredEvent({
            blockNumber: 101,
            logIndex: 0,
            recordId: "dev-region-paused-record",
            manifestHash: "sha256:" + "b".repeat(64),
            status: "PAUSED",
          }),
        ],
        storePath,
      );

      await expect(firstRun.ingestRange(100, 101)).resolves.toBe(2);
      expect(firstRun.store.getCursor()?.lastProcessedBlock).toBe(101);
      expect(firstRun.store.isCanonicalAuthority()).toBe(false);

      const recovered = new Phase08FileBackedIndexerSyncHarness([], storePath);
      expect(recovered.store.getBackingFilePath()).toBe(storePath);
      expect(recovered.store.getCursor()?.lastProcessedBlock).toBe(101);
      expect(recovered.store.listRecords()).toHaveLength(2);
      expect(recovered.store.getRecord("dev-region-record")?.manifestHash).toMatch(/^sha256:/);

      const response = recovered.getSync({
        clientVersion: "phase08-dev-client",
        schemaVersion: "phase08.sync.v1",
        localCanonVersion: "phase08-empty",
        chainId: 84532,
      });

      expect(response.ok).toBe(true);
      expect(response.diff?.changedRecords.map((record) => record.recordId)).toEqual(["dev-region-record"]);
      expect(response.diff?.removedOrPausedRecordIds).toEqual(["dev-region-paused-record"]);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("rewinds Phase 08 durable indexer state after a fixture reorg repair", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-phase08-reorg-"));
    const storePath = join(tempDir, "verified-record-store.json");
    try {
      const firstRun = new Phase08FileBackedIndexerSyncHarness(
        [
          buildPhase08DevCanonRegisteredEvent(),
          buildPhase08DevCanonRegisteredEvent({
            blockNumber: 101,
            logIndex: 0,
            recordId: "dev-region-paused-record",
            manifestHash: "sha256:" + "b".repeat(64),
            status: "PAUSED",
          }),
          buildPhase08DevCanonRegisteredEvent({
            blockNumber: 105,
            logIndex: 0,
            recordId: "dev-region-fork-record",
            manifestHash: "sha256:" + "c".repeat(64),
            status: "ACTIVE",
          }),
        ],
        storePath,
      );

      await expect(firstRun.ingestRange(100, 105)).resolves.toBe(3);
      const repair = firstRun.store.rewindToFinalizedBlock(84532, 100, "fixture reorg to block 100");

      expect(repair.authority).toBe("non_canonical_indexer_mirror");
      expect(repair.cursor.lastProcessedBlock).toBe(100);
      expect(repair.cursor.lastProcessedLogIndex).toBe(0);
      expect(repair.droppedRecordIds).toEqual(["dev-region-paused-record", "dev-region-fork-record"]);
      expect(repair.retainedRecordCount).toBe(1);

      const recovered = new Phase08FileBackedIndexerSyncHarness([], storePath);
      expect(recovered.store.getLastRepair()?.droppedRecordIds).toEqual([
        "dev-region-paused-record",
        "dev-region-fork-record",
      ]);
      expect(recovered.store.getCursor()?.lastProcessedBlock).toBe(100);
      expect(recovered.store.listRecords().map((record) => record.recordId)).toEqual(["dev-region-record"]);

      const response = recovered.getSync({
        clientVersion: "phase08-dev-client",
        schemaVersion: "phase08.sync.v1",
        localCanonVersion: "phase08-empty",
        chainId: 84532,
      });

      expect(response.ok).toBe(true);
      expect(response.diff?.changedRecords.map((record) => record.recordId)).toEqual(["dev-region-record"]);
      expect(response.diff?.removedOrPausedRecordIds).toEqual([]);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("ingests Phase 08 CanonRecordRegistered logs through the JSON-RPC boundary", async () => {
    const contractAddress = "0x" + "2".repeat(40);
    const recordId = "0x" + "4".repeat(64);
    const rawLog = buildCanonRecordRegisteredRpcLog({
      address: contractAddress,
      blockNumber: 202,
      logIndex: 3,
      recordId,
      contentKind: 3,
      contentUri: "cid://rpc/world",
      manifestHash: "0x" + "a".repeat(64),
      schemaVersion: 8n,
      rulesetVersion: 9n,
      creator: "0x" + "5".repeat(40),
    });
    const transport = new FakeJsonRpcTransport(rawLog);
    const source = new Phase08JsonRpcChainEventSource({
      contractAddresses: [contractAddress],
      transport,
    });
    const store = new Phase08InMemoryVerifiedRecordStore();
    const listener = new Phase08ChainEventListener(source, store);

    await expect(listener.ingestRange(202, 202)).resolves.toBe(1);

    expect(transport.calls).toEqual([
      { method: "eth_chainId", params: [] },
      {
        method: "eth_getLogs",
        params: [
          {
            address: contractAddress,
            fromBlock: "0xca",
            toBlock: "0xca",
            topics: [CANON_RECORD_REGISTERED_TOPIC0],
          },
        ],
      },
    ]);
    expect(store.isCanonicalAuthority()).toBe(false);
    expect(store.getCursor()).toMatchObject({
      chainId: 84532,
      lastProcessedBlock: 202,
      lastProcessedLogIndex: 3,
    });
    expect(store.getRecord(recordId)?.recordType).toBe("World");
    expect(store.getRecord(recordId)?.manifestHash).toBe("sha256:" + "a".repeat(64));
    expect(store.getRecord(recordId)?.contentUri).toBe("cid://rpc/world");
  });

  it("ingests Phase 21 SettlementRegistry logs through the JSON-RPC boundary", async () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const settlementId = "0x" + "9".repeat(64);
    const account = settlementPackage.balanceDeltas[0].account;
    const assetId = settlementPackage.balanceDeltas[0].assetId;
    const reasonHash = settlementPackage.balanceDeltas[0].reasonHash;
    const rawSettlementLog: Phase08JsonRpcLog = {
      address: settlementPackage.settlementRegistryAddress,
      blockNumber: "0x150",
      transactionHash: "0x" + "f".repeat(64),
      logIndex: "0x0",
      topics: [SETTLEMENT_RECORDED_TOPIC0, settlementId, settlementPackage.settlementInput.sessionId, abiTopicUint(2)],
      data: abiWords([
        abiAddress(settlementPackage.settlementInput.validator),
        settlementPackage.finalBalanceRoot,
        abiUint(2),
        abiUint(2),
      ]),
    };
    const rawBalanceLog: Phase08JsonRpcLog = {
      address: settlementPackage.settlementRegistryAddress,
      blockNumber: "0x150",
      transactionHash: "0x" + "f".repeat(64),
      logIndex: "0x1",
      topics: [ECONOMY_BALANCE_CHANGED_TOPIC0, settlementId, abiAddress(account), assetId],
      data: abiWords([abiInt(100), abiUint(105), reasonHash]),
    };
    const transport = new FakeJsonRpcTransport([rawBalanceLog, rawSettlementLog]);
    const source = new Phase08JsonRpcChainEventSource({
      contractAddresses: [settlementPackage.settlementRegistryAddress],
      transport,
      topic0: [SETTLEMENT_RECORDED_TOPIC0, ECONOMY_BALANCE_CHANGED_TOPIC0],
      decodeLog: decodePhase21SettlementRegistryLog,
    });
    const store = new Phase21SettlementEventStore();
    const listener = new Phase08ChainEventListener(source, store);

    await expect(listener.ingestRange(336, 336)).resolves.toBe(2);

    expect(transport.calls).toEqual([
      { method: "eth_chainId", params: [] },
      {
        method: "eth_getLogs",
        params: [
          {
            address: settlementPackage.settlementRegistryAddress,
            fromBlock: "0x150",
            toBlock: "0x150",
            topics: [[SETTLEMENT_RECORDED_TOPIC0, ECONOMY_BALANCE_CHANGED_TOPIC0]],
          },
        ],
      },
    ]);
    expect(store.isCanonicalAuthority()).toBe(false);
    expect(store.getSettlement(settlementId)).toMatchObject({
      settlementId,
      settlementKind: "PvPResult",
      finalBalanceRoot: settlementPackage.finalBalanceRoot,
      canonicalAuthority: false,
    });
    expect(store.getBalance(account, assetId)).toMatchObject({
      account,
      assetId,
      balance: "105",
      lastSettlementId: settlementId,
      canonicalAuthority: false,
    });
  });

  it("detects Phase 08 JSON-RPC block hash changes before reorg repair", async () => {
    const blockNumber = 105;
    const initialBlock = buildRpcBlock("0x" + "6".repeat(64), "0x" + "5".repeat(64));
    const transport = new FakeReorgJsonRpcTransport(new Map([[quantityHex(blockNumber), initialBlock]]));
    const detector = new Phase08JsonRpcReorgDetector({ transport, confirmationDepth: 5 });

    const anchor = await detector.captureAnchor(blockNumber);
    expect(anchor).toEqual({
      chainId: 84532,
      blockNumber,
      blockHash: "0x" + "6".repeat(64),
      parentHash: "0x" + "5".repeat(64),
    });

    transport.blocks.set(quantityHex(blockNumber), buildRpcBlock("0x" + "7".repeat(64), "0x" + "5".repeat(64)));
    const result = await detector.checkAnchor(anchor);

    expect(detector.isCanonicalAuthority()).toBe(false);
    expect(result).toMatchObject({
      ok: false,
      repairRequired: true,
      reason: "block_hash_mismatch",
      safeBlockNumber: 100,
      warnings: ["JSON-RPC block hash differs from the stored Phase 08 block anchor."],
    });
    expect(result.ok === false ? result.observedAnchor?.blockHash : undefined).toBe("0x" + "7".repeat(64));
    expect(transport.calls).toEqual([
      { method: "eth_chainId", params: [] },
      { method: "eth_getBlockByNumber", params: ["0x69", false] },
      { method: "eth_getBlockByNumber", params: ["0x69", false] },
    ]);
  });

  it("reports Phase 08 indexer production readiness blockers as privacy-safe telemetry", () => {
    const report = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 118,
        lastProcessedBlock: 120,
        lastProcessedLogIndex: 1,
      },
      currentHeadBlock: 128,
      maxCursorLagBlocks: 16,
      readiness: {
        productionRpcConfigured: false,
        productionDatabaseConfigured: false,
        deployedServiceConfigured: false,
        alertingConfigured: false,
      },
      records: [
        buildPersistedPhase08Record({ recordId: "active-region", status: "ACTIVE", blockNumber: 119 }),
        buildPersistedPhase08Record({ recordId: "paused-region", status: "PAUSED", blockNumber: 120 }),
      ],
    });

    expect(report.authority).toBe("non_canonical_indexer_observability");
    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "production_rpc_not_configured",
      "production_database_not_configured",
      "deployed_service_not_configured",
      "alerting_not_configured",
    ]);
    expect(report.metrics).toMatchObject({
      recordCount: 2,
      activeRecordCount: 1,
      removedOrPausedRecordCount: 1,
      cursorLagBlocks: 8,
      latestRecordBlock: 120,
    });
    expect(acceptTelemetryReport(report.telemetry)).toEqual({ accepted: true, errors: [] });
    expect(report.telemetry).toMatchObject({
      classification: "PHASE08_INDEXER_HEALTH",
      severity: "error",
      context: {
        authority: "non_canonical_indexer_observability",
        status: "blocked",
      },
    });
  });

  it("escalates Phase 08 indexer health when JSON-RPC reorg detection requires repair", () => {
    const report = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 105,
        lastProcessedBlock: 105,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 108,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "fork-region", status: "ACTIVE", blockNumber: 105 })],
      reorgCheck: {
        ok: false,
        repairRequired: true,
        reason: "block_hash_mismatch",
        expectedAnchor: {
          chainId: 84532,
          blockNumber: 105,
          blockHash: "0x" + "6".repeat(64),
          parentHash: "0x" + "5".repeat(64),
        },
        observedAnchor: {
          chainId: 84532,
          blockNumber: 105,
          blockHash: "0x" + "7".repeat(64),
          parentHash: "0x" + "5".repeat(64),
        },
        safeBlockNumber: 100,
        warnings: ["JSON-RPC block hash differs from the stored Phase 08 block anchor."],
      },
    });

    expect(report.status).toBe("repair_required");
    expect(report.blockers).toEqual(["reorg_repair_required"]);
    expect(report.warnings).toEqual(["reorg_detector_block_hash_mismatch"]);
    expect(report.telemetry.severity).toBe("critical");
    expect(acceptTelemetryReport(report.telemetry).accepted).toBe(true);
  });

  it("serves Phase 08 indexer health through a non-canonical endpoint", async () => {
    const report = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: {
        chainId: 84532,
        lastFinalizedBlock: 100,
        lastProcessedBlock: 100,
        lastProcessedLogIndex: 0,
      },
      currentHeadBlock: 104,
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
      records: [buildPersistedPhase08Record({ recordId: "healthy-region", status: "ACTIVE", blockNumber: 100 })],
    });
    const endpoint = new Phase08IndexerHealthEndpoint(
      { getHealthReport: () => report },
      steppedClock([1_000, 1_017]),
    );

    const response = await endpoint.handle({ method: "GET", path: PHASE08_INDEXER_HEALTH_PATH });

    expect(endpoint.isCanonicalAuthority()).toBe(false);
    expect(response.statusCode).toBe(200);
    expect(response.headers).toMatchObject({
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-phase08-authority": "non_canonical_indexer_health_endpoint",
      "x-canonical-authority": "false",
    });
    expect("report" in response.body ? response.body.status : undefined).toBe("healthy");
    expect("report" in response.body ? response.body.readyForTraffic : false).toBe(true);
    expect("report" in response.body ? response.body.endpointLatencyMs : undefined).toBe(17);
    expect("report" in response.body ? response.body.report.telemetry.classification : undefined).toBe(
      "PHASE08_INDEXER_HEALTH",
    );
    expect("report" in response.body ? acceptTelemetryReport(response.body.report.telemetry).accepted : false).toBe(
      true,
    );
  });

  it("keeps Phase 08 health endpoint unavailable when deployed service health is blocked", async () => {
    let reads = 0;
    const blockedReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      readiness: {
        productionRpcConfigured: false,
        productionDatabaseConfigured: false,
        deployedServiceConfigured: false,
        alertingConfigured: false,
      },
      records: [],
    });
    const endpoint = new Phase08IndexerHealthEndpoint({
      getHealthReport: () => {
        reads += 1;
        return blockedReport;
      },
    });

    await expect(endpoint.handle({ method: "POST", path: PHASE08_INDEXER_HEALTH_PATH })).resolves.toMatchObject({
      statusCode: 405,
      body: {
        authority: "non_canonical_indexer_health_endpoint",
        ok: false,
        errors: ["phase08_indexer_health_requires_get"],
      },
    });
    expect(reads).toBe(0);

    const response = await endpoint.handle({ method: "GET", path: PHASE08_INDEXER_HEALTH_PATH });
    expect(response.statusCode).toBe(503);
    expect("report" in response.body ? response.body.readyForTraffic : true).toBe(false);
    expect("report" in response.body ? response.body.report.blockers : []).toEqual([
      "missing_cursor",
      "production_rpc_not_configured",
      "production_database_not_configured",
      "deployed_service_not_configured",
      "alerting_not_configured",
    ]);
    expect(reads).toBe(1);
  });

  it("validates the Phase 08 PostgreSQL migration contract for non-canonical persistence", () => {
    const sql = readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8");
    const result = validatePhase08PostgresMigration(sql);

    expect(result).toMatchObject({
      migrationId: PHASE08_POSTGRES_MIGRATION_ID,
      passed: true,
      authority: "non_canonical_indexer_mirror",
      findings: [],
    });
    expect(result.requiredTables).toEqual([...PHASE08_REQUIRED_POSTGRES_TABLES]);
  });

  it("blocks Phase 08 database readiness until production database operations are configured", () => {
    const migrationSql = readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8");
    const blocked = evaluatePhase08DatabaseReadiness({
      migrationSql,
      databaseUrlConfigured: false,
      migrationRunnerConfigured: false,
      backupsConfigured: false,
    });

    expect(blocked.status).toBe("blocked");
    expect(blocked.authority).toBe("non_canonical_indexer_mirror");
    expect(blocked.migration.passed).toBe(true);
    expect(blocked.blockers).toEqual([
      "production_database_url_not_configured",
      "migration_runner_not_configured",
      "database_backups_not_configured",
    ]);

    const readyForDryRun = evaluatePhase08DatabaseReadiness({
      migrationSql,
      databaseUrlConfigured: true,
      migrationRunnerConfigured: true,
      backupsConfigured: true,
    });

    expect(readyForDryRun.status).toBe("ready_for_dry_run");
    expect(readyForDryRun.checks).toContain("postgres_migration_contract_passed");
  });

  it("executes a Phase 08 Postgres database dry run through migration and probe writes", async () => {
    const migrationSql = readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8");
    const runner = new FakePhase08PostgresTransactionRunner();
    const dryRun = new Phase08PostgresDatabaseDryRun({
      migrationSql,
      databaseUrlConfigured: true,
      migrationRunnerConfigured: true,
      backupsConfigured: true,
      runner,
      finalizedBlockLag: 5,
      clock: () => new Date("2026-05-24T00:00:00.000Z"),
      probeEvent: buildPhase08DevCanonRegisteredEvent({
        blockNumber: 216,
        logIndex: 2,
        recordId: "postgres-dry-run-record",
        manifestHash: "sha256:" + "6".repeat(64),
      }),
    });

    const result = await dryRun.run();

    expect(dryRun.isCanonicalAuthority()).toBe(false);
    expect(result.authority).toBe("non_canonical_indexer_database_dry_run");
    expect(result.status).toBe("passed");
    expect(result.readiness.status).toBe("ready_for_dry_run");
    expect(result.blockers).toEqual([]);
    expect(result.checks).toEqual([
      "postgres_migration_contract_passed",
      "production_database_url_configured",
      "migration_runner_configured",
      "database_backups_configured",
      "postgres_migration_dry_run_executed",
      "postgres_probe_write_dry_run_executed",
    ]);
    expect(result.migration?.checksumSha256).toBe(checksumMigration(migrationSql));
    expect(result.probeWrite?.record.recordId).toBe("postgres-dry-run-record");
    expect(result.probeCursor).toEqual({
      chainId: 84532,
      lastFinalizedBlock: 211,
      lastProcessedBlock: 216,
      lastProcessedLogIndex: 2,
    });
    expect(result.statementLabels).toEqual([
      "guard_migration_checksum",
      "execute_migration",
      "journal_migration",
      "upsert_metadata",
      "upsert_verified_record",
      "upsert_cursor",
    ]);
    expect(runner.transactions.map((transaction) => transaction.map((statement) => statement.label))).toEqual([
      ["guard_migration_checksum", "execute_migration", "journal_migration"],
      ["upsert_metadata", "upsert_verified_record", "upsert_cursor"],
    ]);
  });

  it("blocks Phase 08 Postgres database dry runs before opening transactions when operations are incomplete", async () => {
    const migrationSql = readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8");
    const runner = new FakePhase08PostgresTransactionRunner();
    const dryRun = new Phase08PostgresDatabaseDryRun({
      migrationSql,
      databaseUrlConfigured: false,
      migrationRunnerConfigured: false,
      backupsConfigured: false,
      runner,
      probeEvent: buildPhase08DevCanonRegisteredEvent({
        recordId: "blocked-postgres-dry-run-record",
        manifestHash: "sha256:" + "5".repeat(64),
      }),
    });

    const result = await dryRun.run();

    expect(result.status).toBe("blocked");
    expect(result.statementLabels).toEqual([]);
    expect(result.blockers).toEqual([
      "production_database_url_not_configured",
      "migration_runner_not_configured",
      "database_backups_not_configured",
    ]);
    expect(runner.transactions).toEqual([]);
    expect(runner.commits).toEqual([]);
  });

  it("runs a Phase 08 local indexer backup restore drill without granting authority", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-phase08-backup-"));
    const sourceStorePath = join(tempDir, "source", "verified-record-store.json");
    const backupStorePath = join(tempDir, "backup", "verified-record-store.backup.json");
    const restoredStorePath = join(tempDir, "restored", "verified-record-store.json");
    try {
      const sourceHarness = new Phase08FileBackedIndexerSyncHarness(
        [
          buildPhase08DevCanonRegisteredEvent(),
          buildPhase08DevCanonRegisteredEvent({
            blockNumber: 102,
            logIndex: 1,
            recordId: "backup-drill-record",
            manifestHash: "sha256:" + "7".repeat(64),
          }),
        ],
        sourceStorePath,
      );
      await expect(sourceHarness.ingestRange(100, 102)).resolves.toBe(2);

      const report = runPhase08IndexerBackupRestoreDrill({
        sourceStorePath,
        backupStorePath,
        restoredStorePath,
        expectedChainId: 84532,
        migrationSql: readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8"),
      });

      expect(isPhase08IndexerBackupRestoreDrillCanonicalAuthority()).toBe(false);
      expect(report).toMatchObject({
        schemaVersion: "phase08.indexer.backup_restore_drill.v1",
        authority: "non_canonical_indexer_backup_restore_drill",
        status: "passed",
        blockers: [],
      });
      expect(report.checks).toEqual([
        "source_snapshot_loaded",
        "source_cursor_matches_expected_chain",
        "source_verified_records_present",
        "postgres_restore_tables_declared",
        "backup_snapshot_written",
        "backup_snapshot_loaded",
        "restored_snapshot_loaded",
        "restored_snapshot_matches_source",
        "restored_cursor_matches_expected_chain",
      ]);
      expect(report.warnings).toEqual([
        "backup_restore_drill_is_local_scaffold_not_production_disaster_recovery",
      ]);
      expect(report.expectedDatabaseTables).toEqual([...PHASE08_REQUIRED_POSTGRES_TABLES]);
      expect(report.source?.recordIds).toEqual(["dev-region-record", "backup-drill-record"]);
      expect(report.restored?.cursor?.lastProcessedBlock).toBe(102);
      expect(report.restored?.recordIds).toEqual(report.source?.recordIds);
      expect(report.migration?.passed).toBe(true);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 08 backup restore drills for unsafe or incomplete evidence", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-phase08-backup-blocked-"));
    const missingPath = join(tempDir, "missing-store.json");
    try {
      const report = runPhase08IndexerBackupRestoreDrill({
        sourceStorePath: missingPath,
        backupStorePath: missingPath,
        restoredStorePath: join(tempDir, "restored.json"),
        expectedChainId: 84532,
        migrationSql: "CREATE TABLE IF NOT EXISTS phase08_indexer_cursor (id text);",
      });

      expect(report.status).toBe("blocked");
      expect(report.blockers).toEqual([
        "backup_restore_paths_must_be_distinct",
        "source_store_snapshot_missing",
        "postgres_migration_restore_contract_failed",
      ]);
      expect(report.checks).toEqual([]);
      expect(report.backup).toBeUndefined();
      expect(report.restored).toBeUndefined();
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs a Phase 21 Postgres restore drill against an isolated restore target", async () => {
    const backupSql = [
      "\\restrict 2LqV7u2VZ6m5M0tckc8oFqX6f2GSkugTgYas6iGjdjK1yXFvVzATgT9qYB8trwm",
      "CREATE TABLE phase08_verified_records (record_id text);",
      "CREATE TABLE phase08_indexer_cursor (chain_id integer);",
      "CREATE TABLE phase08_indexer_metadata (key text);",
      "CREATE TABLE phase08_schema_migrations (migration_id text);",
      "INSERT INTO phase08_verified_records (record_id) VALUES ('restore-region');",
      "\\unrestrict 2LqV7u2VZ6m5M0tckc8oFqX6f2GSkugTgYas6iGjdjK1yXFvVzATgT9qYB8trwm",
    ].join("\n");
    const executed: { url: string; sql: string }[] = [];
    const allRequiredTables = [...PHASE08_REQUIRED_POSTGRES_TABLES, ...PHASE21_SETTLEMENT_REQUIRED_POSTGRES_TABLES];
    const report = await buildPhase21IndexerPostgresRestoreDrillReport(
      {
        restoreDatabaseUrl: "postgres://restore-user:restore-secret@db.example/frontier_restore?sslmode=require",
        backupSqlPath: "backup.sql",
      },
      {
        readText: async () => backupSql,
        executeRestore: async ({ restoreDatabaseUrl, backupSql: sql, requiredTables }) => {
          executed.push({ url: restoreDatabaseUrl, sql });
          return {
            restoredTables: [...requiredTables],
            rowCounts: Object.fromEntries(
              requiredTables.map((table) => [table, table === "phase08_verified_records" ? 1 : 0]),
            ),
          };
        },
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.indexer_postgres_restore_drill.v1",
      authority: "non_canonical_indexer_postgres_restore_drill",
      canonicalAuthority: false,
      status: "passed",
      restoreDatabaseUrlRedacted: "postgres://<redacted>@db.example/frontier_restore?sslmode=<redacted>",
      backupSqlPath: "backup.sql",
      backupSqlBytes: Buffer.byteLength(backupSql, "utf8"),
      blockers: [],
    });
    expect(report.checks).toEqual([
      "restore_database_url_configured",
      "backup_sql_loaded",
      "backup_sql_non_empty",
      "required_restore_tables_present",
      "backup_sql_executed",
      ...allRequiredTables.map((table) => `restored_table_counted:${table}`),
    ]);
    expect(report.rowCounts.phase08_verified_records).toBe(1);
    expect(executed).toEqual([
      { url: "postgres://restore-user:restore-secret@db.example/frontier_restore?sslmode=require", sql: backupSql },
    ]);
    expect(JSON.stringify(report)).not.toContain("restore-secret");
  });

  it("strips psql-only pg_dump meta commands before pg-client restore execution", () => {
    expect(
      sanitizePostgresDumpForPgClient(
        [
          "\\restrict 123",
          "CREATE TABLE phase08_schema_migrations (migration_id text);",
          "  \\unrestrict 123",
          "INSERT INTO phase08_schema_migrations VALUES ('x');",
        ].join("\n"),
      ),
    ).toBe(
      [
        "CREATE TABLE phase08_schema_migrations (migration_id text);",
        "INSERT INTO phase08_schema_migrations VALUES ('x');",
      ].join("\n"),
    );
  });

  it("blocks Postgres restore drills before opening a database without restore inputs", async () => {
    let executions = 0;
    const report = await buildPhase21IndexerPostgresRestoreDrillReport(
      {},
      {
        readText: async () => {
          throw new Error("backup should not be read");
        },
        executeRestore: async () => {
          executions++;
          throw new Error("restore should not execute");
        },
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(["restore_database_url_not_configured", "backup_sql_path_not_configured"]);
    expect(report.backupSqlBytes).toBe(0);
    expect(report.restoredTables).toEqual([]);
    expect(executions).toBe(0);
  });

  it("runs the Postgres restore drill CLI with persisted redacted report output", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-postgres-restore-drill-"));
    const backupPath = join(tempDir, "backup.sql");
    const outputPath = join(tempDir, "restore-report.json");
    const backupSql = "CREATE TABLE phase08_verified_records (record_id text);";
    try {
      await writeFile(backupPath, backupSql, "utf8");
      const report = await runPhase21IndexerPostgresRestoreDrillCli(
        ["--backup-sql", backupPath, "--out", outputPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {
            INDEXER_RESTORE_DATABASE_URL: "postgres://restore:cli-secret@db.example/frontier_restore",
          },
          executeRestore: async ({ requiredTables }) => ({
            restoredTables: [...requiredTables],
            rowCounts: Object.fromEntries(requiredTables.map((table) => [table, 0])),
          }),
        },
      );
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("passed");
      expect(persisted).toContain("phase21.indexer_postgres_restore_drill.v1");
      expect(persisted).toContain("postgres://<redacted>@db.example/frontier_restore");
      expect(persisted).not.toContain("cli-secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("validates the Phase 08 indexer operations runbook without granting authority", () => {
    const runbookMarkdown = readFileSync(PHASE08_INDEXER_OPERATIONS_RUNBOOK_PATH, "utf8");
    const report = evaluatePhase08IndexerOperationsReadiness({
      runbookMarkdown,
      productionRpcCredentialsConfigured: true,
      productionDatabaseDryRunCompleted: true,
      backupRestoreVerified: true,
      deployedMonitoringConfigured: true,
      serviceHostingConfigured: true,
    });

    expect(isPhase08IndexerOperationsReadinessCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase08.indexer.operations_readiness.v1",
      authority: "non_canonical_indexer_operations_readiness",
      status: "ready_for_production_rehearsal",
      blockers: [],
      warnings: [],
    });
    expect(report.requiredRunbookSections).toEqual([...PHASE08_INDEXER_OPERATIONS_RUNBOOK_REQUIRED_SECTIONS]);
    for (const section of PHASE08_INDEXER_OPERATIONS_RUNBOOK_REQUIRED_SECTIONS) {
      expect(report.checks).toContain(`runbook_section_present:${section}`);
    }
    expect(report.checks).toContain("runbook_declares_non_canonical_indexer");
    expect(report.checks).toContain("runbook_has_no_secret_markers");
    expect(JSON.stringify(report)).not.toContain("secret-password");
  });

  it("covers the Phase 21 validator/indexer deployment runbook procedures", () => {
    const runbookMarkdown = readFileSync(PHASE21_VALIDATOR_INDEXER_RUNBOOK_PATH, "utf8").toLowerCase();
    for (const section of [
      "authority boundary",
      "deployment prerequisites",
      "service deployment order",
      "validator service",
      "indexer and settlement api",
      "database migration and dry run",
      "monitoring and alerting",
      "rollback and disaster recovery",
      "evidence capture",
    ]) {
      expect(runbookMarkdown).toContain(section);
    }
    for (const command of [
      "npm run start:settlement-validator",
      "npm run start:indexer",
      "npm run indexer:database-dry-run",
      "npm run settlement:validate",
      "npm run settlement:broadcast",
      "npm run settlement:confirm",
      "npm run settlement:persist",
    ]) {
      expect(runbookMarkdown).toContain(command);
    }
    expect(runbookMarkdown).toContain("non-canonical");
    expect(runbookMarkdown).not.toContain("private_key");
    expect(runbookMarkdown).not.toContain("bearer ");
  });

  it("blocks Phase 08 indexer operations readiness until production evidence exists", () => {
    const runbookMarkdown = readFileSync(PHASE08_INDEXER_OPERATIONS_RUNBOOK_PATH, "utf8");
    const report = evaluatePhase08IndexerOperationsReadiness({
      runbookMarkdown,
      productionRpcCredentialsConfigured: false,
      productionDatabaseDryRunCompleted: false,
      backupRestoreVerified: false,
      deployedMonitoringConfigured: false,
      serviceHostingConfigured: false,
    });
    const unsafeRunbook = evaluatePhase08IndexerOperationsReadiness({
      runbookMarkdown: `${runbookMarkdown}\nprivate_key placeholder`,
      productionRpcCredentialsConfigured: true,
      productionDatabaseDryRunCompleted: true,
      backupRestoreVerified: true,
      deployedMonitoringConfigured: true,
      serviceHostingConfigured: true,
    });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "production_rpc_credentials_not_configured",
      "production_database_dry_run_not_completed",
      "backup_restore_not_verified",
      "deployed_monitoring_not_configured",
      "service_hosting_not_configured",
    ]);
    expect(report.warnings).toEqual(["operations_readiness_is_not_production_approval"]);
    expect(unsafeRunbook.blockers).toContain("runbook_contains_secret_marker");
  });

  it("blocks Phase 08 indexer deployment evidence until checklist gates exist", () => {
    const report = evaluatePhase08IndexerDeploymentEvidence({
      environmentRpcConfiguredOutsideRepo: false,
      deploymentStartBlockRecorded: false,
      eventAbisAndSchemasPinned: false,
      rebuildFromDeploymentBlockTested: false,
      reorgPolicyDocumented: false,
      cursorBackupRestoreVerified: false,
      verifiedCacheRebuildTested: false,
      apiHealthChecksConfigured: false,
      rateLimitingConfigured: false,
      monitoringAndAlertingConfigured: false,
      reindexTestPassed: false,
      diffApiMatchesFixtureState: false,
      clientSyncHashValidationPassed: false,
      noPrivateRpcKeysInClientBundles: false,
    });

    expect(report).toMatchObject({
      schemaVersion: "phase08.indexer.deployment_evidence.v1",
      authority: "non_canonical_indexer_operations_readiness",
      status: "blocked",
      canonicalAuthority: false,
      warnings: ["indexer_deployment_evidence_is_not_production_approval"],
    });
    expect(report.checks).toEqual([]);
    expect(report.blockers).toEqual([
      "environment_rpc_configured_outside_repo_missing",
      "deployment_start_block_recorded_missing",
      "event_abis_and_schemas_pinned_missing",
      "rebuild_from_deployment_block_tested_missing",
      "reorg_policy_documented_missing",
      "cursor_backup_restore_verified_missing",
      "verified_cache_rebuild_tested_missing",
      "api_health_checks_configured_missing",
      "rate_limiting_configured_missing",
      "monitoring_and_alerting_configured_missing",
      "reindex_test_passed_missing",
      "diff_api_matches_fixture_state_missing",
      "client_sync_hash_validation_passed_missing",
      "no_private_rpc_keys_in_client_bundles_missing",
    ]);
  });

  it("accepts Phase 08 indexer deployment evidence without granting canon authority", () => {
    const report = evaluatePhase08IndexerDeploymentEvidence({
      environmentRpcConfiguredOutsideRepo: true,
      deploymentStartBlockRecorded: true,
      eventAbisAndSchemasPinned: true,
      rebuildFromDeploymentBlockTested: true,
      reorgPolicyDocumented: true,
      cursorBackupRestoreVerified: true,
      verifiedCacheRebuildTested: true,
      apiHealthChecksConfigured: true,
      rateLimitingConfigured: true,
      monitoringAndAlertingConfigured: true,
      reindexTestPassed: true,
      diffApiMatchesFixtureState: true,
      clientSyncHashValidationPassed: true,
      noPrivateRpcKeysInClientBundles: true,
    });

    expect(report).toMatchObject({
      status: "ready_for_deployment_rehearsal",
      blockers: [],
      canonicalAuthority: false,
    });
    expect(report.checks).toEqual([
      "environment_rpc_configured_outside_repo",
      "deployment_start_block_recorded",
      "event_abis_and_schemas_pinned",
      "rebuild_from_deployment_block_tested",
      "reorg_policy_documented",
      "cursor_backup_restore_verified",
      "verified_cache_rebuild_tested",
      "api_health_checks_configured",
      "rate_limiting_configured",
      "monitoring_and_alerting_configured",
      "reindex_test_passed",
      "diff_api_matches_fixture_state",
      "client_sync_hash_validation_passed",
      "no_private_rpc_keys_in_client_bundles",
    ]);
  });

  it("blocks Phase 08 live wiring until database, RPC, service, and monitoring evidence align", async () => {
    const migrationSql = readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8");
    const harness = new Phase08IndexerSyncHarness([]);
    const syncEndpoint = new Phase08VerifiedCanonSyncEndpoint(harness.api);
    const serviceRuntime = new Phase08IndexerServiceRuntime({
      env: {},
      syncEndpoint,
      guiManifestStatusEndpoint: buildPhase09GuiManifestStatusEndpoint(),
      healthEndpoint: new Phase08IndexerHealthEndpoint({
        getHealthReport: () =>
          evaluatePhase08IndexerHealth({
            expectedChainId: 84532,
            records: [],
            readiness: {
              productionRpcConfigured: false,
              productionDatabaseConfigured: false,
              deployedServiceConfigured: false,
              alertingConfigured: false,
            },
          }),
      }),
      settlementEndpoint: buildEmptyPhase21SettlementEndpoint(),
      titleEndpoint: buildEmptyPhase21TitleEndpoint(),
      governanceEndpoint: buildEmptyPhase13GovernanceEndpoint(),
    }).startupReport();
    const databaseDryRun = await new Phase08PostgresDatabaseDryRun({
      migrationSql,
      databaseUrlConfigured: false,
      migrationRunnerConfigured: false,
      backupsConfigured: false,
      runner: new FakePhase08PostgresTransactionRunner(),
      probeEvent: buildPhase08DevCanonRegisteredEvent({
        recordId: "blocked-live-wiring-record",
        manifestHash: "sha256:" + "b".repeat(64),
      }),
    }).run();
    const blockedHealthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      records: [],
      readiness: {
        productionRpcConfigured: false,
        productionDatabaseConfigured: false,
        deployedServiceConfigured: false,
        alertingConfigured: false,
      },
    });
    const healthResponse = await new Phase08IndexerHealthEndpoint({
      getHealthReport: () => blockedHealthReport,
    }).handle({ method: "GET", path: PHASE08_INDEXER_HEALTH_PATH });
    const queryLatency = await new Phase08IndexerQueryLatencyProbe({
      endpoint: syncEndpoint,
      request: { method: "GET", path: PHASE08_VERIFIED_CANON_SYNC_PATH },
      warnAfterMs: 50,
      failAfterMs: 100,
      now: steppedClock([10, 20]),
    }).run();
    const alertRouting = routePhase08IndexerAlerts({
      alertingConfigured: false,
      routes: [],
      telemetryReports: [blockedHealthReport.telemetry],
    });
    const operationsReadiness = evaluatePhase08IndexerOperationsReadiness({
      runbookMarkdown: readFileSync(PHASE08_INDEXER_OPERATIONS_RUNBOOK_PATH, "utf8"),
      productionRpcCredentialsConfigured: false,
      productionDatabaseDryRunCompleted: false,
      backupRestoreVerified: false,
      deployedMonitoringConfigured: false,
      serviceHostingConfigured: false,
    });
    const deploymentEvidence = evaluatePhase08IndexerDeploymentEvidence({
      environmentRpcConfiguredOutsideRepo: false,
      deploymentStartBlockRecorded: false,
      eventAbisAndSchemasPinned: false,
      rebuildFromDeploymentBlockTested: false,
      reorgPolicyDocumented: false,
      cursorBackupRestoreVerified: false,
      verifiedCacheRebuildTested: false,
      apiHealthChecksConfigured: false,
      rateLimitingConfigured: false,
      monitoringAndAlertingConfigured: false,
      reindexTestPassed: false,
      diffApiMatchesFixtureState: false,
      clientSyncHashValidationPassed: false,
      noPrivateRpcKeysInClientBundles: false,
    });

    const report = evaluatePhase08IndexerLiveWiring({
      serviceRuntime,
      databaseDryRun,
      healthResponse,
      queryLatency,
      alertRouting,
      operationsReadiness,
      deploymentEvidence,
      rpcProbe: {
        chainIdMatched: false,
        getLogsSucceeded: false,
        removedLogsRejected: false,
        blockAnchorsVerified: false,
        confirmationDepthApplied: false,
        deployedAddressesUsed: false,
        noRpcSecretMaterialInReport: false,
      },
      serviceWiring: {
        syncRouteMounted: false,
        healthRouteMounted: false,
        serviceHostConfigured: false,
        databaseEndpointExternal: false,
        rpcEndpointExternal: false,
        monitoringEndpointConfigured: false,
      },
    });

    expect(report).toMatchObject({
      schemaVersion: "phase08.indexer.live_wiring.v1",
      authority: "non_canonical_indexer_live_wiring_gate",
      status: "blocked",
      canonicalAuthority: false,
      warnings: ["indexer_live_wiring_gate_is_not_deployment_approval"],
    });
    expect(report.blockers).toContain("service_runtime_ready_for_dry_run_missing");
    expect(report.blockers).toContain("database_dry_run_passed_missing");
    expect(report.blockers).toContain("health_endpoint_ready_for_traffic_missing");
    expect(report.blockers).toContain("query_latency_probe_passed_missing");
    expect(report.blockers).toContain("alert_routing_ready_missing");
    expect(report.blockers).toContain("operations_readiness_rehearsal_ready_missing");
    expect(report.blockers).toContain("deployment_evidence_rehearsal_ready_missing");
    expect(report.blockers).toContain("rpc_get_logs_succeeded_missing");
    expect(report.blockers).toContain("monitoring_endpoint_configured_missing");
    expect(report.checks).toContain("service_runtime_sync_route_mounted");
    expect(report.checks).toContain("service_runtime_health_route_mounted");
    expect(isPhase08IndexerLiveWiringCanonicalAuthority()).toBe(false);
  });

  it("accepts Phase 08 fixture-backed live wiring evidence without granting deployment authority", async () => {
    const migrationSql = readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8");
    const harness = new Phase08IndexerSyncHarness([buildPhase08DevCanonRegisteredEvent()]);
    await expect(harness.ingestRange(100, 100)).resolves.toBe(1);
    const syncEndpoint = new Phase08VerifiedCanonSyncEndpoint(harness.api);
    const healthReport = evaluatePhase08IndexerHealth({
      expectedChainId: 84532,
      cursor: harness.store.getCursor(),
      currentHeadBlock: 100,
      records: harness.store.listRecords(),
      readiness: {
        productionRpcConfigured: true,
        productionDatabaseConfigured: true,
        deployedServiceConfigured: true,
        alertingConfigured: true,
      },
    });
    const healthEndpoint = new Phase08IndexerHealthEndpoint(
      { getHealthReport: () => healthReport },
      steppedClock([1_000, 1_005]),
    );
    const serviceRuntime = new Phase08IndexerServiceRuntime({
      env: buildReadyPhase08RuntimeEnv(),
      syncEndpoint,
      guiManifestStatusEndpoint: buildPhase09GuiManifestStatusEndpoint(),
      healthEndpoint,
      settlementEndpoint: buildEmptyPhase21SettlementEndpoint(),
      titleEndpoint: buildEmptyPhase21TitleEndpoint(),
      governanceEndpoint: buildEmptyPhase13GovernanceEndpoint(),
    }).startupReport();
    const databaseDryRun = await new Phase08PostgresDatabaseDryRun({
      migrationSql,
      databaseUrlConfigured: true,
      migrationRunnerConfigured: true,
      backupsConfigured: true,
      runner: new FakePhase08PostgresTransactionRunner(),
      finalizedBlockLag: 5,
      clock: () => new Date("2026-05-26T00:00:00.000Z"),
      probeEvent: buildPhase08DevCanonRegisteredEvent({
        blockNumber: 220,
        logIndex: 3,
        recordId: "live-wiring-probe-record",
        manifestHash: "sha256:" + "a".repeat(64),
      }),
    }).run();
    const healthResponse = await healthEndpoint.handle({ method: "GET", path: PHASE08_INDEXER_HEALTH_PATH });
    const queryLatency = await new Phase08IndexerQueryLatencyProbe({
      endpoint: syncEndpoint,
      request: {
        method: "POST",
        path: PHASE08_VERIFIED_CANON_SYNC_PATH,
        body: {
          clientVersion: "phase08-dev-client",
          schemaVersion: "phase08.sync.v1",
          localCanonVersion: "phase08-empty",
          chainId: 84532,
        },
      },
      warnAfterMs: 50,
      failAfterMs: 100,
      now: steppedClock([2_000, 2_012]),
    }).run();
    const alertRouting = routePhase08IndexerAlerts({
      alertingConfigured: true,
      routes: [{ routeId: "indexer-ops", minimumSeverity: "info", enabled: true }],
      telemetryReports: [healthReport.telemetry, queryLatency.telemetry],
    });
    const operationsReadiness = evaluatePhase08IndexerOperationsReadiness({
      runbookMarkdown: readFileSync(PHASE08_INDEXER_OPERATIONS_RUNBOOK_PATH, "utf8"),
      productionRpcCredentialsConfigured: true,
      productionDatabaseDryRunCompleted: true,
      backupRestoreVerified: true,
      deployedMonitoringConfigured: true,
      serviceHostingConfigured: true,
    });
    const deploymentEvidence = evaluatePhase08IndexerDeploymentEvidence({
      environmentRpcConfiguredOutsideRepo: true,
      deploymentStartBlockRecorded: true,
      eventAbisAndSchemasPinned: true,
      rebuildFromDeploymentBlockTested: true,
      reorgPolicyDocumented: true,
      cursorBackupRestoreVerified: true,
      verifiedCacheRebuildTested: true,
      apiHealthChecksConfigured: true,
      rateLimitingConfigured: true,
      monitoringAndAlertingConfigured: true,
      reindexTestPassed: true,
      diffApiMatchesFixtureState: true,
      clientSyncHashValidationPassed: true,
      noPrivateRpcKeysInClientBundles: true,
    });

    const report = evaluatePhase08IndexerLiveWiring({
      serviceRuntime,
      databaseDryRun,
      healthResponse,
      queryLatency,
      alertRouting,
      operationsReadiness,
      deploymentEvidence,
      rpcProbe: {
        chainIdMatched: true,
        getLogsSucceeded: true,
        removedLogsRejected: true,
        blockAnchorsVerified: true,
        confirmationDepthApplied: true,
        deployedAddressesUsed: true,
        noRpcSecretMaterialInReport: true,
      },
      serviceWiring: {
        syncRouteMounted: true,
        healthRouteMounted: true,
        serviceHostConfigured: true,
        databaseEndpointExternal: true,
        rpcEndpointExternal: true,
        monitoringEndpointConfigured: true,
      },
    });

    expect(report.status).toBe("ready_for_live_rehearsal");
    expect(report.blockers).toEqual([]);
    expect(report.checks).toEqual([
      "service_runtime_ready_for_dry_run",
      "service_runtime_sync_route_mounted",
      "service_runtime_health_route_mounted",
      "database_dry_run_passed",
      "health_endpoint_ready_for_traffic",
      "query_latency_probe_passed",
      "alert_routing_ready",
      "alert_route_delivery_verified",
      "operations_readiness_rehearsal_ready",
      "deployment_evidence_rehearsal_ready",
      "rpc_chain_id_matched",
      "rpc_get_logs_succeeded",
      "rpc_removed_logs_rejected",
      "rpc_block_anchors_verified",
      "rpc_confirmation_depth_applied",
      "rpc_deployed_addresses_used",
      "rpc_report_has_no_secret_material",
      "service_sync_route_mounted",
      "service_health_route_mounted",
      "service_host_configured",
      "database_endpoint_externalized",
      "rpc_endpoint_externalized",
      "monitoring_endpoint_configured",
    ]);
    expect(report.canonicalAuthority).toBe(false);
    expect(JSON.stringify(report)).not.toContain("secret-password");
  });

  it("executes the Phase 08 Postgres migration body and journals its checksum in one transaction", async () => {
    const migrationSql = readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8");
    const runner = new FakePhase08PostgresTransactionRunner();
    const executor = new Phase08PostgresMigrationExecutor(runner);

    const result = await executor.execute(migrationSql);

    expect(executor.isCanonicalAuthority()).toBe(false);
    expect(result.authority).toBe("non_canonical_indexer_mirror");
    expect(result.migrationId).toBe(PHASE08_POSTGRES_MIGRATION_ID);
    expect(result.checksumSha256).toBe(checksumMigration(migrationSql));
    expect(result.statementLabels).toEqual(["guard_migration_checksum", "execute_migration", "journal_migration"]);
    expect(runner.commits).toEqual([true]);
    expect(runner.transactions.map((transaction) => transaction.map((statement) => statement.label))).toEqual([
      ["guard_migration_checksum", "execute_migration", "journal_migration"],
    ]);

    const migrationStatement = runner.transactions[0]?.find((statement) => statement.label === "execute_migration");
    expect(migrationStatement?.text.trim().toLowerCase().startsWith("begin;")).toBe(false);
    expect(migrationStatement?.text.trim().toLowerCase().endsWith("commit;")).toBe(false);
    expect(migrationStatement?.text).toContain("CREATE TABLE IF NOT EXISTS phase08_verified_records");

    const journalStatement = runner.transactions[0]?.find((statement) => statement.label === "journal_migration");
    expect(journalStatement?.values).toEqual([PHASE08_POSTGRES_MIGRATION_ID, result.checksumSha256]);

    const guardStatement = runner.transactions[0]?.find((statement) => statement.label === "guard_migration_checksum");
    expect(guardStatement?.text).toContain("to_regclass('phase08_schema_migrations')");
    expect(guardStatement?.text).toContain("checksum drift");
    expect(guardStatement?.values).toEqual([]);
  });

  it("rejects invalid Phase 08 Postgres migrations before opening a transaction", async () => {
    const migrationSql = readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8").replace(
      "CREATE TABLE IF NOT EXISTS phase08_indexer_cursor",
      "CREATE TABLE IF NOT EXISTS phase08_missing_cursor",
    );
    const runner = new FakePhase08PostgresTransactionRunner();
    const executor = new Phase08PostgresMigrationExecutor(runner);

    await expect(executor.execute(migrationSql)).rejects.toThrow("Phase 08 Postgres migration contract failed");
    expect(runner.transactions).toEqual([]);
    expect(runner.commits).toEqual([]);
  });

  it("wires Phase 08 Postgres statements through a live-client transaction runner", async () => {
    const pool = new FakePhase08PgPool();
    const runner = new Phase08NodePostgresTransactionRunner(pool);
    const writer = new Phase08PostgresVerifiedRecordWriter(runner, {
      finalizedBlockLag: 5,
      clock: () => new Date("2026-05-24T00:00:00.000Z"),
    });

    await writer.writeVerifiedEvent(
      buildPhase08DevCanonRegisteredEvent({
        blockNumber: 212,
        logIndex: 1,
        recordId: "postgres-live-runner-record",
        manifestHash: "sha256:" + "f".repeat(64),
      }),
    );

    expect(pool.connectCount).toBe(1);
    expect(pool.client.releaseErrors).toEqual([undefined]);
    expect(pool.client.queries.map((query) => query.text.trim().split(/\s+/)[0])).toEqual([
      "BEGIN",
      "INSERT",
      "INSERT",
      "INSERT",
      "COMMIT",
    ]);
    expect(pool.client.queries[2]?.values?.slice(0, 5)).toEqual([
      84532,
      "postgres-live-runner-record",
      "Region",
      "ACTIVE",
      "sha256:" + "f".repeat(64),
    ]);
  });

  it("rolls back Phase 08 live-client transactions on statement failure", async () => {
    const pool = new FakePhase08PgPool("phase08_indexer_cursor");
    const runner = new Phase08NodePostgresTransactionRunner(pool);
    const writer = new Phase08PostgresVerifiedRecordWriter(runner, {
      finalizedBlockLag: 5,
      clock: () => new Date("2026-05-24T00:00:00.000Z"),
    });

    await expect(
      writer.acceptVerifiedEvent(
        buildPhase08DevCanonRegisteredEvent({
          blockNumber: 213,
          logIndex: 0,
          recordId: "postgres-live-runner-failing-record",
          manifestHash: "sha256:" + "9".repeat(64),
        }),
      ),
    ).rejects.toThrow("Injected live Postgres failure for phase08_indexer_cursor");

    expect(pool.client.queries.map((query) => query.text.trim().split(/\s+/)[0])).toEqual([
      "BEGIN",
      "INSERT",
      "INSERT",
      "INSERT",
      "ROLLBACK",
    ]);
    expect(pool.client.releaseErrors[0]?.message).toBe("Injected live Postgres failure for phase08_indexer_cursor");
  });

  it("retries Phase 08 idempotent Postgres writes after transient transaction failures", async () => {
    const flaky = new FakePhase08FlakyTransactionRunner([postgresError("40001", "serialization failure")]);
    const retrying = new Phase08RetryingTransactionRunner(flaky, { maxAttempts: 3 });
    const writer = new Phase08PostgresVerifiedRecordWriter(retrying, {
      finalizedBlockLag: 5,
      clock: () => new Date("2026-05-24T00:00:00.000Z"),
    });

    const result = await writer.writeVerifiedEvent(
      buildPhase08DevCanonRegisteredEvent({
        blockNumber: 214,
        logIndex: 2,
        recordId: "postgres-retry-record",
        manifestHash: "sha256:" + "8".repeat(64),
      }),
    );

    expect(result.record.recordId).toBe("postgres-retry-record");
    expect(isPhase08RetryablePostgresError(postgresError("40001", "serialization failure"))).toBe(true);
    expect(retrying.getAttemptRecords()).toEqual([
      {
        attempt: 1,
        retryable: true,
        errorCode: "40001",
        message: "serialization failure",
      },
    ]);
    expect(flaky.transactions.map((transaction) => transaction.map((statement) => statement.label))).toEqual([
      ["upsert_metadata", "upsert_verified_record", "upsert_cursor"],
      ["upsert_metadata", "upsert_verified_record", "upsert_cursor"],
    ]);
  });

  it("does not retry Phase 08 Postgres writes after non-transient transaction failures", async () => {
    const flaky = new FakePhase08FlakyTransactionRunner([postgresError("23505", "unique violation")]);
    const retrying = new Phase08RetryingTransactionRunner(flaky, { maxAttempts: 3 });
    const writer = new Phase08PostgresVerifiedRecordWriter(retrying, {
      finalizedBlockLag: 5,
      clock: () => new Date("2026-05-24T00:00:00.000Z"),
    });

    await expect(
      writer.acceptVerifiedEvent(
        buildPhase08DevCanonRegisteredEvent({
          blockNumber: 215,
          logIndex: 0,
          recordId: "postgres-no-retry-record",
          manifestHash: "sha256:" + "7".repeat(64),
        }),
      ),
    ).rejects.toThrow("unique violation");

    expect(isPhase08RetryablePostgresError(postgresError("23505", "unique violation"))).toBe(false);
    expect(retrying.getAttemptRecords()).toEqual([
      {
        attempt: 1,
        retryable: false,
        errorCode: "23505",
        message: "unique violation",
      },
    ]);
    expect(flaky.transactions.map((transaction) => transaction.map((statement) => statement.label))).toEqual([
      ["upsert_metadata", "upsert_verified_record", "upsert_cursor"],
    ]);
  });

  it("blocks Phase 08 indexer runtime startup when production service configuration is missing", () => {
    const report = evaluatePhase08IndexerRuntimeConfig({});

    expect(report.authority).toBe("non_canonical_indexer_runtime");
    expect(report.status).toBe("blocked");
    expect(report.config).toBeUndefined();
    expect(report.blockers).toEqual([
      "missing_phase08_indexer_rpc_url",
      "missing_phase08_indexer_database_url",
      "missing_phase08_indexer_chain_id",
      "missing_phase08_indexer_contract_addresses",
      "missing_phase08_indexer_deployment_start_block",
      "missing_phase08_indexer_confirmation_depth",
      "missing_phase08_indexer_health_port",
    ]);
  });

  it("builds a redacted Phase 08 indexer runtime dry-run configuration", () => {
    const report = evaluatePhase08IndexerRuntimeConfig({
      [PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl]: "https://rpc.example.invalid/v2/not-a-committed-secret",
      [PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl]:
        "postgresql://indexer:secret-password@db.example.invalid:5432/frontier?sslmode=require",
      [PHASE08_INDEXER_RUNTIME_ENV_KEYS.chainId]: "84532",
      [PHASE08_INDEXER_RUNTIME_ENV_KEYS.contractAddresses]: [
        "0x" + "A".repeat(40),
        "0x" + "b".repeat(40),
        "0x" + "a".repeat(40),
      ].join(","),
      [PHASE08_INDEXER_RUNTIME_ENV_KEYS.deploymentStartBlock]: "100",
      [PHASE08_INDEXER_RUNTIME_ENV_KEYS.confirmationDepth]: "12",
      [PHASE08_INDEXER_RUNTIME_ENV_KEYS.healthPort]: "8080",
    });

    expect(report.status).toBe("ready_for_dry_run");
    expect(report.blockers).toEqual([]);
    expect(report.config).toEqual({
      chainId: 84532,
      contractAddresses: ["0x" + "a".repeat(40), "0x" + "b".repeat(40)],
      deploymentStartBlock: 100,
      confirmationDepth: 12,
      healthPort: 8080,
      rpcEndpoint: {
        protocol: "https",
        host: "rpc.example.invalid",
      },
      databaseEndpoint: {
        protocol: "postgresql",
        host: "db.example.invalid:5432",
      },
    });
    expect(JSON.stringify(report)).not.toContain("secret-password");
    expect(JSON.stringify(report)).not.toContain("not-a-committed-secret");
  });

  it("blocks Phase 08 service runtime dispatch when startup configuration is missing", async () => {
    const harness = new Phase08IndexerSyncHarness([]);
    const runtime = new Phase08IndexerServiceRuntime({
      env: {},
      syncEndpoint: new Phase08VerifiedCanonSyncEndpoint(harness.api),
      guiManifestStatusEndpoint: buildPhase09GuiManifestStatusEndpoint(),
      healthEndpoint: new Phase08IndexerHealthEndpoint({
        getHealthReport: () =>
          evaluatePhase08IndexerHealth({
            expectedChainId: 84532,
            records: [],
            readiness: {
              productionRpcConfigured: false,
              productionDatabaseConfigured: false,
              deployedServiceConfigured: false,
              alertingConfigured: false,
            },
          }),
      }),
      settlementEndpoint: buildEmptyPhase21SettlementEndpoint(),
      titleEndpoint: buildEmptyPhase21TitleEndpoint(),
      governanceEndpoint: buildEmptyPhase13GovernanceEndpoint(),
    });

    const startup = runtime.startupReport();
    const response = await runtime.handle({
      method: "POST",
      path: PHASE08_VERIFIED_CANON_SYNC_PATH,
      body: {
        clientVersion: "phase08-dev-client",
        schemaVersion: "phase08.sync.v1",
        localCanonVersion: "phase08-empty",
        chainId: 84532,
      },
    });

    expect(runtime.isCanonicalAuthority()).toBe(false);
    expect(startup).toMatchObject({
      schemaVersion: "phase08.indexer.service_runtime.v1",
      authority: "non_canonical_indexer_service_runtime",
      status: "blocked",
      mountedRoutes: [
        PHASE08_VERIFIED_CANON_SYNC_PATH,
        PHASE09_GUI_MANIFEST_STATUS_PATH,
        PHASE08_INDEXER_HEALTH_PATH,
        PHASE21_SETTLEMENT_SYNC_PATH,
        PHASE21_ECONOMY_BALANCE_PATH,
        PHASE21_TITLE_GET_PATH,
        PHASE21_TITLES_BY_OWNER_PATH,
        PHASE13_GOVERNANCE_SYNC_PATH,
        PHASE13_GOVERNANCE_PROPOSAL_PATH,
        PHASE13_GOVERNANCE_VOTES_PATH,
      ],
      blockers: [
        "missing_phase08_indexer_rpc_url",
        "missing_phase08_indexer_database_url",
        "missing_phase08_indexer_chain_id",
        "missing_phase08_indexer_contract_addresses",
        "missing_phase08_indexer_deployment_start_block",
        "missing_phase08_indexer_confirmation_depth",
        "missing_phase08_indexer_health_port",
      ],
    });
    expect(response).toMatchObject({
      statusCode: 503,
      body: {
        authority: "non_canonical_indexer_service_runtime",
        ok: false,
        errors: startup.blockers,
      },
    });
  });

  it("dispatches Phase 08 service runtime requests through mounted fixture endpoints", async () => {
    const harness = new Phase08IndexerSyncHarness([buildPhase08DevCanonRegisteredEvent()]);
    await expect(harness.ingestRange(100, 100)).resolves.toBe(1);
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const settlementId = "0x" + "e".repeat(64);
    const account = settlementPackage.balanceDeltas[0]!.account;
    const assetId = settlementPackage.balanceDeltas[0]!.assetId;
    const reasonHash = settlementPackage.balanceDeltas[0]!.reasonHash;
    const settlementStore = new Phase21SettlementEventStore();
    await settlementStore.acceptVerifiedEvent(
      decodePhase21SettlementRegistryLog(
        {
          address: settlementPackage.settlementRegistryAddress,
          blockNumber: "0x140",
          transactionHash: "0x" + "f".repeat(64),
          logIndex: "0x0",
          topics: [SETTLEMENT_RECORDED_TOPIC0, settlementId, settlementPackage.settlementInput.sessionId, abiTopicUint(2)],
          data: abiWords([
            abiAddress(settlementPackage.settlementInput.validator),
            settlementPackage.finalBalanceRoot,
            abiUint(2),
            abiUint(2),
          ]),
        },
        { chainId: 84532 },
      )!,
    );
    await settlementStore.acceptVerifiedEvent(
      decodePhase21SettlementRegistryLog(
        {
          address: settlementPackage.settlementRegistryAddress,
          blockNumber: "0x140",
          transactionHash: "0x" + "f".repeat(64),
          logIndex: "0x1",
          topics: [ECONOMY_BALANCE_CHANGED_TOPIC0, settlementId, abiAddress(account), assetId],
          data: abiWords([abiInt(100), abiUint(105), reasonHash]),
        },
        { chainId: 84532 },
      )!,
    );
    const titleId = "0x" + "7".repeat(64);
    const titleOwner = "0x" + "a".repeat(40);
    const titleRecord: Phase21IndexedTitleRecord = {
      titleId,
      kind: "LandDeed",
      definitionId: "0x" + "1".repeat(64),
      locationId: "0x" + "2".repeat(64),
      owner: titleOwner,
      manifestHash: "0x" + "3".repeat(64),
      transferable: true,
      atRisk: false,
      active: true,
      createdAt: "1700000000",
      updatedAt: "1700000100",
      lastEventKind: "TITLE_SETTLEMENT_TRANSFERRED",
      lastSettlementId: settlementId,
      sourceBlockNumber: 320,
      sourceLogIndex: 2,
      sourceTransactionHash: "0x" + "8".repeat(64),
      canonicalAuthority: false,
    };
    const governanceDiff = buildReadyPhase13GovernanceIndexerDiff();
    const governanceProposal = governanceDiff.changedProposals[0];
    const governanceVote = governanceDiff.changedVotes[0];
    const runtime = new Phase08IndexerServiceRuntime({
      env: buildReadyPhase08RuntimeEnv(),
      syncEndpoint: new Phase08VerifiedCanonSyncEndpoint(harness.api),
      guiManifestStatusEndpoint: buildPhase09GuiManifestStatusEndpoint(),
      healthEndpoint: new Phase08IndexerHealthEndpoint({
        getHealthReport: () =>
          evaluatePhase08IndexerHealth({
            expectedChainId: 84532,
            cursor: harness.store.getCursor(),
            currentHeadBlock: 100,
            records: harness.store.listRecords(),
            readiness: {
              productionRpcConfigured: true,
              productionDatabaseConfigured: true,
              deployedServiceConfigured: true,
              alertingConfigured: true,
            },
          }),
      }),
      settlementEndpoint: new Phase21SettlementSyncEndpoint({
        createSettlementDiff: (fromVersion, chainId) => settlementStore.createDiff(fromVersion, chainId),
        getBalance: (chainId, requestedAccount, requestedAssetId) =>
          chainId === 84532 ? settlementStore.getBalance(requestedAccount, requestedAssetId) : undefined,
      }),
      titleEndpoint: new Phase21TitleSyncEndpoint({
        getTitle: (chainId, requestedTitleId) =>
          chainId === 84532 && requestedTitleId === titleId ? titleRecord : undefined,
        listTitlesByOwner: (chainId, owner) => (chainId === 84532 && owner === titleOwner ? [titleRecord] : []),
      }),
      governanceEndpoint: new Phase13GovernanceSyncEndpoint({
        createGovernanceDiff: (fromVersion, chainId) => ({ ...governanceDiff, fromVersion, chainId }),
        getProposal: (chainId, proposalId) =>
          chainId === 84532 && proposalId === governanceProposal.proposalId ? governanceProposal : undefined,
        listVotes: (chainId, proposalId) =>
          chainId === 84532 && proposalId === governanceVote.proposalId ? [governanceVote.vote] : [],
      }),
    });

    const startup = runtime.startupReport();
    const syncResponse = await runtime.handle({
      method: "POST",
      path: PHASE08_VERIFIED_CANON_SYNC_PATH,
      body: {
        clientVersion: "phase08-dev-client",
        schemaVersion: "phase08.sync.v1",
        localCanonVersion: "phase08-empty",
        chainId: 84532,
      },
    });
    const healthResponse = await runtime.handle({ method: "GET", path: PHASE08_INDEXER_HEALTH_PATH });
    const guiManifestStatusResponse = await runtime.handle({
      method: "POST",
      path: PHASE09_GUI_MANIFEST_STATUS_PATH,
      body: { manifestId: "phase09_gui_dev_manifest", manifestKind: "gui" },
    });
    const settlementResponse = await runtime.handle({
      method: "POST",
      path: PHASE21_SETTLEMENT_SYNC_PATH,
      body: { chainId: 84532, fromVersion: "phase21-settlement-empty" },
    });
    const economyBalanceResponse = await runtime.handle({
      method: "POST",
      path: PHASE21_ECONOMY_BALANCE_PATH,
      body: { chainId: 84532, account, assetId },
    });
    const titleGetResponse = await runtime.handle({
      method: "POST",
      path: PHASE21_TITLE_GET_PATH,
      body: { chainId: 84532, titleId },
    });
    const titlesByOwnerResponse = await runtime.handle({
      method: "POST",
      path: PHASE21_TITLES_BY_OWNER_PATH,
      body: { chainId: 84532, owner: titleOwner },
    });
    const governanceSyncResponse = await runtime.handle({
      method: "POST",
      path: PHASE13_GOVERNANCE_SYNC_PATH,
      body: { chainId: 84532, fromVersion: "phase13-governance-empty" },
    });
    const governanceProposalResponse = await runtime.handle({
      method: "POST",
      path: PHASE13_GOVERNANCE_PROPOSAL_PATH,
      body: { chainId: 84532, proposalId: governanceProposal.proposalId },
    });
    const governanceVotesResponse = await runtime.handle({
      method: "POST",
      path: PHASE13_GOVERNANCE_VOTES_PATH,
      body: { chainId: 84532, proposalId: governanceProposal.proposalId },
    });
    const missingResponse = await runtime.handle({ method: "GET", path: "/phase08/missing" });

    expect(startup.status).toBe("ready_for_dry_run");
    expect(startup.blockers).toEqual([]);
    expect(startup.runtimeConfig.config?.healthPort).toBe(8080);
    expect(startup.mountedRoutes).toEqual([
      PHASE08_VERIFIED_CANON_SYNC_PATH,
      PHASE09_GUI_MANIFEST_STATUS_PATH,
      PHASE08_INDEXER_HEALTH_PATH,
      PHASE21_SETTLEMENT_SYNC_PATH,
      PHASE21_ECONOMY_BALANCE_PATH,
      PHASE21_TITLE_GET_PATH,
      PHASE21_TITLES_BY_OWNER_PATH,
      PHASE13_GOVERNANCE_SYNC_PATH,
      PHASE13_GOVERNANCE_PROPOSAL_PATH,
      PHASE13_GOVERNANCE_VOTES_PATH,
    ]);
    expect("response" in syncResponse.body ? syncResponse.body.response.diff?.changedRecords : []).toHaveLength(1);
    expect("report" in healthResponse.body ? healthResponse.body.report.status : undefined).toBe("healthy");
    expect("manifests" in guiManifestStatusResponse.body ? guiManifestStatusResponse.body.manifests[0]?.manifestId : undefined).toBe(
      "phase09_gui_dev_manifest",
    );
    expect("statusHash" in guiManifestStatusResponse.body ? guiManifestStatusResponse.body.statusHash : "").toMatch(/^sha256:/);
    expect(
      "diff" in settlementResponse.body && "changedSettlements" in settlementResponse.body.diff
        ? settlementResponse.body.diff.changedSettlements
        : [],
    ).toHaveLength(1);
    expect("balance" in economyBalanceResponse.body ? economyBalanceResponse.body.balance?.balance : undefined).toBe("105");
    expect("title" in titleGetResponse.body ? titleGetResponse.body.title?.titleId : undefined).toBe(titleId);
    expect("titles" in titlesByOwnerResponse.body ? titlesByOwnerResponse.body.titles.map((title) => title.titleId) : []).toEqual([
      titleId,
    ]);
    expect(
      "diff" in governanceSyncResponse.body && "changedProposals" in governanceSyncResponse.body.diff
        ? governanceSyncResponse.body.diff.changedProposals
        : [],
    ).toHaveLength(1);
    expect("proposal" in governanceProposalResponse.body ? governanceProposalResponse.body.proposal?.proposalId : undefined).toBe(
      governanceProposal.proposalId,
    );
    expect("votes" in governanceVotesResponse.body ? governanceVotesResponse.body.votes[0]?.voter : undefined).toBe(
      governanceVote.vote.voter,
    );
    expect("activationAuthority" in governanceProposalResponse.body ? governanceProposalResponse.body.activationAuthority : true).toBe(
      false,
    );
    expect(missingResponse).toMatchObject({
      statusCode: 404,
      body: {
        authority: "non_canonical_indexer_service_runtime",
        ok: false,
        errors: ["phase08_indexer_service_route_not_found"],
      },
    });
    expect(JSON.stringify(startup)).not.toContain("secret-password");
    expect(JSON.stringify(startup)).not.toContain("not-a-committed-secret");
  });

  it("writes Phase 08 verified records and cursor state through one Postgres transaction", async () => {
    const runner = new FakePhase08PostgresTransactionRunner();
    const writer = new Phase08PostgresVerifiedRecordWriter(runner, {
      finalizedBlockLag: 5,
      clock: () => new Date("2026-05-24T00:00:00.000Z"),
    });

    const result = await writer.writeVerifiedEvent(
      buildPhase08DevCanonRegisteredEvent({
        blockNumber: 210,
        logIndex: 4,
        recordId: "postgres-region-record",
        manifestHash: "sha256:" + "d".repeat(64),
      }),
    );

    expect(writer.isCanonicalAuthority()).toBe(false);
    expect(result.authority).toBe("non_canonical_indexer_mirror");
    expect(result.cursor).toEqual({
      chainId: 84532,
      lastFinalizedBlock: 205,
      lastProcessedBlock: 210,
      lastProcessedLogIndex: 4,
    });
    expect(result.record).toMatchObject({
      recordId: "postgres-region-record",
      manifestHash: "sha256:" + "d".repeat(64),
      sourceBlockNumber: 210,
      sourceLogIndex: 4,
      verifiedAtIso: "2026-05-24T00:00:00.000Z",
    });
    expect(result.statementLabels).toEqual(["upsert_metadata", "upsert_verified_record", "upsert_cursor"]);
    expect(runner.commits).toEqual([true]);
    expect(runner.transactions.map((transaction) => transaction.map((statement) => statement.label))).toEqual([
      ["upsert_metadata", "upsert_verified_record", "upsert_cursor"],
    ]);

    const recordStatement = runner.transactions[0]?.find((statement) => statement.label === "upsert_verified_record");
    expect(recordStatement?.values.slice(0, 5)).toEqual([
      84532,
      "postgres-region-record",
      "Region",
      "ACTIVE",
      "sha256:" + "d".repeat(64),
    ]);
  });

  it("aborts Phase 08 Postgres cursor advancement when a transaction statement fails", async () => {
    const runner = new FakePhase08PostgresTransactionRunner("upsert_cursor");
    const writer = new Phase08PostgresVerifiedRecordWriter(runner, {
      finalizedBlockLag: 5,
      clock: () => new Date("2026-05-24T00:00:00.000Z"),
    });

    await expect(
      writer.acceptVerifiedEvent(
        buildPhase08DevCanonRegisteredEvent({
          blockNumber: 211,
          logIndex: 0,
          recordId: "postgres-failing-record",
          manifestHash: "sha256:" + "e".repeat(64),
        }),
      ),
    ).rejects.toThrow("Injected Phase 08 Postgres failure at upsert_cursor");

    expect(runner.commits).toEqual([false]);
    expect(runner.transactions.map((transaction) => transaction.map((statement) => statement.label))).toEqual([
      ["upsert_metadata", "upsert_verified_record", "upsert_cursor"],
    ]);
  });

  it("rejects out-of-sequence relay commands", () => {
    const relay = new Phase15CommandRelay();
    const command = {
      session_id: "dev_session",
      participant_id: "dev_participant",
      sequence: 1,
      command_type: "move",
      payload: {},
      previous_hash: "sha256:" + "0".repeat(64),
    };

    expect(relay.accept(command)).toEqual({ accepted: true });
    expect(relay.accept(command)).toEqual({ accepted: false, reason: "out_of_sequence" });
  });

  it("runs Phase 15 session reconnect and replay evidence without settlement authority", () => {
    const runtime = new Phase15SessionRuntime({
      sessionId: "lootable-session-a",
      sessionType: "lootable_arena",
      participants: ["alpha", "beta"],
      canonManifestHash: "sha256:" + "a".repeat(64),
      rulesetHash: "sha256:" + "b".repeat(64),
      preStateHash: "sha256:" + "c".repeat(64),
      reconnectGraceMs: 30_000,
      requiredRiskConfirmations: ["lootable_match", "at_risk_inventory"],
      createdAtMs: 1_000,
    });

    expect(
      runtime.submitCommand({
        session_id: "lootable-session-a",
        participant_id: "alpha",
        character_id: "unit-alpha",
        sequence: 1,
        command_type: "move",
        payload: { to: { x: 1, y: 0 } },
        client_timestamp_ms: 1_100,
        previous_hash: "sha256:" + "0".repeat(64),
        risk_confirmations: ["lootable_match"],
      }),
    ).toEqual({ accepted: false, reason: "missing_risk_confirmation" });

    expect(
      runtime.submitCommand({
        session_id: "lootable-session-a",
        participant_id: "alpha",
        character_id: "unit-alpha",
        sequence: 1,
        command_type: "move",
        payload: { to: { x: 1, y: 0 } },
        client_timestamp_ms: 1_100,
        previous_hash: "sha256:" + "0".repeat(64),
        signature_placeholder: "signed-by-alpha",
        risk_confirmations: ["lootable_match", "at_risk_inventory"],
      } as Phase15RuntimeCommand & { signature_placeholder: string }),
    ).toEqual({ accepted: false, reason: "signature_placeholder_rejected" });

    const accepted = runtime.submitCommand({
      session_id: "lootable-session-a",
      participant_id: "alpha",
      character_id: "unit-alpha",
      sequence: 1,
      command_type: "move",
      payload: { to: { x: 1, y: 0 } },
      client_timestamp_ms: 1_100,
      previous_hash: "sha256:" + "0".repeat(64),
      command_signature: {
        algorithm: "ed25519_test_fixture",
        signature_scope: "phase15_runtime_command_without_signature",
        signature_base64: "bG9jYWxfZml4dHVyZV9zaWduYXR1cmU=",
        local_fixture: true,
      },
      risk_confirmations: ["lootable_match", "at_risk_inventory"],
    });
    expect(accepted.accepted).toBe(true);
    expect(accepted.commandHash).toMatch(/^sha256:/);

    runtime.markDisconnected("alpha", 2_000);
    expect(runtime.reconnect("alpha", 20_000)).toMatchObject({
      accepted: true,
      command_cursor: 1,
      replay_from_sequence: 2,
      snapshot_required: true,
      settlementAuthority: false,
    });

    const sharedPostState = phase15StableHash({ units: { alpha: { hp: 8 }, beta: { hp: 5 } } });
    const evidence = runtime.assembleReplayEvidence({
      alpha: sharedPostState,
      beta: sharedPostState,
    });

    expect(evidence).toMatchObject({
      schemaVersion: "phase15.session_runtime_replay.v1",
      authority: "non_canonical_session_runtime",
      session_id: "lootable-session-a",
      session_type: "lootable_arena",
      desync_detected: false,
      validation_mode: "strict",
      settlement_targets: ["pvp_result_settlement", "lootable_arena_outcome_evidence"],
      risk_workflows: ["lootable_arena_at_risk_inventory_review"],
      settlement_recommendation: "validator_review",
      settlementAuthority: false,
      participant_cursors: { alpha: 1, beta: 0 },
    });
    expect(evidence.command_log_hash).toMatch(/^sha256:/);
    expect(evidence.replay_hash).toMatch(/^sha256:/);
    expect(evidence.disconnected_participants).toEqual([]);
  });

  it("quarantines Phase 15 desync evidence and blocks expired reconnect resume", () => {
    const runtime = new Phase15SessionRuntime({
      sessionId: "hardcore-session-a",
      sessionType: "hardcore_zone",
      participants: ["alpha", "beta"],
      canonManifestHash: "sha256:" + "1".repeat(64),
      rulesetHash: "sha256:" + "2".repeat(64),
      preStateHash: "sha256:" + "3".repeat(64),
      reconnectGraceMs: 5_000,
      requiredRiskConfirmations: ["hardcore_death"],
    });

    runtime.markDisconnected("beta", 10_000);
    expect(runtime.reconnect("beta", 20_001)).toMatchObject({
      accepted: false,
      reason: "reconnect_grace_expired",
      snapshot_required: true,
      settlementAuthority: false,
    });

    expect(
      runtime.submitCommand(
        {
          session_id: "hardcore-session-a",
          participant_id: "beta",
          character_id: "unit-beta",
          sequence: 1,
          command_type: "wait",
          payload: {},
          client_timestamp_ms: 20_100,
          previous_hash: "sha256:" + "0".repeat(64),
          risk_confirmations: ["hardcore_death"],
        },
        20_100,
      ),
    ).toEqual({ accepted: false, reason: "participant_disconnect_grace_expired" });

    const evidence = runtime.assembleReplayEvidence({
      alpha: phase15StableHash({ winner: "alpha" }),
      beta: phase15StableHash({ winner: "beta" }),
    });

    expect(evidence.desync_detected).toBe(true);
    expect(evidence.validation_mode).toBe("quarantine");
    expect(evidence.settlement_targets).toEqual(["hardcore_death_resurrection_update"]);
    expect(evidence.risk_workflows).toEqual(["hardcore_resurrection_window_handoff"]);
    expect(evidence.settlement_recommendation).toBe("quarantine");
    expect(evidence.disconnected_participants).toEqual(["beta"]);
    expect(evidence.settlementAuthority).toBe(false);
  });

  it("maps Phase 15 hostile and bounty sessions into settlement handoff targets", () => {
    const baseConfig = {
      participants: ["alpha", "beta"],
      canonManifestHash: "sha256:" + "4".repeat(64),
      rulesetHash: "sha256:" + "5".repeat(64),
      preStateHash: "sha256:" + "6".repeat(64),
      reconnectGraceMs: 10_000,
    };
    const sharedPostState = phase15StableHash({ winner: "alpha", validated: false });

    const hostileEvidence = new Phase15SessionRuntime({
      ...baseConfig,
      sessionId: "hostile-zone-a",
      sessionType: "hostile_zone_pvp",
      requiredRiskConfirmations: ["lootable_zone"],
    }).assembleReplayEvidence({ alpha: sharedPostState, beta: sharedPostState });
    expect(hostileEvidence).toMatchObject({
      validation_mode: "strict",
      settlement_targets: ["pvp_result_settlement", "corpse_ghost_workflow_creation"],
      risk_workflows: ["corpse_ghost_handoff"],
      settlement_recommendation: "validator_review",
      settlementAuthority: false,
    });

    const bountyEvidence = new Phase15SessionRuntime({
      ...baseConfig,
      sessionId: "bounty-session-a",
      sessionType: "bounty_pursuit",
      requiredRiskConfirmations: ["bounty_target_exposure"],
    }).assembleReplayEvidence({ alpha: sharedPostState, beta: sharedPostState });
    expect(bountyEvidence).toMatchObject({
      validation_mode: "strict",
      settlement_targets: ["pvp_result_settlement", "bounty_claim_settlement"],
      risk_workflows: ["bounty_claim_review"],
      settlement_recommendation: "validator_review",
      settlementAuthority: false,
    });
  });

  it("builds Phase 15 anti-cheat integrity review without settlement authority", () => {
    const review = buildPhase15NetworkIntegrityReview({
      sessionId: "lootable-integrity-a",
      sessionType: "lootable_arena",
      commands: [
        {
          participantId: "alpha",
          sequence: 1,
          clientTimestampMs: 1_000,
          serverReceivedAtMs: 1_080,
          previousHashValid: true,
          actionLegal: true,
          distanceMoved: 3,
          movementLimit: 3,
          cooldownAvailable: true,
        },
      ],
      desyncDetected: false,
      disconnectedParticipants: [],
      repeatedPairEvents: 0,
      duplicateDeviceSessionRisk: false,
      highValueRewardAttempt: true,
    });

    expect(isPhase15NetworkIntegrityReviewCanonicalAuthority()).toBe(false);
    expect(review).toMatchObject({
      schemaVersion: "phase15.network_integrity_review.v1",
      authority: "non_canonical_anti_cheat_review",
      validationMode: "strict",
      riskScore: 0,
      rewardQuarantine: false,
      settlementRecommendation: "validator_review",
      settlementAuthority: false,
    });
    expect(review.checks).toContain("command_timing_data_present");
    expect(review.checks).toContain("anti_cheat_handoff_clean");
    expect(review.checks).toContain("high_risk_session_requires_strict_review");
  });

  it("quarantines Phase 15 anti-cheat anomalies for validator review", () => {
    const review = buildPhase15NetworkIntegrityReview({
      sessionId: "hostile-integrity-a",
      sessionType: "hostile_zone_pvp",
      commands: [
        {
          participantId: "alpha",
          sequence: 1,
          clientTimestampMs: 2_000,
          serverReceivedAtMs: 1_900,
          previousHashValid: false,
          actionLegal: false,
          distanceMoved: 8,
          movementLimit: 3,
          cooldownAvailable: false,
        },
      ],
      desyncDetected: true,
      disconnectedParticipants: ["beta"],
      repeatedPairEvents: 3,
      duplicateDeviceSessionRisk: true,
      highValueRewardAttempt: true,
    });

    expect(review.validationMode).toBe("quarantine");
    expect(review.rewardQuarantine).toBe(true);
    expect(review.settlementRecommendation).toBe("quarantine");
    expect(review.flags).toContain("invalid_previous_hash:alpha:1");
    expect(review.flags).toContain("illegal_action:alpha:1");
    expect(review.flags).toContain("impossible_movement:alpha:1");
    expect(review.flags).toContain("cooldown_violation:alpha:1");
    expect(review.flags).toContain("command_timing_anomaly:alpha:1");
    expect(review.flags).toContain("replay_determinism_mismatch");
    expect(review.flags).toContain("suspicious_disconnect:beta");
    expect(review.flags).toContain("repeated_kill_or_loot_pattern");
    expect(review.flags).toContain("duplicate_device_session_risk");
    expect(review.flags).toContain("reward_quarantine_required");
    expect(review.settlementAuthority).toBe(false);
  });

  it("enforces clean Phase 15 replay evidence before validator settlement review", () => {
    const session = {
      sessionId: "lootable-enforcement-clean",
      sessionType: "lootable_arena" as const,
      participants: ["alpha", "beta"],
      canonManifestHash: "sha256:" + "a".repeat(64),
      rulesetHash: "sha256:" + "b".repeat(64),
      preStateHash: "sha256:" + "c".repeat(64),
      reconnectGraceMs: 30_000,
      requiredRiskConfirmations: ["lootable_match", "at_risk_inventory"],
      createdAtMs: 1_000,
    };
    const runtime = new Phase15SessionRuntime(session);
    const move = {
      session_id: session.sessionId,
      participant_id: "alpha",
      character_id: "alpha-char",
      sequence: 1,
      command_type: "MOVE_UNIT",
      payload: { from: { x: 0, y: 0 }, to: { x: 1, y: 1 } },
      client_timestamp_ms: 1_100,
      previous_hash: session.preStateHash,
      risk_confirmations: ["lootable_match", "at_risk_inventory"],
    };
    expect(runtime.submitCommand(move, 1_120).accepted).toBe(true);
    const attack = {
      session_id: session.sessionId,
      participant_id: "alpha",
      character_id: "alpha-char",
      sequence: 2,
      command_type: "BASIC_ATTACK",
      payload: { target: "beta-char" },
      client_timestamp_ms: 1_900,
      previous_hash: phase15StableHash(move),
      risk_confirmations: ["lootable_match", "at_risk_inventory"],
    };
    expect(runtime.submitCommand(attack, 1_930).accepted).toBe(true);
    const evidence = runtime.assembleReplayEvidence({
      alpha: "sha256:" + "d".repeat(64),
      beta: "sha256:" + "d".repeat(64),
    });
    const commandLog = runtime.commandLog();
    const decision = enforcePhase15AntiCheatReplay({
      session,
      replayEvidence: evidence,
      commandLog,
      highValueRewardAttempt: true,
      rules: {
        allowedCommandTypes: ["MOVE_UNIT", "BASIC_ATTACK"],
        maxMovementDistanceByCommandType: { MOVE_UNIT: 3 },
        validCharactersByParticipant: { alpha: ["alpha-char"], beta: ["beta-char"] },
      },
    });

    expect(isPhase15AntiCheatReplayEnforcementCanonicalAuthority()).toBe(false);
    expect(buildPhase15CommandLogHash(commandLog)).toBe(evidence.command_log_hash);
    expect(decision).toMatchObject({
      schemaVersion: "phase15.anti_cheat_replay_enforcement.v1",
      authority: "non_canonical_anti_cheat_replay_enforcement",
      replayDeterministic: true,
      commandLogHashMatches: true,
      replayHashMatches: true,
      strictMode: true,
      enforcementAction: "allow_validator_review",
      settlementGate: "validator_review",
      settlementAuthority: false,
      canonicalAuthority: false,
      clientSettlementAllowed: false,
    });
    expect(decision.blockers).toEqual([]);
    expect(decision.checks).toContain("deterministic_replay_hashes_verified");
    expect(decision.checks).toContain("settlement_candidate_requires_validator_review");
    expect(decision.integrityReview.settlementAuthority).toBe(false);
  });

  it("quarantines high-value Phase 15 replay rewards on impossible movement", () => {
    const session = {
      sessionId: "hostile-enforcement-quarantine",
      sessionType: "hostile_zone_pvp" as const,
      participants: ["alpha", "beta"],
      canonManifestHash: "sha256:" + "1".repeat(64),
      rulesetHash: "sha256:" + "2".repeat(64),
      preStateHash: "sha256:" + "3".repeat(64),
      reconnectGraceMs: 5_000,
      createdAtMs: 2_000,
    };
    const runtime = new Phase15SessionRuntime(session);
    const impossibleMove = {
      session_id: session.sessionId,
      participant_id: "alpha",
      character_id: "alpha-char",
      sequence: 1,
      command_type: "MOVE_UNIT",
      payload: { from: { x: 0, y: 0 }, to: { x: 8, y: 0 } },
      client_timestamp_ms: 2_100,
      previous_hash: session.preStateHash,
    };
    expect(runtime.submitCommand(impossibleMove, 2_150).accepted).toBe(true);
    const evidence = runtime.assembleReplayEvidence({
      alpha: "sha256:" + "4".repeat(64),
      beta: "sha256:" + "4".repeat(64),
    });
    const decision = enforcePhase15AntiCheatReplay({
      session,
      replayEvidence: evidence,
      commandLog: runtime.commandLog(),
      highValueRewardAttempt: true,
      repeatedPairEvents: 3,
      rules: {
        allowedCommandTypes: ["MOVE_UNIT"],
        maxMovementDistanceByCommandType: { MOVE_UNIT: 3 },
        validCharactersByParticipant: { alpha: ["alpha-char"], beta: ["beta-char"] },
      },
    });

    expect(decision.commandLogHashMatches).toBe(true);
    expect(decision.replayHashMatches).toBe(true);
    expect(decision.enforcementAction).toBe("quarantine_rewards");
    expect(decision.settlementGate).toBe("quarantine");
    expect(decision.flags).toContain("impossible_movement:alpha:1");
    expect(decision.flags).toContain("repeated_kill_or_loot_pattern");
    expect(decision.flags).toContain("reward_quarantine_required");
    expect(decision.checks).toContain("settlement_quarantined_pending_replay_review");
    expect(decision.clientSettlementAllowed).toBe(false);
  });

  it("rejects forged Phase 15 replay evidence before settlement handoff", () => {
    const session = {
      sessionId: "ranked-enforcement-reject",
      sessionType: "ranked_pvp" as const,
      participants: ["alpha"],
      canonManifestHash: "sha256:" + "5".repeat(64),
      rulesetHash: "sha256:" + "6".repeat(64),
      preStateHash: "sha256:" + "7".repeat(64),
      reconnectGraceMs: 10_000,
      createdAtMs: 3_000,
    };
    const runtime = new Phase15SessionRuntime(session);
    const command = {
      session_id: session.sessionId,
      participant_id: "alpha",
      character_id: "alpha-char",
      sequence: 1,
      command_type: "BASIC_ATTACK",
      payload: { target: "beta-char" },
      client_timestamp_ms: 3_200,
      previous_hash: session.preStateHash,
    };
    expect(runtime.submitCommand(command, 3_220).accepted).toBe(true);
    const evidence = runtime.assembleReplayEvidence({ alpha: "sha256:" + "8".repeat(64) });
    const forgedEvidence = {
      ...evidence,
      command_log_hash: "sha256:" + "0".repeat(64),
    };
    const decision = enforcePhase15AntiCheatReplay({
      session,
      replayEvidence: forgedEvidence,
      commandLog: runtime.commandLog(),
      highValueRewardAttempt: true,
      rules: { allowedCommandTypes: ["BASIC_ATTACK"], validCharactersByParticipant: { alpha: ["alpha-char"] } },
    });

    expect(decision.commandLogHashMatches).toBe(false);
    expect(decision.enforcementAction).toBe("reject_replay");
    expect(decision.settlementGate).toBe("blocked");
    expect(decision.blockers).toContain("command_log_hash_mismatch");
    expect(decision.checks).toContain("settlement_blocked_by_replay_enforcement");
    expect(decision.settlementAuthority).toBe(false);
  });

  it("rejects Phase 15 replay commands that bypass required risk confirmations", () => {
    const session = {
      sessionId: "lootable-enforcement-risk-reject",
      sessionType: "lootable_arena" as const,
      participants: ["alpha"],
      canonManifestHash: "sha256:" + "9".repeat(64),
      rulesetHash: "sha256:" + "a".repeat(64),
      preStateHash: "sha256:" + "b".repeat(64),
      reconnectGraceMs: 10_000,
      requiredRiskConfirmations: ["lootable_match", "at_risk_inventory"],
      createdAtMs: 4_000,
    };
    const commandLog = [
      {
        session_id: session.sessionId,
        participant_id: "alpha",
        character_id: "alpha-char",
        sequence: 1,
        command_type: "MOVE_UNIT",
        payload: { from: { x: 0, y: 0 }, to: { x: 1, y: 0 } },
        client_timestamp_ms: 4_100,
        previous_hash: session.preStateHash,
        risk_confirmations: ["lootable_match"],
      },
    ];
    const commandLogHash = buildPhase15CommandLogHash(commandLog);
    const postStateHashes = { alpha: "sha256:" + "c".repeat(64) };
    const replayEvidence: Phase15ReplayEvidence = {
      schemaVersion: "phase15.session_runtime_replay.v1",
      authority: "non_canonical_session_runtime",
      session_id: session.sessionId,
      session_type: session.sessionType,
      canon_manifest_hash: session.canonManifestHash,
      ruleset_hash: session.rulesetHash,
      pre_state_hash: session.preStateHash,
      command_log_hash: commandLogHash,
      replay_hash: phase15StableHash({
        session_id: session.sessionId,
        command_log_hash: commandLogHash,
        post_state_hashes: postStateHashes,
      }),
      participant_cursors: { alpha: 1 },
      post_state_hashes: postStateHashes,
      desync_detected: false,
      disconnected_participants: [],
      validation_mode: "strict",
      settlement_targets: ["pvp_result_settlement", "lootable_arena_outcome_evidence"],
      risk_workflows: ["lootable_arena_at_risk_inventory_review"],
      settlement_recommendation: "validator_review",
      settlementAuthority: false,
    };
    const decision = enforcePhase15AntiCheatReplay({
      session,
      replayEvidence,
      commandLog,
      highValueRewardAttempt: true,
      rules: { allowedCommandTypes: ["MOVE_UNIT"], maxMovementDistanceByCommandType: { MOVE_UNIT: 3 } },
    });

    expect(decision.commandLogHashMatches).toBe(true);
    expect(decision.replayHashMatches).toBe(true);
    expect(decision.enforcementAction).toBe("reject_replay");
    expect(decision.settlementGate).toBe("blocked");
    expect(decision.blockers).toContain("missing_risk_confirmation:alpha:1:at_risk_inventory");
    expect(decision.flags).toContain("illegal_action:alpha:1");
    expect(decision.clientSettlementAllowed).toBe(false);
  });

  it("builds a Phase 15 replay operator review queue from enforcement decisions", () => {
    const decisions = [
      buildPhase15ReplayDecisionForOperatorReview("clean"),
      buildPhase15ReplayDecisionForOperatorReview("quarantine"),
      buildPhase15ReplayDecisionForOperatorReview("reject"),
    ];
    const report = buildPhase15ReplayOperatorReviewQueue({
      decisions,
      sourceLabel: "local-replay-review-fixture",
    });

    expect(report).toMatchObject({
      schemaVersion: "phase15.replay_operator_review_queue.v1",
      authority: "non_canonical_replay_operator_review",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "ready",
      decisionCount: 3,
      acceptedTelemetryCount: 3,
    });
    expect(report.actionCounts).toEqual({
      archive_advisory: 0,
      send_to_validator_review: 1,
      quarantine_rewards_for_operator_review: 1,
      reject_replay_and_escalate: 1,
    });
    expect(report.checks).toContain("validator_review_operator_items_present");
    expect(report.checks).toContain("quarantine_operator_items_present");
    expect(report.checks).toContain("rejected_replay_operator_items_present");
    expect(report.checks).toContain("operator_review_telemetry_privacy_safe");
    expect(report.warnings).toContain("replay_operator_review_queue_is_not_live_anti_cheat_or_settlement_authority");
    expect(report.reviewQueueHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.queueItems.map((item) => item.operatorAction)).toEqual([
      "send_to_validator_review",
      "quarantine_rewards_for_operator_review",
      "reject_replay_and_escalate",
    ]);
    expect(report.queueItems[1]?.requiredReviewSteps).toContain("hold_rewards");
    expect(report.queueItems[2]?.requiredReviewSteps).toContain("block_settlement_package");
    expect(report.queueItems.every((item) => item.canonicalAuthority === false && item.settlementAuthority === false)).toBe(true);
    expect(report.telemetry.every((item) => acceptTelemetryReport(item).accepted)).toBe(true);
  });

  it("blocks Phase 15 replay operator review queues with unsafe authority claims", () => {
    const unsafeDecision = {
      ...buildPhase15ReplayDecisionForOperatorReview("clean"),
      canonicalAuthority: true as false,
      settlementAuthority: true as false,
      clientSettlementAllowed: true as false,
    };
    const report = buildPhase15ReplayOperatorReviewQueue({ decisions: [unsafeDecision] });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("decision:0:canonical_authority_claimed");
    expect(report.blockers).toContain("decision:0:settlement_authority_claimed");
    expect(report.queueItems[0]?.operatorAction).toBe("send_to_validator_review");
    expect(report.settlementAuthority).toBe(false);
  });

  it("runs the Phase 15 replay operator review CLI with persisted output", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-replay-review-"));
    const decisionsPath = join(tempDir, "decisions.json");
    const outputPath = join(tempDir, "review-report.json");
    try {
      await writeFile(
        decisionsPath,
        JSON.stringify({ decisions: [buildPhase15ReplayDecisionForOperatorReview("quarantine")] }),
        "utf8",
      );
      const stdout: string[] = [];
      const stderr: string[] = [];
      const report = await runPhase15ReplayOperatorReviewCli(
        ["--decisions", decisionsPath, "--source-label", "operator-review-test", "--out", outputPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: (text) => stdout.push(text),
          stderr: (text) => stderr.push(text),
        },
      );
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("ready");
      expect(report.queueItems[0]?.operatorAction).toBe("quarantine_rewards_for_operator_review");
      expect(persisted).toContain("phase15.replay_operator_review_queue.v1");
      expect(persisted).toContain("operator-review-test");
      expect(stdout).toEqual([]);
      expect(stderr).toEqual([]);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("builds a Phase 15 Phase 10 validator replay report from combat commands", () => {
    const fixture = parsePhase15Phase10ValidatorReplayFixture(
      readFileSync(PHASE15_PHASE10_VALIDATOR_REPLAY_FIXTURE_PATH, "utf8"),
    );
    const report = evaluatePhase15Phase10ValidatorReplayFixture(fixture);

    expect(report).toMatchObject({
      schemaVersion: "phase15.phase10_validator_replay_report.v1",
      authority: "non_canonical_phase10_validator_replay_harness",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      fixtureId: "phase15_phase10_validator_replay_fixture_20260608",
      caseCount: 3,
    });
    expect(report.coveredCommandFamilies).toEqual([
      "movement",
      "nonlethal",
      "objective",
      "retreat",
      "selection",
      "status",
      "targeting",
    ]);
    expect(report.missingCommandFamilies).toEqual([]);
    expect(report.checks).toContain("required_phase10_command_families_replayed");
    expect(report.cases.map((entry) => entry.settlementGate)).toEqual(["validator_review", "validator_review", "quarantine"]);
    expect(report.cases.every((entry) => entry.commandLogHash.match(/^sha256:[a-f0-9]{64}$/))).toBe(true);
    expect(report.cases.every((entry) => entry.enforcementDecision.clientSettlementAllowed === false)).toBe(true);
    for (const replayCase of fixture.cases) {
      expect(replayCase.caseHash).toBe(computePhase15Phase10ValidatorReplayCaseHash(replayCase));
    }
    expect(report.externalEvidenceRequired).toContain("deployed_validator_replay_service_required_for_production");
  });

  it("blocks Phase 15 Phase 10 validator replay fixtures with missing families or unsafe authority", () => {
    const fixture = parsePhase15Phase10ValidatorReplayFixture(
      readFileSync(PHASE15_PHASE10_VALIDATOR_REPLAY_FIXTURE_PATH, "utf8"),
    );
    const unsafeFixture: Phase15Phase10ValidatorReplayFixture = {
      ...fixture,
      canonicalAuthority: true as false,
      validationPolicy: {
        ...fixture.validationPolicy,
        clientCanSettleCombat: true,
      },
      requiredCommandFamilies: [...fixture.requiredCommandFamilies, "missing_fixture_family"],
      externalEvidenceRequired: [],
    };
    const report = evaluatePhase15Phase10ValidatorReplayFixture(unsafeFixture);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("fixture_claims_canonical_authority");
    expect(report.blockers).toContain("policy_allows_client_combat_settlement");
    expect(report.blockers).toContain("required_phase10_command_families_missing");
    expect(report.blockers).toContain("external_validator_replay_evidence_boundary_missing");
    expect(report.settlementAuthority).toBe(false);
  });

  it("blocks Phase 15 Phase 10 validator replay fixtures when authored case hashes drift", () => {
    const fixture = parsePhase15Phase10ValidatorReplayFixture(
      readFileSync(PHASE15_PHASE10_VALIDATOR_REPLAY_FIXTURE_PATH, "utf8"),
    );
    const report = evaluatePhase15Phase10ValidatorReplayFixture({
      ...fixture,
      cases: fixture.cases.map((entry) =>
        entry.caseId === "phase10_status_and_nonlethal_replay"
          ? { ...entry, caseHash: "sha256:" + "0".repeat(64) }
          : entry,
      ),
    });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("case_blocked:phase10_status_and_nonlethal_replay");
    expect(report.cases.find((entry) => entry.caseId === "phase10_status_and_nonlethal_replay")?.blockers).toContain(
      "case_hash_mismatch",
    );
    expect(report.canonicalAuthority).toBe(false);
    expect(report.settlementAuthority).toBe(false);
  });

  it("runs the Phase 15 Phase 10 validator replay CLI with persisted output", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase15-phase10-validator-replay-"));
    const outputPath = join(tempDir, "phase10-validator-replay-report.json");
    try {
      const stdout: string[] = [];
      const stderr: string[] = [];
      const report = await runPhase15Phase10ValidatorReplayHarnessCli(
        ["--fixture", PHASE15_PHASE10_VALIDATOR_REPLAY_FIXTURE_PATH, "--out", outputPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: (text) => stdout.push(text),
          stderr: (text) => stderr.push(text),
        },
      );
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("passed");
      expect(persisted).toContain("phase15.phase10_validator_replay_report.v1");
      expect(persisted).toContain("phase15_phase10_validator_replay_fixture_20260608");
      expect(stdout).toEqual([]);
      expect(stderr).toEqual([]);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("exercises Phase 15 high-risk PvP/co-op fixtures through risk policy and replay enforcement", () => {
    const matrixFixture = JSON.parse(
      readFileSync("content/network-fixtures/dev_high_risk_session_matrix_phase15_20260601.json", "utf8"),
    ) as {
      canonical_authority: boolean;
      settlement_authority: boolean;
      risk_policy: {
        high_value_reward_threshold: number;
        repeated_pair_event_threshold: number;
        blocked_accounts: string[];
        required_confirmations_by_session_type: Record<string, string[]>;
      };
      sessions: Array<{
        session_id: string;
        session_type: "co_op_pve" | "lootable_arena";
        participants: Array<{
          participant_id: string;
          account: string;
          device_id: string;
          character_id: string;
          active_session_ids: string[];
          trust_tier: "trusted" | "standard" | "new" | "restricted";
        }>;
        settlement_targets: string[];
        reward_attempt_value: number;
        recent_pair_events: number;
        account_pair_events: Array<{
          source_account: string;
          target_account: string;
          event_type: "kill" | "loot" | "bounty_claim" | "trade" | "assist";
          count: number;
        }>;
        commands: Array<{
          participant_id: string;
          sequence: number;
          command_type: string;
          risk_confirmations: string[];
          distance_moved: number;
        }>;
        expected_policy_result: {
          duplicate_device_session_risk: boolean;
          high_value_reward_attempt: boolean;
          minimum_validation_mode: "standard" | "quarantine";
        };
      }>;
    };
    const riskMatrix = {
      highValueRewardThreshold: matrixFixture.risk_policy.high_value_reward_threshold,
      repeatedPairEventThreshold: matrixFixture.risk_policy.repeated_pair_event_threshold,
      blockedAccounts: matrixFixture.risk_policy.blocked_accounts,
      requiredConfirmationsBySessionType: matrixFixture.risk_policy.required_confirmations_by_session_type,
    };
    const sessions = new Map(matrixFixture.sessions.map((session) => [session.session_type, session]));
    const coOp = sessions.get("co_op_pve")!;
    const lootable = sessions.get("lootable_arena")!;

    expect(matrixFixture.canonical_authority).toBe(false);
    expect(matrixFixture.settlement_authority).toBe(false);
    expect(isPhase15AccountDeviceSessionRiskPolicyCanonicalAuthority()).toBe(false);

    const coOpDecision = evaluatePhase15AccountDeviceSessionRiskPolicy(riskMatrix, {
      sessionId: coOp.session_id,
      sessionType: coOp.session_type,
      participants: coOp.participants.map((participant) => ({
        participantId: participant.participant_id,
        account: participant.account,
        deviceId: participant.device_id,
        characterId: participant.character_id,
        activeSessionIds: participant.active_session_ids,
        trustTier: participant.trust_tier,
      })),
      rewardAttemptValue: coOp.reward_attempt_value,
      recentPairEvents: coOp.recent_pair_events,
      pairEvents: coOp.account_pair_events.map((event) => ({
        sourceAccount: event.source_account,
        targetAccount: event.target_account,
        eventType: event.event_type,
        count: event.count,
      })),
      commandConfirmations: coOp.commands.map((command) => ({
        participantId: command.participant_id,
        sequence: command.sequence,
        confirmations: command.risk_confirmations,
      })),
    });
    expect(coOpDecision).toMatchObject({
      duplicateDeviceSessionRisk: false,
      highValueRewardAttempt: false,
      repeatedPairEvents: 1,
      recommendedValidationMode: "standard",
      canonicalAuthority: false,
      settlementAuthority: false,
    });
    expect(coOpDecision.checks).toContain("account_pair_event_graph_evaluated");
    expect(coOpDecision.checks).toContain("risk_confirmations_complete");

    const coOpRuntime = new Phase15SessionRuntime({
      sessionId: coOp.session_id,
      sessionType: coOp.session_type,
      participants: coOp.participants.map((participant) => participant.participant_id),
      canonManifestHash: "sha256:" + "1".repeat(64),
      rulesetHash: "sha256:" + "2".repeat(64),
      preStateHash: "sha256:" + "3".repeat(64),
      reconnectGraceMs: 20_000,
      requiredRiskConfirmations: riskMatrix.requiredConfirmationsBySessionType.co_op_pve,
      createdAtMs: 10_000,
    });
    for (const command of coOp.commands) {
      expect(
        coOpRuntime.submitCommand({
          session_id: coOp.session_id,
          participant_id: command.participant_id,
          character_id: coOp.participants.find((participant) => participant.participant_id === command.participant_id)!.character_id,
          sequence: command.sequence,
          command_type: command.command_type,
          payload: { distanceMoved: command.distance_moved },
          client_timestamp_ms: 10_000 + command.sequence * 100,
          previous_hash: "sha256:" + "3".repeat(64),
          risk_confirmations: command.risk_confirmations,
        }).accepted,
      ).toBe(true);
    }
    const coOpEvidence = coOpRuntime.assembleReplayEvidence({
      alpha: "sha256:" + "4".repeat(64),
      beta: "sha256:" + "4".repeat(64),
    });
    expect(coOpEvidence.validation_mode).toBe("standard");
    expect(coOpEvidence.settlement_targets).toEqual(coOp.settlement_targets);

    const lootableDecision = evaluatePhase15AccountDeviceSessionRiskPolicy(riskMatrix, {
      sessionId: lootable.session_id,
      sessionType: lootable.session_type,
      participants: lootable.participants.map((participant) => ({
        participantId: participant.participant_id,
        account: participant.account,
        deviceId: participant.device_id,
        characterId: participant.character_id,
        activeSessionIds: participant.active_session_ids,
        trustTier: participant.trust_tier,
      })),
      rewardAttemptValue: lootable.reward_attempt_value,
      recentPairEvents: lootable.recent_pair_events,
      pairEvents: lootable.account_pair_events.map((event) => ({
        sourceAccount: event.source_account,
        targetAccount: event.target_account,
        eventType: event.event_type,
        count: event.count,
      })),
      commandConfirmations: lootable.commands.map((command) => ({
        participantId: command.participant_id,
        sequence: command.sequence,
        confirmations: command.risk_confirmations,
      })),
    });
    expect(lootableDecision).toMatchObject({
      duplicateDeviceSessionRisk: true,
      highValueRewardAttempt: true,
      repeatedPairEvents: 4,
      recommendedValidationMode: "quarantine",
      canonicalAuthority: false,
      settlementAuthority: false,
    });
    expect(lootableDecision.activeSessionConflicts).toContain(
      "alpha:lootable_arena_dupe_device_20260601,ranked_pvp_parallel_20260601",
    );
    expect(lootableDecision.missingRiskConfirmations).toContain("alpha:2:at_risk_inventory");
    expect(lootableDecision.riskFlags).toEqual(
      expect.arrayContaining([
        "duplicate_device_session_risk",
        "high_value_reward_attempt",
        "multi_session_device_graph_conflict",
        "repeated_pair_events_threshold_exceeded",
        "restricted_trust_tier_present",
        "risk_confirmation_missing",
      ]),
    );

    const lootableSession = {
      sessionId: lootable.session_id,
      sessionType: lootable.session_type,
      participants: lootable.participants.map((participant) => participant.participant_id),
      canonManifestHash: "sha256:" + "5".repeat(64),
      rulesetHash: "sha256:" + "6".repeat(64),
      preStateHash: "sha256:" + "7".repeat(64),
      reconnectGraceMs: 15_000,
      requiredRiskConfirmations: riskMatrix.requiredConfirmationsBySessionType.lootable_arena,
      createdAtMs: 20_000,
    };
    const commandLog: Phase15RuntimeCommand[] = [];
    for (const command of lootable.commands) {
      const previousAlpha = commandLog.find(
        (entry) => entry.participant_id === command.participant_id && entry.sequence === command.sequence - 1,
      );
      commandLog.push({
        session_id: lootable.session_id,
        participant_id: command.participant_id,
        character_id: lootable.participants.find((participant) => participant.participant_id === command.participant_id)!.character_id,
        sequence: command.sequence,
        command_type: command.command_type,
        payload: { from: { x: 0, y: 0 }, to: { x: command.distance_moved, y: 0 } },
        client_timestamp_ms: 20_000 + command.sequence * 100,
        previous_hash: previousAlpha ? phase15StableHash(previousAlpha) : lootableSession.preStateHash,
        risk_confirmations: command.risk_confirmations,
      });
    }
    const commandLogHash = buildPhase15CommandLogHash(commandLog);
    const postStateHashes = { alpha: "sha256:" + "8".repeat(64), beta: "sha256:" + "8".repeat(64) };
    const replayEvidence: Phase15ReplayEvidence = {
      schemaVersion: "phase15.session_runtime_replay.v1",
      authority: "non_canonical_session_runtime",
      session_id: lootable.session_id,
      session_type: lootable.session_type,
      canon_manifest_hash: lootableSession.canonManifestHash,
      ruleset_hash: lootableSession.rulesetHash,
      pre_state_hash: lootableSession.preStateHash,
      command_log_hash: commandLogHash,
      replay_hash: phase15StableHash({
        session_id: lootable.session_id,
        command_log_hash: commandLogHash,
        post_state_hashes: postStateHashes,
      }),
      participant_cursors: { alpha: 2, beta: 1 },
      post_state_hashes: postStateHashes,
      desync_detected: false,
      disconnected_participants: [],
      validation_mode: "strict",
      settlement_targets: ["pvp_result_settlement", "lootable_arena_outcome_evidence"],
      risk_workflows: ["lootable_arena_at_risk_inventory_review"],
      settlement_recommendation: "validator_review",
      settlementAuthority: false,
    };
    const replayDecision = enforcePhase15AntiCheatReplay({
      session: lootableSession,
      replayEvidence,
      commandLog,
      duplicateDeviceSessionRisk: lootableDecision.duplicateDeviceSessionRisk,
      repeatedPairEvents: lootableDecision.repeatedPairEvents,
      highValueRewardAttempt: lootableDecision.highValueRewardAttempt,
      rules: {
        allowedCommandTypes: ["MOVE_UNIT", "BASIC_ATTACK"],
        maxMovementDistanceByCommandType: { MOVE_UNIT: 3 },
        requiredRiskConfirmations: riskMatrix.requiredConfirmationsBySessionType.lootable_arena,
        validCharactersByParticipant: {
          alpha: ["alpha-duelist"],
          beta: ["beta-raider"],
        },
      },
    });
    expect(replayDecision.settlementGate).toBe("blocked");
    expect(replayDecision.blockers).toContain("missing_risk_confirmation:alpha:2:at_risk_inventory");
    expect(replayDecision.flags).toEqual(
      expect.arrayContaining([
        "duplicate_device_session_risk",
        "impossible_movement:beta:1",
        "repeated_kill_or_loot_pattern",
        "reward_quarantine_required",
      ]),
    );
    expect(replayDecision.clientSettlementAllowed).toBe(false);
  });

  it("runs Phase 15 transport simulation through latency, loss, reconnect, and replay enforcement", async () => {
    const fixtureText = readFileSync("content/network-fixtures/phase15_transport_simulation_matrix_20260606.json", "utf8");
    const matrix = parsePhase15TransportSimulationMatrix(fixtureText);
    const report = evaluatePhase15TransportSimulationMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase15.transport_simulation_report.v1",
      authority: "non_canonical_transport_simulation_harness",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      caseCount: 4,
      passedCaseCount: 4,
      blockedCaseCount: 0,
      blockers: [],
    });
    expect(report.coveredCapabilities).toEqual([
      "command_signature_verification",
      "desync_repair_simulation",
      "latency_simulation",
      "packet_loss_simulation",
      "reconnect_simulation",
      "replay_enforcement",
    ]);
    const coOp = report.caseReports.find((item) => item.caseId === "coop_latency_reconnect_replay");
    const lootable = report.caseReports.find((item) => item.caseId === "lootable_packet_loss_desync_repair_quarantine");
    const hostile = report.caseReports.find((item) => item.caseId === "hostile_zone_reconnect_expired_quarantine");
    const hardcore = report.caseReports.find((item) => item.caseId === "hardcore_clean_strict_review");
    expect(coOp).toMatchObject({
      sessionType: "co_op_pve",
      status: "passed",
      acceptedCommandCount: 3,
      droppedPacketCount: 1,
      desyncDetectedBeforeRepair: false,
      replayEnforcementGate: "validator_review",
      verifiedCommandSignatureCount: 3,
      settlementTargets: ["xp_progression_settlement", "pve_loot_settlement"],
      riskWorkflows: [],
    });
    expect(lootable).toMatchObject({
      sessionType: "lootable_arena",
      status: "passed",
      acceptedCommandCount: 3,
      droppedPacketCount: 1,
      desyncDetectedBeforeRepair: true,
      repairEvidenceSubmitted: true,
      replayEnforcementGate: "quarantine",
      verifiedCommandSignatureCount: 3,
      settlementTargets: ["pvp_result_settlement", "lootable_arena_outcome_evidence"],
      riskWorkflows: ["lootable_arena_at_risk_inventory_review"],
    });
    expect(hostile).toMatchObject({
      sessionType: "hostile_zone_pvp",
      status: "passed",
      acceptedCommandCount: 2,
      droppedPacketCount: 2,
      desyncDetectedBeforeRepair: false,
      disconnectedParticipants: ["delta"],
      replayEnforcementGate: "quarantine",
      verifiedCommandSignatureCount: 2,
      settlementTargets: ["pvp_result_settlement", "corpse_ghost_workflow_creation"],
      riskWorkflows: ["corpse_ghost_handoff"],
    });
    expect(hardcore).toMatchObject({
      sessionType: "hardcore_zone",
      status: "passed",
      acceptedCommandCount: 3,
      droppedPacketCount: 1,
      desyncDetectedBeforeRepair: false,
      disconnectedParticipants: [],
      replayEnforcementGate: "validator_review",
      verifiedCommandSignatureCount: 3,
      settlementTargets: ["hardcore_death_resurrection_update"],
      riskWorkflows: ["hardcore_resurrection_window_handoff"],
    });
    expect(coOp?.checks).toContain("command_signature_verified");
    expect(lootable?.checks).toContain("desync_repair_snapshot_submitted");
    expect(lootable?.checks).toContain("command_signature_verified");
    expect(lootable?.checks).toContain("settlement_quarantined_pending_replay_review");
    expect(hostile?.checks).toContain("replay_enforcement_gate_matches_expected");
    expect(hardcore?.checks).toContain("settlement_candidate_requires_validator_review");
    for (const transportCase of matrix.cases) {
      expect(transportCase.sessionConfig.canonManifestHash).toBe(
        computePhase15TransportSessionConfigHash("canon_manifest", transportCase.sessionConfig),
      );
      expect(transportCase.sessionConfig.rulesetHash).toBe(
        computePhase15TransportSessionConfigHash("ruleset", transportCase.sessionConfig),
      );
      expect(transportCase.sessionConfig.preStateHash).toBe(
        computePhase15TransportSessionConfigHash("pre_state", transportCase.sessionConfig),
      );
      expect(transportCase.transportProfile.resyncSnapshotHash).toBe(computePhase15TransportResyncSnapshotHash(transportCase));
      expect(transportCase.caseHash).toBe(computePhase15TransportSimulationCaseHash(transportCase));
    }
    for (const caseReport of report.caseReports) {
      expect(caseReport.commandLogHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(caseReport.transportTranscriptHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(caseReport.replayEvidenceHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    }

    let stdout = "";
    const cliReport = await runPhase15TransportSimulationCli(["--pretty"], {
      stdout: (text) => {
        stdout += text;
      },
      stderr: () => undefined,
    });
    expect(cliReport.status).toBe("passed");
    expect(stdout).toContain("phase15.transport_simulation_report.v1");
  });

  it("blocks Phase 15 transport simulation when capabilities or authority boundaries are missing", () => {
    const fixtureText = readFileSync("content/network-fixtures/phase15_transport_simulation_matrix_20260606.json", "utf8");
    const matrix = parsePhase15TransportSimulationMatrix(fixtureText);
    const blocked = evaluatePhase15TransportSimulationMatrix({
      ...matrix,
      canonicalAuthority: true as false,
      validationPolicy: {
        ...matrix.validationPolicy,
        clientCanSettleCanon: true,
        requiresPacketLossSimulation: false,
      },
      cases: [
        {
          ...matrix.cases[0],
          transportProfile: {
            ...matrix.cases[0].transportProfile,
            packetLossPattern: ["deliver"],
          },
          expected: {
            ...matrix.cases[0].expected,
            droppedPacketCount: 1,
          },
        },
      ],
    });

    expect(blocked.status).toBe("blocked");
    expect(blocked.blockers).toContain("matrix_claims_canonical_authority");
    expect(blocked.blockers).toContain("matrix_policy_allows_client_settlement");
    expect(blocked.blockers).toContain("matrix_policy_missing_packet_loss_simulation");
    expect(blocked.blockers).toContain("transport_capabilities_missing");
    expect(blocked.missingCapabilities).toContain("packet_loss_simulation");
  });

  it("blocks Phase 15 transport simulation when a delivered command signature is tampered", () => {
    const fixtureText = readFileSync("content/network-fixtures/phase15_transport_simulation_matrix_20260606.json", "utf8");
    const matrix = parsePhase15TransportSimulationMatrix(fixtureText);
    const blocked = evaluatePhase15TransportSimulationMatrix({
      ...matrix,
      cases: [
        {
          ...matrix.cases[0],
          commands: [
            {
              ...matrix.cases[0].commands[0],
              commandSignature: {
                ...matrix.cases[0].commands[0].commandSignature!,
                signatureBase64: Buffer.from("tampered-command-signature").toString("base64"),
              },
            },
            ...matrix.cases[0].commands.slice(1),
          ],
        },
        ...matrix.cases.slice(1),
      ],
    });

    expect(blocked.status).toBe("blocked");
    expect(blocked.blockers).toContain("coop_latency_reconnect_replay:command_signature_verification_failed:alpha:1");
    expect(blocked.caseReports[0].rejectedCommandReasons).toContain("command_signature_verification_failed:alpha:1");
  });

  it("blocks Phase 15 transport simulation when authored internal evidence hashes drift", () => {
    const fixtureText = readFileSync("content/network-fixtures/phase15_transport_simulation_matrix_20260606.json", "utf8");
    const matrix = parsePhase15TransportSimulationMatrix(fixtureText);
    const blocked = evaluatePhase15TransportSimulationMatrix({
      ...matrix,
      cases: [
        {
          ...matrix.cases[0],
          sessionConfig: {
            ...matrix.cases[0].sessionConfig,
            rulesetHash: "sha256:" + "0".repeat(64),
          },
          transportProfile: {
            ...matrix.cases[0].transportProfile,
            resyncSnapshotHash: "sha256:" + "1".repeat(64),
          },
        },
        ...matrix.cases.slice(1),
      ],
    });

    expect(blocked.status).toBe("blocked");
    expect(blocked.blockers).toContain("coop_latency_reconnect_replay:ruleset_hash_mismatch");
    expect(blocked.blockers).toContain("coop_latency_reconnect_replay:resync_snapshot_hash_mismatch");
  });

  it("blocks Phase 15 transport simulation when authored case hashes drift", () => {
    const fixtureText = readFileSync("content/network-fixtures/phase15_transport_simulation_matrix_20260606.json", "utf8");
    const matrix = parsePhase15TransportSimulationMatrix(fixtureText);
    const blocked = evaluatePhase15TransportSimulationMatrix({
      ...matrix,
      cases: matrix.cases.map((entry) =>
        entry.caseId === "lootable_packet_loss_desync_repair_quarantine"
          ? { ...entry, caseHash: "sha256:" + "0".repeat(64) }
          : entry,
      ),
    });

    expect(blocked.status).toBe("blocked");
    expect(blocked.blockers).toContain("lootable_packet_loss_desync_repair_quarantine:case_hash_mismatch");
    expect(blocked.missingCapabilities).toEqual([]);
    expect(blocked.canonicalAuthority).toBe(false);
    expect(blocked.settlementAuthority).toBe(false);
  });

  it("builds Phase 15 transport replay storage handoff from a passed simulation report", () => {
    const fixtureText = readFileSync("content/network-fixtures/phase15_transport_simulation_matrix_20260606.json", "utf8");
    const matrix = parsePhase15TransportSimulationMatrix(fixtureText);
    const report = evaluatePhase15TransportSimulationMatrix(matrix);
    const handoff = buildPhase15TransportReplayStorageHandoff(report, "transport-report.json");

    expect(handoff).toMatchObject({
      schemaVersion: "phase15.transport_replay_storage_handoff.v1",
      authority: "non_canonical_transport_replay_storage_handoff",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "ready_for_local_archive",
      caseCount: 4,
      archiveItemCount: 4,
      validatorReviewItemCount: 2,
      quarantineItemCount: 2,
      blockedItemCount: 0,
      blockers: [],
    });
    expect(handoff.sourceReportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(handoff.handoffHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(handoff.checks).toEqual(
      expect.arrayContaining([
        "transport_replay_archive_items_built",
        "transport_replay_hashes_bound",
        "validator_review_items_present",
        "quarantine_items_present",
        "transport_replay_storage_handoff_non_canonical",
      ]),
    );
    expect(handoff.warnings).toEqual(
      expect.arrayContaining([
        "transport_replay_storage_handoff_is_local_only",
        "deployed_relay_storage_required_for_production",
        "validator_replay_service_required_for_production",
        "settlement_execution_remains_external",
      ]),
    );
    for (const item of handoff.archiveItems) {
      expect(item.archiveKey).toContain(`phase15/transport-replay/${item.caseId}/`);
      expect(item.sourceCommandLogHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(item.sourceTransportTranscriptHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(item.sourceReplayEvidenceHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(item.archiveItemHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(item.requiresDeployedRelayStorage).toBe(true);
      expect(item.requiresValidatorReplayService).toBe(true);
      expect(item.canonicalAuthority).toBe(false);
      expect(item.settlementAuthority).toBe(false);
    }
  });

  it("blocks Phase 15 transport replay storage handoff for unsafe simulation reports", () => {
    const fixtureText = readFileSync("content/network-fixtures/phase15_transport_simulation_matrix_20260606.json", "utf8");
    const matrix = parsePhase15TransportSimulationMatrix(fixtureText);
    const report = evaluatePhase15TransportSimulationMatrix(matrix);
    const handoff = buildPhase15TransportReplayStorageHandoff({
      ...report,
      status: "blocked",
      canonicalAuthority: true as false,
      caseReports: [
        {
          ...report.caseReports[0],
          commandLogHash: "sha256:invalid",
        },
      ],
    });

    expect(handoff.status).toBe("blocked");
    expect(handoff.blockers).toContain("source_report_not_passed");
    expect(handoff.blockers).toContain("source_report_claims_canonical_authority");
    expect(handoff.blockers).toContain("coop_latency_reconnect_replay:command_log_hash_invalid");
  });

  it("persists Phase 15 transport replay storage handoff through the CLI", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase15-transport-handoff-"));
    try {
      const reportPath = join(tempDir, "transport-report.json");
      const handoffPath = join(tempDir, "transport-handoff.json");
      const fixtureText = readFileSync("content/network-fixtures/phase15_transport_simulation_matrix_20260606.json", "utf8");
      const matrix = parsePhase15TransportSimulationMatrix(fixtureText);
      const report = evaluatePhase15TransportSimulationMatrix(matrix);
      await writeFile(reportPath, JSON.stringify(report, null, 2), "utf8");

      const cliReport = await runPhase15TransportReplayStorageHandoffCli(
        ["--report", reportPath, "--out", handoffPath, "--pretty"],
        {
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      const persisted = JSON.parse(await readFile(handoffPath, "utf8"));

      expect(cliReport.status).toBe("ready_for_local_archive");
      expect(persisted.schemaVersion).toBe("phase15.transport_replay_storage_handoff.v1");
      expect(persisted.authority).toBe("non_canonical_transport_replay_storage_handoff");
      expect(persisted.archiveItemCount).toBe(4);
      expect(persisted.handoffHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("validates Phase 15 wallet auth challenges without production identity authority", async () => {
    const matrix = parsePhase15WalletAuthChallengeMatrix(readFileSync(PHASE15_WALLET_AUTH_CHALLENGE_PATH, "utf8"));
    const report = await evaluatePhase15WalletAuthChallengeMatrix(matrix, PHASE15_WALLET_AUTH_CHALLENGE_PATH, async (challenge) =>
      challenge.signature !== matrix.challenges.find((entry) => entry.challengeId === "tampered_signature_rejected")?.signature,
    );

    expect(report).toMatchObject({
      schemaVersion: "phase15.wallet_auth_challenge_report.v1",
      authority: "non_canonical_wallet_auth_challenge_rehearsal",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionAuthAuthority: false,
      status: "passed",
      matrixId: "phase15_wallet_auth_challenge_20260608",
      challengeCount: PHASE15_REQUIRED_WALLET_AUTH_CASES.length,
      acceptedChallengeIds: ["dev_wallet_valid_session_challenge"],
      rejectedChallengeIds: ["client_authority_claim_rejected", "expired_challenge_rejected", "tampered_signature_rejected"],
      missingCaseIds: [],
      duplicateCaseIds: [],
      blockers: [],
    });
    expect(report.coveredCaseIds).toEqual([...PHASE15_REQUIRED_WALLET_AUTH_CASES].sort());
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.reportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.cases.find((entry) => entry.challengeId === "dev_wallet_valid_session_challenge")).toMatchObject({
      verified: true,
      acceptedForSessionHandoff: true,
      reasonCodes: [],
      canonicalAuthority: false,
      settlementAuthority: false,
      productionAuthAuthority: false,
    });
    expect(report.cases.find((entry) => entry.challengeId === "tampered_signature_rejected")?.reasonCodes).toEqual([
      "wallet_signature_invalid",
    ]);
    expect(report.cases.find((entry) => entry.challengeId === "expired_challenge_rejected")?.reasonCodes).toEqual([
      "wallet_challenge_expired",
    ]);
    expect(report.cases.find((entry) => entry.challengeId === "client_authority_claim_rejected")?.reasonCodes).toEqual([
      "client_authority_claimed",
    ]);
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "matrix_required_wallet_auth_cases_present",
        "wallet_auth_acceptance_path_covered",
        "wallet_signature_rejection_path_covered",
        "wallet_challenge_expiration_path_covered",
        "client_authority_rejection_path_covered",
      ]),
    );
    expect(report.warnings).toEqual(
      expect.arrayContaining([
        "wallet_auth_challenge_is_local_rehearsal_not_production_identity_provider",
        "production_wallet_authentication_requires_managed_nonce_store",
        "deployed_relay_auth_middleware_required_for_production",
        "session_authorization_remains_server_side",
      ]),
    );
  });

  it("blocks Phase 15 wallet auth challenges with unsafe policy or expectation drift", async () => {
    const matrix = parsePhase15WalletAuthChallengeMatrix(readFileSync(PHASE15_WALLET_AUTH_CHALLENGE_PATH, "utf8"));
    const unsafe = {
      ...matrix,
      canonicalAuthority: true as false,
      productionAuthAuthority: true as false,
      validationPolicy: {
        ...matrix.validationPolicy,
        clientCanAuthorizeSession: true,
        requiresExpiration: false,
      },
      challenges: [
        {
          ...matrix.challenges[0],
          expected: {
            ...matrix.challenges[0].expected,
            acceptedForSessionHandoff: false,
          },
        },
      ],
    };
    const report = await evaluatePhase15WalletAuthChallengeMatrix(unsafe, undefined, async () => true);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "matrix_claims_canonical_authority",
        "matrix_claims_production_auth_authority",
        "policy_allows_client_session_authorization",
        "policy_missing_expiration",
        "matrix_missing_required_wallet_auth_cases",
        "wallet_auth_case:dev_wallet_valid_session_challenge:acceptance_expectation_mismatch",
      ]),
    );
    expect(report.missingCaseIds).toEqual([
      "tampered_signature_rejected",
      "expired_challenge_rejected",
      "client_authority_claim_rejected",
    ]);
  });

  it("runs Phase 15 wallet auth challenge CLI with persisted output", async () => {
    const writes = new Map<string, string>();
    let stdout = "";
    let stderr = "";
    const fixtureText = readFileSync(PHASE15_WALLET_AUTH_CHALLENGE_PATH, "utf8");
    const matrix = parsePhase15WalletAuthChallengeMatrix(fixtureText);

    const report = await runPhase15WalletAuthChallengeCli(["--out", "wallet-auth-report.json", "--pretty"], {
      readText: async (path) => {
        expect(path).toBe(PHASE15_WALLET_AUTH_CHALLENGE_PATH);
        return fixtureText;
      },
      writeText: async (path, text) => {
        writes.set(path, text);
      },
      stdout: (text) => {
        stdout += text;
      },
      stderr: (text) => {
        stderr += text;
      },
      verifier: async (challenge) =>
        challenge.signature !== matrix.challenges.find((entry) => entry.challengeId === "tampered_signature_rejected")?.signature,
    });

    expect(report.status).toBe("passed");
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(writes.get("wallet-auth-report.json")).toContain("phase15.wallet_auth_challenge_report.v1");
    expect(writes.get("wallet-auth-report.json")).toContain("non_canonical_wallet_auth_challenge_rehearsal");
    expect(writes.get("wallet-auth-report.json")).toContain("productionAuthAuthority");
  });

  it("validates Phase 16 host abuse and reputation decisions without live discovery authority", () => {
    const matrix = parsePhase16HostAbuseReputationMatrix(
      readFileSync(PHASE16_HOST_ABUSE_REPUTATION_MATRIX_PATH, "utf8"),
    );
    const report = evaluatePhase16HostAbuseReputationMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase16.host_abuse_reputation_matrix_report.v1",
      authority: "non_canonical_host_abuse_reputation_rehearsal",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionModerationAuthority: false,
      status: "passed",
      matrixId: "phase16_host_abuse_reputation_matrix_20260608",
      caseCount: PHASE16_REQUIRED_HOST_ABUSE_CASES.length,
      missingCaseIds: [],
      duplicateCaseIds: [],
      blockers: [],
    });
    expect(report.coveredCaseIds).toEqual([...PHASE16_REQUIRED_HOST_ABUSE_CASES].sort());
    expect(report.discoverableHostIds).toEqual(["community-host-probation-a", "official-lightweight-host-a"]);
    expect(report.highRiskEligibleHostIds).toEqual(["official-lightweight-host-a"]);
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const hostCase of matrix.cases) {
      expect(hostCase.caseHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(hostCase.caseHash).toBe(computePhase16HostAbuseReputationCaseHash(hostCase));
    }
    expect(report.cases.find((entry) => entry.caseId === "community_host_probation_standard_only")).toMatchObject({
      reputationScore: 60,
      hostState: "probation_standard_only",
      discoverable: true,
      highRiskEligible: false,
      reasonCodes: ["high_risk_lockout_until_reputation_recovers"],
    });
    expect(report.cases.find((entry) => entry.caseId === "host_banned_by_governance_moderation")?.reasonCodes).toEqual([
      "host_banned_by_moderation",
      "host_banned_for_abuse_reports",
      "reputation_below_probation_minimum",
      "validator_disagreement_threshold_exceeded",
    ]);
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "matrix_required_host_abuse_cases_present",
        "host_high_risk_eligibility_covered",
        "host_ban_state_covered",
        "host_suspension_state_covered",
      ]),
    );
  });

  it("blocks Phase 16 host abuse matrices with authority drift or missing host states", () => {
    const matrix = parsePhase16HostAbuseReputationMatrix(
      readFileSync(PHASE16_HOST_ABUSE_REPUTATION_MATRIX_PATH, "utf8"),
    );
    const unsafe = JSON.parse(JSON.stringify(matrix));
    unsafe.canonicalAuthority = true;
    unsafe.productionModerationAuthority = true;
    unsafe.validationPolicy.clientCanApproveHostDiscovery = true;
    unsafe.validationPolicy.clientCanClearAbuseReports = true;
    unsafe.cases = unsafe.cases.filter(
      (entry: { caseId: string }) => entry.caseId !== "host_banned_by_governance_moderation",
    );
    unsafe.cases[0].hostManifest.canonical_authority = true;
    unsafe.cases[1].expected.highRiskEligible = true;

    const report = evaluatePhase16HostAbuseReputationMatrix(unsafe);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "matrix_claims_canonical_authority",
        "matrix_claims_production_moderation_authority",
        "policy_allows_client_host_discovery_approval",
        "policy_allows_client_abuse_report_clearance",
        "matrix_missing_required_host_abuse_cases",
        "host_abuse_case:official_host_clean_high_risk_ready:host_claims_canonical_authority",
        "host_abuse_case:community_host_probation_standard_only:high_risk_eligibility_mismatch",
      ]),
    );
    expect(report.missingCaseIds).toEqual(["host_banned_by_governance_moderation"]);

    const mismatchedHash = JSON.parse(JSON.stringify(matrix));
    mismatchedHash.cases = mismatchedHash.cases.map((entry: { caseId: string; caseHash: string }) =>
      entry.caseId === "community_host_probation_standard_only"
        ? { ...entry, caseHash: "sha256:" + "f".repeat(64) }
        : entry,
    );
    const mismatchedHashReport = evaluatePhase16HostAbuseReputationMatrix(mismatchedHash);
    expect(mismatchedHashReport.status).toBe("blocked");
    expect(mismatchedHashReport.blockers).toContain(
      "host_abuse_case:community_host_probation_standard_only:case_hash_mismatch",
    );
  });

  it("runs the Phase 16 host abuse and reputation CLI", async () => {
    const writes = new Map<string, string>();
    let stdout = "";
    let stderr = "";

    const report = await runPhase16HostAbuseReputationMatrixCli(["--out", "host-abuse.json", "--pretty"], {
      readText: async (path) => readFileSync(path, "utf8"),
      writeText: async (path, text) => {
        writes.set(path, text);
      },
      stdout: (text) => {
        stdout += text;
      },
      stderr: (text) => {
        stderr += text;
      },
    });

    expect(report.status).toBe("passed");
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(writes.get("host-abuse.json")).toContain("phase16.host_abuse_reputation_matrix_report.v1");
    expect(writes.get("host-abuse.json")).toContain("banned_from_discovery");
    expect(writes.get("host-abuse.json")).toContain("\"productionModerationAuthority\": false");
  });

  it("builds a Phase 16 host discovery handoff from passed abuse and reputation evidence", () => {
    const matrix = parsePhase16HostAbuseReputationMatrix(
      readFileSync(PHASE16_HOST_ABUSE_REPUTATION_MATRIX_PATH, "utf8"),
    );
    const sourceReport = evaluatePhase16HostAbuseReputationMatrix(matrix);
    const handoff = buildPhase16HostDiscoveryHandoff(sourceReport, "host-abuse-report.json");

    expect(handoff).toMatchObject({
      schemaVersion: "phase16.host_discovery_handoff.v1",
      authority: "non_canonical_host_discovery_handoff",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionDiscoveryAuthority: false,
      productionModerationAuthority: false,
      status: "ready_for_local_discovery_rehearsal",
      sourceReportPath: "host-abuse-report.json",
      matrixId: "phase16_host_abuse_reputation_matrix_20260608",
      hostCount: 4,
      discoverableHostCount: 2,
      highRiskEligibleHostCount: 1,
      blockedHostCount: 2,
      blockedHostIds: ["community-host-banned-a", "community-host-suspended-a"],
      blockers: [],
    });
    expect(handoff.sourceReportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(handoff.handoffHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(handoff.discoveryEntries.map((entry) => entry.hostId)).toEqual([
      "community-host-probation-a",
      "official-lightweight-host-a",
    ]);
    expect(handoff.discoveryEntries.find((entry) => entry.highRiskEligible)).toMatchObject({
      hostId: "official-lightweight-host-a",
      supportedSessionTiers: ["standard", "high_review_required"],
      relayAdvertisement: {
        discoveryScope: "local_rehearsal_only",
        requiredExternalEndpoint: "deployed_relay_or_p2p_endpoint_required",
        requiresLiveReputationNetwork: true,
        requiresModerationReview: true,
        requiresValidatorNetwork: true,
        canonicalAuthority: false,
        settlementAuthority: false,
      },
    });
    expect(handoff.discoveryEntries.every((entry) => entry.entryHash.match(/^sha256:[a-f0-9]{64}$/))).toBe(true);
    expect(handoff.checks).toEqual(
      expect.arrayContaining([
        "source_host_abuse_report_passed",
        "discoverable_hosts_packaged",
        "high_risk_hosts_require_review",
        "unsafe_hosts_removed_from_discovery",
        "host_discovery_handoff_non_canonical",
      ]),
    );
    expect(handoff.warnings).toEqual(
      expect.arrayContaining([
        "host_discovery_handoff_is_local_rehearsal_not_deployed_discovery",
        "deployed_relay_matchmaking_required_for_production",
        "live_host_reputation_network_required_for_production",
        "production_moderation_required_for_public_discovery",
        "validator_network_required_for_high_risk_sessions",
      ]),
    );
  });

  it("blocks Phase 16 host discovery handoff for unsafe source reports", () => {
    const matrix = parsePhase16HostAbuseReputationMatrix(
      readFileSync(PHASE16_HOST_ABUSE_REPUTATION_MATRIX_PATH, "utf8"),
    );
    const sourceReport = evaluatePhase16HostAbuseReputationMatrix(matrix);
    const unsafeReport = {
      ...sourceReport,
      status: "blocked" as const,
      canonicalAuthority: true as false,
      productionModerationAuthority: true as false,
      discoverableHostIds: [],
      cases: sourceReport.cases.map((entry) => ({ ...entry, discoverable: false, highRiskEligible: false })),
    };

    const handoff = buildPhase16HostDiscoveryHandoff(unsafeReport);

    expect(handoff.status).toBe("blocked");
    expect(handoff.blockers).toEqual(
      expect.arrayContaining([
        "source_report_not_passed",
        "source_report_claims_canonical_authority",
        "source_report_claims_production_moderation_authority",
        "discoverable_hosts_missing",
      ]),
    );
    expect(handoff.discoveryEntries).toEqual([]);
    expect(handoff.productionDiscoveryAuthority).toBe(false);
  });

  it("runs the Phase 16 host discovery handoff CLI with persisted output", async () => {
    const matrix = parsePhase16HostAbuseReputationMatrix(
      readFileSync(PHASE16_HOST_ABUSE_REPUTATION_MATRIX_PATH, "utf8"),
    );
    const sourceReport = evaluatePhase16HostAbuseReputationMatrix(matrix);
    const writes = new Map<string, string>();
    let stdout = "";
    let stderr = "";

    const handoff = await runPhase16HostDiscoveryHandoffCli(
      ["--report", "host-abuse-report.json", "--out", "host-discovery-handoff.json", "--pretty"],
      {
        readText: async (path) => {
          expect(path).toBe("host-abuse-report.json");
          return JSON.stringify(sourceReport);
        },
        writeText: async (path, text) => {
          writes.set(path, text);
        },
        stdout: (text) => {
          stdout += text;
        },
        stderr: (text) => {
          stderr += text;
        },
      },
    );

    expect(handoff.status).toBe("ready_for_local_discovery_rehearsal");
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(writes.get("host-discovery-handoff.json")).toContain("phase16.host_discovery_handoff.v1");
    expect(writes.get("host-discovery-handoff.json")).toContain("non_canonical_host_discovery_handoff");
    expect(writes.get("host-discovery-handoff.json")).toContain("deployed_relay_or_p2p_endpoint_required");
  });

  it("builds Phase 21 world/title settlement handoffs without granting client authority", () => {
    const baseIntent = {
      actorId: "player-alpha",
      zoneId: "zone-frontier-market",
      canonRecordId: "record-frontier-001",
      manifestHash: "sha256:" + "a".repeat(64),
      rulesetHash: "sha256:" + "b".repeat(64),
      preStateHash: "sha256:" + "c".repeat(64),
      proposedStateHash: "sha256:" + "d".repeat(64),
      clientEvidenceHash: "sha256:" + "e".repeat(64),
      validationEvidenceHash: "sha256:" + "f".repeat(64),
      economySensitive: true,
      ownershipSensitive: true,
      clientRequestedCanonicalSettlement: false,
    };

    const handoffs = [
      buildPhase21WorldSettlementHandoff({
        ...baseIntent,
        action: "land_claim",
        contentKind: "LandParcel",
        titleKind: "LandDeed",
      }),
      buildPhase21WorldSettlementHandoff({
        ...baseIntent,
        action: "home_base_update",
        contentKind: "Structure",
        titleKind: "HomeBase",
      }),
      buildPhase21WorldSettlementHandoff({
        ...baseIntent,
        action: "locker_storage_update",
        contentKind: "Locker",
        titleKind: "LockerVault",
      }),
      buildPhase21WorldSettlementHandoff({
        ...baseIntent,
        action: "shop_purchase",
        contentKind: "Shop",
        ownershipSensitive: false,
      }),
      buildPhase21WorldSettlementHandoff({
        ...baseIntent,
        action: "vehicle_title_update",
        contentKind: "Vehicle",
        titleKind: "VehicleTitle",
      }),
      buildPhase21WorldSettlementHandoff({
        ...baseIntent,
        action: "nft_title_update",
        contentKind: "Shop",
        titleKind: "ShopLicense",
      }),
    ];

    expect(handoffs.map((handoff) => handoff.settlementTargets)).toEqual([
      ["land_deed_title_review"],
      ["home_base_permission_review"],
      ["locker_vault_storage_review"],
      ["shop_inventory_purchase_review"],
      ["vehicle_mount_ship_title_review"],
      ["ownership_title_registry_review"],
    ]);
    expect(handoffs.every((handoff) => handoff.accepted)).toBe(true);
    expect(handoffs.every((handoff) => handoff.canonicalAuthority === false)).toBe(true);
    expect(handoffs.every((handoff) => handoff.handoffHash.startsWith("sha256:"))).toBe(true);
    expect(isPhase21WorldSettlementHandoffCanonicalAuthority()).toBe(false);
  });

  it("blocks unsafe Phase 21 world settlement handoffs before protocol review", () => {
    const unsafeIntent: Phase21WorldSettlementIntent = {
      action: "land_claim",
      actorId: "player-alpha",
      zoneId: "zone-frontier-market",
      contentKind: "Shop",
      titleKind: "LandDeed",
      canonRecordId: "record-frontier-unsafe",
      manifestHash: "sha256:" + "a".repeat(64),
      rulesetHash: "sha256:" + "b".repeat(64),
      preStateHash: "sha256:" + "c".repeat(64),
      proposedStateHash: "sha256:" + "d".repeat(64),
      clientEvidenceHash: "sha256:" + "e".repeat(64),
      economySensitive: true,
      ownershipSensitive: true,
      clientRequestedCanonicalSettlement: true,
    };

    const handoff = buildPhase21WorldSettlementHandoff(unsafeIntent);
    expect(handoff).toMatchObject({
      schemaVersion: "phase21.world_settlement_handoff.v1",
      authority: "non_canonical_world_settlement_handoff",
      canonicalAuthority: false,
      accepted: false,
      settlementTargets: [],
    });
    expect(handoff.blockers).toContain("client_canonical_settlement_request_rejected");
    expect(handoff.blockers).toContain("validator_evidence_required_for_sensitive_world_settlement");
    expect(handoff.blockers).toContain("settlement_target_unmapped");
  });

  it("builds Phase 21 on-chain settlement packages with final balance exports", () => {
    const packageInput = buildReadyPhase21SettlementPackageInput();
    const settlementPackage = buildPhase21OnChainSettlementPackage(packageInput);

    expect(isPhase21OnChainSettlementPackageCanonicalAuthority()).toBe(false);
    expect(settlementPackage).toMatchObject({
      schemaVersion: "phase21.on_chain_settlement_package.v1",
      authority: "settlement_execution_package_not_broadcast_authority",
      canonicalAuthority: false,
      clientSettlementAllowed: false,
      readyForBroadcast: true,
      settlementKind: "PvPResult",
      settlementRegistryAddress: packageInput.settlementRegistryAddress.toLowerCase(),
    });
    expect(settlementPackage.blockers).toEqual([]);
    expect(settlementPackage.checks).toContain("settlement_registry_record_call_ready");
    expect(settlementPackage.checks).toContain("economy_balance_deltas_ready");
    expect(settlementPackage.checks).toContain("final_balance_export_ready");
    expect(settlementPackage.settlementInput.kind).toBe(2);
    expect(settlementPackage.settlementInput.commandLogHash).toBe(
      packageInput.replayEvidence.command_log_hash.replace("sha256:", "0x"),
    );
    expect(settlementPackage.settlementInput.replayHash).toBe(
      packageInput.replayEvidence.replay_hash.replace("sha256:", "0x"),
    );
    expect(settlementPackage.finalBalanceRoot).toMatch(/^0x[a-f0-9]{64}$/);
    expect(settlementPackage.finalBalances).toEqual([
      {
        account: packageInput.participants[0].account.toLowerCase(),
        assetId: "0x" + "1".repeat(64),
        finalBalance: "105",
      },
      {
        account: packageInput.participants[1].account.toLowerCase(),
        assetId: "0x" + "2".repeat(64),
        finalBalance: "1",
      },
    ]);
    expect(settlementPackage.contractCall).toMatchObject({
      target: packageInput.settlementRegistryAddress.toLowerCase(),
      method: "recordSettlement",
    });
    expect(settlementPackage.exports.finalBalancesJson).toContain("\"finalBalance\":\"105\"");
    expect(settlementPackage.exports.finalBalancesHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(settlementPackage.exports.settlementPackageHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("runs Phase 21 settlement package generation as an operator CLI artifact writer", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-package-cli-"));
    try {
      const inputPath = join(tempDir, "settlement-package-input.json");
      const outputPath = join(tempDir, "settlement-package.json");
      const reportPath = join(tempDir, "settlement-package-report.json");
      const packageInput = buildReadyPhase21SettlementPackageInput();
      await writeFile(inputPath, JSON.stringify(packageInput), "utf8");

      const report = await runPhase21SettlementPackageCli(
        ["--input", inputPath, "--out", outputPath, "--report", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      const persistedPackage = JSON.parse(await readFile(outputPath, "utf8"));
      const persistedReport = JSON.parse(await readFile(reportPath, "utf8"));

      expect(report).toMatchObject({
        schemaVersion: "phase21.settlement_package_cli_report.v1",
        authority: "settlement_execution_package_not_broadcast_authority",
        canonicalAuthority: false,
        clientSettlementAllowed: false,
        status: "ready_for_validation",
        readyForBroadcast: true,
        blockers: [],
      });
      expect(report.settlementPackage).toBeUndefined();
      expect(persistedPackage).toMatchObject({
        schemaVersion: "phase21.on_chain_settlement_package.v1",
        readyForBroadcast: true,
        settlementRegistryAddress: packageInput.settlementRegistryAddress.toLowerCase(),
      });
      expect(persistedReport.packageHash).toBe(persistedPackage.exports.settlementPackageHash);
      expect(persistedReport.settlementPackage).toBeUndefined();
      expect(JSON.stringify(persistedReport)).not.toContain("private");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("reports blocked Phase 21 settlement package inputs before validation or broadcast", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-package-cli-blocked-"));
    try {
      const inputPath = join(tempDir, "settlement-package-input.json");
      const packageInput = buildReadyPhase21SettlementPackageInput();
      await writeFile(
        inputPath,
        JSON.stringify({
          ...packageInput,
          settlementRegistryAddress: "0x0",
          participants: [],
          balanceDeltas: [],
        }),
        "utf8",
      );

      const report = await runPhase21SettlementPackageCli(["--input", inputPath], {
        readText: (path) => readFile(path, "utf8"),
        writeText: (path, text) => writeFile(path, text, "utf8"),
        stdout: () => undefined,
        stderr: () => undefined,
      });

      expect(report.status).toBe("blocked");
      expect(report.readyForBroadcast).toBe(false);
      expect(report.blockers).toContain("settlement_registry_address");
      expect(report.blockers).toContain("settlement_participants_missing");
      expect(report.blockers).toContain("balance_deltas_missing");
      expect(report.settlementPackage?.readyForBroadcast).toBe(false);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 21 on-chain settlement packages for quarantined replay or negative balances", () => {
    const packageInput = buildReadyPhase21SettlementPackageInput();
    const blockedPackage = buildPhase21OnChainSettlementPackage({
      ...packageInput,
      replayDecision: {
        ...packageInput.replayDecision,
        replayDeterministic: false,
        enforcementAction: "quarantine_rewards",
        settlementGate: "quarantine",
      },
      startingBalances: [],
      balanceDeltas: [
        {
          account: packageInput.participants[0].account,
          assetId: "0x" + "1".repeat(64),
          amount: "-1",
          reasonHash: "0x" + "3".repeat(64),
        },
      ],
    });

    expect(blockedPackage.readyForBroadcast).toBe(false);
    expect(blockedPackage.blockers).toContain("replay_not_allowed_for_validator_review");
    expect(blockedPackage.blockers).toContain("settlement_gate_not_validator_review:quarantine");
    expect(blockedPackage.blockers).toContain("replay_not_deterministic");
    expect(blockedPackage.blockers).toContain(
      `final_balance_negative:${packageInput.participants[0].account.toLowerCase()}:0x${"1".repeat(64)}`,
    );
  });

  it("builds and verifies signed Phase 21 release export manifests", () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const targets: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
    const artifacts: Phase21ReleaseExportArtifact[] = targets.map((target, index) => ({
      target,
      artifactPath: `build/exports/${target}/frontierbattle-${target}.${target === "web" ? "zip" : "artifact"}`,
      sha256: `sha256:${String(index + 1).repeat(64)}`,
      sizeBytes: 1024 + index,
      signed: true,
    }));

    const manifest = buildPhase21ReleaseExportManifest({
      releaseId: "frontierbattle-phase21-signed-export",
      version: "0.0.0-phase21",
      channel: "release-candidate",
      buildRef: "d29bd3e",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
      chainId: 84532,
      contractAddresses: {
        settlementRegistry: settlementPackage.settlementRegistryAddress,
        titleRegistry: settlementPackage.titleRegistryAddress,
      },
      artifacts,
      settlementPackage,
      releaseEvidenceArtifacts: [
        {
          artifactId: "phase19-local-security-evidence-20260606",
          artifactKind: "phase19_local_security_evidence",
          artifactPath: "content/security-fixtures/phase19_local_security_evidence_package_20260606.json",
          sha256: `sha256:${"8".repeat(64)}`,
          authority: "release_evidence_not_release_approval",
        },
      ],
    });
    const { publicKey, privateKey: signingKey } = generateKeyPairSync("ed25519");
    const signed = signPhase21ReleaseExportManifest(
      manifest,
      signingKey,
      publicKey,
      "release/signatures/frontierbattle-phase21-release.sig",
    );

    expect(isPhase21ReleaseExportSigningCanonicalAuthority()).toBe(false);
    expect(manifest.blockers).toEqual([]);
    expect(manifest.checks).toContain("release_export_manifest_ready_for_signature");
    expect(manifest.checks).toContain("phase19_security_evidence_bound_to_release_manifest");
    expect(manifest.settlementPackageHash).toBe(settlementPackage.exports.settlementPackageHash);
    expect(manifest.finalBalancesHash).toBe(settlementPackage.exports.finalBalancesHash);
    expect(manifest.releaseEvidenceArtifacts).toEqual([
      {
        artifactId: "phase19-local-security-evidence-20260606",
        artifactKind: "phase19_local_security_evidence",
        artifactPath: "content/security-fixtures/phase19_local_security_evidence_package_20260606.json",
        sha256: `sha256:${"8".repeat(64)}`,
        authority: "release_evidence_not_release_approval",
      },
    ]);
    expect(signed.signatureAlgorithm).toBe("ed25519");
    expect(signed.signatureBase64.length).toBeGreaterThan(40);
    expect(verifyPhase21ReleaseExportManifestSignature(manifest, signed, publicKey)).toBe(true);
    expect(
      verifyPhase21ReleaseExportManifestSignature({ ...manifest, version: "tampered" }, signed, publicKey),
    ).toBe(false);
  });

  it("signs and verifies Phase 21 release export manifests through an operator CLI", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-release-manifest-sign-"));
    const manifestPath = join(tempDir, "release-manifest.json");
    const privateKeyPath = join(tempDir, "private-release-key.pem");
    const publicKeyPath = join(tempDir, "public-release-key.pem");
    const signedManifestOut = join(tempDir, "signed-release-manifest.json");
    const signatureOut = join(tempDir, "frontierbattle-phase21-release.sig");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const targets: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
    const manifest = buildPhase21ReleaseExportManifest({
      releaseId: "frontierbattle-phase21-signed-export-cli",
      version: "0.0.0-phase21",
      channel: "release-candidate",
      buildRef: "2b7eddb",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
      chainId: 84532,
      contractAddresses: {
        settlementRegistry: settlementPackage.settlementRegistryAddress,
        titleRegistry: settlementPackage.titleRegistryAddress,
      },
      artifacts: targets.map((target, index) => ({
        target,
        artifactPath: `build/exports/${target}/frontierbattle-${target}.${target === "web" ? "zip" : "artifact"}`,
        sha256: `sha256:${String(index + 1).repeat(64)}`,
        sizeBytes: 4096 + index,
        signed: true,
      })),
      settlementPackage,
    });
    const { publicKey, privateKey } = generateKeyPairSync("ed25519");
    try {
      await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
      await writeFile(
        privateKeyPath,
        privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
        "utf8",
      );
      await writeFile(
        publicKeyPath,
        publicKey.export({ type: "spki", format: "pem" }).toString(),
        "utf8",
      );

      const report = await runPhase21ReleaseManifestSignCli(
        [
          "--manifest",
          manifestPath,
          "--private-key-pem",
          privateKeyPath,
          "--public-key-pem",
          publicKeyPath,
          "--signature-path",
          "release/signatures/frontierbattle-phase21-release.sig",
          "--signature-out",
          signatureOut,
          "--out",
          signedManifestOut,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = await readFile(signedManifestOut, "utf8");
      const signatureFile = await readFile(signatureOut, "utf8");

      expect(report).toMatchObject({
        schemaVersion: "phase21.release_manifest_sign_cli.v1",
        authority: "non_canonical_release_manifest_signer",
        canonicalAuthority: false,
        status: "signed",
        manifestHash: manifest.manifestHash,
        verificationPassed: true,
      });
      expect(report.checks).toEqual([
        "manifest_loaded",
        "private_key_loaded_from_external_path",
        "public_key_loaded_from_external_path",
        "release_manifest_signed",
        "release_manifest_signature_verified",
        "signature_file_written",
      ]);
      expect(report.privateKeyPathRedacted).toBe("<external-key:private-release-key.pem>");
      expect(report.publicKeyPathRedacted).toBe("<external-key:public-release-key.pem>");
      expect(report.signedManifest?.signatureBase64).toBeTruthy();
      expect(signatureFile.trim()).toBe(report.signedManifest?.signatureBase64);
      expect(persisted).toContain("phase21.release_manifest_sign_cli.v1");
      expect(persisted).not.toContain("BEGIN PRIVATE KEY");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("builds a blocked release manifest draft from current unsigned non-iOS Godot export evidence", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-release-manifest-from-godot-blocked-"));
    const godotExportReportPath = join(tempDir, "godot-export.json");
    const godotWebSmokeReportPath = join(tempDir, "godot-web-smoke.json");
    const settlementPackagePath = join(tempDir, "settlement-package.json");
    const manifestOut = join(tempDir, "release-manifest.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    try {
      await writeFile(
        godotExportReportPath,
        JSON.stringify(buildPhase21GodotExportReportFixture(["android", "windows", "macos", "linux", "web"])),
        "utf8",
      );
      await writeFile(godotWebSmokeReportPath, JSON.stringify(buildPhase21GodotWebSmokeReportFixture()), "utf8");
      await writeFile(settlementPackagePath, JSON.stringify(settlementPackage), "utf8");

      const report = await buildPhase21ReleaseManifestFromGodotExportReport(
        {
          godotExportReportPath,
          godotWebSmokeReportPath,
          settlementPackagePath,
          manifestOut,
          releaseId: "frontierbattle-current-unsigned-export",
          version: "0.0.0-phase21",
          channel: "internal",
          buildRef: "5dc66e3",
          chainId: settlementPackage.chainId,
          settlementRegistry: settlementPackage.settlementRegistryAddress,
          titleRegistry: settlementPackage.titleRegistryAddress,
          signedTargets: [],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
        },
      );
      const manifest = JSON.parse(await readFile(manifestOut, "utf8")) as Phase21ReleaseExportManifest;

      expect(report.status).toBe("blocked");
      expect(report.artifactCount).toBe(5);
      expect(report.checks).toContain("godot_export_artifacts_mapped_to_release_manifest");
      expect(report.checks).toContain("godot_web_smoke_bound_to_release_manifest");
      expect(report.checks).toContain("godot_production_runtime_dependencies_required_set_bound");
      expect(report.checks).toContain("release_manifest_from_godot_export_written");
      expect(report.blockers).toContain("manifest:release_export_missing:ios");
      expect(report.blockers).toContain("manifest:release_export_signature_missing:android");
      expect(report.blockers).toContain("manifest:release_export_signature_missing:web");
      expect(manifest.artifacts[0]?.sizeBytes).toBeGreaterThan(0);
      expect(manifest.blockers).toContain("release_export_missing:ios");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("binds Phase 19 local security evidence into release manifests from Godot export", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-release-manifest-security-evidence-"));
    const godotExportReportPath = join(tempDir, "godot-export.json");
    const godotWebSmokeReportPath = join(tempDir, "godot-web-smoke.json");
    const settlementPackagePath = join(tempDir, "settlement-package.json");
    const manifestOut = join(tempDir, "release-manifest.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    try {
      await writeFile(
        godotExportReportPath,
        JSON.stringify(buildPhase21GodotExportReportFixture(["android", "ios", "windows", "macos", "linux", "web"])),
        "utf8",
      );
      await writeFile(godotWebSmokeReportPath, JSON.stringify(buildPhase21GodotWebSmokeReportFixture()), "utf8");
      await writeFile(settlementPackagePath, JSON.stringify(settlementPackage), "utf8");

      const report = await buildPhase21ReleaseManifestFromGodotExportReport(
        {
          godotExportReportPath,
          godotWebSmokeReportPath,
          settlementPackagePath,
          securityEvidencePackagePath: PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
          manifestOut,
          releaseId: "frontierbattle-security-evidence-export",
          version: "0.0.0-phase21",
          channel: "release-candidate",
          buildRef: "58c7632",
          chainId: settlementPackage.chainId,
          settlementRegistry: settlementPackage.settlementRegistryAddress,
          titleRegistry: settlementPackage.titleRegistryAddress,
          signedTargets: ["android", "ios", "windows", "macos", "linux", "web"],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
        },
      );
      const manifest = JSON.parse(await readFile(manifestOut, "utf8")) as Phase21ReleaseExportManifest;

      expect(report.status).toBe("ready_for_signature");
      expect(report.checks).toContain("phase19_security_evidence_package_loaded");
      expect(report.checks).toContain("phase19_security_evidence_package_validated_for_release_manifest");
      expect(report.checks).toContain("godot_production_runtime_dependencies_required_set_bound");
      expect(report.checks).toContain("release_manifest_ready_for_signature_from_godot_export");
      expect(report.blockers).toEqual([]);
      expect(manifest.releaseEvidenceArtifacts).toHaveLength(1);
      expect(manifest.releaseEvidenceArtifacts[0]).toMatchObject({
        artifactId: "phase19-local-security-evidence-20260606",
        artifactKind: "phase19_local_security_evidence",
        artifactPath: PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
        authority: "release_evidence_not_release_approval",
      });
      expect(manifest.releaseEvidenceArtifacts[0]?.sha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(manifest.checks).toContain("phase19_security_evidence_bound_to_release_manifest");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks release manifest generation when Godot runtime dependency evidence omits the canon mirror loader", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-release-manifest-runtime-dependency-blocked-"));
    const godotExportReportPath = join(tempDir, "godot-export.json");
    const settlementPackagePath = join(tempDir, "settlement-package.json");
    const manifestOut = join(tempDir, "release-manifest.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const exportReport = buildPhase21GodotExportReportFixture(["android"]) as Phase21GodotExportExecutionCliReport;
    exportReport.productionSceneEvidence!.runtimeDependencies = exportReport.productionSceneEvidence!.runtimeDependencies.filter(
      (dependency) => dependency.resourcePath !== "res://src/runtime/Phase21CanonPackageMirrorLoader.gd",
    );
    try {
      await writeFile(godotExportReportPath, JSON.stringify(exportReport), "utf8");
      await writeFile(settlementPackagePath, JSON.stringify(settlementPackage), "utf8");

      const report = await buildPhase21ReleaseManifestFromGodotExportReport(
        {
          godotExportReportPath,
          settlementPackagePath,
          releaseId: "frontierbattle-runtime-dependency-blocked",
          version: "0.0.0-phase21",
          channel: "internal",
          buildRef: "2dfd7e0",
          chainId: settlementPackage.chainId,
          settlementRegistry: settlementPackage.settlementRegistryAddress,
          manifestOut,
          signedTargets: ["android"],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
        },
      );

      expect(report.status).toBe("blocked");
      expect(report.blockers).toContain(
        "godot_production_runtime_dependency_required_missing:res://src/runtime/Phase21CanonPackageMirrorLoader.gd",
      );
      expect(report.checks).not.toContain("godot_production_runtime_dependencies_required_set_bound");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks release manifest security evidence binding when Phase 19 package markers drift", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-release-manifest-security-evidence-blocked-"));
    const godotExportReportPath = join(tempDir, "godot-export.json");
    const godotWebSmokeReportPath = join(tempDir, "godot-web-smoke.json");
    const settlementPackagePath = join(tempDir, "settlement-package.json");
    const manifestOut = join(tempDir, "release-manifest.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const securityEvidence = JSON.parse(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase19LocalSecurityEvidencePackage>;
    securityEvidence.localEvidenceRefs = securityEvidence.localEvidenceRefs.map((entry) =>
      entry.category === "chunk_streaming_telemetry_stress" ? { ...entry, evidenceMarkers: [] } : entry,
    );
    try {
      await writeFile(
        godotExportReportPath,
        JSON.stringify(buildPhase21GodotExportReportFixture(["android", "ios", "windows", "macos", "linux", "web"])),
        "utf8",
      );
      await writeFile(godotWebSmokeReportPath, JSON.stringify(buildPhase21GodotWebSmokeReportFixture()), "utf8");
      await writeFile(settlementPackagePath, JSON.stringify(settlementPackage), "utf8");

      const report = await buildPhase21ReleaseManifestFromGodotExportReport(
        {
          godotExportReportPath,
          godotWebSmokeReportPath,
          settlementPackagePath,
          securityEvidencePackagePath: PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
          manifestOut,
          releaseId: "frontierbattle-security-evidence-blocked",
          version: "0.0.0-phase21",
          channel: "release-candidate",
          buildRef: "58c7632",
          chainId: settlementPackage.chainId,
          settlementRegistry: settlementPackage.settlementRegistryAddress,
          titleRegistry: settlementPackage.titleRegistryAddress,
          signedTargets: ["android", "ios", "windows", "macos", "linux", "web"],
        },
        {
          readText: async (path) =>
            path === PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH ? JSON.stringify(securityEvidence) : readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
        },
      );

      expect(report.status).toBe("blocked");
      expect(report.blockers).toContain("phase19_security_evidence_package_not_passed:blocked");
      expect(report.blockers).toContain("phase19_security_evidence_package_has_blockers");
      expect(report.manifest?.releaseEvidenceArtifacts[0]?.sha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.canonicalAuthority).toBe(false);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks release manifest security evidence binding when visual surface telemetry evidence is absent", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-release-manifest-visual-evidence-blocked-"));
    const godotExportReportPath = join(tempDir, "godot-export.json");
    const godotWebSmokeReportPath = join(tempDir, "godot-web-smoke.json");
    const settlementPackagePath = join(tempDir, "settlement-package.json");
    const manifestOut = join(tempDir, "release-manifest.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const securityEvidence = JSON.parse(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase19LocalSecurityEvidencePackage>;
    securityEvidence.localEvidenceRefs = securityEvidence.localEvidenceRefs.filter(
      (entry) => entry.category !== "visual_surface_telemetry",
    );
    try {
      await writeFile(
        godotExportReportPath,
        JSON.stringify(buildPhase21GodotExportReportFixture(["android", "ios", "windows", "macos", "linux", "web"])),
        "utf8",
      );
      await writeFile(godotWebSmokeReportPath, JSON.stringify(buildPhase21GodotWebSmokeReportFixture()), "utf8");
      await writeFile(settlementPackagePath, JSON.stringify(settlementPackage), "utf8");

      const report = await buildPhase21ReleaseManifestFromGodotExportReport(
        {
          godotExportReportPath,
          godotWebSmokeReportPath,
          settlementPackagePath,
          securityEvidencePackagePath: PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
          manifestOut,
          releaseId: "frontierbattle-visual-evidence-blocked",
          version: "0.0.0-phase21",
          channel: "release-candidate",
          buildRef: "5ab3db9",
          chainId: settlementPackage.chainId,
          settlementRegistry: settlementPackage.settlementRegistryAddress,
          titleRegistry: settlementPackage.titleRegistryAddress,
          signedTargets: ["android", "ios", "windows", "macos", "linux", "web"],
        },
        {
          readText: async (path) =>
            path === PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH ? JSON.stringify(securityEvidence) : readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
        },
      );

      expect(report.status).toBe("blocked");
      expect(report.blockers).toContain("phase19_security_evidence_package_not_passed:blocked");
      expect(report.blockers).toContain("phase19_security_evidence_missing_visual_surface_telemetry");
      expect(report.canonicalAuthority).toBe(false);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks release manifest security evidence binding when host abuse reputation evidence is absent", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-release-manifest-host-abuse-evidence-blocked-"));
    const godotExportReportPath = join(tempDir, "godot-export.json");
    const godotWebSmokeReportPath = join(tempDir, "godot-web-smoke.json");
    const settlementPackagePath = join(tempDir, "settlement-package.json");
    const manifestOut = join(tempDir, "release-manifest.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const securityEvidence = JSON.parse(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase19LocalSecurityEvidencePackage>;
    securityEvidence.localEvidenceRefs = securityEvidence.localEvidenceRefs.filter(
      (entry) => entry.category !== "host_abuse_reputation_rehearsal",
    );
    try {
      await writeFile(
        godotExportReportPath,
        JSON.stringify(buildPhase21GodotExportReportFixture(["android", "ios", "windows", "macos", "linux", "web"])),
        "utf8",
      );
      await writeFile(godotWebSmokeReportPath, JSON.stringify(buildPhase21GodotWebSmokeReportFixture()), "utf8");
      await writeFile(settlementPackagePath, JSON.stringify(settlementPackage), "utf8");

      const report = await buildPhase21ReleaseManifestFromGodotExportReport(
        {
          godotExportReportPath,
          godotWebSmokeReportPath,
          settlementPackagePath,
          securityEvidencePackagePath: PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
          manifestOut,
          releaseId: "frontierbattle-host-abuse-evidence-blocked",
          version: "0.0.0-phase21",
          channel: "release-candidate",
          buildRef: "5ab3db9",
          chainId: settlementPackage.chainId,
          settlementRegistry: settlementPackage.settlementRegistryAddress,
          titleRegistry: settlementPackage.titleRegistryAddress,
          signedTargets: ["android", "ios", "windows", "macos", "linux", "web"],
        },
        {
          readText: async (path) =>
            path === PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH ? JSON.stringify(securityEvidence) : readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
        },
      );

      expect(report.status).toBe("blocked");
      expect(report.blockers).toContain("phase19_security_evidence_package_not_passed:blocked");
      expect(report.blockers).toContain("phase19_security_evidence_missing_host_abuse_reputation_rehearsal");
      expect(report.canonicalAuthority).toBe(false);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Web release manifest bridging when Godot Web HTTP smoke evidence is missing or failed", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-release-manifest-from-godot-web-smoke-blocked-"));
    const godotExportReportPath = join(tempDir, "godot-export.json");
    const settlementPackagePath = join(tempDir, "settlement-package.json");
    const manifestOut = join(tempDir, "release-manifest.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    try {
      await writeFile(godotExportReportPath, JSON.stringify(buildPhase21GodotExportReportFixture(["web"])), "utf8");
      await writeFile(settlementPackagePath, JSON.stringify(settlementPackage), "utf8");

      const missingSmokeReport = await buildPhase21ReleaseManifestFromGodotExportReport(
        {
          godotExportReportPath,
          settlementPackagePath,
          manifestOut,
          releaseId: "frontierbattle-web-smoke-missing",
          version: "0.0.0-phase21",
          channel: "internal",
          buildRef: "e9f6bde",
          chainId: settlementPackage.chainId,
          settlementRegistry: settlementPackage.settlementRegistryAddress,
          signedTargets: ["web"],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
        },
      );

      expect(missingSmokeReport.status).toBe("blocked");
      expect(missingSmokeReport.blockers).toContain("godot_web_smoke_report_required_for_web_artifact");

      const failedSmokePath = join(tempDir, "godot-web-smoke-failed.json");
      await writeFile(
        failedSmokePath,
        JSON.stringify(
          buildPhase21GodotWebSmokeReportFixture({
            status: "failed",
            blockers: ["godot_web_export_http_probe:/index.wasm:coep_header_invalid:<missing>"],
            probes: buildPhase21GodotWebSmokeReportFixture().probes.map((probe: { path: string }) =>
              probe.path === "/index.wasm" ? { ...probe, passed: false, blockers: ["coep_header_invalid:<missing>"] } : probe,
            ),
          }),
        ),
        "utf8",
      );

      const failedSmokeReport = await buildPhase21ReleaseManifestFromGodotExportReport(
        {
          godotExportReportPath,
          godotWebSmokeReportPath: failedSmokePath,
          settlementPackagePath,
          manifestOut,
          releaseId: "frontierbattle-web-smoke-failed",
          version: "0.0.0-phase21",
          channel: "internal",
          buildRef: "e9f6bde",
          chainId: settlementPackage.chainId,
          settlementRegistry: settlementPackage.settlementRegistryAddress,
          signedTargets: ["web"],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
        },
      );

      expect(failedSmokeReport.status).toBe("blocked");
      expect(failedSmokeReport.blockers).toContain("godot_web_smoke_report_not_passed:failed");
      expect(failedSmokeReport.blockers).toContain("godot_web_smoke_report_has_blockers");
      expect(failedSmokeReport.blockers).toContain("godot_web_smoke_probe_failed");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("generates a release manifest ready for signature from all-target signed Godot export evidence", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-release-manifest-from-godot-ready-"));
    const godotExportReportPath = join(tempDir, "godot-export.json");
    const godotWebSmokeReportPath = join(tempDir, "godot-web-smoke.json");
    const settlementPackagePath = join(tempDir, "settlement-package.json");
    const manifestOut = join(tempDir, "release-manifest.json");
    const reportOut = join(tempDir, "release-manifest-report.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const titleRegistryAddress = settlementPackage.titleRegistryAddress;
    const targets: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
    try {
      expect(titleRegistryAddress).toBeTruthy();
      await writeFile(godotExportReportPath, JSON.stringify(buildPhase21GodotExportReportFixture(targets)), "utf8");
      await writeFile(godotWebSmokeReportPath, JSON.stringify(buildPhase21GodotWebSmokeReportFixture()), "utf8");
      await writeFile(settlementPackagePath, JSON.stringify(settlementPackage), "utf8");

      const report = await runPhase21ReleaseManifestFromGodotExportCli(
        [
          "--godot-export-report",
          godotExportReportPath,
          "--godot-web-smoke-report",
          godotWebSmokeReportPath,
          "--settlement-package",
          settlementPackagePath,
          "--release-id",
          "frontierbattle-all-target-signed-export",
          "--version",
          "0.0.0-phase21",
          "--channel",
          "release-candidate",
          "--build-ref",
          "5dc66e3",
          "--chain-id",
          String(settlementPackage.chainId),
          "--settlement-registry",
          settlementPackage.settlementRegistryAddress,
          "--title-registry",
          titleRegistryAddress as string,
          "--signed-target",
          "android",
          "--signed-target",
          "ios",
          "--signed-target",
          "windows",
          "--signed-target",
          "macos",
          "--signed-target",
          "linux",
          "--signed-target",
          "web",
          "--manifest-out",
          manifestOut,
          "--out",
          reportOut,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persistedReport = await readFile(reportOut, "utf8");
      const manifest = JSON.parse(await readFile(manifestOut, "utf8")) as Phase21ReleaseExportManifest;

      expect(report.status).toBe("ready_for_signature");
      expect(report.artifactCount).toBe(6);
      expect(report.blockers).toEqual([]);
      expect(report.manifestHash).toBe(manifest.manifestHash);
      expect(report.checks).toContain("release_manifest_ready_for_signature_from_godot_export");
      expect(report.checks).toContain("godot_web_smoke_bound_to_release_manifest");
      expect(manifest.checks).toContain("release_export_manifest_ready_for_signature");
      expect(manifest.artifacts.map((artifact) => artifact.signed)).toEqual([true, true, true, true, true, true]);
      expect(manifest.artifacts[5]?.sizeBytes).toBeGreaterThan(0);
      expect(persistedReport).toContain("phase21.release_manifest_from_godot_export_cli.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks release manifest signing before key reads when required inputs are missing", async () => {
    let reads = 0;
    const report = await buildPhase21ReleaseManifestSignReport(
      {},
      {
        readText: async () => {
          reads++;
          throw new Error("should not read inputs");
        },
        writeText: async () => undefined,
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "manifest_path_missing",
      "private_key_path_missing",
      "public_key_path_missing",
      "signature_path_missing",
      "signed_manifest_output_missing",
    ]);
    expect(report.verificationPassed).toBe(false);
    expect(reads).toBe(0);
  });

  it("indexes Phase 21 SettlementRegistry events into non-canonical settlement and balance records", async () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const settlementId = "0x" + "a".repeat(64);
    const sessionId = settlementPackage.settlementInput.sessionId;
    const account = settlementPackage.balanceDeltas[0].account;
    const assetId = settlementPackage.balanceDeltas[0].assetId;
    const reasonHash = settlementPackage.balanceDeltas[0].reasonHash;
    const settlementLog = {
      address: settlementPackage.settlementRegistryAddress,
      blockNumber: "0x7b",
      transactionHash: "0x" + "b".repeat(64),
      logIndex: "0x0",
      topics: [SETTLEMENT_RECORDED_TOPIC0, settlementId, sessionId, abiTopicUint(2)],
      data: abiWords([
        abiAddress(settlementPackage.settlementInput.validator),
        settlementPackage.finalBalanceRoot,
        abiUint(2),
        abiUint(2),
      ]),
    };
    const balanceLog = {
      address: settlementPackage.settlementRegistryAddress,
      blockNumber: "0x7b",
      transactionHash: "0x" + "b".repeat(64),
      logIndex: "0x1",
      topics: [ECONOMY_BALANCE_CHANGED_TOPIC0, settlementId, abiAddress(account), assetId],
      data: abiWords([abiInt(100), abiUint(105), reasonHash]),
    };

    const settlementEvent = decodePhase21SettlementRegistryLog(settlementLog, { chainId: 84532 });
    const balanceEvent = decodePhase21SettlementRegistryLog(balanceLog, { chainId: 84532 });
    expect(settlementEvent).toMatchObject({
      kind: "SETTLEMENT_RECORDED",
      recordId: settlementId,
      manifestHash: `sha256:${settlementPackage.finalBalanceRoot.slice(2)}`,
      payload: {
        settlementKind: "PvPResult",
        validator: settlementPackage.settlementInput.validator,
        finalBalanceRoot: settlementPackage.finalBalanceRoot,
        participantCount: "2",
        balanceDeltaCount: "2",
      },
    });
    expect(balanceEvent).toMatchObject({
      kind: "ECONOMY_BALANCE_CHANGED",
      recordId: settlementId,
      manifestHash: `sha256:${reasonHash.slice(2)}`,
      payload: {
        account,
        assetId,
        amount: "100",
        finalBalance: "105",
        reasonHash,
      },
    });

    const store = new Phase21SettlementEventStore();
    expect(isPhase21SettlementIndexerCanonicalAuthority()).toBe(false);
    await store.acceptVerifiedEvent(settlementEvent!);
    await store.acceptVerifiedEvent(balanceEvent!);
    const indexedSettlement = store.getSettlement(settlementId);
    const indexedBalance = store.getBalance(account, assetId);
    expect(indexedSettlement).toMatchObject({
      settlementId,
      sessionId,
      settlementKind: "PvPResult",
      validator: settlementPackage.settlementInput.validator,
      finalBalanceRoot: settlementPackage.finalBalanceRoot,
      participantCount: 2,
      balanceDeltaCount: 2,
      canonicalAuthority: false,
    });
    expect(indexedBalance).toMatchObject({
      account,
      assetId,
      balance: "105",
      lastSettlementId: settlementId,
      lastReasonHash: reasonHash,
      canonicalAuthority: false,
    });
    const diff = store.createDiff("phase21-settlement-empty", 84532);
    expect(diff).toMatchObject({
      schemaVersion: "phase21.settlement_indexer_diff.v1",
      authority: "non_canonical_settlement_indexer_mirror",
      chainId: 84532,
      changedSettlements: [indexedSettlement],
      changedBalances: [indexedBalance],
      canonicalAuthority: false,
    });
    expect(diff.warnings).toContain("settlement_indexer_is_rebuildable_not_canonical");
  });

  it("rejects Phase 21 economy balance events before their settlement record is indexed", async () => {
    const store = new Phase21SettlementEventStore();
    const orphanBalanceEvent = decodePhase21SettlementRegistryLog(
      {
        address: "0x" + "5".repeat(40),
        blockNumber: "0x7b",
        transactionHash: "0x" + "c".repeat(64),
        logIndex: "0x0",
        topics: [
          ECONOMY_BALANCE_CHANGED_TOPIC0,
          "0x" + "d".repeat(64),
          abiAddress("0x" + "a".repeat(40)),
          "0x" + "1".repeat(64),
        ],
        data: abiWords([abiInt(1), abiUint(1), "0x" + "2".repeat(64)]),
      },
      { chainId: 84532 },
    );

    await expect(store.acceptVerifiedEvent(orphanBalanceEvent!)).rejects.toThrow(
      "Economy balance event references unknown settlement",
    );
  });

  it("serves Phase 21 settlement and economy reads without canonical authority", async () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const settlementId = "0x" + "d".repeat(64);
    const account = settlementPackage.balanceDeltas[0].account;
    const assetId = settlementPackage.balanceDeltas[0].assetId;
    const reasonHash = settlementPackage.balanceDeltas[0].reasonHash;
    const store = new Phase21SettlementEventStore();
    await store.acceptVerifiedEvent(
      decodePhase21SettlementRegistryLog(
        {
          address: settlementPackage.settlementRegistryAddress,
          blockNumber: "0x140",
          transactionHash: "0x" + "f".repeat(64),
          logIndex: "0x0",
          topics: [SETTLEMENT_RECORDED_TOPIC0, settlementId, settlementPackage.settlementInput.sessionId, abiTopicUint(2)],
          data: abiWords([
            abiAddress(settlementPackage.settlementInput.validator),
            settlementPackage.finalBalanceRoot,
            abiUint(2),
            abiUint(2),
          ]),
        },
        { chainId: 84532 },
      )!,
    );
    await store.acceptVerifiedEvent(
      decodePhase21SettlementRegistryLog(
        {
          address: settlementPackage.settlementRegistryAddress,
          blockNumber: "0x140",
          transactionHash: "0x" + "f".repeat(64),
          logIndex: "0x1",
          topics: [ECONOMY_BALANCE_CHANGED_TOPIC0, settlementId, abiAddress(account), assetId],
          data: abiWords([abiInt(100), abiUint(105), reasonHash]),
        },
        { chainId: 84532 },
      )!,
    );
    const endpoint = new Phase21SettlementSyncEndpoint({
      createSettlementDiff: (fromVersion, chainId) => store.createDiff(fromVersion, chainId),
      getBalance: (chainId, requestedAccount, requestedAssetId) =>
        chainId === 84532 ? store.getBalance(requestedAccount, requestedAssetId) : undefined,
    });

    const syncResponse = endpoint.handle({
      method: "POST",
      path: PHASE21_SETTLEMENT_SYNC_PATH,
      body: { chainId: 84532, fromVersion: "phase21-settlement-empty" },
    });
    const balanceResponse = endpoint.handle({
      method: "POST",
      path: PHASE21_ECONOMY_BALANCE_PATH,
      body: { chainId: 84532, account, assetId },
    });
    const invalidResponse = endpoint.handle({
      method: "GET",
      path: PHASE21_SETTLEMENT_SYNC_PATH,
      body: { chainId: 84532 },
    });

    expect(endpoint.isCanonicalAuthority()).toBe(false);
    expect(syncResponse).toMatchObject({
      statusCode: 200,
      headers: {
        "x-phase21-authority": "non_canonical_settlement_indexer_api",
        "x-canonical-authority": "false",
      },
      body: {
        authority: "non_canonical_settlement_indexer_api",
        endpoint: PHASE21_SETTLEMENT_SYNC_PATH,
        diff: {
          schemaVersion: "phase21.settlement_indexer_diff.v1",
          authority: "non_canonical_settlement_indexer_mirror",
          canonicalAuthority: false,
          changedSettlements: [{ settlementId }],
          changedBalances: [{ account, assetId, balance: "105", canonicalAuthority: false }],
        },
      },
    });
    expect(balanceResponse).toMatchObject({
      statusCode: 200,
      body: {
        authority: "non_canonical_settlement_indexer_api",
        endpoint: PHASE21_ECONOMY_BALANCE_PATH,
        found: true,
        canonicalAuthority: false,
        balance: {
          account,
          assetId,
          balance: "105",
          lastSettlementId: settlementId,
        },
      },
    });
    expect(invalidResponse).toMatchObject({
      statusCode: 405,
      body: {
        ok: false,
        errors: ["phase21_settlement_sync_requires_post"],
      },
    });
  });

  it("rebuilds Phase 21 settlement and economy mirrors from chain into Postgres without canonical authority", async () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const settlementId = "0x" + "d".repeat(64);
    const account = settlementPackage.balanceDeltas[0].account;
    const assetId = settlementPackage.balanceDeltas[0].assetId;
    const reasonHash = settlementPackage.balanceDeltas[0].reasonHash;
    const pool = new FakePhase08PgPool();
    const stdout: string[] = [];
    const stderr: string[] = [];
    const sourceCalls: { fromBlock: number; toBlock: number }[] = [];
    let poolCreates = 0;

    const report = await runPhase21SettlementRebuildFromChainCli(
      [
        "--rpc-url",
        "https://example.invalid/rpc-secret",
        "--database-url",
        "postgresql://user:password@localhost/frontier",
        "--settlement-registry",
        settlementPackage.settlementRegistryAddress,
        "--chain-id",
        "84532",
        "--from-block",
        "320",
        "--to-block",
        "320",
        "--out",
        "settlement-rebuild-report.json",
        "--pretty",
      ],
      {
        writeText: async (_path, text) => {
          stdout.push(text);
        },
        createPool: () => {
          poolCreates++;
          return pool;
        },
        createSource: () => ({
          readEvents: async (fromBlock, toBlock) => {
            sourceCalls.push({ fromBlock, toBlock });
            return [
              decodePhase21SettlementRegistryLog(
                {
                  address: settlementPackage.settlementRegistryAddress,
                  blockNumber: "0x140",
                  transactionHash: "0x" + "f".repeat(64),
                  logIndex: "0x0",
                  topics: [
                    SETTLEMENT_RECORDED_TOPIC0,
                    settlementId,
                    settlementPackage.settlementInput.sessionId,
                    abiTopicUint(2),
                  ],
                  data: abiWords([
                    abiAddress(settlementPackage.settlementInput.validator),
                    settlementPackage.finalBalanceRoot,
                    abiUint(2),
                    abiUint(2),
                  ]),
                },
                { chainId: 84532 },
              )!,
              decodePhase21SettlementRegistryLog(
                {
                  address: settlementPackage.settlementRegistryAddress,
                  blockNumber: "0x140",
                  transactionHash: "0x" + "f".repeat(64),
                  logIndex: "0x1",
                  topics: [ECONOMY_BALANCE_CHANGED_TOPIC0, settlementId, abiAddress(account), assetId],
                  data: abiWords([abiInt(100), abiUint(105), reasonHash]),
                },
                { chainId: 84532 },
              )!,
            ];
          },
        }),
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
        env: {},
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.settlement_rebuild_from_chain_report.v1",
      authority: "non_canonical_settlement_rebuild_operator",
      canonicalAuthority: false,
      status: "rebuilt",
      chainId: 84532,
      fromBlock: 320,
      toBlock: 320,
      batchesProcessed: 1,
      eventsIngested: 2,
      settlementCount: 1,
      balanceCount: 1,
      settlementIds: [settlementId],
      economyBalanceKeys: [`${account}:${assetId}`],
      statementLabels: [
        "upsert_phase21_settlement_metadata",
        "upsert_phase21_settlement",
        "upsert_phase21_economy_balance",
      ],
      blockers: [],
    });
    expect(report.rpcUrlRedacted).toBe("<redacted-rpc-url>");
    expect(report.databaseUrlRedacted).toBe("<redacted-database-url>");
    expect(report.warnings).toContain("settlement_rebuild_is_rebuildable_indexer_mirror_not_canonical_authority");
    expect(report.warnings).toContain("settlement_indexer_is_rebuildable_not_canonical");
    expect(sourceCalls).toEqual([{ fromBlock: 320, toBlock: 320 }]);
    expect(poolCreates).toBe(1);
    expect(pool.client.queries.map((query) => query.text)).toEqual([
      "BEGIN",
      expect.stringContaining("INSERT INTO phase21_settlement_indexer_metadata"),
      expect.stringContaining("INSERT INTO phase21_settlement_records"),
      expect.stringContaining("INSERT INTO phase21_economy_balances"),
      "COMMIT",
    ]);
    expect(pool.client.queries[2]?.values).toContain(settlementId);
    expect(pool.client.queries[3]?.values).toContain("105");
    expect(stderr).toEqual([]);
    expect(stdout.join("")).toContain("<redacted-database-url>");
    expect(stdout.join("")).not.toContain("password");
    expect(stdout.join("")).not.toContain("rpc-secret");
  });

  it("blocks Phase 21 settlement chain rebuild before RPC reads or database transactions when config is incomplete", async () => {
    let poolCreates = 0;
    let sourceCreates = 0;
    const stdout: string[] = [];
    const stderr: string[] = [];

    const report = await runPhase21SettlementRebuildFromChainCli(
      [
        "--rpc-url",
        "https://example.invalid/rpc-secret",
        "--settlement-registry",
        "0x" + "4".repeat(40),
        "--chain-id",
        "84532",
        "--from-block",
        "321",
        "--to-block",
        "320",
        "--pretty",
      ],
      {
        writeText: async (_path, text) => {
          stdout.push(text);
        },
        createPool: () => {
          poolCreates++;
          throw new Error("should not open pool");
        },
        createSource: () => {
          sourceCreates++;
          throw new Error("should not read chain");
        },
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
        env: {},
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(["block_range_invalid", "database_url_missing"]);
    expect(report.databaseUrlRedacted).toBe("<missing-database-url>");
    expect(poolCreates).toBe(0);
    expect(sourceCreates).toBe(0);
    expect(stderr.join("")).toContain("Phase 21 settlement rebuild blocked");
    expect(stdout.join("")).not.toContain("rpc-secret");
  });

  it("persists Phase 21 TitleRegistry state refreshes without canonical authority", async () => {
    const runner = new FakePhase08PostgresTransactionRunner();
    const writer = new Phase21PostgresTitleWriter(runner);
    const titleId = "0x" + "7".repeat(64);
    const settlementId = "0x" + "8".repeat(64);
    const titleRecord: Phase21IndexedTitleRecord = {
      titleId,
      kind: "LandDeed",
      definitionId: "0x" + "1".repeat(64),
      locationId: "0x" + "2".repeat(64),
      owner: "0x" + "a".repeat(40),
      manifestHash: "0x" + "3".repeat(64),
      transferable: true,
      atRisk: false,
      active: true,
      createdAt: "1700000000",
      updatedAt: "1700000100",
      lastEventKind: "TITLE_SETTLEMENT_TRANSFERRED",
      lastSettlementId: settlementId,
      sourceBlockNumber: 42410100,
      sourceLogIndex: 4,
      sourceTransactionHash: "0x" + "9".repeat(64),
      canonicalAuthority: false,
    };
    const store = new Phase21TitleEventStore({
      readTitle: async (event) => ({
        ...titleRecord,
        titleId: event.recordId,
        lastEventKind: event.kind as Phase21IndexedTitleRecord["lastEventKind"],
        lastSettlementId: String(event.payload.settlementId),
        sourceBlockNumber: event.blockNumber,
        sourceLogIndex: event.logIndex,
        sourceTransactionHash: event.transactionHash,
      }),
    });
    const event = decodePhase21TitleRegistryLog(
      {
        address: "0x" + "4".repeat(40),
        blockNumber: "0x2872414",
        transactionHash: titleRecord.sourceTransactionHash,
        logIndex: "0x4",
        topics: [
          TITLE_SETTLEMENT_TRANSFERRED_TOPIC0,
          titleId,
          abiAddress("0x" + "b".repeat(40)),
          abiAddress(titleRecord.owner),
        ],
        data: abiWords([settlementId]),
      },
      { chainId: 84532 },
    );

    expect(isPhase21TitleIndexerCanonicalAuthority()).toBe(false);
    await store.acceptVerifiedEvent(event!);
    const diff = store.createDiff("phase21-title-empty", 84532);
    const result = await writer.writeTitleDiff(diff);

    expect(diff).toMatchObject({
      schemaVersion: "phase21.title_indexer_diff.v1",
      authority: "non_canonical_title_indexer_mirror",
      canonicalAuthority: false,
      changedTitles: [
        {
          titleId,
          owner: titleRecord.owner,
          lastEventKind: "TITLE_SETTLEMENT_TRANSFERRED",
          lastSettlementId: settlementId,
          canonicalAuthority: false,
        },
      ],
      warnings: ["title_indexer_is_rebuildable_not_canonical"],
    });
    expect(result).toMatchObject({
      authority: "non_canonical_title_indexer_mirror",
      chainId: 84532,
      titleCount: 1,
      statementLabels: ["upsert_phase21_title_metadata", "upsert_phase21_title_record"],
    });
    expect(runner.transactions).toHaveLength(1);
    expect(runner.transactions[0][1].text).toContain("INSERT INTO phase21_title_records");
    expect(runner.transactions[0][1].values).toContain(titleId);
    expect(runner.transactions[0][1].values).toContain(settlementId);
  });

  it("rebuilds Phase 21 title mirrors from chain into Postgres without canonical authority", async () => {
    const titleId = "0x" + "7".repeat(64);
    const settlementId = "0x" + "8".repeat(64);
    const pool = new FakePhase08PgPool();
    const stdout: string[] = [];
    const stderr: string[] = [];
    const sourceCalls: { fromBlock: number; toBlock: number }[] = [];
    let poolCreates = 0;

    const report = await runPhase21TitleRebuildFromChainCli(
      [
        "--rpc-url",
        "https://example.invalid/rpc-secret",
        "--database-url",
        "postgresql://user:password@localhost/frontier",
        "--title-registry",
        "0x" + "4".repeat(40),
        "--chain-id",
        "84532",
        "--from-block",
        "300",
        "--to-block",
        "300",
        "--out",
        "title-rebuild-report.json",
        "--pretty",
      ],
      {
        writeText: async (_path, text) => {
          stdout.push(text);
        },
        createPool: () => {
          poolCreates++;
          return pool;
        },
        createSource: () => ({
          readEvents: async (fromBlock, toBlock) => {
            sourceCalls.push({ fromBlock, toBlock });
            return [
              {
                chainId: 84532,
                blockNumber: 300,
                transactionHash: "0x" + "9".repeat(64),
                logIndex: 2,
                contractAddress: "0x" + "4".repeat(40),
                kind: "TITLE_SETTLEMENT_TRANSFERRED",
                recordId: titleId,
                manifestHash: `sha256:${titleId.slice(2)}`,
                schemaVersion: "phase21.title_event.v1",
                payload: { settlementId },
              },
            ];
          },
        }),
        createTitleReader: () => ({
          readTitle: async (event) => ({
            ...buildReadyPhase21TitleIndexerDiff().changedTitles[0],
            titleId: event.recordId,
            lastEventKind: "TITLE_SETTLEMENT_TRANSFERRED",
            lastSettlementId: settlementId,
            sourceBlockNumber: event.blockNumber,
            sourceLogIndex: event.logIndex,
            sourceTransactionHash: event.transactionHash,
          }),
        }),
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
        env: {},
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.title_rebuild_from_chain_report.v1",
      authority: "non_canonical_title_rebuild_operator",
      canonicalAuthority: false,
      status: "rebuilt",
      chainId: 84532,
      fromBlock: 300,
      toBlock: 300,
      batchesProcessed: 1,
      eventsIngested: 1,
      titleCount: 1,
      titleIds: [titleId],
      statementLabels: ["upsert_phase21_title_metadata", "upsert_phase21_title_record"],
      blockers: [],
    });
    expect(report.rpcUrlRedacted).toBe("<redacted-rpc-url>");
    expect(report.databaseUrlRedacted).toBe("<redacted-database-url>");
    expect(report.warnings).toContain("title_rebuild_is_rebuildable_indexer_mirror_not_canonical_authority");
    expect(report.warnings).toContain("title_indexer_is_rebuildable_not_canonical");
    expect(sourceCalls).toEqual([{ fromBlock: 300, toBlock: 300 }]);
    expect(poolCreates).toBe(1);
    expect(pool.client.queries.map((query) => query.text)).toEqual([
      "BEGIN",
      expect.stringContaining("INSERT INTO phase21_settlement_indexer_metadata"),
      expect.stringContaining("INSERT INTO phase21_title_records"),
      "COMMIT",
    ]);
    expect(pool.client.queries[2]?.values).toContain(titleId);
    expect(pool.client.queries[2]?.values).toContain(settlementId);
    expect(stderr).toEqual([]);
    expect(stdout.join("")).toContain("<redacted-database-url>");
    expect(stdout.join("")).not.toContain("password");
    expect(stdout.join("")).not.toContain("rpc-secret");
  });

  it("blocks Phase 21 title chain rebuild before RPC reads or database transactions when config is incomplete", async () => {
    let poolCreates = 0;
    let sourceCreates = 0;
    let readerCreates = 0;
    const stdout: string[] = [];
    const stderr: string[] = [];

    const report = await runPhase21TitleRebuildFromChainCli(
      [
        "--rpc-url",
        "https://example.invalid/rpc-secret",
        "--title-registry",
        "0x" + "4".repeat(40),
        "--chain-id",
        "84532",
        "--from-block",
        "301",
        "--to-block",
        "300",
        "--pretty",
      ],
      {
        writeText: async (_path, text) => {
          stdout.push(text);
        },
        createPool: () => {
          poolCreates++;
          throw new Error("should not open pool");
        },
        createSource: () => {
          sourceCreates++;
          throw new Error("should not read chain");
        },
        createTitleReader: () => {
          readerCreates++;
          throw new Error("should not create title reader");
        },
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
        env: {},
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(["block_range_invalid", "database_url_missing"]);
    expect(report.databaseUrlRedacted).toBe("<missing-database-url>");
    expect(poolCreates).toBe(0);
    expect(sourceCreates).toBe(0);
    expect(readerCreates).toBe(0);
    expect(stderr.join("")).toContain("Phase 21 title rebuild blocked");
    expect(stdout.join("")).not.toContain("rpc-secret");
  });

  it("persists Phase 21 title diffs through the title persist CLI without canonical authority", async () => {
    const diff = buildReadyPhase21TitleIndexerDiff();
    const pool = new FakePhase08PgPool();
    const stdout: string[] = [];
    const stderr: string[] = [];
    let poolCreates = 0;

    const report = await runPhase21TitlePersistCli(
      [
        "--diff",
        "title-diff.json",
        "--database-url",
        "postgresql://user:password@localhost/frontier",
        "--out",
        "title-persist-report.json",
        "--pretty",
      ],
      {
        readText: async () => JSON.stringify(diff),
        writeText: async (_path, text) => {
          stdout.push(text);
        },
        createPool: () => {
          poolCreates++;
          return pool;
        },
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
        env: {},
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.title_persist_report.v1",
      authority: "non_canonical_title_persistence_operator",
      canonicalAuthority: false,
      status: "persisted",
      chainId: 84532,
      titleCount: 1,
      titleIds: [diff.changedTitles[0].titleId],
      owners: [diff.changedTitles[0].owner],
      statementLabels: ["upsert_phase21_title_metadata", "upsert_phase21_title_record"],
      blockers: [],
    });
    expect(report.databaseUrlRedacted).toBe("<redacted-database-url>");
    expect(report.warnings).toContain("title_persistence_is_rebuildable_indexer_mirror_not_chain_finality");
    expect(report.warnings).toContain("title_indexer_is_rebuildable_not_canonical");
    expect(poolCreates).toBe(1);
    expect(pool.client.queries.map((query) => query.text)).toEqual([
      "BEGIN",
      expect.stringContaining("INSERT INTO phase21_settlement_indexer_metadata"),
      expect.stringContaining("INSERT INTO phase21_title_records"),
      "COMMIT",
    ]);
    expect(pool.client.queries[2]?.values).toContain(diff.changedTitles[0].titleId);
    expect(pool.client.queries[2]?.values).toContain(diff.changedTitles[0].lastSettlementId);
    expect(stderr).toEqual([]);
    expect(stdout.join("")).toContain("<redacted-database-url>");
    expect(stdout.join("")).not.toContain("password");
  });

  it("blocks Phase 21 title persist before database transactions when diff authority or config is invalid", async () => {
    const unsafeDiff = {
      ...buildReadyPhase21TitleIndexerDiff(),
      authority: "canonical_title_registry",
      canonicalAuthority: true,
      changedTitles: [],
    };
    const stdout: string[] = [];
    const stderr: string[] = [];
    let poolCreates = 0;

    const report = await runPhase21TitlePersistCli(
      ["--diff", "title-diff.json", "--pretty"],
      {
        readText: async () => JSON.stringify(unsafeDiff),
        writeText: async (_path, text) => {
          stdout.push(text);
        },
        createPool: () => {
          poolCreates++;
          throw new Error("should not open pool");
        },
        stdout: (text) => stdout.push(text),
        stderr: (text) => stderr.push(text),
        env: {},
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "database_url_missing",
      "title_diff_authority_invalid",
      "title_diff_canonical_authority_invalid",
      "title_diff_empty",
    ]);
    expect(report.databaseUrlRedacted).toBe("<missing-database-url>");
    expect(poolCreates).toBe(0);
    expect(stderr.join("")).toContain("Phase 21 title persistence blocked");
    expect(stdout.join("")).not.toContain("password");
  });

  it("serves Phase 21 title mirror reads without canonical authority", () => {
    const titleId = "0x" + "7".repeat(64);
    const owner = "0x" + "a".repeat(40);
    const title: Phase21IndexedTitleRecord = {
      titleId,
      kind: "LandDeed",
      definitionId: "0x" + "1".repeat(64),
      locationId: "0x" + "2".repeat(64),
      owner,
      manifestHash: "0x" + "3".repeat(64),
      transferable: true,
      atRisk: false,
      active: true,
      createdAt: "1700000000",
      updatedAt: "1700000100",
      lastEventKind: "TITLE_LOCATION_UPDATED",
      sourceBlockNumber: 42410112,
      sourceLogIndex: 6,
      sourceTransactionHash: "0x" + "9".repeat(64),
      canonicalAuthority: false,
    };
    const endpoint = new Phase21TitleSyncEndpoint({
      getTitle: (chainId, requestedTitleId) => (chainId === 84532 && requestedTitleId === titleId ? title : undefined),
      listTitlesByOwner: (chainId, requestedOwner) => (chainId === 84532 && requestedOwner === owner ? [title] : []),
    });

    const titleResponse = endpoint.handle({
      method: "POST",
      path: PHASE21_TITLE_GET_PATH,
      body: { chainId: 84532, titleId },
    });
    const ownerResponse = endpoint.handle({
      method: "POST",
      path: PHASE21_TITLES_BY_OWNER_PATH,
      body: { chainId: 84532, owner },
    });
    const invalidResponse = endpoint.handle({
      method: "GET",
      path: PHASE21_TITLE_GET_PATH,
      body: { chainId: 84532, titleId },
    });

    expect(endpoint.isCanonicalAuthority()).toBe(false);
    expect(titleResponse).toMatchObject({
      statusCode: 200,
      headers: {
        "x-phase21-authority": "non_canonical_title_indexer_api",
        "x-canonical-authority": "false",
      },
      body: {
        authority: "non_canonical_title_indexer_api",
        endpoint: PHASE21_TITLE_GET_PATH,
        found: true,
        canonicalAuthority: false,
        title: {
          titleId,
          owner,
          canonicalAuthority: false,
        },
      },
    });
    expect(ownerResponse).toMatchObject({
      statusCode: 200,
      body: {
        authority: "non_canonical_title_indexer_api",
        endpoint: PHASE21_TITLES_BY_OWNER_PATH,
        canonicalAuthority: false,
        titles: [{ titleId, owner }],
      },
    });
    expect(invalidResponse).toMatchObject({
      statusCode: 405,
      body: {
        ok: false,
        errors: ["phase21_title_get_requires_post"],
      },
    });
  });

  it("approves clean Phase 21 settlement packages through validator anti-fraud policy", () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const decision = evaluatePhase21SettlementValidatorService({
      settlementPackage,
      policy: buildReadyPhase21SettlementValidatorPolicy(settlementPackage),
      indexedSettlementDiff: buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId),
    });

    expect(isPhase21SettlementValidatorServiceCanonicalAuthority()).toBe(false);
    expect(decision).toMatchObject({
      schemaVersion: "phase21.settlement_validator_decision.v1",
      authority: "non_canonical_settlement_validator_prebroadcast",
      canonicalAuthority: false,
      clientSettlementAllowed: false,
      broadcastAllowed: true,
      status: "approved_for_broadcast",
      sessionId: settlementPackage.settlementInput.sessionId,
      settlementPackageHash: settlementPackage.exports.settlementPackageHash,
      validatorAddress: settlementPackage.settlementInput.validator,
    });
    expect(decision.blockers).toEqual([]);
    expect(decision.riskFlags).toEqual([]);
    expect(decision.checks).toContain("validator_policy_approved");
    expect(decision.checks).toContain("economy_blocklist_clear");
    expect(decision.checks).toContain("final_balance_root_bound_to_contract_input");
    expect(decision.checks).toContain("indexed_session_uniqueness_checked");
    expect(decision.validatorAttestationHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("rejects duplicate or blocked Phase 21 settlements before broadcast", () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const duplicateDecision = evaluatePhase21SettlementValidatorService({
      settlementPackage,
      policy: buildReadyPhase21SettlementValidatorPolicy(settlementPackage),
      indexedSettlementDiff: {
        ...buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId),
        changedSettlements: [
          {
            settlementId: "0x" + "c".repeat(64),
            sessionId: settlementPackage.settlementInput.sessionId,
            settlementKind: settlementPackage.settlementKind,
            validator: settlementPackage.settlementInput.validator,
            finalBalanceRoot: settlementPackage.finalBalanceRoot,
            participantCount: settlementPackage.settlementInput.participants.length,
            balanceDeltaCount: settlementPackage.balanceDeltas.length,
            sourceBlockNumber: 101,
            sourceLogIndex: 0,
            sourceTransactionHash: "0x" + "d".repeat(64),
            status: "RECORDED",
            canonicalAuthority: false,
          },
        ],
      },
    });

    expect(duplicateDecision.broadcastAllowed).toBe(false);
    expect(duplicateDecision.status).toBe("rejected");
    expect(duplicateDecision.blockers).toContain(
      `duplicate_indexed_session:${settlementPackage.settlementInput.sessionId}`,
    );

    const blockedDecision = evaluatePhase21SettlementValidatorService({
      settlementPackage,
      policy: {
        ...buildReadyPhase21SettlementValidatorPolicy(settlementPackage),
        blockedAccounts: [settlementPackage.balanceDeltas[0].account],
      },
      indexedSettlementDiff: buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId),
    });

    expect(blockedDecision.status).toBe("rejected");
    expect(blockedDecision.broadcastAllowed).toBe(false);
    expect(blockedDecision.blockers).toContain(`blocked_account:${settlementPackage.balanceDeltas[0].account}`);
  });

  it("quarantines high-value Phase 21 economy settlements for validator review", () => {
    const packageInput = buildReadyPhase21SettlementPackageInput();
    const settlementPackage = buildPhase21OnChainSettlementPackage({
      ...packageInput,
      balanceDeltas: [
        {
          account: packageInput.participants[0].account,
          assetId: "0x" + "1".repeat(64),
          amount: "1000000",
          reasonHash: "0x" + "3".repeat(64),
        },
      ],
    });
    const decision = evaluatePhase21SettlementValidatorService({
      settlementPackage,
      policy: buildReadyPhase21SettlementValidatorPolicy(settlementPackage),
      indexedSettlementDiff: buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId),
    });

    expect(decision.status).toBe("quarantine_for_review");
    expect(decision.broadcastAllowed).toBe(false);
    expect(decision.blockers).toEqual([]);
    expect(decision.riskFlags).toContain(
      `positive_delta_exceeds_policy:${settlementPackage.balanceDeltas[0].account}:0x${"1".repeat(64)}:1000000:500`,
    );
    expect(decision.riskFlags).toContain(
      `final_balance_exceeds_policy:${settlementPackage.balanceDeltas[0].account}:0x${"1".repeat(64)}:1000005:1000`,
    );
  });

  it("runs Phase 21 settlement validator as an operator CLI artifact writer", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-validator-"));
    try {
      const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
      const packagePath = join(tempDir, "settlement-package.json");
      const policyPath = join(tempDir, "validator-policy.json");
      const diffPath = join(tempDir, "settlement-indexer-diff.json");
      const riskPath = join(tempDir, "risk-policy-decision.json");
      const decisionPath = join(tempDir, "validator-decision.json");
      await writeFile(packagePath, JSON.stringify(settlementPackage), "utf8");
      await writeFile(policyPath, JSON.stringify(buildReadyPhase21SettlementValidatorPolicy(settlementPackage)), "utf8");
      await writeFile(diffPath, JSON.stringify(buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId)), "utf8");
      await writeFile(riskPath, JSON.stringify(buildCleanPhase15RiskPolicyDecision(settlementPackage)), "utf8");

      const stdout: string[] = [];
      const stderr: string[] = [];
      const result = await runPhase21SettlementValidatorCli(
        [
          "--package",
          packagePath,
          "--policy",
          policyPath,
          "--indexer-diff",
          diffPath,
          "--risk-policy-decision",
          riskPath,
          "--out",
          decisionPath,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: (text) => stdout.push(text),
          stderr: (text) => stderr.push(text),
        },
      );

      const persistedDecision = JSON.parse(await readFile(decisionPath, "utf8"));
      expect(result.exitCode).toBe(0);
      expect(stdout).toEqual([]);
      expect(stderr).toEqual([]);
      expect(persistedDecision).toMatchObject({
        schemaVersion: "phase21.settlement_validator_decision.v1",
        status: "approved_for_broadcast",
        broadcastAllowed: true,
        settlementPackageHash: settlementPackage.exports.settlementPackageHash,
        canonicalAuthority: false,
      });
      expect(persistedDecision.checks).toContain("phase15_risk_policy_decision_checked");
      expect(persistedDecision.checks).toContain("phase15_risk_policy_session_bound");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("serves Phase 21 settlement validator decisions over hosted HTTP service boundary", async () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const service = new Phase21SettlementValidatorHttpService({
      policyProvider: async () => buildReadyPhase21SettlementValidatorPolicy(settlementPackage),
    });

    const health = await service.handle({
      method: "GET",
      path: PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH,
    });
    const decision = await service.handle({
      method: "POST",
      path: PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH,
      body: {
        settlementPackage,
        indexedSettlementDiff: buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId),
      },
    });
    const invalid = await service.handle({
      method: "GET",
      path: PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH,
    });

    expect(service.isCanonicalAuthority()).toBe(false);
    expect(health).toMatchObject({
      statusCode: 200,
      headers: {
        "x-phase21-authority": "non_canonical_settlement_validator_http_service",
        "x-canonical-authority": "false",
      },
      body: {
        authority: "non_canonical_settlement_validator_http_service",
        endpoint: PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH,
        readyForTraffic: true,
        policyLoaded: true,
        canonicalAuthority: false,
      },
    });
    expect(decision).toMatchObject({
      statusCode: 200,
      body: {
        authority: "non_canonical_settlement_validator_http_service",
        endpoint: PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH,
        canonicalAuthority: false,
        decision: {
          status: "approved_for_broadcast",
          broadcastAllowed: true,
          settlementPackageHash: settlementPackage.exports.settlementPackageHash,
          canonicalAuthority: false,
        },
      },
    });
    expect(invalid).toMatchObject({
      statusCode: 405,
      body: {
        ok: false,
        errors: ["phase21_settlement_validator_requires_post"],
        canonicalAuthority: false,
      },
    });
  });

  it("quarantines Phase 21 settlement validation when Phase 15 risk policy requires review", async () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const riskPolicyDecision = buildHighRiskPhase15RiskPolicyDecision(settlementPackage);
    const serviceDecision = evaluatePhase21SettlementValidatorService({
      settlementPackage,
      policy: {
        ...buildReadyPhase21SettlementValidatorPolicy(settlementPackage),
        requireRiskPolicyDecision: true,
      },
      indexedSettlementDiff: buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId),
      riskPolicyDecision,
    });
    const httpService = new Phase21SettlementValidatorHttpService({
      policyProvider: async () => ({
        ...buildReadyPhase21SettlementValidatorPolicy(settlementPackage),
        requireRiskPolicyDecision: true,
      }),
    });
    const httpDecision = await httpService.handle({
      method: "POST",
      path: PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH,
      body: {
        settlementPackage,
        indexedSettlementDiff: buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId),
        riskPolicyDecision,
      },
    });

    expect(serviceDecision.status).toBe("quarantine_for_review");
    expect(serviceDecision.broadcastAllowed).toBe(false);
    expect(serviceDecision.blockers).toEqual([]);
    expect(serviceDecision.checks).toContain("phase15_risk_policy_decision_checked");
    expect(serviceDecision.checks).toContain("phase15_risk_policy_session_bound");
    expect(serviceDecision.riskFlags).toContain("risk_policy:duplicate_device_session_risk");
    expect(serviceDecision.riskFlags).toContain("risk_policy:risk_confirmation_missing");
    expect(serviceDecision.riskFlags).toContain("risk_policy_recommends_quarantine");
    expect(httpDecision).toMatchObject({
      statusCode: 202,
      body: {
        decision: {
          status: "quarantine_for_review",
          broadcastAllowed: false,
          canonicalAuthority: false,
        },
      },
    });
  });

  it("blocks Phase 21 hosted settlement validator when external policy is not configured", async () => {
    const service = new Phase21SettlementValidatorHttpService({
      policyProvider: async () => undefined,
    });
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());

    const health = await service.handle({
      method: "GET",
      path: PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH,
    });
    const decision = await service.handle({
      method: "POST",
      path: PHASE21_SETTLEMENT_VALIDATOR_VALIDATE_PATH,
      body: { settlementPackage },
    });
    const loadedPolicy = await loadPhase21SettlementValidatorPolicyFromEnv(
      { SETTLEMENT_VALIDATOR_POLICY_PATH: "validator-policy.json" },
      async () => JSON.stringify(buildReadyPhase21SettlementValidatorPolicy(settlementPackage)),
    );

    expect(health).toMatchObject({
      statusCode: 503,
      body: {
        readyForTraffic: false,
        policyLoaded: false,
        blockers: ["settlement_validator_policy_not_configured"],
      },
    });
    expect(decision).toMatchObject({
      statusCode: 503,
      body: {
        ok: false,
        errors: ["settlement_validator_policy_not_configured"],
      },
    });
    expect(loadedPolicy?.settlementRegistryAddress).toBe(settlementPackage.settlementRegistryAddress);
  });

  it("executes Phase 21 settlement dry-run broadcast plumbing with cast call", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-broadcast-"));
    try {
      const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
      const decision = evaluatePhase21SettlementValidatorService({
        settlementPackage,
        policy: buildReadyPhase21SettlementValidatorPolicy(settlementPackage),
        indexedSettlementDiff: buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId),
      });
      const packagePath = join(tempDir, "settlement-package.json");
      const decisionPath = join(tempDir, "validator-decision.json");
      const receiptPath = join(tempDir, "broadcast-receipt.json");
      await writeFile(packagePath, JSON.stringify(settlementPackage), "utf8");
      await writeFile(decisionPath, JSON.stringify(decision), "utf8");
      const execCalls: Array<{ command: string; args: readonly string[] }> = [];

      const receipt = await runPhase21SettlementBroadcastCli(
        [
          "--package",
          packagePath,
          "--decision",
          decisionPath,
          "--mode",
          "dry-run",
          "--out",
          receiptPath,
          "--rpc-url",
          "https://base-sepolia.example.invalid",
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          exec: async (command, args) => {
            execCalls.push({ command, args });
            return { stdout: "0x" + "e".repeat(64), stderr: "" };
          },
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persistedReceipt = JSON.parse(await readFile(receiptPath, "utf8"));

      expect(receipt).toMatchObject({
        schemaVersion: "phase21.settlement_broadcast_receipt.v1",
        mode: "dry-run",
        status: "simulated",
        executed: true,
        settlementPackageHash: settlementPackage.exports.settlementPackageHash,
        validatorDecisionHash: decision.validatorAttestationHash,
        blockers: [],
      });
      expect(persistedReceipt.commandArgsRedacted[0]).toBe("call");
      expect(execCalls).toHaveLength(1);
      expect(execCalls[0]).toMatchObject({ command: "cast" });
      expect(execCalls[0].args).toContain("recordSettlement((uint8,bytes32,bytes32,bytes32,bytes32,bytes32,bytes32,bytes32,bytes32,bytes32,address[],address,string,bytes32),(address,bytes32,int256,bytes32)[])");
      expect(execCalls[0].args).toContain("--from");
      expect(execCalls[0].args).toContain(settlementPackage.settlementInput.validator);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 21 settlement Base Sepolia broadcast unless validator approval and secrets are present", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-broadcast-blocked-"));
    try {
      const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
      const decision = {
        ...evaluatePhase21SettlementValidatorService({
          settlementPackage,
          policy: buildReadyPhase21SettlementValidatorPolicy(settlementPackage),
          indexedSettlementDiff: buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId),
        }),
        broadcastAllowed: false,
        status: "quarantine_for_review" as const,
        riskFlags: ["manual_review_required"],
      };
      const packagePath = join(tempDir, "settlement-package.json");
      const decisionPath = join(tempDir, "validator-decision.json");
      await writeFile(packagePath, JSON.stringify(settlementPackage), "utf8");
      await writeFile(decisionPath, JSON.stringify(decision), "utf8");
      let executed = false;

      const receipt = await runPhase21SettlementBroadcastCli(
        ["--package", packagePath, "--decision", decisionPath, "--mode", "base-sepolia"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          exec: async () => {
            executed = true;
            return { stdout: "", stderr: "" };
          },
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );

      expect(executed).toBe(false);
      expect(receipt.status).toBe("blocked");
      expect(receipt.blockers).toContain("validator_decision_not_approved:quarantine_for_review");
      expect(receipt.blockers).toContain("private_key_missing_for_base_sepolia_broadcast");
      expect(receipt.blockers).toContain("rpc_url_missing");
      expect(receipt.commandArgsRedacted).toContain("<redacted-private-key>");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("confirms Phase 21 settlement broadcasts into indexer reconciliation diffs", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-confirm-"));
    try {
      const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
      const settlementId = "0x" + "e".repeat(64);
      const transactionHash = "0x" + "f".repeat(64);
      const account = settlementPackage.balanceDeltas[0].account;
      const assetId = settlementPackage.balanceDeltas[0].assetId;
      const reasonHash = settlementPackage.balanceDeltas[0].reasonHash;
      const broadcastReceiptPath = join(tempDir, "broadcast-receipt.json");
      const confirmationPath = join(tempDir, "confirmation.json");
      await writeFile(
        broadcastReceiptPath,
        JSON.stringify({
          schemaVersion: "phase21.settlement_broadcast_receipt.v1",
          authority: "settlement_registry_transaction_execution",
          canonicalAuthority: false,
          mode: "base-sepolia",
          chainId: settlementPackage.chainId,
          settlementRegistryAddress: settlementPackage.settlementRegistryAddress,
          settlementPackageHash: settlementPackage.exports.settlementPackageHash,
          validatorDecisionHash: "sha256:" + "1".repeat(64),
          method: "recordSettlement",
          command: "cast",
          commandArgsRedacted: [],
          executed: true,
          status: "submitted",
          stdout: `transactionHash ${transactionHash}`,
          stderr: "",
          blockers: [],
        }),
        "utf8",
      );
      const execCalls: Array<{ command: string; args: readonly string[] }> = [];
      const artifact = await runPhase21SettlementConfirmCli(
        [
          "--broadcast-receipt",
          broadcastReceiptPath,
          "--rpc-url",
          "https://base-sepolia.example.invalid",
          "--out",
          confirmationPath,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          exec: async (command, args) => {
            execCalls.push({ command, args });
            return {
              stdout: JSON.stringify({
                status: "0x1",
                transactionHash,
                logs: [
                  {
                    address: settlementPackage.settlementRegistryAddress,
                    blockNumber: "0x12c",
                    transactionHash,
                    logIndex: "0x0",
                    topics: [SETTLEMENT_RECORDED_TOPIC0, settlementId, settlementPackage.settlementInput.sessionId, abiTopicUint(2)],
                    data: abiWords([
                      abiAddress(settlementPackage.settlementInput.validator),
                      settlementPackage.finalBalanceRoot,
                      abiUint(2),
                      abiUint(2),
                    ]),
                  },
                  {
                    address: settlementPackage.settlementRegistryAddress,
                    blockNumber: "0x12c",
                    transactionHash,
                    logIndex: "0x1",
                    topics: [ECONOMY_BALANCE_CHANGED_TOPIC0, settlementId, abiAddress(account), assetId],
                    data: abiWords([abiInt(100), abiUint(105), reasonHash]),
                  },
                ],
              }),
              stderr: "",
            };
          },
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = JSON.parse(await readFile(confirmationPath, "utf8"));

      expect(execCalls).toEqual([
        {
          command: "cast",
          args: ["receipt", transactionHash, "--rpc-url", "https://base-sepolia.example.invalid", "--json"],
        },
      ]);
      expect(artifact).toMatchObject({
        schemaVersion: "phase21.settlement_confirmation.v1",
        authority: "non_canonical_settlement_confirmation_indexer_handoff",
        canonicalAuthority: false,
        chainId: 84532,
        transactionHash,
        receiptStatus: "success",
        decodedLogCount: 2,
        ignoredLogCount: 0,
        blockers: [],
      });
      expect(persisted.indexerDiff).toMatchObject({
        schemaVersion: "phase21.settlement_indexer_diff.v1",
        changedSettlements: [
          {
            settlementId,
            sessionId: settlementPackage.settlementInput.sessionId,
            settlementKind: "PvPResult",
            validator: settlementPackage.settlementInput.validator,
          },
        ],
        changedBalances: [
          {
            account,
            assetId,
            balance: "105",
            lastSettlementId: settlementId,
            lastReasonHash: reasonHash,
          },
        ],
        canonicalAuthority: false,
      });
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("executes Phase 21 settlement orchestration with delayed Base Sepolia confirmation polling", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-execute-"));
    try {
      const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
      const settlementId = "0x" + "e".repeat(64);
      const transactionHash = "0x" + "f".repeat(64);
      const account = settlementPackage.balanceDeltas[0].account;
      const assetId = settlementPackage.balanceDeltas[0].assetId;
      const reasonHash = settlementPackage.balanceDeltas[0].reasonHash;
      const packagePath = join(tempDir, "settlement-package.json");
      const policyPath = join(tempDir, "validator-policy.json");
      const indexerDiffPath = join(tempDir, "indexer-diff.json");
      const reportPath = join(tempDir, "execute-report.json");
      const privateKey = "0xabcabcabcabcabcabcabcabcabcabcabcabcabcabcabcabcabcabcabcabcabca";
      await writeFile(packagePath, JSON.stringify(settlementPackage), "utf8");
      await writeFile(policyPath, JSON.stringify(buildReadyPhase21SettlementValidatorPolicy(settlementPackage)), "utf8");
      await writeFile(indexerDiffPath, JSON.stringify(buildEmptyPhase21SettlementIndexerDiff(settlementPackage.chainId)), "utf8");
      const execCalls: Array<{ command: string; args: readonly string[] }> = [];
      const sleeps: number[] = [];

      const report = await runPhase21SettlementExecuteCli(
        [
          "--package",
          packagePath,
          "--policy",
          policyPath,
          "--indexer-diff",
          indexerDiffPath,
          "--mode",
          "base-sepolia",
          "--rpc-url",
          "https://base-sepolia.example.invalid",
          "--private-key",
          privateKey,
          "--confirmation-attempts",
          "3",
          "--confirmation-delay-ms",
          "1",
          "--out",
          reportPath,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          exec: async (command, args) => {
            execCalls.push({ command, args });
            if (args[0] === "send") return { stdout: `transactionHash ${transactionHash}`, stderr: "" };
            if (execCalls.filter((call) => call.args[0] === "receipt").length === 1) {
              throw new Error("receipt not indexed yet");
            }
            return {
              stdout: JSON.stringify({
                status: "0x1",
                transactionHash,
                logs: [
                  {
                    address: settlementPackage.settlementRegistryAddress,
                    blockNumber: "0x12c",
                    transactionHash,
                    logIndex: "0x0",
                    topics: [SETTLEMENT_RECORDED_TOPIC0, settlementId, settlementPackage.settlementInput.sessionId, abiTopicUint(2)],
                    data: abiWords([
                      abiAddress(settlementPackage.settlementInput.validator),
                      settlementPackage.finalBalanceRoot,
                      abiUint(2),
                      abiUint(2),
                    ]),
                  },
                  {
                    address: settlementPackage.settlementRegistryAddress,
                    blockNumber: "0x12c",
                    transactionHash,
                    logIndex: "0x1",
                    topics: [ECONOMY_BALANCE_CHANGED_TOPIC0, settlementId, abiAddress(account), assetId],
                    data: abiWords([abiInt(100), abiUint(105), reasonHash]),
                  },
                ],
              }),
              stderr: "",
            };
          },
          createPool: () => {
            throw new Error("persistence should be skipped without database URL");
          },
          sleep: async (ms) => {
            sleeps.push(ms);
          },
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = JSON.parse(await readFile(reportPath, "utf8"));

      expect(report).toMatchObject({
        schemaVersion: "phase21.settlement_execute_report.v1",
        authority: "non_canonical_settlement_operator_orchestration",
        canonicalAuthority: false,
        status: "confirmed",
        mode: "base-sepolia",
        confirmationAttempts: 2,
        blockers: [],
      });
      expect(report.broadcastReceipt?.commandArgsRedacted).toContain("<redacted-private-key>");
      expect(report.confirmation?.decodedLogCount).toBe(2);
      expect(report.confirmation?.indexerDiff.changedSettlements[0].settlementId).toBe(settlementId);
      expect(report.warnings).toContain("database_url_missing_persistence_skipped");
      expect(sleeps).toEqual([1]);
      expect(execCalls.map((call) => call.args[0])).toEqual(["send", "receipt", "receipt"]);
      expect(JSON.stringify(persisted)).not.toContain(privateKey);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 21 settlement orchestration before broadcast when validation rejects the package", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-execute-blocked-"));
    try {
      const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
      const packagePath = join(tempDir, "settlement-package.json");
      const policyPath = join(tempDir, "validator-policy.json");
      await writeFile(packagePath, JSON.stringify(settlementPackage), "utf8");
      await writeFile(
        policyPath,
        JSON.stringify({
          ...buildReadyPhase21SettlementValidatorPolicy(settlementPackage),
          approvedValidators: [],
        }),
        "utf8",
      );
      let executed = false;

      const report = await runPhase21SettlementExecuteCli(
        ["--package", packagePath, "--policy", policyPath, "--mode", "base-sepolia", "--confirmation-delay-ms", "0"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          exec: async () => {
            executed = true;
            return { stdout: "", stderr: "" };
          },
          createPool: () => {
            throw new Error("persistence should not run");
          },
          sleep: async () => undefined,
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );

      expect(executed).toBe(false);
      expect(report.status).toBe("validation_blocked");
      expect(report.blockers).toContain("validator_not_approved");
      expect(report.broadcastReceipt).toBeUndefined();
      expect(report.confirmationAttempts).toBe(0);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("validates the Phase 21 settlement PostgreSQL persistence contract", () => {
    const migrationSql = readFileSync(PHASE21_SETTLEMENT_POSTGRES_MIGRATION_PATH, "utf8");
    const validation = validatePhase21SettlementPostgresMigration(migrationSql);

    expect(validation).toMatchObject({
      migrationId: PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID,
      passed: true,
      authority: "non_canonical_settlement_indexer_mirror",
      findings: [],
    });
    expect(validation.requiredTables).toEqual([
      "phase21_settlement_schema_migrations",
      "phase21_settlement_indexer_metadata",
      "phase21_settlement_records",
      "phase21_economy_balances",
      "phase21_title_records",
      "phase13_governance_proposals",
      "phase13_governance_votes",
    ]);
    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS phase21_settlement_schema_migrations");
    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS phase21_settlement_indexer_metadata");
    expect(migrationSql).toContain("non_canonical_settlement_indexer_mirror");
    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS phase21_settlement_records");
    expect(migrationSql).toContain("CREATE UNIQUE INDEX IF NOT EXISTS phase21_settlement_records_session_idx");
    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS phase21_economy_balances");
    expect(migrationSql).toContain("PRIMARY KEY (chain_id, account, asset_id)");
    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS phase21_title_records");
    expect(migrationSql).toContain("non_canonical_title_indexer_mirror");
    expect(migrationSql).toContain("phase21_title_records_owner_idx");
    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS phase13_governance_proposals");
    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS phase13_governance_votes");
    expect(migrationSql).toContain("non_canonical_governance_indexer_mirror");
    expect(migrationSql).toContain("phase13_governance_proposals_status_idx");
    expect(migrationSql).toContain("phase13_governance_votes_proposal_idx");
  });

  it("executes the Phase 21 settlement migration body and journals its checksum", async () => {
    const migrationSql = readFileSync(PHASE21_SETTLEMENT_POSTGRES_MIGRATION_PATH, "utf8");
    const runner = new FakePhase08PostgresTransactionRunner();
    const executor = new Phase21SettlementPostgresMigrationExecutor(runner);

    const result = await executor.execute(migrationSql);

    expect(executor.isCanonicalAuthority()).toBe(false);
    expect(result).toMatchObject({
      authority: "non_canonical_settlement_indexer_mirror",
      migrationId: PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID,
      checksumSha256: checksumMigration(migrationSql),
      statementLabels: ["guard_migration_checksum", "execute_migration", "journal_migration"],
    });
    expect(runner.transactions).toHaveLength(1);
    expect(runner.transactions[0].map((statement) => statement.label)).toEqual([
      "guard_migration_checksum",
      "execute_migration",
      "journal_migration",
    ]);
    expect(runner.transactions[0][0].text).toContain("phase21_settlement_schema_migrations");
    expect(runner.transactions[0][0].text).toContain("checksum drift");
    expect(runner.transactions[0][0].values).toEqual([]);
    expect(runner.transactions[0][1].text).toContain("CREATE TABLE IF NOT EXISTS phase21_settlement_records");
    expect(runner.transactions[0][2].values).toEqual([PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID, result.checksumSha256]);
  });

  it("runs a Phase 21 settlement database dry run through migration and probe writes", async () => {
    const migrationSql = readFileSync(PHASE21_SETTLEMENT_POSTGRES_MIGRATION_PATH, "utf8");
    const runner = new FakePhase08PostgresTransactionRunner();
    const dryRun = new Phase21SettlementPostgresDatabaseDryRun({
      migrationSql,
      databaseUrlConfigured: true,
      migrationRunnerConfigured: true,
      backupsConfigured: true,
      runner,
      probeDiff: buildReadyPhase21SettlementConfirmation().indexerDiff,
      probeTitleDiff: buildReadyPhase21TitleIndexerDiff(),
      probeGovernanceDiff: buildReadyPhase13GovernanceIndexerDiff(),
    });

    const result = await dryRun.run();

    expect(dryRun.isCanonicalAuthority()).toBe(false);
    expect(result).toMatchObject({
      authority: "non_canonical_settlement_indexer_database_dry_run",
      status: "passed",
      blockers: [],
      migration: {
        migrationId: PHASE21_SETTLEMENT_POSTGRES_MIGRATION_ID,
        checksumSha256: checksumMigration(migrationSql),
      },
      probeWrite: {
        settlementCount: 1,
        balanceCount: 1,
      },
      probeTitleWrite: {
        titleCount: 1,
      },
      probeGovernanceWrite: {
        proposalCount: 1,
        voteCount: 1,
      },
    });
    expect(result.readiness.checks).toContain("phase21_settlement_postgres_migration_contract_passed");
    expect(result.checks).toContain("phase21_settlement_postgres_migration_dry_run_executed");
    expect(result.checks).toContain("phase21_settlement_probe_write_dry_run_executed");
    expect(result.checks).toContain("phase21_title_probe_write_dry_run_executed");
    expect(result.checks).toContain("phase13_governance_probe_write_dry_run_executed");
    expect(result.statementLabels).toEqual([
      "guard_migration_checksum",
      "execute_migration",
      "journal_migration",
      "upsert_phase21_settlement_metadata",
      "upsert_phase21_settlement",
      "upsert_phase21_economy_balance",
      "upsert_phase21_title_metadata",
      "upsert_phase21_title_record",
      "upsert_phase13_governance_metadata",
      "upsert_phase13_governance_proposal",
      "upsert_phase13_governance_vote",
    ]);
    expect(runner.transactions.map((transaction) => transaction.map((statement) => statement.label))).toEqual([
      ["guard_migration_checksum", "execute_migration", "journal_migration"],
      ["upsert_phase21_settlement_metadata", "upsert_phase21_settlement", "upsert_phase21_economy_balance"],
      ["upsert_phase21_title_metadata", "upsert_phase21_title_record"],
      ["upsert_phase13_governance_metadata", "upsert_phase13_governance_proposal", "upsert_phase13_governance_vote"],
    ]);
  });

  it("blocks Phase 21 settlement database dry runs before opening transactions when operations are incomplete", async () => {
    const migrationSql = readFileSync(PHASE21_SETTLEMENT_POSTGRES_MIGRATION_PATH, "utf8");
    const runner = new FakePhase08PostgresTransactionRunner();
    const readiness = evaluatePhase21SettlementDatabaseReadiness({
      migrationSql,
      databaseUrlConfigured: false,
      migrationRunnerConfigured: false,
      backupsConfigured: false,
    });
    const dryRun = new Phase21SettlementPostgresDatabaseDryRun({
      migrationSql,
      databaseUrlConfigured: false,
      migrationRunnerConfigured: false,
      backupsConfigured: false,
      runner,
      probeDiff: buildReadyPhase21SettlementConfirmation().indexerDiff,
      probeTitleDiff: buildReadyPhase21TitleIndexerDiff(),
      probeGovernanceDiff: buildReadyPhase13GovernanceIndexerDiff(),
    });

    const result = await dryRun.run();

    expect(readiness.status).toBe("blocked");
    expect(result.status).toBe("blocked");
    expect(result.statementLabels).toEqual([]);
    expect(result.blockers).toEqual([
      "production_database_url_not_configured",
      "migration_runner_not_configured",
      "database_backups_not_configured",
    ]);
    expect(runner.transactions).toEqual([]);
  });

  it("runs a combined Phase 08 and Phase 21 indexer database dry run through the operator report", async () => {
    const phase08MigrationSql = readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8");
    const phase21MigrationSql = readFileSync(PHASE21_SETTLEMENT_POSTGRES_MIGRATION_PATH, "utf8");
    const runner = new FakePhase08PostgresTransactionRunner();
    const report = await buildPhase21IndexerDatabaseDryRunReport({
      databaseUrl: "postgres://frontier:super-secret@db.example/frontier?sslmode=require",
      backupsConfigured: true,
      migrationRunnerConfigured: true,
      runner,
      phase08MigrationSql,
      phase21MigrationSql,
    });

    expect(report).toMatchObject({
      schemaVersion: "phase21.indexer_database_dry_run.v1",
      authority: "non_canonical_indexer_database_dry_run",
      canonicalAuthority: false,
      status: "passed",
      blockers: [],
    });
    expect(report.phase08.status).toBe("passed");
    expect(report.phase21.status).toBe("passed");
    expect(report.checks).toEqual([
      "phase08_postgres_database_dry_run_passed",
      "phase21_settlement_postgres_database_dry_run_passed",
      "phase21_title_postgres_probe_write_passed",
      "phase13_governance_postgres_probe_write_passed",
    ]);
    expect(report.databaseUrlRedacted).toBe("postgres://<redacted>@db.example/frontier?sslmode=<redacted>");
    expect(JSON.stringify(report)).not.toContain("super-secret");
    expect(report.statementLabels).toEqual([
      "guard_migration_checksum",
      "execute_migration",
      "journal_migration",
      "upsert_metadata",
      "upsert_verified_record",
      "upsert_cursor",
      "guard_migration_checksum",
      "execute_migration",
      "journal_migration",
      "upsert_phase21_settlement_metadata",
      "upsert_phase21_settlement",
      "upsert_phase21_economy_balance",
      "upsert_phase21_title_metadata",
      "upsert_phase21_title_record",
      "upsert_phase13_governance_metadata",
      "upsert_phase13_governance_proposal",
      "upsert_phase13_governance_vote",
    ]);
    expect(runner.transactions.map((transaction) => transaction.map((statement) => statement.label))).toEqual([
      ["guard_migration_checksum", "execute_migration", "journal_migration"],
      ["upsert_metadata", "upsert_verified_record", "upsert_cursor"],
      ["guard_migration_checksum", "execute_migration", "journal_migration"],
      ["upsert_phase21_settlement_metadata", "upsert_phase21_settlement", "upsert_phase21_economy_balance"],
      ["upsert_phase21_title_metadata", "upsert_phase21_title_record"],
      ["upsert_phase13_governance_metadata", "upsert_phase13_governance_proposal", "upsert_phase13_governance_vote"],
    ]);
  });

  it("blocks the combined indexer database dry run before transactions when database operations are incomplete", async () => {
    const phase08MigrationSql = readFileSync(PHASE08_POSTGRES_MIGRATION_PATH, "utf8");
    const phase21MigrationSql = readFileSync(PHASE21_SETTLEMENT_POSTGRES_MIGRATION_PATH, "utf8");
    const runner = new FakePhase08PostgresTransactionRunner();
    const report = await buildPhase21IndexerDatabaseDryRunReport({
      backupsConfigured: false,
      migrationRunnerConfigured: false,
      runner,
      phase08MigrationSql,
      phase21MigrationSql,
    });

    expect(report.status).toBe("blocked");
    expect(report.checks).toEqual([]);
    expect(report.blockers).toEqual([
      "phase08:database_backups_not_configured",
      "phase08:migration_runner_not_configured",
      "phase08:production_database_url_not_configured",
      "phase21:database_backups_not_configured",
      "phase21:migration_runner_not_configured",
      "phase21:production_database_url_not_configured",
    ]);
    expect(report.statementLabels).toEqual([]);
    expect(runner.transactions).toEqual([]);
    expect(runner.commits).toEqual([]);
  });

  it("runs the indexer database dry-run CLI with environment redaction and closes its runner", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-indexer-database-dry-run-"));
    const outputPath = join(tempDir, "dry-run-report.json");
    const runner = new FakePhase08PostgresTransactionRunner();
    let closeCount = 0;
    try {
      const report = await runPhase21IndexerDatabaseDryRunCli(["--out", outputPath, "--pretty"], {
        readText: (path) => readFile(path, "utf8"),
        writeText: (path, text) => writeFile(path, text, "utf8"),
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          DATABASE_URL: "postgres://frontier:env-secret@db.example/frontier",
          DATABASE_BACKUPS_CONFIGURED: "true",
        },
        createRunner: async () => ({
          runner,
          close: async () => {
            closeCount++;
          },
        }),
      });
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("passed");
      expect(closeCount).toBe(1);
      expect(persisted).toContain("phase21.indexer_database_dry_run.v1");
      expect(persisted).toContain("postgres://<redacted>@db.example/frontier");
      expect(persisted).not.toContain("env-secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("persists Phase 21 settlement reconciliation diffs through one Postgres transaction", async () => {
    const runner = new FakePhase08PostgresTransactionRunner();
    const writer = new Phase21PostgresSettlementWriter(runner);
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const diff: Phase21SettlementIndexerDiff = {
      schemaVersion: "phase21.settlement_indexer_diff.v1",
      authority: "non_canonical_settlement_indexer_mirror",
      chainId: settlementPackage.chainId,
      fromVersion: "phase21-settlement-empty",
      toVersion: "phase21-settlement-1-1-300-1",
      changedSettlements: [
        {
          settlementId: "0x" + "e".repeat(64),
          sessionId: settlementPackage.settlementInput.sessionId,
          settlementKind: settlementPackage.settlementKind,
          validator: settlementPackage.settlementInput.validator,
          finalBalanceRoot: settlementPackage.finalBalanceRoot,
          participantCount: 2,
          balanceDeltaCount: 2,
          sourceBlockNumber: 300,
          sourceLogIndex: 0,
          sourceTransactionHash: "0x" + "f".repeat(64),
          status: "RECORDED",
          canonicalAuthority: false,
        },
      ],
      changedBalances: [
        {
          account: settlementPackage.balanceDeltas[0].account,
          assetId: settlementPackage.balanceDeltas[0].assetId,
          balance: "105",
          lastSettlementId: "0x" + "e".repeat(64),
          lastReasonHash: settlementPackage.balanceDeltas[0].reasonHash,
          sourceBlockNumber: 300,
          sourceLogIndex: 1,
          canonicalAuthority: false,
        },
      ],
      warnings: ["settlement_indexer_is_rebuildable_not_canonical"],
      canonicalAuthority: false,
    };

    const result = await writer.writeSettlementDiff(diff);

    expect(result).toMatchObject({
      authority: "non_canonical_settlement_indexer_mirror",
      chainId: 84532,
      settlementCount: 1,
      balanceCount: 1,
      statementLabels: [
        "upsert_phase21_settlement_metadata",
        "upsert_phase21_settlement",
        "upsert_phase21_economy_balance",
      ],
    });
    expect(runner.transactions).toHaveLength(1);
    expect(runner.transactions[0].map((statement) => statement.label)).toEqual(result.statementLabels);
    expect(runner.transactions[0][1].text).toContain("INSERT INTO phase21_settlement_records");
    expect(runner.transactions[0][2].text).toContain("INSERT INTO phase21_economy_balances");
    expect(runner.transactions[0][1].values).toContain(settlementPackage.settlementInput.sessionId);
    expect(runner.transactions[0][2].values).toContain("105");
  });

  it("persists Phase 21 settlement confirmations through the operator Postgres CLI", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-persist-"));
    try {
      const confirmation = buildReadyPhase21SettlementConfirmation();
      const confirmationPath = join(tempDir, "confirmation.json");
      const reportPath = join(tempDir, "persist-report.json");
      const databaseUrl = "postgresql://indexer:secret-password@db.example.invalid:5432/frontier?sslmode=require";
      await writeFile(confirmationPath, JSON.stringify(confirmation), "utf8");
      const pool = new FakePhase08PgPool();
      const createdPools: string[] = [];

      const report = await runPhase21SettlementPersistCli(
        ["--confirmation", confirmationPath, "--database-url", databaseUrl, "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          createPool: (url) => {
            createdPools.push(url);
            return pool;
          },
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = await readFile(reportPath, "utf8");

      expect(createdPools).toEqual([databaseUrl]);
      expect(persisted).not.toContain("secret-password");
      expect(report).toMatchObject({
        schemaVersion: "phase21.settlement_persist_report.v1",
        authority: "non_canonical_settlement_persistence_operator",
        canonicalAuthority: false,
        status: "persisted",
        chainId: 84532,
        transactionHash: confirmation.transactionHash,
        databaseUrlRedacted: "<redacted-database-url>",
        settlementCount: 1,
        balanceCount: 1,
        settlementIds: [confirmation.indexerDiff.changedSettlements[0]!.settlementId],
        economyBalanceKeys: [
          `${confirmation.indexerDiff.changedBalances[0]!.account}:${confirmation.indexerDiff.changedBalances[0]!.assetId}`,
        ],
        statementLabels: [
          "upsert_phase21_settlement_metadata",
          "upsert_phase21_settlement",
          "upsert_phase21_economy_balance",
        ],
      });
      expect(pool.client.queries.map((query) => query.text)).toEqual([
        "BEGIN",
        expect.stringContaining("phase21_settlement_indexer_metadata"),
        expect.stringContaining("phase21_settlement_records"),
        expect.stringContaining("phase21_economy_balances"),
        "COMMIT",
      ]);
      expect(pool.client.releaseErrors).toEqual([undefined]);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("rolls back Phase 21 settlement persistence on statement failure", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-persist-fail-"));
    try {
      const confirmationPath = join(tempDir, "confirmation.json");
      await writeFile(confirmationPath, JSON.stringify(buildReadyPhase21SettlementConfirmation()), "utf8");
      const pool = new FakePhase08PgPool("phase21_economy_balances");

      await expect(
        runPhase21SettlementPersistCli(["--confirmation", confirmationPath, "--database-url", "postgresql://db.example/frontier"], {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          createPool: () => pool,
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        }),
      ).rejects.toThrow("Injected live Postgres failure for phase21_economy_balances");

      expect(pool.client.queries.map((query) => query.text)).toEqual([
        "BEGIN",
        expect.stringContaining("phase21_settlement_indexer_metadata"),
        expect.stringContaining("phase21_settlement_records"),
        expect.stringContaining("phase21_economy_balances"),
        "ROLLBACK",
      ]);
      expect(pool.client.releaseErrors[0]?.message).toContain("phase21_economy_balances");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 21 settlement persistence before opening Postgres for invalid confirmations", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-settlement-persist-blocked-"));
    try {
      const confirmationPath = join(tempDir, "confirmation.json");
      const reportPath = join(tempDir, "persist-report.json");
      await writeFile(
        confirmationPath,
        JSON.stringify({
          ...buildReadyPhase21SettlementConfirmation(),
          receiptStatus: "failed",
          blockers: ["transaction_receipt_failed"],
        }),
        "utf8",
      );
      let openedPool = false;

      const report = await runPhase21SettlementPersistCli(["--confirmation", confirmationPath, "--out", reportPath], {
        readText: (path) => readFile(path, "utf8"),
        writeText: (path, text) => writeFile(path, text, "utf8"),
        createPool: () => {
          openedPool = true;
          return new FakePhase08PgPool();
        },
        stdout: () => undefined,
        stderr: () => undefined,
        env: {},
      });

      expect(openedPool).toBe(false);
      expect(report.status).toBe("blocked");
      expect(report.blockers).toEqual([
        "confirmation_blocked:transaction_receipt_failed",
        "confirmation_receipt_not_success:failed",
        "database_url_missing",
      ]);
      expect(await readFile(reportPath, "utf8")).toContain("<missing-database-url>");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("redacts telemetry payloads with secret markers", () => {
    const result = acceptTelemetryReport({
      schema_version: "phase18_20260521",
      classification: "ENGINE_CRASH",
      severity: "error",
      message: "contains private_key marker",
      context: { on_chain: false },
    });

    expect(result.accepted).toBe(false);
    expect(result.errors.some((error) => error.includes("private_key"))).toBe(true);
  });

  it("builds a Phase 18 telemetry privacy admin triage export from sanitized reports", () => {
    const baseContext = {
      app_version: "0.0.0-phase21",
      engine_version: "4.6.3",
      protocol_version: "phase21",
      build_channel: "dev",
      chain_id: 84532,
      chain_network: "base-sepolia",
      canon_manifest_hash: "sha256:" + "a".repeat(64),
      gui_manifest_hash: "sha256:" + "b".repeat(64),
      world_checkpoint: "region:frontier-dev",
      last_zone_id: "zone-red-001",
      content_pack_id: "starter-pack",
      content_pack_status: "canon-dev",
      mod_status: "none",
      on_chain: false,
      normalized_stack: "network/session/replay",
      top_failing_module: "session_replay",
      attachment_consent: true,
    };
    const reports: Phase18TelemetryTriageReport[] = [
      {
        reportId: "report-a",
        receivedAtUnix: 1770000001,
        schema_version: "phase18_20260521",
        classification: "NETWORK_DESYNC",
        severity: "critical",
        message: "Network desync with [REDACTED_AUTH_HEADER]",
        context: baseContext,
        repro_steps: "Open session, reconnect, observe mismatch.",
      },
      {
        reportId: "report-b",
        receivedAtUnix: 1770000020,
        schema_version: "phase18_20260521",
        classification: "NETWORK_DESYNC",
        severity: "fatal",
        message: "Network desync repeated with [REDACTED_PRIVATE_KEY]",
        context: baseContext,
        attachments: [{ type: "screenshot", redacted: true }],
      },
    ];

    const result = evaluatePhase18TelemetryPrivacyTriage({
      reports,
      operations: READY_PHASE18_TELEMETRY_OPERATIONS,
      dashboardFilter: {
        classification: "NETWORK_DESYNC",
        appVersion: "0.0.0-phase21",
        contentPackId: "starter-pack",
        chainNetwork: "base-sepolia",
        sinceUnix: 1770000000,
      },
      privacyRequest: {
        requestId: "privacy-export-1",
        requestType: "export",
        subjectHash: "userhash:dev-subject",
        requestedAtUnix: 1770000100,
      },
      generatedAtUnix: 1770000200,
    });

    expect(isPhase18TelemetryPrivacyTriageCanonicalAuthority()).toBe(false);
    expect(result).toMatchObject({
      status: "ready_for_local_triage",
      acceptedReportCount: 2,
      rejectedReportCount: 0,
      droppedByFilterCount: 0,
      settlementAuthority: false,
      developerTriageExport: {
        redactedOnly: true,
        reportCount: 2,
        settlementAuthority: false,
      },
      privacyRequestTicket: {
        status: "ready_for_processing",
        settlementAuthority: false,
      },
    });
    expect(result.groupedCrashes).toHaveLength(1);
    expect(result.groupedCrashes[0]).toMatchObject({
      count: 2,
      classification: "NETWORK_DESYNC",
      severity: "fatal",
      affectedVersions: ["0.0.0-phase21"],
    });
    expect(result.developerTriageExport.entries[0]?.contextSummary).toMatchObject({
      appVersion: "0.0.0-phase21",
      chainNetwork: "base-sepolia",
      contentPackId: "starter-pack",
      hasReproSteps: true,
    });
    const serializedExport = JSON.stringify(result.developerTriageExport);
    expect(serializedExport).not.toContain("Open session");
    expect(serializedExport).not.toContain("REDACTED_PRIVATE_KEY");
    expect(serializedExport).not.toContain("REDACTED_AUTH_HEADER");
  });

  it("blocks Phase 18 telemetry privacy admin triage exports for unsafe reports", () => {
    const result = evaluatePhase18TelemetryPrivacyTriage({
      reports: [
        {
          reportId: "unsafe-report",
          receivedAtUnix: 1770001000,
          schema_version: "phase18_20260521",
          classification: "ENGINE_CRASH",
          severity: "fatal",
          message: "Crash report contains auth token and bearer value",
          context: {
            app_version: "0.0.0-phase21",
            engine_version: "4.6.3",
            protocol_version: "phase21",
            chain_id: 84532,
            canon_manifest_hash: "sha256:" + "c".repeat(64),
            gui_manifest_hash: "sha256:" + "d".repeat(64),
            world_checkpoint: "region:frontier-dev",
            last_zone_id: "zone-red-001",
            content_pack_status: "canon-dev",
            on_chain: false,
            attachment_consent: false,
          },
          attachments: [{ type: "screenshot", redacted: false }],
        },
      ],
      operations: READY_PHASE18_TELEMETRY_OPERATIONS,
      generatedAtUnix: 1770001100,
    });

    expect(result.status).toBe("blocked");
    expect(result.acceptedReportCount).toBe(0);
    expect(result.rejectedReportCount).toBe(1);
    expect(result.blockers).toContain("telemetry_reports_rejected_by_privacy_gate");
    expect(result.warnings).toContain("attachment_without_explicit_consent:unsafe-report");
    expect(result.developerTriageExport.entries).toEqual([]);
    const serializedExport = JSON.stringify(result.developerTriageExport).toLowerCase();
    expect(serializedExport).not.toContain("auth token");
    expect(serializedExport).not.toContain("bearer");
  });

  it("builds a Phase 18 telemetry privacy admin dashboard view with symbol and privacy queues", () => {
    const symbolArtifact = {
      appVersion: "0.0.0-phase21",
      platform: "windows",
      artifactHash: "",
      sourceMapHash: "",
      uploaded: true,
    };
    symbolArtifact.sourceMapHash = computePhase18TelemetrySymbolSourceMapHash(symbolArtifact);
    symbolArtifact.artifactHash = computePhase18TelemetrySymbolArtifactHash(symbolArtifact);

    const view = buildPhase18TelemetryAdminDashboardView({
      groupedCrashes: [
        {
          groupKey: "group-network",
          count: 5,
          severity: "fatal",
          classification: "NETWORK_DESYNC",
          firstSeenUnix: 1770000000,
          lastSeenUnix: 1770000300,
          affectedVersions: ["0.0.0-phase21"],
        },
        {
          groupKey: "group-mod",
          count: 2,
          severity: "error",
          classification: "MOD_CONTENT_FAILURE",
          firstSeenUnix: 1770000100,
          lastSeenUnix: 1770000200,
          affectedVersions: ["0.0.0-phase20"],
        },
      ],
      filter: { classification: "NETWORK_DESYNC", appVersion: "0.0.0-phase21", sinceUnix: 1770000000 },
      accessPolicy: {
        viewerRole: "privacy_admin",
        allowedClassifications: ["NETWORK_DESYNC"],
        allowRawMessages: false,
        allowAttachmentMetadata: true,
        allowPrivacyRequestActions: true,
      },
      symbolArtifacts: [symbolArtifact],
      privacyRequests: [
        {
          requestId: "privacy-export-1",
          requestType: "export",
          subjectHash: "userhash:dev-subject",
          status: "ready_for_processing",
        },
        {
          requestId: "privacy-delete-1",
          requestType: "deletion",
          subjectHash: "userhash:complete-subject",
          status: "completed",
        },
      ],
      accessLog: [
        {
          viewerIdHash: "adminhash:dev",
          viewerRole: "privacy_admin",
          action: "view_dashboard",
          generatedAtUnix: 1770000400,
        },
      ],
      generatedAtUnix: 1770000500,
    });

    expect(isPhase18TelemetryAdminDashboardCanonicalAuthority()).toBe(false);
    expect(view).toMatchObject({
      schemaVersion: "phase18.telemetry.admin_dashboard_view.v1",
      authority: "non_canonical_telemetry_admin_dashboard",
      status: "ready_for_local_admin_review",
      hiddenGroupCount: 1,
      rawMessagesVisible: false,
      attachmentMetadataVisible: true,
      settlementAuthority: false,
      symbolCoverage: {
        ready: true,
        uploadedArtifactCount: 1,
        missingVersions: [],
        invalidArtifacts: [],
      },
      privacyRequestQueue: {
        readyCount: 1,
        blockedCount: 0,
        completedCount: 1,
      },
    });
    expect(view.visibleGroups).toHaveLength(1);
    expect(view.visibleGroups[0]?.classification).toBe("NETWORK_DESYNC");
    expect(view.checks).toContain("admin_dashboard_access_logged");
    expect(view.checks).toContain("admin_dashboard_symbol_artifacts_ready");
    expect(view.checks).toContain("admin_dashboard_privacy_queue_visible");
    expect(symbolArtifact.sourceMapHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(symbolArtifact.artifactHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("blocks unsafe Phase 18 telemetry privacy admin dashboard access and missing symbols", () => {
    const view = buildPhase18TelemetryAdminDashboardView({
      groupedCrashes: [
        {
          groupKey: "group-engine",
          count: 1,
          severity: "fatal",
          classification: "ENGINE_CRASH",
          firstSeenUnix: 1770000000,
          lastSeenUnix: 1770000001,
          affectedVersions: ["0.0.0-phase21"],
        },
      ],
      filter: {},
      accessPolicy: {
        viewerRole: "public",
        allowedClassifications: ["ENGINE_CRASH"],
        allowRawMessages: true,
        allowAttachmentMetadata: false,
        allowPrivacyRequestActions: false,
      },
      symbolArtifacts: [],
      privacyRequests: [
        {
          requestId: "privacy-delete-blocked",
          requestType: "deletion",
          subjectHash: "userhash:blocked",
          status: "blocked",
          blockers: ["legal_hold"],
        },
      ],
      accessLog: [],
      generatedAtUnix: 1770000600,
    });

    expect(view.status).toBe("blocked");
    expect(view.rawMessagesVisible).toBe(false);
    expect(view.blockers).toContain("admin_dashboard_public_role_forbidden");
    expect(view.blockers).toContain("admin_dashboard_raw_messages_forbidden");
    expect(view.blockers).toContain("admin_dashboard_access_log_missing");
    expect(view.blockers).toContain("admin_dashboard_symbol_artifact_missing:0.0.0-phase21");
    expect(view.blockers).toContain("admin_dashboard_privacy_request_blocked");
  });

  it("builds a Phase 18 admin dashboard report from the local fixture without production authority", () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json",
      "utf8",
    );
    const fixture = parsePhase18AdminDashboardFixture(fixtureText);
    for (const artifact of fixture.symbolArtifacts) {
      expect(artifact.sourceMapHash).toBe(computePhase18TelemetrySymbolSourceMapHash(artifact));
      expect(artifact.artifactHash).toBe(computePhase18TelemetrySymbolArtifactHash(artifact));
    }
    const report = buildPhase18AdminDashboardCliReport(fixture);

    expect(report).toMatchObject({
      schemaVersion: "phase18.admin_dashboard_report.v1",
      authority: "non_canonical_local_telemetry_admin_dashboard_report",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionTelemetryAuthority: false,
      status: "ready_for_local_admin_review",
      visibleGroupCount: 1,
      hiddenGroupCount: 1,
      uploadedSymbolArtifactCount: 1,
      privacyReadyCount: 1,
      privacyCompletedCount: 1,
      privacyBlockedCount: 0,
      rawMessagesVisible: false,
      attachmentMetadataVisible: true,
    });
    expect(report.dashboardView.schemaVersion).toBe("phase18.telemetry.admin_dashboard_view.v1");
    expect(report.dashboardView.visibleGroups[0]?.classification).toBe("NETWORK_DESYNC");
    expect(report.checks).toContain("admin_dashboard_fixture_not_production_telemetry");
    expect(report.checks).toContain("admin_dashboard_report_raw_messages_suppressed");
    expect(report.checks).toContain("admin_dashboard_symbol_artifacts_ready");
    expect(report.dashboardHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.reportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.externalEvidenceRequired).toContain("hosted_production_admin_ui");
    expect(report.externalEvidenceRequired).toContain("real_symbol_upload_and_symbolication");
  });

  it("blocks Phase 18 admin dashboard reports with tampered symbol artifact hashes", () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json",
      "utf8",
    );
    const fixture = parsePhase18AdminDashboardFixture(fixtureText);
    const tampered: Phase18AdminDashboardFixture = {
      ...fixture,
      symbolArtifacts: fixture.symbolArtifacts.map((artifact, index) =>
        index === 0
          ? {
              ...artifact,
              artifactHash: "sha256:" + "0".repeat(64),
            }
          : artifact,
      ),
    };
    const report = buildPhase18AdminDashboardCliReport(tampered);

    expect(report.status).toBe("blocked");
    expect(report.reportHash).toBeUndefined();
    expect(report.dashboardView.symbolCoverage.ready).toBe(false);
    expect(report.dashboardView.symbolCoverage.invalidArtifacts).toContain(
      "0.0.0-phase21:windows-dev:artifact_hash_mismatch",
    );
    expect(report.blockers).toContain(
      "admin_dashboard_symbol_artifact_invalid:0.0.0-phase21:windows-dev:artifact_hash_mismatch",
    );
    expect(report.canonicalAuthority).toBe(false);
    expect(report.settlementAuthority).toBe(false);
  });

  it("blocks Phase 18 admin dashboard reports with unsafe access policy or blocked privacy queue", () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json",
      "utf8",
    );
    const fixture = parsePhase18AdminDashboardFixture(fixtureText);
    const unsafe: Phase18AdminDashboardFixture = {
      ...fixture,
      accessPolicy: {
        ...fixture.accessPolicy,
        viewerRole: "public",
        allowRawMessages: true,
      },
      privacyRequests: [
        ...fixture.privacyRequests,
        {
          requestId: "privacy-blocked-20260608-001",
          requestType: "deletion",
          subjectHash: "userhash:legal-hold",
          status: "blocked",
          blockers: ["legal_hold"],
        },
      ],
      symbolArtifacts: [],
    };
    const report = buildPhase18AdminDashboardCliReport(unsafe);

    expect(report.status).toBe("blocked");
    expect(report.reportHash).toBeUndefined();
    expect(report.rawMessagesVisible).toBe(false);
    expect(report.blockers).toContain("admin_dashboard_public_role_forbidden");
    expect(report.blockers).toContain("admin_dashboard_raw_messages_forbidden");
    expect(report.blockers).toContain("admin_dashboard_privacy_request_blocked");
    expect(report.blockers).toContain("admin_dashboard_symbol_artifact_missing:0.0.0-phase21");
  });

  it("runs the Phase 18 admin dashboard report CLI and writes redacted local evidence", async () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_admin_dashboard_fixture_20260608.json",
      "utf8",
    );
    const tempDir = await mkdtemp(join(tmpdir(), "phase18-admin-dashboard-"));
    try {
      const fixturePath = join(tempDir, "admin-dashboard.json");
      const reportPath = join(tempDir, "admin-dashboard-report.json");
      await writeFile(fixturePath, fixtureText, "utf8");
      const report = await runPhase18AdminDashboardCli(
        ["--fixture", fixturePath, "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("ready_for_local_admin_review");
      expect(persisted).toContain("phase18.admin_dashboard_report.v1");
      expect(persisted).toContain("non_canonical_local_telemetry_admin_dashboard_report");
      expect(persisted).toContain("rawMessagesVisible");
      expect(persisted).not.toContain("Network desync during reconnect");
      expect(persisted).not.toContain("\"message\"");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("builds Phase 18 privacy request operator evidence without live deletion or export", async () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json",
      "utf8",
    );
    const fixture = parsePhase18PrivacyRequestInput(fixtureText);
    const report = evaluatePhase18PrivacyRequest(fixture);

    expect(report).toMatchObject({
      schemaVersion: "phase18.privacy_request_report.v1",
      authority: "non_canonical_privacy_request_operator_fixture",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "ready_for_local_privacy_request",
      acceptedReportCount: 2,
      rejectedReportCount: 0,
      matchedReportCount: 2,
      matchedReportIds: ["phase18-privacy-report-a", "phase18-privacy-report-b"],
      developerExportEntryCount: 2,
      blockers: [],
      requestTicket: {
        schemaVersion: "phase18.telemetry.privacy_request.v1",
        status: "ready_for_processing",
        settlementAuthority: false,
      },
    });
    expect(report.requestHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.checks).toContain("privacy_request_subject_reports_matched");
    expect(report.checks).toContain("privacy_request_process_ready");
    expect(report.warnings).toContain("production_telemetry_store_required_for_live_deletion_or_export");
    expect(fixture.policy.performsLiveDeletion).toBe(false);
    expect(fixture.policy.performsLiveExport).toBe(false);

    let stdout = "";
    const cliReport = await runPhase18PrivacyRequestCli(["--pretty"], {
      stdout: (text) => {
        stdout += text;
      },
      stderr: () => undefined,
    });
    expect(cliReport.status).toBe("ready_for_local_privacy_request");
    expect(stdout).toContain("phase18.privacy_request_report.v1");
    expect(stdout).not.toContain("Network desync during reconnect");
  });

  it("blocks Phase 18 privacy request evidence for unsafe telemetry or missing subject reports", async () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json",
      "utf8",
    );
    const fixture = parsePhase18PrivacyRequestInput(fixtureText);
    const unsafeMarker = ["private", "_key"].join("");
    const blocked = evaluatePhase18PrivacyRequest({
      ...fixture,
      privacyRequest: {
        ...fixture.privacyRequest,
        subjectHash: "userhash:no-matching-reports",
      },
      reports: [
        {
          ...fixture.reports[0],
          message: `Unsafe telemetry includes ${unsafeMarker}`,
        },
      ],
    });

    expect(blocked.status).toBe("blocked");
    expect(blocked.acceptedReportCount).toBe(0);
    expect(blocked.rejectedReportCount).toBe(1);
    expect(blocked.matchedReportCount).toBe(0);
    expect(blocked.blockers).toContain("triage:telemetry_reports_rejected_by_privacy_gate");
    expect(blocked.blockers).toContain("privacy_request_subject_reports_missing");
    expect(blocked.requestHash).toBeUndefined();

    const tempDir = await mkdtemp(join(tmpdir(), "phase18-privacy-request-"));
    try {
      const fixturePath = join(tempDir, "privacy-request.json");
      const reportPath = join(tempDir, "privacy-request-report.json");
      await writeFile(fixturePath, JSON.stringify(blockedFixtureForCli(fixture, unsafeMarker)), "utf8");
      const cliReport = await runPhase18PrivacyRequestCli(
        ["--fixture", fixturePath, "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      expect(cliReport.status).toBe("blocked");
      const rendered = await readFile(reportPath, "utf8");
      expect(rendered).toContain("privacy_request_subject_reports_missing");
      expect(rendered).not.toContain(unsafeMarker);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("builds Phase 18 privacy request operation export evidence from sanitized fixture records", async () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json",
      "utf8",
    );
    const fixture = parsePhase18PrivacyRequestInput(fixtureText);
    const report = buildPhase18PrivacyRequestOperationReport(fixture);

    expect(report).toMatchObject({
      schemaVersion: "phase18.privacy_request_operation_report.v1",
      authority: "non_canonical_local_privacy_request_operation",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionTelemetryAuthority: false,
      status: "local_operation_ready",
      requestId: "privacy-export-20260606-001",
      requestType: "export",
      matchedReportCount: 2,
      exportedEntryCount: 2,
      deletionTombstoneCount: 0,
      retainedReportCount: 0,
      blockers: [],
    });
    expect(report.exportedEntries).toHaveLength(2);
    expect(report.exportedEntries[0].messageRedacted).toBe("[REDACTED_MESSAGE_BODY]");
    expect(report.exportedEntries[0].messageHash).toMatch(/^sha256:/);
    expect(report.exportedEntries[0].entryHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.checks).toContain("privacy_request_readiness_bound");
    expect(report.checks).toContain("privacy_request_export_entries_built");
    expect(report.checks).toContain("privacy_request_operation_live_deletion_disabled");
    expect(report.operationHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.externalEvidenceRequired).toContain("deployed_telemetry_store");
    expect(report.externalEvidenceRequired).toContain("live_deletion_or_export_transaction_log");
  });

  it("builds Phase 18 privacy request operation deletion tombstones without live production deletion", async () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json",
      "utf8",
    );
    const fixture = parsePhase18PrivacyRequestInput(fixtureText);
    const deletionFixture: Phase18PrivacyRequestInput = {
      ...fixture,
      privacyRequest: {
        ...fixture.privacyRequest,
        requestId: "privacy-delete-20260608-001",
        requestType: "deletion",
      },
    };
    const report = buildPhase18PrivacyRequestOperationReport(deletionFixture);

    expect(report.status).toBe("local_operation_ready");
    expect(report.requestType).toBe("deletion");
    expect(report.exportedEntryCount).toBe(0);
    expect(report.deletionTombstoneCount).toBe(2);
    expect(report.deletionTombstones.map((entry) => entry.reportId)).toEqual([
      "phase18-privacy-report-a",
      "phase18-privacy-report-b",
    ]);
    expect(report.deletionTombstones[0].reason).toBe("user_privacy_request");
    expect(report.deletionTombstones[0].tombstoneHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.checks).toContain("privacy_request_deletion_tombstones_built");
    expect(report.warnings).toContain("production_telemetry_store_required_for_live_deletion_or_export");
  });

  it("runs the Phase 18 privacy request operation CLI and blocks unsafe local operations", async () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_privacy_request_fixture_20260606.json",
      "utf8",
    );
    const fixture = parsePhase18PrivacyRequestInput(fixtureText);
    const tempDir = await mkdtemp(join(tmpdir(), "phase18-privacy-operation-"));
    try {
      const fixturePath = join(tempDir, "privacy-request.json");
      const reportPath = join(tempDir, "privacy-operation-report.json");
      await writeFile(fixturePath, JSON.stringify(fixture), "utf8");
      const report = await runPhase18PrivacyRequestOperationCli(
        ["--fixture", fixturePath, "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("local_operation_ready");
      expect(persisted).toContain("phase18.privacy_request_operation_report.v1");
      expect(persisted).toContain("non_canonical_local_privacy_request_operation");
      expect(persisted).not.toContain("Network desync during reconnect");

      const unsafe = {
        ...fixture,
        policy: {
          ...fixture.policy,
          performsLiveDeletion: true as false,
        },
      };
      await writeFile(fixturePath, JSON.stringify(unsafe), "utf8");
      const blocked = await runPhase18PrivacyRequestOperationCli(["--fixture", fixturePath], {
        readText: (path) => readFile(path, "utf8"),
        stdout: () => undefined,
        stderr: () => undefined,
      });
      expect(blocked.status).toBe("blocked");
      expect(blocked.blockers).toContain("privacy_request:policy_allows_live_deletion_from_fixture");
      expect(blocked.blockers).toContain("privacy_request_operation_policy_allows_live_deletion");
      expect(blocked.operationHash).toBeUndefined();
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("builds a Phase 18 retention job report from local telemetry fixtures", () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json",
      "utf8",
    );
    const fixture = parsePhase18RetentionJobFixture(fixtureText);
    const report = buildPhase18RetentionJobReport(fixture);

    expect(report).toMatchObject({
      schemaVersion: "phase18.retention_job_report.v1",
      authority: "non_canonical_local_telemetry_retention_job",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionTelemetryAuthority: false,
      status: "ready_for_local_retention_review",
      rawReportCount: 2,
      acceptedRawReportCount: 2,
      rejectedRawReportCount: 0,
      rawPurgeCandidateCount: 1,
      retainedRawReportCount: 1,
      rawTombstoneCount: 1,
      groupedSummaryCount: 2,
      groupedExpiredCount: 1,
      groupedRetainedCount: 1,
      blockers: [],
    });
    expect(report.rawReportActions.map((action) => action.actionType)).toContain("purge_raw_keep_sanitized_summary");
    expect(report.groupedSummaryActions.map((action) => action.actionType)).toContain("expire_grouped_summary");
    expect(report.retentionTombstones[0]).toMatchObject({
      targetKind: "raw_report",
      reportId: "phase18-retention-raw-old",
      reason: "retention_policy_raw_report_expired",
    });
    expect(report.retentionTombstones[0].tombstoneHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.checks).toContain("retention_job_raw_purge_candidates_built");
    expect(report.checks).toContain("retention_job_grouped_expiration_candidates_built");
    expect(report.checks).toContain("retention_job_tombstones_built");
    expect(report.checks).toContain("retention_job_no_live_storage_mutation");
    expect(report.retentionJobHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.externalEvidenceRequired).toContain("live_retention_job_execution_log");
    expect(report.externalEvidenceRequired).toContain("production_scheduler_worker_identity");
  });

  it("blocks Phase 18 retention job reports with unsafe policy or expected-action drift", () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json",
      "utf8",
    );
    const fixture = parsePhase18RetentionJobFixture(fixtureText);
    const blocked: Phase18RetentionJobFixture = {
      ...fixture,
      policy: {
        ...fixture.policy,
        requiresRetentionJobConfigured: false,
        performsProductionDeletion: true as false,
        performsLiveStorageMutation: true as false,
      },
      operations: {
        ...fixture.operations,
        retentionJobConfigured: false,
      },
      retentionPolicy: {
        ...fixture.retentionPolicy!,
        rawReportDays: 90,
      },
      expectedRawPurgeReportIds: ["phase18-retention-raw-missing"],
      expectedExpiredGroupKeys: ["group-retention-missing"],
    };
    const report = buildPhase18RetentionJobReport(blocked);

    expect(report.status).toBe("blocked");
    expect(report.retentionJobHash).toBeUndefined();
    expect(report.blockers).toContain("retention_job_policy_missing_retention_job");
    expect(report.blockers).toContain("retention_job_policy_allows_production_deletion");
    expect(report.blockers).toContain("retention_job_policy_allows_live_storage_mutation");
    expect(report.blockers).toContain("retention_job_operation_not_configured");
    expect(report.blockers).toContain("retention_job_raw_retention_not_limited");
    expect(report.blockers).toContain("retention_job_expected_raw_purge_ids_drift");
    expect(report.blockers).toContain("retention_job_expected_group_expiration_keys_drift");
  });

  it("runs the Phase 18 retention job CLI and writes redacted local evidence", async () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_retention_job_fixture_20260608.json",
      "utf8",
    );
    const tempDir = await mkdtemp(join(tmpdir(), "phase18-retention-job-"));
    try {
      const fixturePath = join(tempDir, "retention-job.json");
      const reportPath = join(tempDir, "retention-job-report.json");
      await writeFile(fixturePath, fixtureText, "utf8");
      const report = await runPhase18RetentionJobCli(["--fixture", fixturePath, "--out", reportPath, "--pretty"], {
        readText: (path) => readFile(path, "utf8"),
        writeText: (path, text) => writeFile(path, text, "utf8"),
        stdout: () => undefined,
        stderr: () => undefined,
      });
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("ready_for_local_retention_review");
      expect(persisted).toContain("phase18.retention_job_report.v1");
      expect(persisted).toContain("non_canonical_local_telemetry_retention_job");
      expect(persisted).toContain("retention_job_tombstones_built");
      expect(persisted).not.toContain("Old raw report");
      expect(persisted).not.toContain("\"message\"");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("builds Phase 18 screenshot permission evidence without raw image capture", () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_screenshot_permission_fixture_20260608.json",
      "utf8",
    );
    const fixture = parsePhase18ScreenshotPermissionFixture(fixtureText);
    const report = buildPhase18ScreenshotPermissionReport(fixture);

    expect(report).toMatchObject({
      schemaVersion: "phase18.screenshot_permission_report.v1",
      authority: "non_canonical_local_screenshot_permission_evidence",
      canonicalAuthority: false,
      settlementAuthority: false,
      productionTelemetryAuthority: false,
      status: "ready_for_local_screenshot_permission_review",
      caseCount: 6,
      attachedCount: 1,
      omittedCount: 3,
      rejectedCount: 2,
      privacyAcceptedReportCount: 4,
      privacyRejectedReportCount: 0,
      blockers: [],
    });
    expect(report.actions.find((action) => action.caseId === "screenshot-consented-redacted")).toMatchObject({
      decision: "attach_redacted_metadata",
      attachmentIncluded: true,
      attachmentMetadataOnly: true,
      attachmentByteSize: 183420,
    });
    expect(report.actions.find((action) => action.caseId === "screenshot-raw-bytes-blocked")?.decision).toBe(
      "reject_raw_image_bytes",
    );
    expect(report.checks).toContain("screenshot_permission_explicit_consent_required");
    expect(report.checks).toContain("screenshot_permission_no_live_capture");
    expect(report.checks).toContain("screenshot_permission_no_raw_image_storage");
    expect(report.checks).toContain("screenshot_permission_privacy_triage_bound");
    expect(report.screenshotPermissionHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.externalEvidenceRequired).toContain("real_platform_screenshot_permission_api");
    expect(JSON.stringify(report)).not.toContain("imageBytes");
    for (const screenshotCase of fixture.cases.filter((item) => item.attachment)) {
      expect(screenshotCase.attachment?.contentHash).toBe(
        computePhase18ScreenshotAttachmentMetadataHash(screenshotCase.attachment!),
      );
    }
  });

  it("blocks Phase 18 screenshot permission evidence on unsafe capture policy or expected drift", () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_screenshot_permission_fixture_20260608.json",
      "utf8",
    );
    const fixture = parsePhase18ScreenshotPermissionFixture(fixtureText);
    const blocked: Phase18ScreenshotPermissionFixture = {
      ...fixture,
      policy: {
        ...fixture.policy,
        requiresExplicitAttachmentConsent: false,
        requiresPlatformPermission: false,
        performsLiveScreenshotCapture: true as false,
        storesRawImageBytes: true as false,
      },
      operations: {
        ...fixture.operations,
        attachmentConsentRequired: false,
      },
      expectedAttachedCaseIds: [],
      expectedOmittedCaseIds: [],
      expectedRejectedCaseIds: [],
    };
    const report = buildPhase18ScreenshotPermissionReport(blocked);

    expect(report.status).toBe("blocked");
    expect(report.screenshotPermissionHash).toBeUndefined();
    expect(report.blockers).toContain("screenshot_permission_explicit_consent_not_required");
    expect(report.blockers).toContain("screenshot_permission_platform_permission_not_required");
    expect(report.blockers).toContain("screenshot_permission_policy_allows_live_capture");
    expect(report.blockers).toContain("screenshot_permission_policy_allows_raw_image_storage");
    expect(report.blockers).toContain("screenshot_permission_operation_consent_missing");
    expect(report.blockers).toContain("screenshot_permission_expected_attached_drift");
    expect(report.blockers).toContain("screenshot_permission_expected_omitted_drift");
    expect(report.blockers).toContain("screenshot_permission_expected_rejected_drift");

    const tamperedAttachmentHashReport = buildPhase18ScreenshotPermissionReport({
      ...fixture,
      cases: [
        {
          ...fixture.cases[0],
          attachment: {
            ...fixture.cases[0].attachment!,
            contentHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
          },
        },
        ...fixture.cases.slice(1),
      ],
    });
    expect(tamperedAttachmentHashReport.status).toBe("blocked");
    expect(tamperedAttachmentHashReport.blockers).toContain(
      "screenshot_permission_case:screenshot-consented-redacted:attachment_content_hash_mismatch",
    );
  });

  it("runs the Phase 18 screenshot permission CLI with metadata-only output", async () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_screenshot_permission_fixture_20260608.json",
      "utf8",
    );
    const tempDir = await mkdtemp(join(tmpdir(), "phase18-screenshot-permission-"));
    try {
      const fixturePath = join(tempDir, "screenshot-permission.json");
      const reportPath = join(tempDir, "screenshot-permission-report.json");
      await writeFile(fixturePath, fixtureText, "utf8");
      const report = await runPhase18ScreenshotPermissionCli(
        ["--fixture", fixturePath, "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("ready_for_local_screenshot_permission_review");
      expect(persisted).toContain("phase18.screenshot_permission_report.v1");
      expect(persisted).toContain("non_canonical_local_screenshot_permission_evidence");
      expect(persisted).toContain("screenshot_permission_metadata_only_report");
      expect(persisted).not.toContain("imageBytesPresent");
      expect(persisted).not.toContain("\"message\"");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs a Phase 18 telemetry restore drill through local privacy triage", async () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_telemetry_restore_fixture_20260607.json",
      "utf8",
    );
    const fixture = parsePhase18TelemetryRestoreFixture(fixtureText);
    const report = evaluatePhase18TelemetryRestoreDrill(fixture);

    expect(report).toMatchObject({
      schemaVersion: "phase18.telemetry_restore_drill_report.v1",
      authority: "non_canonical_telemetry_restore_drill",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      restoredRecordCount: 2,
      acceptedReportCount: 2,
      rejectedReportCount: 0,
      privacyRequestCount: 1,
      developerExportEntryCount: 2,
      restoredReportIds: ["phase18-restore-report-a", "phase18-restore-report-b"],
      privacyRequestTicketIds: ["privacy-export-restore-20260607-001"],
      blockers: [],
    });
    expect(report.restoreDrillHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.checks).toContain("telemetry_restore_records_accepted");
    expect(report.checks).toContain("telemetry_restore_developer_export_rebuilt");
    expect(report.checks).toContain("telemetry_restore_privacy_queue_rebuilt");
    expect(report.warnings).toContain("production_telemetry_store_required_for_live_restore");
    expect(fixture.policy.performsProductionRestore).toBe(false);

    const tempDir = await mkdtemp(join(tmpdir(), "phase18-telemetry-restore-"));
    try {
      const outPath = join(tempDir, "restore-report.json");
      const cliReport = await runPhase18TelemetryRestoreDrillCli(["--out", outPath, "--pretty"], {
        writeText: (path, text) => writeFile(path, text, "utf8"),
        stdout: () => undefined,
        stderr: () => undefined,
      });
      const rendered = await readFile(outPath, "utf8");
      expect(cliReport.status).toBe("passed");
      expect(rendered).toContain("phase18.telemetry_restore_drill_report.v1");
      expect(rendered).toContain("telemetry_restore_privacy_queue_rebuilt");
      expect(rendered).not.toContain("Restored reconnect desync report");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 18 telemetry restore drills with unsafe or incomplete restored backups", () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_telemetry_restore_fixture_20260607.json",
      "utf8",
    );
    const fixture = parsePhase18TelemetryRestoreFixture(fixtureText);
    const unsafeMarker = ["private", "_key"].join("");
    const blocked: Phase18TelemetryRestoreFixture = {
      ...fixture,
      privacyRequests: [],
      records: [
        {
          ...fixture.records[0],
          reportId: "phase18-restore-report-a",
          message: `Restored backup leaked ${unsafeMarker}`,
        },
        {
          ...fixture.records[0],
          reportId: "phase18-restore-report-a",
        },
      ],
    };
    const report = evaluatePhase18TelemetryRestoreDrill(blocked);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("telemetry_restore_privacy_request_queue_missing");
    expect(report.blockers).toContain("telemetry_restore_duplicate_report_ids");
    expect(report.blockers).toContain("telemetry_restore_sensitive_marker_detected:[REDACTED_SECRET_MARKER]");
    expect(report.blockers).toContain("telemetry_restore_privacy_queue_not_rebuilt");
    expect(report.restoreDrillHash).toBeUndefined();
    expect(JSON.stringify(report)).not.toContain(unsafeMarker);
  });

  it("builds Phase 18 crash symbol evidence from accepted telemetry and uploaded source maps", async () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_crash_symbol_evidence_20260606.json",
      "utf8",
    );
    const evidence = parsePhase18CrashSymbolEvidenceInput(fixtureText);
    for (const artifact of evidence.symbolArtifacts) {
      expect(artifact.sourceMapHash).toBe(computePhase18TelemetrySymbolSourceMapHash(artifact));
      expect(artifact.artifactHash).toBe(computePhase18TelemetrySymbolArtifactHash(artifact));
    }
    const report = evaluatePhase18CrashSymbolEvidence(evidence);

    expect(report).toMatchObject({
      schemaVersion: "phase18.crash_symbol_evidence.v1",
      authority: "non_canonical_crash_symbol_evidence_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "ready_for_local_symbol_review",
      acceptedTelemetryCount: 2,
      rejectedTelemetryCount: 0,
      groupedCrashCount: 1,
      symbolArtifactCount: 1,
      sourceMapCount: 1,
      requiredTargets: ["0.0.0-phase21|windows-dev"],
      blockers: [],
    });
    expect(report.evidenceHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.checks).toContain("telemetry_reports_accepted_for_symbol_review");
    expect(report.checks).toContain("symbol_artifact_ready:0.0.0-phase21|windows-dev");
    expect(report.checks).toContain("source_map_ready:0.0.0-phase21|windows-dev");
    expect(report.dashboardView?.status).toBe("ready_for_local_admin_review");

    let stdout = "";
    const cliReport = await runPhase18CrashSymbolEvidenceCli(["--pretty"], {
      stdout: (text) => {
        stdout += text;
      },
      stderr: () => undefined,
    });
    expect(cliReport.status).toBe("ready_for_local_symbol_review");
    expect(stdout).toContain("phase18.crash_symbol_evidence.v1");
  });

  it("blocks Phase 18 crash symbol evidence when source maps or safe telemetry are missing", () => {
    const fixtureText = readFileSync(
      "content/telemetry-fixtures/phase18_crash_symbol_evidence_20260606.json",
      "utf8",
    );
    const evidence = parsePhase18CrashSymbolEvidenceInput(fixtureText);
    const unsafeMarker = ["private", "_key"].join("");
    const blocked = evaluatePhase18CrashSymbolEvidence({
      ...evidence,
      crashReports: [
        {
          ...evidence.crashReports[0],
          message: `Unsafe crash payload includes ${unsafeMarker}`,
        },
      ],
      symbolArtifacts: [],
      sourceMaps: [],
    });

    expect(blocked.status).toBe("blocked");
    expect(blocked.acceptedTelemetryCount).toBe(0);
    expect(blocked.rejectedTelemetryCount).toBe(1);
    expect(blocked.blockers.some((blocker) => blocker.startsWith("telemetry_report_rejected:"))).toBe(true);

    const missingArtifacts = evaluatePhase18CrashSymbolEvidence({
      ...evidence,
      symbolArtifacts: [],
      sourceMaps: [],
    });
    expect(missingArtifacts.status).toBe("blocked");
    expect(missingArtifacts.blockers).toContain("symbol_artifact_missing:0.0.0-phase21|windows-dev");
    expect(missingArtifacts.blockers).toContain("source_map_missing:0.0.0-phase21|windows-dev");
  });

  it("validates Phase 18 crash family matrix coverage", () => {
    const matrix = parsePhase18CrashFamilyMatrix(readFileSync(PHASE18_CRASH_FAMILY_MATRIX_PATH, "utf8"));
    const report = evaluatePhase18CrashFamilyMatrix(matrix);

    expect(report).toMatchObject({
      schemaVersion: "phase18.crash_family_matrix_check.v1",
      authority: "non_canonical_crash_family_matrix_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      status: "passed",
      blockers: [],
      missingFamilies: [],
      missingPlatforms: [],
      missingSymbolTargets: [],
    });
    expect(report.crashCaseCount).toBe(6);
    expect(report.acceptedCaseCount).toBe(5);
    expect(report.rejectedCaseCount).toBe(1);
    expect(report.coveredFamilies).toEqual(["content", "networking", "privacy_redaction", "rendering", "runtime"]);
    expect(report.coveredPlatforms).toEqual(["android-dev", "web-dev", "windows-dev"]);
    expect(report.requiredSymbolTargets).toEqual([
      "0.0.0-phase21|android-dev",
      "0.0.0-phase21|web-dev",
      "0.0.0-phase21|windows-dev",
    ]);
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "matrix_required_crash_families_present",
        "matrix_required_platforms_present",
        "unsafe_telemetry_rejection_case_present",
        "runtime_hook_snapshot_coverage_present",
        "symbol_source_map_targets_present",
      ]),
    );
    expect(report.caseResults.find((item) => item.caseId === "unsafe_unredacted_secret_rejected")).toMatchObject({
      accepted: false,
      expectedAccepted: false,
      passed: true,
    });
    for (const crashCase of matrix.crashCases) {
      expect(crashCase.fixtureHash).toBe(computePhase18CrashFamilyCaseHash(crashCase));
    }
    for (const symbolTarget of matrix.symbolTargets) {
      expect(symbolTarget.sourceMapHash).toBe(computePhase18CrashFamilySourceMapHash(symbolTarget));
      expect(symbolTarget.symbolArtifactHash).toBe(computePhase18CrashFamilySymbolArtifactHash(symbolTarget));
      expect(symbolTarget.bundleHash).toBe(computePhase18CrashFamilyBundleHash(symbolTarget));
    }
    expect(report.matrixHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("blocks Phase 18 crash family matrices with missing coverage or unsafe authority", () => {
    const matrix = parsePhase18CrashFamilyMatrix(readFileSync(PHASE18_CRASH_FAMILY_MATRIX_PATH, "utf8"));
    const unsafe = {
      ...matrix,
      canonicalAuthority: true,
      validationPolicy: {
        ...matrix.validationPolicy,
        clientCanUploadProductionTelemetry: true,
        requiresUnsafeTelemetryRejection: false,
      },
      crashCases: matrix.crashCases.filter((item) => item.family !== "networking" && item.expectedAccepted),
      symbolTargets: matrix.symbolTargets.filter((item) => item.platform !== "web-dev"),
    };
    const report = evaluatePhase18CrashFamilyMatrix(
      unsafe as unknown as Parameters<typeof evaluatePhase18CrashFamilyMatrix>[0],
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "matrix_claims_canonical_authority",
        "policy_missing_unsafe_telemetry_rejection",
        "policy_allows_client_production_upload",
        "matrix_missing_required_crash_families",
        "matrix_missing_required_platforms",
        "matrix_missing_unsafe_telemetry_rejection_case",
      ]),
    );
    expect(report.missingFamilies).toContain("networking");
    expect(report.missingPlatforms).toContain("web-dev");

    const tamperedHashReport = evaluatePhase18CrashFamilyMatrix({
      ...matrix,
      crashCases: [
        {
          ...matrix.crashCases[0],
          fixtureHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
        ...matrix.crashCases.slice(1),
      ],
    });
    expect(tamperedHashReport.status).toBe("blocked");
    expect(tamperedHashReport.blockers).toContain("case_fixture_hash_mismatch:runtime_origin_bootstrap_null_guard");

    const tamperedSymbolTargetReport = evaluatePhase18CrashFamilyMatrix({
      ...matrix,
      symbolTargets: [
        {
          ...matrix.symbolTargets[0],
          sourceMapHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
        },
        ...matrix.symbolTargets.slice(1),
      ],
    });
    expect(tamperedSymbolTargetReport.status).toBe("blocked");
    expect(tamperedSymbolTargetReport.blockers).toContain("source_map_hash_mismatch:0.0.0-phase21|windows-dev");
    expect(tamperedSymbolTargetReport.blockers).toContain("symbol_artifact_hash_mismatch:0.0.0-phase21|windows-dev");
    expect(tamperedSymbolTargetReport.blockers).toContain("bundle_hash_mismatch:0.0.0-phase21|windows-dev");
  });

  it("runs the Phase 18 crash family matrix CLI", async () => {
    const output: string[] = [];
    const report = await runPhase18CrashFamilyMatrixCli(["--matrix", PHASE18_CRASH_FAMILY_MATRIX_PATH], {
      stdout: (text) => output.push(text),
      stderr: (text) => output.push(text),
    });

    expect(report.status).toBe("passed");
    expect(output.join("")).toContain("phase18.crash_family_matrix_check.v1");
    expect(output.join("")).toContain("phase18_crash_family_matrix_20260606");
  });

  it("keeps the Phase 19 security gate as evidence-only release input", () => {
    const result = evaluatePhase19SecurityGate({
      prohibited_collection: ["seed_phrases", "private_keys", "wallet_secrets", "auth_tokens"],
      untrusted: ["client", "local_cache", "indexer", "host", "telemetry", "creator_package_upload"],
      high_risk_outcomes: ["lootable_pvp", "rare_drop", "bounty_claim", "hardcore_death", "title_transfer", "canon_activation"],
      required_controls: [
        "deterministic_replay",
        "hash_verification",
        "schema_validation",
        "anomaly_scoring",
        "delayed_settlement",
        "timelock",
        "redaction",
      ],
    });

    expect(result.passed).toBe(true);
    expect(result.authority).toBe("evidence_only");
  });

  it("validates the Phase 19 test registry authority rule", () => {
    const result = validatePhase19TestMatrix({
      phase: "PHASE19_20260521",
      domains: [
        "unit",
        "integration",
        "deterministic_simulation",
        "combat_formula",
        "save_load",
        "content_validation",
        "blockchain_contract",
        "governance",
        "indexer",
        "client_sync",
        "gui_manifest",
        "multiplayer_desync",
        "network_security",
        "mobile_performance",
        "memory",
        "asset_loading",
        "crash_recovery",
        "bug_reporting",
        "anti_cheat",
        "abuse_case",
        "fuzz_property",
      ],
      authority_rule:
        "Tests produce evidence; they do not directly settle canon, XP, loot, ownership, bounties, hardcore death, governance outcomes, or transfers.",
      next_phase: "PHASE20_20260521",
    });

    expect(result.passed).toBe(true);
  });

  it("checks Phase 21 contract gas budgets against the Foundry snapshot", () => {
    const manifest = JSON.parse(
      readFileSync(PHASE21_CONTRACT_GAS_BUDGETS_PATH, "utf8"),
    ) as Phase21ContractGasBudgetManifest;
    const report = evaluatePhase21ContractGasBudgets({
      manifest,
      snapshotText: readFileSync(PHASE21_CONTRACT_GAS_SNAPSHOT_PATH, "utf8"),
    });

    expect(isPhase21ContractGasBudgetCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase21.contract.gas_budget_report.v1",
      authority: "non_canonical_contract_gas_budget_gate",
      status: "passed",
      blockers: [],
      warnings: ["contract_gas_budget_gate_is_not_formal_gas_review"],
    });
    expect(report.checks).toEqual([
      "contract_gas_budget_manifest_schema_valid",
      "contract_gas_budget_manifest_non_canonical",
      "contract_gas_snapshot_parsed",
      "contract_gas_budget_measurements_complete",
      "contract_gas_budgets_within_scaffold_limits",
    ]);
    expect(report.measurements.map((measurement) => measurement.budgetId)).toEqual([
      "canon_universe_root_registration",
      "canon_status_and_supersession_lifecycle",
      "typed_definition_registration_batch",
      "proposal_vote_lifecycle_guards",
      "title_transfer_risk_location_lifecycle",
      "guardian_pause_access_controls",
      "settlement_record_final_balances",
      "settlement_duplicate_replay_guards",
      "settlement_title_operator_transfer",
      "registry_bundle_deployment",
    ]);
    expect(report.measurements.every((measurement) => measurement.gasUsed <= measurement.maxGas)).toBe(true);
    expect(report.measurements.find((measurement) => measurement.budgetId === "registry_bundle_deployment")).toMatchObject({
      gasUsed: 13_178_923,
      maxGas: 15_000_000,
      category: "deployment",
    });
  });

  it("fails Phase 21 contract gas budgets on missing or over-budget snapshot entries", () => {
    const manifest: Phase21ContractGasBudgetManifest = {
      schemaVersion: "phase21.contract.gas_budget.v1",
      authority: "non_canonical_contract_gas_budget_gate",
      budgets: [
        {
          budgetId: "over_budget_write",
          snapshotName: "ExampleTest:testWritePath()",
          category: "canon_registry",
          maxGas: 99,
          productionBlocker: "formal_gas_review_required_before_mainnet",
        },
        {
          budgetId: "missing_deployment",
          snapshotName: "ExampleTest:testMissingDeployment()",
          category: "deployment",
          maxGas: 1_000,
          productionBlocker: "deployment_gas_review_required_before_base_sepolia",
        },
      ],
    };

    const report = evaluatePhase21ContractGasBudgets({
      manifest,
      snapshotText: "ExampleTest:testWritePath() (gas: 100)\n",
    });

    expect(report.status).toBe("failed");
    expect(report.blockers).toEqual([
      "contract_gas_budget_exceeded:over_budget_write",
      "missing_contract_gas_snapshot:ExampleTest:testMissingDeployment()",
    ]);
    expect(report.checks).not.toContain("contract_gas_budgets_within_scaffold_limits");
  });

  it("blocks formal Phase 21 gas review readiness until production evidence exists", () => {
    const manifest = JSON.parse(
      readFileSync(PHASE21_CONTRACT_GAS_BUDGETS_PATH, "utf8"),
    ) as Phase21ContractGasBudgetManifest;
    const scaffoldReport = evaluatePhase21ContractGasBudgets({
      manifest,
      snapshotText: readFileSync(PHASE21_CONTRACT_GAS_SNAPSHOT_PATH, "utf8"),
    });

    const report = evaluatePhase21FormalGasReviewReadiness({
      scaffoldReport,
      evidence: {
        deploymentGasReportPresent: false,
        coreWriteGasReportPresent: false,
        accessControlChangeReapproval: false,
        timelockOrStorageChangeReapproval: false,
        independentAuditComplete: false,
        reviewedBudgets: [],
      },
    });

    expect(report).toMatchObject({
      schemaVersion: "phase21.contract.formal_gas_review_readiness.v1",
      authority: "non_canonical_contract_gas_budget_gate",
      status: "blocked",
      canonicalAuthority: false,
      reviewedBudgetCount: 0,
      scaffoldMeasurementCount: 10,
    });
    expect(report.checks).toEqual(["scaffold_gas_budget_gate_passed"]);
    expect(report.warnings).toEqual(["formal_gas_review_readiness_gate_is_not_audit_approval"]);
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "missing_base_sepolia_fee_assumption",
        "missing_base_mainnet_fee_assumption",
        "missing_deployment_gas_report",
        "missing_core_write_gas_report",
        "missing_reviewed_gas_budget:canon_universe_root_registration",
        "missing_reviewed_gas_budget:registry_bundle_deployment",
        "missing_access_control_change_reapproval",
        "missing_timelock_or_storage_change_reapproval",
        "independent_audit_incomplete",
      ]),
    );
  });

  it("accepts formal Phase 21 gas review readiness evidence without granting audit authority", () => {
    const manifest = JSON.parse(
      readFileSync(PHASE21_CONTRACT_GAS_BUDGETS_PATH, "utf8"),
    ) as Phase21ContractGasBudgetManifest;
    const scaffoldReport = evaluatePhase21ContractGasBudgets({
      manifest,
      snapshotText: readFileSync(PHASE21_CONTRACT_GAS_SNAPSHOT_PATH, "utf8"),
    });

    const report = evaluatePhase21FormalGasReviewReadiness({
      scaffoldReport,
      evidence: {
        baseSepoliaFeeAssumptionGwei: 0.25,
        baseMainnetFeeAssumptionGwei: 0.5,
        deploymentGasReportPresent: true,
        coreWriteGasReportPresent: true,
        accessControlChangeReapproval: true,
        timelockOrStorageChangeReapproval: true,
        independentAuditComplete: true,
        reviewedBudgets: scaffoldReport.measurements.map((measurement) => ({
          budgetId: measurement.budgetId,
          reviewedMaxGas: measurement.maxGas,
          baseSepoliaMaxFeeGwei: 0.25,
          baseMainnetMaxFeeGwei: 0.5,
          reviewer: "phase21-gas-reviewer",
          approvedAtIso: "2026-05-25T00:00:00.000Z",
        })),
      },
    });

    expect(report).toMatchObject({
      status: "ready_for_release_review",
      blockers: [],
      reviewedBudgetCount: 10,
      scaffoldMeasurementCount: 10,
      canonicalAuthority: false,
    });
    expect(report.checks).toEqual([
      "scaffold_gas_budget_gate_passed",
      "base_sepolia_fee_assumption_present",
      "base_mainnet_fee_assumption_present",
      "deployment_gas_report_present",
      "core_write_gas_report_present",
      "reviewed_gas_budgets_cover_scaffold_measurements",
      "access_control_change_reapproval_present",
      "timelock_or_storage_change_reapproval_present",
      "independent_audit_complete",
    ]);
  });

  it("packages Phase 21 contract gas measurements for external review while preserving formal blockers", async () => {
    const report = await buildPhase21ContractGasReviewPackageReport(
      {
        snapshotPath: PHASE21_CONTRACT_GAS_SNAPSHOT_PATH,
        budgetManifestPath: PHASE21_CONTRACT_GAS_BUDGETS_PATH,
      },
      {
        readText: (path) => readFile(path, "utf8"),
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.contract.gas_review_package.v1",
      authority: "non_canonical_contract_gas_review_package",
      canonicalAuthority: false,
      status: "packaged_for_external_review",
    });
    expect(report.scaffoldReport.status).toBe("passed");
    expect(report.formalReviewReadiness.status).toBe("blocked");
    expect(report.formalReviewReadiness.blockers).toContain("missing_base_mainnet_fee_assumption");
    expect(report.measurementSummary).toHaveLength(10);
    expect(report.checks).toContain("formal_gas_review_readiness_evaluated");
    expect(report.warnings).toContain("formal_gas_review_evidence_incomplete_or_external");
  });

  it("runs the Phase 21 contract gas review package CLI with evidence persistence and path redaction", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-gas-review-package-"));
    const snapshotPath = join(tempDir, "user", "gas", ".gas-snapshot");
    const manifestPath = join(tempDir, "user", "gas", "budgets.json");
    const evidencePath = join(tempDir, "user", "gas", "formal-evidence.json");
    const outputPath = join(tempDir, "gas-review-report.json");
    try {
      await mkdir(dirname(snapshotPath), { recursive: true });
      const manifest = JSON.parse(
        readFileSync(PHASE21_CONTRACT_GAS_BUDGETS_PATH, "utf8"),
      ) as Phase21ContractGasBudgetManifest;
      const scaffoldReport = evaluatePhase21ContractGasBudgets({
        manifest,
        snapshotText: readFileSync(PHASE21_CONTRACT_GAS_SNAPSHOT_PATH, "utf8"),
      });
      const evidence: Phase21FormalGasReviewEvidence = {
        baseSepoliaFeeAssumptionGwei: 0.25,
        baseMainnetFeeAssumptionGwei: 0.5,
        deploymentGasReportPresent: true,
        coreWriteGasReportPresent: true,
        accessControlChangeReapproval: true,
        timelockOrStorageChangeReapproval: true,
        independentAuditComplete: true,
        reviewedBudgets: scaffoldReport.measurements.map((measurement) => ({
          budgetId: measurement.budgetId,
          reviewedMaxGas: measurement.maxGas,
          baseSepoliaMaxFeeGwei: 0.25,
          baseMainnetMaxFeeGwei: 0.5,
          reviewer: "external-gas-reviewer",
          approvedAtIso: "2026-06-01T00:00:00.000Z",
        })),
      };
      await writeFile(snapshotPath, readFileSync(PHASE21_CONTRACT_GAS_SNAPSHOT_PATH, "utf8"), "utf8");
      await writeFile(manifestPath, JSON.stringify(manifest), "utf8");
      await writeFile(evidencePath, JSON.stringify(evidence), "utf8");

      const report = await runPhase21ContractGasReviewPackageCli(
        [
          "--snapshot",
          snapshotPath,
          "--budgets",
          manifestPath,
          "--evidence",
          evidencePath,
          "--out",
          outputPath,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("packaged_for_external_review");
      expect(report.formalReviewReadiness.status).toBe("ready_for_release_review");
      expect(report.measurementSummary.find((measurement) => measurement.budgetId === "registry_bundle_deployment")).toMatchObject({
        gasUsed: 13_178_923,
        maxGas: 15_000_000,
      });
      expect(persisted).toContain("phase21.contract.gas_review_package.v1");
      expect(persisted).toContain("ready_for_release_review");
      expect(persisted).not.toContain("external-gas-reviewer-secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("classifies Phase 21 secret scan findings without treating docs or vendored fixtures as leaks", () => {
    const report = evaluatePhase21SecretScan({
      files: collectPhase21SecretScanFiles("."),
    });

    expect(isPhase21SecretScanCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase21.secret_scan.classification.v1",
      authority: "non_canonical_secret_scan_classifier",
      status: "passed",
      blockers: [],
    });
    expect(report.scannedFileCount).toBeGreaterThan(100);
    expect(report.findingCount).toBeGreaterThan(0);
    expect(report.checks).toContain("secret_scan_no_unclassified_secret_patterns");
    expect(report.classificationCounts.documentation_policy_reference).toBeGreaterThan(0);
    expect(report.classificationCounts.test_or_fixture_marker).toBeGreaterThan(0);
    expect(report.classificationCounts.vendored_dependency_fixture).toBeGreaterThan(0);
    expect(report.findings.every((finding) => finding.severity !== "blocker")).toBe(true);
  });

  it("blocks Phase 21 secret scan classification for unapproved secret-like assignments", () => {
    const files: Phase21SecretScanFile[] = [
      {
        path: "src/unsafe_runtime_config.ts",
        text: 'export const private_key = "abc123-live-value";\n',
      },
      {
        path: "docs/security_policy.md",
        text: "Never commit private keys, seed phrases, or auth tokens.\n",
      },
      {
        path: "chain/contracts/lib/forge-std/test/StdCheats.t.sol",
        text: 'string memory mnemonic = "test test test test test test test test test test test junk";\n',
      },
    ];

    const report = evaluatePhase21SecretScan({ files });

    expect(report.status).toBe("failed");
    expect(report.blockers).toEqual(["unclassified_secret_pattern:src/unsafe_runtime_config.ts:1"]);
    expect(report.classificationCounts.potential_committed_secret).toBe(1);
    expect(report.classificationCounts.documentation_policy_reference).toBe(3);
    expect(report.classificationCounts.vendored_dependency_fixture).toBe(1);
  });

  it("allows Phase 21 hosted indexer metadata references in command flags and env variables", () => {
    const files: Phase21SecretScanFile[] = [
      {
        path: "tools/indexer/phase21_indexer_compose_smoke_cli_20260604.ts",
        text: [
          '--hosted-auth-header="Authorization"',
          '--hosted-auth-scheme="Bearer"',
          "--hosted-auth-token-env",
          "INDEXER_HOSTED_PROFILE=indexer-hosted-cli",
          "INDEXER_HOSTED_SCHEME=Bearer",
          "INDEXER_HOSTED_TOKEN=secret",
        ].join("\n"),
      },
      {
        path: "docs/INDEXER_HOSTED_DRAFT.md",
        text: "Use --hosted and indexer-hosted profile metadata; keep token redacted in reports.",
      },
    ];

    const report = evaluatePhase21SecretScan({ files });

    expect(report.status).toBe("passed");
    expect(report.blockers).toHaveLength(0);
    expect(report.classificationCounts.env_var_reference).toBeGreaterThan(0);
    expect(report.findings.every((entry) => entry.classification !== "potential_committed_secret")).toBe(true);
  });

  it("blocks Phase 21 managed secret storage readiness until every required secret is manager-backed", () => {
    const report = evaluatePhase21ManagedSecretStorageReadiness({
      references: [
        {
          purpose: "indexer_rpc",
          envKey: "PHASE08_INDEXER_RPC_URL",
          managedSecretName: "PHASE08_INDEXER_RPC_URL",
          provider: "github_actions",
          exposedToClient: false,
          plaintextValuePresent: false,
          manualApprovalRequired: false,
        },
        {
          purpose: "deployer_private_key",
          envKey: "DEPLOYER_PRIVATE_KEY",
          managedSecretName: "DEPLOYER_PRIVATE_KEY",
          provider: "github_actions",
          exposedToClient: false,
          plaintextValuePresent: true,
          manualApprovalRequired: false,
        },
      ],
      repositorySecretScanPassed: false,
      productionEnvironmentsProtected: false,
      rotationRunbookPresent: false,
      signingEventsRedacted: false,
    });

    expect(isPhase21ManagedSecretStorageCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase21.managed_secret_storage.v1",
      authority: "non_canonical_managed_secret_storage_gate",
      status: "blocked",
      canonicalAuthority: false,
      warnings: ["managed_secret_storage_gate_is_not_secret_provisioning_evidence"],
    });
    expect(report.blockers).toContain("plaintext_secret_value_present:deployer_private_key");
    expect(report.blockers).toContain("manual_approval_missing:deployer_private_key");
    expect(report.blockers).toContain("managed_secret_reference_missing:indexer_database");
    expect(report.blockers).toContain("managed_secret_reference_missing:external_scan_or_audit");
    expect(report.blockers).toContain("repository_secret_scan_not_passed");
    expect(report.blockers).toContain("production_environment_protection_missing");
    expect(report.blockers).toContain("secret_rotation_runbook_missing");
    expect(report.blockers).toContain("signing_event_redaction_missing");
  });

  it("accepts Phase 21 managed secret storage only as provisioning readiness evidence", () => {
    const references: Phase21ManagedSecretReference[] = [
      ["indexer_rpc", "PHASE08_INDEXER_RPC_URL", "github_actions", false],
      ["indexer_database", "PHASE08_INDEXER_DATABASE_URL", "github_actions", false],
      ["base_sepolia_rpc", "BASE_SEPOLIA_RPC_URL", "github_actions", false],
      ["deployer_private_key", "DEPLOYER_PRIVATE_KEY", "github_actions", true],
      ["basescan_api_key", "BASESCAN_API_KEY", "github_actions", false],
      ["hosting_api_key", "RENDER_API_KEY", "render_secret", false],
      ["android_signing", "GODOT_ANDROID_KEYSTORE", "platform_signing_store", true],
      ["apple_signing", "APPLE_DEVELOPER_TEAM_ID", "platform_signing_store", true],
      ["release_manifest_signing", "RELEASE_MANIFEST_SIGNING_KEY", "cloud_secret_manager", true],
      ["external_scan_or_audit", "EXTERNAL_SECURITY_SCAN_TOKEN", "cloud_secret_manager", false],
    ].map(([purpose, envKey, provider, manualApprovalRequired]) => ({
      purpose,
      envKey,
      managedSecretName: envKey,
      provider,
      exposedToClient: false,
      plaintextValuePresent: false,
      manualApprovalRequired,
    })) as Phase21ManagedSecretReference[];

    const report = evaluatePhase21ManagedSecretStorageReadiness({
      references,
      repositorySecretScanPassed: true,
      productionEnvironmentsProtected: true,
      rotationRunbookPresent: true,
      signingEventsRedacted: true,
    });

    expect(report.status).toBe("ready_for_secret_provisioning");
    expect(report.blockers).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.requiredPurposes).toHaveLength(10);
    expect(report.checks).toEqual([
      "managed_secret_required_purposes_referenced",
      "managed_secret_references_parsed",
      "repository_secret_scan_passed",
      "production_environments_protected",
      "secret_rotation_runbook_present",
      "signing_events_redacted",
      "managed_secret_storage_ready_for_provisioning",
    ]);
  });

  it("blocks Phase 21 external scan and audit readiness until provider evidence is complete", () => {
    const report = evaluatePhase21ExternalScanAuditReadiness({
      evidence: [
        {
          provider: "codeql",
          enabled: true,
          managedCredentialReferencePresent: true,
          reportArtifactPath: "security/codeql.sarif",
          blocksCriticalFindings: true,
          blocksHighFindings: false,
          latestRunRecorded: false,
          openCriticalFindings: 0,
          openHighFindings: 1,
        },
        {
          provider: "independent_audit",
          enabled: false,
          managedCredentialReferencePresent: false,
          reportArtifactPath: "tmp/audit.txt",
          blocksCriticalFindings: false,
          blocksHighFindings: false,
          latestRunRecorded: false,
          openCriticalFindings: 2,
          openHighFindings: 0,
        },
      ],
      branchProtectionRequiresExternalChecks: false,
      sarifUploadConfigured: false,
      auditScopeCoversContracts: true,
      auditScopeCoversIndexerApi: false,
      auditScopeCoversGodotClient: false,
      releaseApprovalRequiresCleanExternalFindings: false,
    });

    expect(isPhase21ExternalScanAuditCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase21.external_scan_audit.v1",
      authority: "non_canonical_external_scan_audit_gate",
      status: "blocked",
      canonicalAuthority: false,
      warnings: ["external_scan_audit_gate_is_not_completed_audit_evidence"],
    });
    expect(report.blockers).toContain("external_scan_high_block_missing:codeql");
    expect(report.blockers).toContain("external_scan_latest_run_missing:codeql");
    expect(report.blockers).toContain("external_scan_open_high_findings:codeql:1");
    expect(report.blockers).toContain("external_scan_provider_disabled:independent_audit");
    expect(report.blockers).toContain("external_scan_managed_credential_missing:independent_audit");
    expect(report.blockers).toContain("external_scan_artifact_path_invalid:independent_audit");
    expect(report.blockers).toContain("external_scan_open_critical_findings:independent_audit:2");
    expect(report.blockers).toContain("external_scan_provider_missing:dependency_review");
    expect(report.blockers).toContain("branch_protection_external_checks_missing");
    expect(report.blockers).toContain("sarif_upload_missing");
    expect(report.blockers).toContain("audit_scope_indexer_api_missing");
    expect(report.blockers).toContain("audit_scope_godot_client_missing");
    expect(report.blockers).toContain("release_clean_external_findings_policy_missing");
  });

  it("accepts Phase 21 external scan and audit evidence only as rehearsal readiness", () => {
    const providers: Phase21ExternalScanProvider[] = [
      "codeql",
      "secret_scanning",
      "dependency_review",
      "solidity_static_analysis",
      "independent_audit",
    ];
    const evidence: Phase21ExternalScanEvidence[] = providers.map((provider) => ({
      provider,
      enabled: true,
      managedCredentialReferencePresent: true,
      reportArtifactPath: `security/${provider}.sarif`,
      blocksCriticalFindings: true,
      blocksHighFindings: true,
      latestRunRecorded: true,
      openCriticalFindings: 0,
      openHighFindings: 0,
    }));

    const report = evaluatePhase21ExternalScanAuditReadiness({
      evidence,
      branchProtectionRequiresExternalChecks: true,
      sarifUploadConfigured: true,
      auditScopeCoversContracts: true,
      auditScopeCoversIndexerApi: true,
      auditScopeCoversGodotClient: true,
      releaseApprovalRequiresCleanExternalFindings: true,
    });

    expect(report.status).toBe("ready_for_external_scan_rehearsal");
    expect(report.blockers).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.requiredProviders).toHaveLength(5);
    expect(report.checks).toEqual([
      "external_scan_required_providers_referenced",
      "external_scan_evidence_parsed",
      "branch_protection_requires_external_checks",
      "sarif_upload_configured",
      "audit_scope_covers_contracts",
      "audit_scope_covers_indexer_api",
      "audit_scope_covers_godot_client",
      "release_requires_clean_external_findings",
      "external_scan_audit_ready_for_rehearsal",
    ]);
  });

  it("accepts Phase 19 local security evidence only as non-audit packaging", () => {
    const evidencePackage = parsePhase19LocalSecurityEvidencePackage(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    );

    const report = evaluatePhase19LocalSecurityEvidencePackage(evidencePackage);

    expect(report).toMatchObject({
      schemaVersion: "phase19.local_security_evidence_package_report.v1",
      authority: "non_canonical_phase19_local_security_evidence_packager",
      status: "passed",
      canonicalAuthority: false,
      settlementAuthority: false,
      releaseApprovalAuthority: false,
      auditAuthority: false,
    });
    expect(report.blockers).toEqual([]);
    expect(report.packageHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.coveredEvidenceCategories).toEqual([...PHASE19_REQUIRED_SECURITY_EVIDENCE_CATEGORIES].sort());
    expect(report.missingEvidenceCategories).toEqual([]);
    expect(report.missingExternalBoundaries).toEqual([]);
    for (const evidenceRef of evidencePackage.localEvidenceRefs) {
      expect(evidenceRef.contentHash).toBe(computePhase19LocalSecurityEvidenceRefHash(evidenceRef));
    }
    expect(report.gateStatuses).toEqual({
      phase19SecurityGatePassed: true,
      secretScanStatus: "passed",
      managedSecretStatus: "ready_for_secret_provisioning",
      externalScanAuditStatus: "ready_for_external_scan_rehearsal",
    });
    expect(report.checks).toContain(
      "local_security_evidence_ref:phase18_chunk_streaming_stress_telemetry:required_markers_present",
    );
    expect(report.checks).toContain(
      "local_security_evidence_ref:phase18_minimap_render_telemetry:required_markers_present",
    );
    expect(report.checks).toContain(
      "local_security_evidence_ref:phase18_visual_surface_telemetry:required_markers_present",
    );
    expect(report.checks).toContain(
      "local_security_evidence_ref:phase16_host_abuse_reputation_rehearsal:required_markers_present",
    );
    expect(report.checks).toContain(
      "local_security_evidence_ref:phase21_repo_schema_fixture_matrix:required_markers_present",
    );
    expect(report.warnings).toContain("local_security_evidence_package_is_not_audit_evidence");
    expect(report.warnings).toContain("local_security_evidence_package_is_not_release_approval");
  });

  it("blocks Phase 19 local security evidence packages that claim audit or release authority", () => {
    const evidencePackage = JSON.parse(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase19LocalSecurityEvidencePackage>;
    evidencePackage.auditAuthority = true as false;
    evidencePackage.releaseApprovalAuthority = true as false;
    evidencePackage.validationPolicy.clientCanApproveAudit = true as false;
    evidencePackage.validationPolicy.clientCanApproveRelease = true as false;
    evidencePackage.localEvidenceRefs = evidencePackage.localEvidenceRefs.filter(
      (entry) => entry.category !== "telemetry_crash_paths",
    );
    evidencePackage.externalBoundaries = evidencePackage.externalBoundaries.filter(
      (entry) => entry !== PHASE19_REQUIRED_EXTERNAL_SECURITY_BOUNDARIES[0],
    );

    const report = evaluatePhase19LocalSecurityEvidencePackage(evidencePackage);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("package_claims_audit_authority");
    expect(report.blockers).toContain("package_claims_release_approval");
    expect(report.blockers).toContain("policy_allows_client_audit_approval");
    expect(report.blockers).toContain("policy_allows_client_release_approval");
    expect(report.blockers).toContain("local_security_evidence_refs_missing");
    expect(report.blockers).toContain("external_security_boundaries_missing");
    expect(report.missingEvidenceCategories).toEqual(["telemetry_crash_paths"]);
    expect(report.missingExternalBoundaries).toEqual([PHASE19_REQUIRED_EXTERNAL_SECURITY_BOUNDARIES[0]]);
  });

  it("blocks Phase 19 local security evidence when chunk streaming telemetry markers drift", () => {
    const evidencePackage = JSON.parse(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase19LocalSecurityEvidencePackage>;
    evidencePackage.localEvidenceRefs = evidencePackage.localEvidenceRefs.map((entry) =>
      entry.category === "chunk_streaming_telemetry_stress"
        ? {
            ...entry,
            evidenceMarkers: ["phase18.chunk_streaming_stress_telemetry.v1"],
          }
        : entry,
    );

    const report = evaluatePhase19LocalSecurityEvidencePackage(evidencePackage);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain(
      "local_security_evidence_ref:phase18_chunk_streaming_stress_telemetry:required_markers_missing",
    );
    expect(report.missingEvidenceCategories).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.auditAuthority).toBe(false);
  });

  it("blocks Phase 19 local security evidence when reference hashes drift", () => {
    const evidencePackage = JSON.parse(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase19LocalSecurityEvidencePackage>;
    evidencePackage.localEvidenceRefs = evidencePackage.localEvidenceRefs.map((entry) =>
      entry.evidenceId === "phase21_gameplay_breadth"
        ? {
            ...entry,
            contentHash: "sha256:0000000000000000000000000000000000000000000000000000000000000000",
          }
        : entry,
    );

    const report = evaluatePhase19LocalSecurityEvidencePackage(evidencePackage);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain(
      "local_security_evidence_ref:phase21_gameplay_breadth:content_hash_mismatch",
    );
    expect(report.missingEvidenceCategories).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.auditAuthority).toBe(false);
  });

  it("blocks Phase 19 local security evidence when minimap render telemetry markers drift", () => {
    const evidencePackage = JSON.parse(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase19LocalSecurityEvidencePackage>;
    evidencePackage.localEvidenceRefs = evidencePackage.localEvidenceRefs.map((entry) =>
      entry.category === "minimap_render_telemetry"
        ? {
            ...entry,
            evidenceMarkers: ["phase18.minimap_render_telemetry.v1"],
          }
        : entry,
    );

    const report = evaluatePhase19LocalSecurityEvidencePackage(evidencePackage);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain(
      "local_security_evidence_ref:phase18_minimap_render_telemetry:required_markers_missing",
    );
    expect(report.missingEvidenceCategories).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.auditAuthority).toBe(false);
  });

  it("blocks Phase 19 local security evidence when visual surface telemetry markers drift", () => {
    const evidencePackage = JSON.parse(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase19LocalSecurityEvidencePackage>;
    evidencePackage.localEvidenceRefs = evidencePackage.localEvidenceRefs.map((entry) =>
      entry.category === "visual_surface_telemetry"
        ? {
            ...entry,
            evidenceMarkers: ["phase18.visual_surface_telemetry.v1"],
          }
        : entry,
    );

    const report = evaluatePhase19LocalSecurityEvidencePackage(evidencePackage);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain(
      "local_security_evidence_ref:phase18_visual_surface_telemetry:required_markers_missing",
    );
    expect(report.missingEvidenceCategories).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.auditAuthority).toBe(false);
  });

  it("blocks Phase 19 local security evidence when host abuse reputation markers drift", () => {
    const evidencePackage = JSON.parse(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase19LocalSecurityEvidencePackage>;
    evidencePackage.localEvidenceRefs = evidencePackage.localEvidenceRefs.map((entry) =>
      entry.category === "host_abuse_reputation_rehearsal"
        ? {
            ...entry,
            evidenceMarkers: ["phase16.host_abuse_reputation_matrix_report.v1"],
          }
        : entry,
    );

    const report = evaluatePhase19LocalSecurityEvidencePackage(evidencePackage);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain(
      "local_security_evidence_ref:phase16_host_abuse_reputation_rehearsal:required_markers_missing",
    );
    expect(report.missingEvidenceCategories).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.auditAuthority).toBe(false);
  });

  it("blocks Phase 19 local security evidence when schema fixture matrix markers drift", () => {
    const evidencePackage = JSON.parse(
      readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
    ) as ReturnType<typeof parsePhase19LocalSecurityEvidencePackage>;
    evidencePackage.localEvidenceRefs = evidencePackage.localEvidenceRefs.map((entry) =>
      entry.category === "repo_schema_fixture_matrix"
        ? {
            ...entry,
            evidenceMarkers: ["phase21.schema_fixture_matrix.v1"],
          }
        : entry,
    );

    const report = evaluatePhase19LocalSecurityEvidencePackage(evidencePackage);

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain(
      "local_security_evidence_ref:phase21_repo_schema_fixture_matrix:required_markers_missing",
    );
    expect(report.missingEvidenceCategories).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.auditAuthority).toBe(false);
  });

  it("runs the Phase 19 local security evidence CLI with redacted secret-scan excerpts", async () => {
    const writes = new Map<string, string>();
    let stdout = "";
    let stderr = "";

    const report = await runPhase19LocalSecurityEvidencePackageCli(["--out", "security-report.json", "--pretty"], {
      readText: async () => readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8"),
      writeText: async (path, text) => {
        writes.set(path, text);
      },
      stdout: (text) => {
        stdout += text;
      },
      stderr: (text) => {
        stderr += text;
      },
    });

    expect(report.status).toBe("passed");
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(writes.get("security-report.json")).toContain("\"status\": \"passed\"");
    expect(writes.get("security-report.json")).toContain("\"excerpt\": \"[redacted]\"");
    expect(writes.get("security-report.json")).not.toContain("redacted-placeholder");
    expect(writes.get("security-report.json")).not.toContain("DEPLOYER_PRIVATE_KEY ??");
  });

  it("classifies Phase 21 Godot export presets as non-production scaffold profiles", () => {
    const report = evaluatePhase21GodotExportReadiness({
      exportPresetsText: readFileSync("apps/godot-client/project/export_presets.cfg", "utf8"),
      projectFileText: readFileSync("apps/godot-client/project/project.godot", "utf8"),
      projectFiles: collectPhase21GodotProjectFiles("apps/godot-client/project"),
    });

    expect(isPhase21GodotExportReadinessCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase21.godot_export_readiness.v1",
      authority: "non_canonical_godot_export_readiness_gate",
      status: "passed",
      blockers: [],
    });
    expect(report.checks).toEqual([
      "godot_export_presets_parsed",
      "godot_export_expected_platforms_present",
      "godot_export_profiles_are_dev_unsigned_scaffolds",
      "godot_export_signing_material_absent",
      "godot_web_export_gdscript_first",
      "godot_export_profile_count_matches_checklists",
    ]);
    expect(report.profiles.map((profile) => profile.platform)).toEqual([
      "Android",
      "iOS",
      "Windows Desktop",
      "macOS",
      "Linux",
      "Web",
    ]);
    expect(report.profiles.every((profile) => profile.productionReady === false)).toBe(true);
    expect(report.warnings.every((warning) => warning.includes("export_profile_not_production_ready"))).toBe(true);
  });

  it("blocks Phase 21 Godot export readiness when profiles or signing boundaries are unsafe", () => {
    const report = evaluatePhase21GodotExportReadiness({
      exportPresetsText: `[preset.0]
name="android_production_signed"
platform="Android"
runnable=true
export_path="../../../../build/exports/production/frontierbattle.apk"

[preset.0.options]
keystore/release="release-key.jks"
keystore/release_password="not-empty"
`,
      projectFileText: 'config/features=PackedStringArray("4.2", "C#")\n',
      projectFiles: [{ path: "src/UnsafeWebDependency.cs", extension: ".cs" }],
    });

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("missing_export_platform:iOS");
    expect(report.blockers).toContain("missing_export_platform:Web");
    expect(report.blockers).toContain("export_profile_must_not_be_runnable:android_production_signed");
    expect(report.blockers).toContain("export_profile_not_marked_dev_unsigned:android_production_signed");
    expect(report.blockers).toContain("export_profile_appears_production:android_production_signed");
    expect(report.blockers).toContain("committed_signing_material:android_production_signed:keystore/release");
    expect(report.blockers).toContain("committed_signing_material:android_production_signed:keystore/release_password");
    expect(report.blockers).toContain("web_export_requires_gdscript_first_project:src/UnsafeWebDependency.cs");
  });

  it("blocks Phase 21 platform export execution readiness until artifacts are executed and signed", () => {
    const report = evaluatePhase21PlatformExportExecutionReadiness({
      artifacts: [
        {
          target: "android",
          artifactPath: "build/exports/android/frontierbattle.apk",
          sha256: "sha256:" + "a".repeat(64),
          sizeBytes: 0,
          unsignedDevProfile: true,
          executedExport: false,
          smokeTestPassed: false,
          signingEvidencePresent: false,
          notarizationEvidencePresent: false,
          platformPolicyReviewPresent: false,
          secretsBundled: false,
        },
        {
          target: "web",
          artifactPath: "tmp/web.zip",
          sha256: "abc123",
          sizeBytes: 42,
          unsignedDevProfile: true,
          executedExport: true,
          smokeTestPassed: true,
          signingEvidencePresent: false,
          notarizationEvidencePresent: false,
          platformPolicyReviewPresent: false,
          secretsBundled: true,
        },
      ],
      exportTemplatesInstalled: false,
      releaseManifestUpdated: false,
      artifactHashesRecorded: false,
      deterministicReplaySmokePassed: false,
      telemetryRedactionSmokePassed: false,
    });

    expect(isPhase21PlatformExportExecutionCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase21.platform_export_execution.v1",
      authority: "non_canonical_platform_export_execution_gate",
      status: "blocked",
      canonicalAuthority: false,
    });
    expect(report.blockers).toContain("export_not_executed:android");
    expect(report.blockers).toContain("export_smoke_test_missing:android");
    expect(report.blockers).toContain("export_artifact_size_invalid:android");
    expect(report.blockers).toContain("export_signing_evidence_missing:android");
    expect(report.blockers).toContain("export_platform_policy_review_missing:android");
    expect(report.blockers).toContain("export_artifact_path_invalid:web");
    expect(report.blockers).toContain("export_artifact_hash_invalid:web");
    expect(report.blockers).toContain("export_contains_secret_material:web");
    expect(report.blockers).toContain("export_platform_policy_review_missing:web");
    expect(report.blockers).toContain("export_artifact_missing:ios");
    expect(report.blockers).toContain("godot_export_templates_missing");
    expect(report.blockers).toContain("release_manifest_export_update_missing");
    expect(report.blockers).toContain("platform_export_hashes_missing");
    expect(report.blockers).toContain("deterministic_replay_export_smoke_missing");
    expect(report.blockers).toContain("telemetry_redaction_export_smoke_missing");
  });

  it("accepts Phase 21 platform export execution only as export-review evidence", () => {
    const targets: Phase21PlatformExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
    const artifacts: Phase21PlatformExportArtifact[] = targets.map((target, index) => ({
      target,
      artifactPath: `build/exports/${target}/frontierbattle-${target}.${target === "web" ? "zip" : "artifact"}`,
      sha256: `sha256:${String(index + 1).repeat(64)}`,
      sizeBytes: 1024 + index,
      unsignedDevProfile: false,
      executedExport: true,
      smokeTestPassed: true,
      signingEvidencePresent: target !== "linux" && target !== "web",
      notarizationEvidencePresent: target === "macos",
      platformPolicyReviewPresent: target === "android" || target === "ios" || target === "web",
      secretsBundled: false,
    }));

    const report = evaluatePhase21PlatformExportExecutionReadiness({
      artifacts,
      exportTemplatesInstalled: true,
      releaseManifestUpdated: true,
      artifactHashesRecorded: true,
      deterministicReplaySmokePassed: true,
      telemetryRedactionSmokePassed: true,
    });

    expect(report.status).toBe("ready_for_export_review");
    expect(report.blockers).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.requiredTargets).toEqual(targets);
    expect(report.checks).toEqual([
      "platform_export_required_targets_present",
      "platform_export_artifacts_parsed",
      "godot_export_templates_installed",
      "release_manifest_updated_with_exports",
      "platform_export_hashes_recorded",
      "deterministic_replay_export_smoke_passed",
      "telemetry_redaction_export_smoke_passed",
      "platform_exports_ready_for_review",
    ]);
  });

  it("executes a Godot dev export command and hashes the produced artifact", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-export-"));
    const projectPath = join(tempDir, "apps", "godot-client", "project");
    try {
      await mkdir(projectPath, { recursive: true });
      await writeFile(
        join(projectPath, "export_presets.cfg"),
        readFileSync("apps/godot-client/project/export_presets.cfg", "utf8"),
        "utf8",
      );
      await writeFile(join(projectPath, "project.godot"), readFileSync("apps/godot-client/project/project.godot", "utf8"), "utf8");
      await seedPhase21GodotProductionSceneEvidence(projectPath);
      const commands: { command: string; args: readonly string[] }[] = [];
      const exportCommands: { command: string; args: readonly string[] }[] = [];
      const report = await buildPhase21GodotExportExecutionReport(
        {
          projectPath,
          godotBin: "godot-test",
          targets: ["web"],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          mkdir: (path) => mkdir(path, { recursive: true }).then(() => undefined),
          readBinary: (path) => readFile(path),
          fileSize: async (path) => (await stat(path)).size,
          collectProjectFiles: (path) => collectPhase21GodotProjectFiles(path),
          runCommand: async (command, args) => {
            commands.push({ command, args });
            if (!args.includes("--export-release")) return { exitCode: 0, stdout: "ok", stderr: "" };
            exportCommands.push({ command, args });
            const artifactPath = String(args[args.length - 1]);
            await mkdir(dirname(artifactPath), { recursive: true });
            await writeFile(
              artifactPath,
              [
                '<!DOCTYPE html><html><head>',
                '<link rel="icon" href="index.icon.png">',
                '<link rel="apple-touch-icon" href="index.apple-touch-icon.png">',
                "</head><body>",
                '<img src="index.png" alt="">',
                '<script src="index.js"></script>',
                '<script>const GODOT_CONFIG = {"executable":"index","fileSizes":{"index.pck":42,"index.wasm":84}};</script>',
                "</body></html>",
              ].join(""),
              "utf8",
            );
            await writeFile(join(dirname(artifactPath), "index.js"), "frontierbattle web runtime", "utf8");
            await writeFile(join(dirname(artifactPath), "index.wasm"), "frontierbattle web wasm", "utf8");
            await writeFile(join(dirname(artifactPath), "index.pck"), "frontierbattle web pack", "utf8");
            await writeFile(join(dirname(artifactPath), "index.audio.worklet.js"), "frontierbattle audio worklet", "utf8");
            await writeFile(join(dirname(artifactPath), "index.audio.position.worklet.js"), "frontierbattle audio position worklet", "utf8");
            await writeFile(join(dirname(artifactPath), "index.icon.png"), "frontierbattle icon", "utf8");
            await writeFile(join(dirname(artifactPath), "index.apple-touch-icon.png"), "frontierbattle apple touch icon", "utf8");
            await writeFile(join(dirname(artifactPath), "index.png"), "frontierbattle splash", "utf8");
            return { exitCode: 0, stdout: "ok", stderr: "" };
          },
        },
      );

      expect(report).toMatchObject({
        schemaVersion: "phase21.godot_export_execution_cli.v1",
        authority: "non_canonical_godot_export_executor",
        canonicalAuthority: false,
        status: "passed",
        selectedTargets: ["web"],
      });
      expect(commands).toHaveLength(3);
      expect(commands[0]?.args).toContain("--script");
      expect(commands[0]?.args).toContain("res://tests/PhaseScaffoldTestRunner.gd");
      expect(commands[1]?.args).toContain("--quit");
      expect(exportCommands).toHaveLength(1);
      expect(exportCommands[0]?.command).toBe("godot-test");
      expect(exportCommands[0]?.args).toContain("--export-release");
      expect(exportCommands[0]?.args).toContain("web_dev_unsigned");
      expect(report.preExportSmoke).toMatchObject({
        phaseScaffoldExitCode: 0,
        headlessBootstrapExitCode: 0,
      });
      expect(report.productionSceneEvidence).toMatchObject({
        schemaVersion: "phase21.godot_production_scene_export_evidence.v1",
        authority: "non_canonical_godot_production_scene_export_evidence",
        canonicalAuthority: false,
        settlementAuthority: false,
        mainScene: "res://scenes/bootstrap.tscn",
        mainSceneWired: true,
        integratedFlowResource: "res://src/runtime/phase21_gameplay_flow_view_20260605.gd",
        integratedFlowResourcePresent: true,
        contentManifestPath: "res://assets/phase21_gameplay_scene_manifest_20260605.json",
        contentManifestPresent: true,
        contentManifestSchema: "phase21.gameplay_scene_content.v1",
        contentManifestId: "phase21_integrated_gameplay_scene_content_20260605",
        contentManifestCanonicalAuthority: false,
        contentManifestSettlementAuthority: false,
        contentAssetPath: "res://assets/phase21_frontier_panel.svg",
        contentAssetPresent: true,
        originCanonPackagePath: "content/canon-packages/dev/dev_seed_universe_package.json",
        originCanonPackagePresent: true,
      });
      expect(report.productionSceneEvidence?.runtimeDependencies).toHaveLength(4);
      expect(report.productionSceneEvidence?.exportedRuntimeDependencies).toHaveLength(3);
      expect(report.productionSceneEvidence?.integratedFlowResourceSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.contentManifestSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.contentAssetSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.originCanonPackageSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.originResolverHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.startingAreaContentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.actIQuestHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.originStartTutorialHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.originStartPresentationHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.npcFactionLawHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.convergenceEquationHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.productionSceneEvidence?.originNativeAssetHash).toMatch(/^sha256:[a-f0-9]{64}$/);
      for (const dependency of report.productionSceneEvidence?.runtimeDependencies ?? []) {
        expect(dependency).toMatchObject({
          present: true,
          canonicalAuthority: false,
          settlementAuthority: false,
        });
        expect(dependency.resourcePath).toMatch(
          /^res:\/\/src\/(adapters\/Phase21Indexer(ApiAdapter|HttpClient)|runtime\/(Phase21CanonPackageMirrorLoader|phase21_origin_production_view_20260606))\.gd$/,
        );
        expect(dependency.sha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      }
      for (const dependency of report.productionSceneEvidence?.exportedRuntimeDependencies ?? []) {
        expect(dependency).toMatchObject({
          present: true,
          sourceLogicMatchesExported: true,
          canonicalAuthority: false,
          settlementAuthority: false,
        });
        expect(dependency.resourcePath).toMatch(/^res:\/\/src\/exported_runtime\/phase(11|15)_/);
        expect(dependency.sourcePath).toMatch(/^engine\/(rpg-runtime|network-runtime)\/phase(11|15)_/);
        expect(dependency.sha256).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(dependency.sourceSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(dependency.exportedComparableSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(dependency.sourceComparableSha256).toBe(dependency.exportedComparableSha256);
      }
      expect(report.checks).toContain("godot_production_main_scene_bootstrap_bound");
      expect(report.checks).toContain("godot_production_integrated_flow_resource_hashed");
      expect(report.checks).toContain("godot_production_content_manifest_hashed");
      expect(report.checks).toContain("godot_production_content_manifest_non_canonical");
      expect(report.checks).toContain("godot_production_content_manifest_non_settlement");
      expect(report.checks).toContain("godot_production_content_asset_hashed");
      expect(report.checks).toContain("godot_origin_canon_package_hashed");
      expect(report.checks).toContain("godot_origin_starting_area_maps_bound");
      expect(report.checks).toContain("godot_origin_act_i_quests_bound");
      expect(report.checks).toContain("godot_origin_start_tutorial_scripts_bound");
      expect(report.checks).toContain("godot_origin_start_presentation_profiles_bound");
      expect(report.checks).toContain("godot_origin_npc_records_bound");
      expect(report.checks).toContain("godot_origin_faction_records_bound");
      expect(report.checks).toContain("godot_origin_local_law_records_bound");
      expect(report.checks).toContain("godot_origin_convergence_variants_bound");
      expect(report.checks).toContain("godot_production_runtime_dependency_hashed:res://src/adapters/Phase21IndexerApiAdapter.gd");
      expect(report.checks).toContain("godot_production_runtime_dependency_hashed:res://src/adapters/Phase21IndexerHttpClient.gd");
      expect(report.checks).toContain("godot_production_runtime_dependency_hashed:res://src/runtime/Phase21CanonPackageMirrorLoader.gd");
      expect(report.checks).toContain("godot_production_runtime_dependency_hashed:res://src/runtime/phase21_origin_production_view_20260606.gd");
      expect(report.checks).toContain("godot_production_runtime_dependencies_required_set_bound");
      expect(report.checks).toContain(
        "godot_production_exported_runtime_dependency_hashed:res://src/exported_runtime/phase11_progression_review_handoff_20260521.gd",
      );
      expect(report.checks).toContain(
        "godot_production_exported_runtime_dependency_hashed:res://src/exported_runtime/phase15_network_risk_gate_20260521.gd",
      );
      expect(report.checks).toContain(
        "godot_production_exported_runtime_dependency_hashed:res://src/exported_runtime/phase15_settlement_pipeline_client_20260521.gd",
      );
      expect(report.checks).toContain(
        "godot_production_exported_runtime_dependency_source_logic_match:res://src/exported_runtime/phase11_progression_review_handoff_20260521.gd",
      );
      expect(report.checks).toContain(
        "godot_production_exported_runtime_dependency_source_logic_match:res://src/exported_runtime/phase15_network_risk_gate_20260521.gd",
      );
      expect(report.checks).toContain(
        "godot_production_exported_runtime_dependency_source_logic_match:res://src/exported_runtime/phase15_settlement_pipeline_client_20260521.gd",
      );
      expect(report.checks).toContain("godot_phase_scaffold_pre_export_smoke_passed");
      expect(report.checks).toContain("godot_headless_bootstrap_pre_export_smoke_passed");
      expect(report.checks).toContain("godot_export_executed:web");
      expect(report.checks).toContain("godot_export_artifact_hashed:web");
      expect(report.checks).toContain("godot_export_supporting_artifact_hashed:web:web_runtime_js");
      expect(report.checks).toContain("godot_export_supporting_artifact_hashed:web:web_runtime_wasm");
      expect(report.checks).toContain("godot_export_supporting_artifact_hashed:web:web_resource_pack");
      expect(report.checks).toContain("godot_export_supporting_artifact_hashed:web:web_audio_worklet");
      expect(report.checks).toContain("godot_export_supporting_artifact_hashed:web:web_audio_position_worklet");
      expect(report.checks).toContain("godot_export_supporting_artifact_hashed:web:web_icon");
      expect(report.checks).toContain("godot_export_supporting_artifact_hashed:web:web_apple_touch_icon");
      expect(report.checks).toContain("godot_export_supporting_artifact_hashed:web:web_splash_image");
      expect(report.checks).toContain("godot_web_bundle_index_html_hashed");
      expect(report.checks).toContain("godot_web_bundle_html_reference_present:web_runtime_js");
      expect(report.checks).toContain("godot_web_bundle_html_reference_present:web_runtime_wasm");
      expect(report.checks).toContain("godot_web_bundle_html_reference_present:web_resource_pack");
      expect(report.checks).toContain("godot_web_bundle_html_reference_present:web_icon");
      expect(report.checks).toContain("godot_web_bundle_html_reference_present:web_apple_touch_icon");
      expect(report.checks).toContain("godot_web_bundle_html_reference_present:web_splash_image");
      expect(report.checks).toContain("godot_web_bundle_no_dev_endpoint_or_secret_markers");
      expect(report.artifacts).toHaveLength(1);
      expect(report.artifacts[0]).toMatchObject({
        target: "web",
        sizeBytes: expect.any(Number),
        unsignedDevProfile: true,
        executedExport: true,
        smokeTestPassed: true,
        signingEvidencePresent: false,
        platformPolicyReviewPresent: false,
        secretsBundled: false,
      });
      expect(report.artifacts[0]?.sha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.webBundleStaticSmoke).toHaveLength(1);
      expect(report.webBundleStaticSmoke[0]).toMatchObject({
        schemaVersion: "phase21.godot_web_bundle_static_smoke.v1",
        authority: "non_canonical_godot_web_bundle_static_smoke",
        canonicalAuthority: false,
        target: "web",
        executableStem: "index",
        unsafeMarkerMatches: [],
        blockers: [],
      });
      expect(report.webBundleStaticSmoke[0]?.indexHtmlSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.webBundleStaticSmoke[0]?.requiredHtmlReferences.every((reference) => reference.present)).toBe(true);
      expect(report.supportingArtifacts).toHaveLength(8);
      expect(report.supportingArtifacts.map((artifact) => artifact.role).sort()).toEqual([
        "web_apple_touch_icon",
        "web_audio_position_worklet",
        "web_audio_worklet",
        "web_icon",
        "web_resource_pack",
        "web_runtime_js",
        "web_runtime_wasm",
        "web_splash_image",
      ]);
      for (const sidecar of report.supportingArtifacts) {
        expect(sidecar.artifactPath).toMatch(
          /^.*build\/exports\/web\/index\.(apple-touch-icon\.png|audio\.position\.worklet\.js|audio\.worklet\.js|icon\.png|js|pck|png|wasm)$/,
        );
        expect(sidecar.sha256).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(sidecar.sizeBytes).toBeGreaterThan(0);
      }
      expect(report.platformReview.status).toBe("blocked");
      expect(report.platformReview.blockers).toContain("export_platform_policy_review_missing:web");
      expect(report.warnings).toContain(
        "godot_exports_are_dev_unsigned_until_signing_notarization_and_platform_review_exist",
      );
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("reports exported Godot runtime helper source drift without running a platform export", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-exported-runtime-drift-"));
    const projectPath = join(tempDir, "apps", "godot-client", "project");
    const outputPath = join(tempDir, "exported-runtime-drift.json");
    try {
      await seedPhase21GodotProductionSceneEvidence(projectPath);

      const report = await runPhase21GodotExportedRuntimeDriftCli(
        ["--project-path", projectPath, "--out", outputPath, "--pretty"],
        {
          readBinary: (path) => readFile(path),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      const persisted = await readFile(outputPath, "utf8");

      expect(report).toMatchObject({
        schemaVersion: "phase21.godot_exported_runtime_drift.v1",
        authority: "non_canonical_godot_exported_runtime_drift",
        canonicalAuthority: false,
        settlementAuthority: false,
        status: "passed",
        blockers: [],
      });
      expect(report.dependencies).toHaveLength(3);
      expect(report.checks).toContain("godot_exported_runtime_dependencies_source_logic_clean");
      for (const dependency of report.dependencies) {
        expect(dependency).toMatchObject({
          present: true,
          sourceLogicMatchesExported: true,
          canonicalAuthority: false,
          settlementAuthority: false,
        });
        expect(dependency.sha256).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(dependency.sourceSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(dependency.sourceComparableSha256).toBe(dependency.exportedComparableSha256);
      }
      expect(persisted).toContain("phase21.godot_exported_runtime_drift.v1");
      expect(persisted).toContain("godot_exported_runtime_dependencies_source_logic_clean");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks exported Godot runtime helper source drift before platform promotion", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-exported-runtime-drift-blocked-"));
    const projectPath = join(tempDir, "apps", "godot-client", "project");
    try {
      await seedPhase21GodotProductionSceneEvidence(projectPath);
      await writeFile(
        join(
          projectPath,
          "src",
          "exported_runtime",
          "phase15_settlement_pipeline_client_20260521.gd",
        ),
        "extends RefCounted\n\nfunc stale_exported_helper() -> Dictionary:\n\treturn {\"clientSettlementAllowed\": true}\n",
        "utf8",
      );

      const report = await buildPhase21GodotExportedRuntimeDriftReport(
        { projectPath },
        { readBinary: (path) => readFile(path) },
      );

      expect(report.status).toBe("blocked");
      expect(report.dependencies).toHaveLength(3);
      expect(report.dependencies.find((dependency) => dependency.resourcePath.includes("settlement_pipeline_client"))).toMatchObject({
        present: true,
        sourceLogicMatchesExported: false,
      });
      expect(report.blockers).toContain(
        "godot_production_exported_runtime_dependency_source_logic_drift:res://src/exported_runtime/phase15_settlement_pipeline_client_20260521.gd:engine/network-runtime/phase15_settlement_pipeline_client_20260521.gd",
      );
      expect(report.checks).not.toContain("godot_exported_runtime_dependencies_source_logic_clean");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("fails web export evidence when required Godot web sidecar artifacts are missing", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-web-sidecar-blocked-"));
    const projectPath = join(tempDir, "apps", "godot-client", "project");
    try {
      await mkdir(projectPath, { recursive: true });
      await writeFile(
        join(projectPath, "export_presets.cfg"),
        readFileSync("apps/godot-client/project/export_presets.cfg", "utf8"),
        "utf8",
      );
      await writeFile(join(projectPath, "project.godot"), readFileSync("apps/godot-client/project/project.godot", "utf8"), "utf8");
      await seedPhase21GodotProductionSceneEvidence(projectPath);

      const report = await buildPhase21GodotExportExecutionReport(
        {
          projectPath,
          godotBin: "godot-test",
          targets: ["web"],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          mkdir: (path) => mkdir(path, { recursive: true }).then(() => undefined),
          readBinary: (path) => readFile(path),
          fileSize: async (path) => (await stat(path)).size,
          collectProjectFiles: (path) => collectPhase21GodotProjectFiles(path),
          runCommand: async (_command, args) => {
            if (!args.includes("--export-release")) return { exitCode: 0, stdout: "ok", stderr: "" };
            const artifactPath = String(args[args.length - 1]);
            await mkdir(dirname(artifactPath), { recursive: true });
            await writeFile(artifactPath, "frontierbattle web export", "utf8");
            return { exitCode: 0, stdout: "ok", stderr: "" };
          },
        },
      );

      expect(report.status).toBe("failed");
      expect(report.blockers.some((blocker) => blocker.includes("godot_export_supporting_artifact_missing:web:web_runtime_js"))).toBe(true);
      expect(report.blockers.some((blocker) => blocker.includes("godot_export_supporting_artifact_missing:web:web_runtime_wasm"))).toBe(true);
      expect(report.blockers.some((blocker) => blocker.includes("godot_export_supporting_artifact_missing:web:web_resource_pack"))).toBe(true);
      expect(report.blockers.some((blocker) => blocker.includes("godot_export_supporting_artifact_missing:web:web_audio_worklet"))).toBe(true);
      expect(report.blockers.some((blocker) => blocker.includes("godot_export_supporting_artifact_missing:web:web_audio_position_worklet"))).toBe(true);
      expect(report.blockers.some((blocker) => blocker.includes("godot_export_supporting_artifact_missing:web:web_icon"))).toBe(true);
      expect(report.blockers.some((blocker) => blocker.includes("godot_export_supporting_artifact_missing:web:web_apple_touch_icon"))).toBe(true);
      expect(report.blockers.some((blocker) => blocker.includes("godot_export_supporting_artifact_missing:web:web_splash_image"))).toBe(true);
      expect(report.artifacts[0]?.smokeTestPassed).toBe(false);
      expect(report.supportingArtifacts).toEqual([]);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("fails web export evidence when exported HTML omits runtime references or carries unsafe markers", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-web-html-smoke-blocked-"));
    const projectPath = join(tempDir, "apps", "godot-client", "project");
    try {
      await mkdir(projectPath, { recursive: true });
      await writeFile(
        join(projectPath, "export_presets.cfg"),
        readFileSync("apps/godot-client/project/export_presets.cfg", "utf8"),
        "utf8",
      );
      await writeFile(join(projectPath, "project.godot"), readFileSync("apps/godot-client/project/project.godot", "utf8"), "utf8");
      await seedPhase21GodotProductionSceneEvidence(projectPath);

      const report = await buildPhase21GodotExportExecutionReport(
        {
          projectPath,
          godotBin: "godot-test",
          targets: ["web"],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          mkdir: (path) => mkdir(path, { recursive: true }).then(() => undefined),
          readBinary: (path) => readFile(path),
          fileSize: async (path) => (await stat(path)).size,
          collectProjectFiles: (path) => collectPhase21GodotProjectFiles(path),
          runCommand: async (_command, args) => {
            if (!args.includes("--export-release")) return { exitCode: 0, stdout: "ok", stderr: "" };
            const artifactPath = String(args[args.length - 1]);
            await mkdir(dirname(artifactPath), { recursive: true });
            await writeFile(artifactPath, '<script src="index.js"></script><script>fetch("http://localhost:8545")</script>', "utf8");
            await writeFile(join(dirname(artifactPath), "index.js"), "frontierbattle web runtime", "utf8");
            await writeFile(join(dirname(artifactPath), "index.wasm"), "frontierbattle web wasm", "utf8");
            await writeFile(join(dirname(artifactPath), "index.pck"), "frontierbattle web pack", "utf8");
            await writeFile(join(dirname(artifactPath), "index.audio.worklet.js"), "frontierbattle audio worklet", "utf8");
            await writeFile(join(dirname(artifactPath), "index.audio.position.worklet.js"), "frontierbattle audio position worklet", "utf8");
            await writeFile(join(dirname(artifactPath), "index.icon.png"), "frontierbattle icon", "utf8");
            await writeFile(join(dirname(artifactPath), "index.apple-touch-icon.png"), "frontierbattle apple touch icon", "utf8");
            await writeFile(join(dirname(artifactPath), "index.png"), "frontierbattle splash", "utf8");
            return { exitCode: 0, stdout: "ok", stderr: "" };
          },
        },
      );

      expect(report.status).toBe("failed");
      expect(report.webBundleStaticSmoke).toHaveLength(1);
      expect(report.webBundleStaticSmoke[0]?.unsafeMarkerMatches).toEqual(["localhost_endpoint"]);
      expect(report.blockers).toContain("godot_web_bundle_html_reference_missing:web_runtime_wasm:index.wasm");
      expect(report.blockers).toContain("godot_web_bundle_html_reference_missing:web_resource_pack:index.pck");
      expect(report.blockers).toContain("godot_web_bundle_html_reference_missing:web_icon:index.icon.png");
      expect(report.blockers).toContain("godot_web_bundle_html_reference_missing:web_apple_touch_icon:index.apple-touch-icon.png");
      expect(report.blockers).toContain("godot_web_bundle_html_reference_missing:web_splash_image:index.png");
      expect(report.blockers).toContain("godot_web_bundle_unsafe_marker:localhost_endpoint");
      expect(report.artifacts[0]?.smokeTestPassed).toBe(false);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Godot export execution after failed pre-export scene smoke", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-export-smoke-blocked-"));
    const projectPath = join(tempDir, "apps", "godot-client", "project");
    let exportCommands = 0;
    try {
      await mkdir(projectPath, { recursive: true });
      await writeFile(
        join(projectPath, "export_presets.cfg"),
        readFileSync("apps/godot-client/project/export_presets.cfg", "utf8"),
        "utf8",
      );
      await writeFile(join(projectPath, "project.godot"), readFileSync("apps/godot-client/project/project.godot", "utf8"), "utf8");
      await seedPhase21GodotProductionSceneEvidence(projectPath);

      const report = await buildPhase21GodotExportExecutionReport(
        {
          projectPath,
          godotBin: "godot-test",
          targets: ["web"],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          mkdir: (path) => mkdir(path, { recursive: true }).then(() => undefined),
          readBinary: (path) => readFile(path),
          fileSize: async (path) => (await stat(path)).size,
          collectProjectFiles: (path) => collectPhase21GodotProjectFiles(path),
          runCommand: async (_command, args) => {
            if (args.includes("--script")) return { exitCode: 1, stdout: "", stderr: "phase scaffold failed" };
            if (args.includes("--export-release")) exportCommands++;
            return { exitCode: 0, stdout: "ok", stderr: "" };
          },
        },
      );

      expect(report.status).toBe("failed");
      expect(report.preExportSmoke?.phaseScaffoldExitCode).toBe(1);
      expect(report.blockers).toContain("godot_phase_scaffold_pre_export_smoke_failed");
      expect(report.exportCommands).toEqual([]);
      expect(exportCommands).toBe(0);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Godot export execution before commands when export readiness fails", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-export-blocked-"));
    const projectPath = join(tempDir, "project");
    let commands = 0;
    try {
      await mkdir(projectPath, { recursive: true });
      await writeFile(
        join(projectPath, "export_presets.cfg"),
        `[preset.0]
name="web_production"
platform="Web"
runnable=true
export_path="../../../../build/exports/production/index.html"
`,
        "utf8",
      );
      await writeFile(join(projectPath, "project.godot"), "", "utf8");

      const report = await buildPhase21GodotExportExecutionReport(
        {
          projectPath,
          godotBin: "godot-test",
          targets: ["web"],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          mkdir: async () => undefined,
          readBinary: (path) => readFile(path),
          fileSize: async (path) => (await stat(path)).size,
          collectProjectFiles: (path) => collectPhase21GodotProjectFiles(path),
          runCommand: async () => {
            commands++;
            return { exitCode: 0, stdout: "", stderr: "" };
          },
        },
      );

      expect(report.status).toBe("blocked");
      expect(report.blockers).toContain("readiness:export_profile_must_not_be_runnable:web_production");
      expect(report.blockers).toContain("readiness:export_profile_not_marked_dev_unsigned:web_production");
      expect(report.exportCommands).toEqual([]);
      expect(commands).toBe(0);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks iOS Godot export execution before commands when Apple Team ID is missing", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-ios-export-blocked-"));
    const projectPath = join(tempDir, "apps", "godot-client", "project");
    let commands = 0;
    try {
      await mkdir(projectPath, { recursive: true });
      await writeFile(
        join(projectPath, "export_presets.cfg"),
        readFileSync("apps/godot-client/project/export_presets.cfg", "utf8"),
        "utf8",
      );
      await writeFile(join(projectPath, "project.godot"), readFileSync("apps/godot-client/project/project.godot", "utf8"), "utf8");
      await seedPhase21GodotProductionSceneEvidence(projectPath);

      const report = await buildPhase21GodotExportExecutionReport(
        {
          projectPath,
          godotBin: "godot-test",
          targets: ["ios"],
        },
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          mkdir: (path) => mkdir(path, { recursive: true }).then(() => undefined),
          readBinary: (path) => readFile(path),
          fileSize: async (path) => (await stat(path)).size,
          collectProjectFiles: (path) => collectPhase21GodotProjectFiles(path),
          runCommand: async () => {
            commands++;
            return { exitCode: 0, stdout: "", stderr: "" };
          },
        },
      );

      expect(report.status).toBe("blocked");
      expect(report.blockers).toContain("ios_export_apple_team_id_missing");
      expect(report.iosCredentialBoundary).toMatchObject({
        requiredForSelectedExport: true,
        appleTeamIdConfigured: false,
        exportPresetPatchedForExecution: false,
      });
      expect(report.exportCommands).toEqual([]);
      expect(commands).toBe(0);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("patches and restores iOS Godot export credentials for execution without leaking them in the report", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-ios-export-"));
    const projectPath = join(tempDir, "apps", "godot-client", "project");
    const exportPresetPath = join(projectPath, "export_presets.cfg");
    const originalPresets = readFileSync("apps/godot-client/project/export_presets.cfg", "utf8");
      const commands: { args: readonly string[]; patchedPreset: string }[] = [];
    try {
      await mkdir(projectPath, { recursive: true });
      await writeFile(exportPresetPath, originalPresets, "utf8");
      await writeFile(join(projectPath, "project.godot"), readFileSync("apps/godot-client/project/project.godot", "utf8"), "utf8");
      await seedPhase21GodotProductionSceneEvidence(projectPath);

      const report = await buildPhase21GodotExportExecutionReport(
        {
          projectPath,
          godotBin: "godot-test",
          targets: ["ios"],
          iosTeamId: "ABCDE12345",
          iosProvisioningProfileUuid: "11111111-2222-3333-4444-555555555555",
          iosCodeSignIdentity: "Apple Development: Frontier Battle",
        },
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          mkdir: (path) => mkdir(path, { recursive: true }).then(() => undefined),
          readBinary: (path) => readFile(path),
          fileSize: async (path) => (await stat(path)).size,
          collectProjectFiles: (path) => collectPhase21GodotProjectFiles(path),
          runCommand: async (_command, args) => {
            if (!args.includes("--export-release")) return { exitCode: 0, stdout: "ok", stderr: "" };
            commands.push({ args, patchedPreset: await readFile(exportPresetPath, "utf8") });
            const artifactPath = String(args[args.length - 1]);
            await mkdir(dirname(artifactPath), { recursive: true });
            await writeFile(artifactPath, "frontierbattle ios export", "utf8");
            return { exitCode: 0, stdout: "ok", stderr: "" };
          },
        },
      );
      const restoredPreset = await readFile(exportPresetPath, "utf8");
      const serializedReport = JSON.stringify(report);

      expect(report.status).toBe("passed");
      expect(report.iosCredentialBoundary).toMatchObject({
        requiredForSelectedExport: true,
        appleTeamIdConfigured: true,
        appleTeamIdRedacted: "AB...45",
        provisioningProfileUuidConfigured: true,
        codeSignIdentityConfigured: true,
        exportPresetPatchedForExecution: true,
      });
      expect(commands).toHaveLength(1);
      expect(commands[0]?.args).toContain("ios_dev_unsigned");
      expect(commands[0]?.patchedPreset).toContain('codesign/team_id="ABCDE12345"');
      expect(commands[0]?.patchedPreset).toContain('codesign/provisioning_profile_uuid_release="11111111-2222-3333-4444-555555555555"');
      expect(restoredPreset).toBe(originalPresets);
      expect(serializedReport).not.toContain("ABCDE12345");
      expect(serializedReport).not.toContain("11111111-2222-3333-4444-555555555555");
      expect(serializedReport).not.toContain("Apple Development: Frontier Battle");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs the Godot export execution CLI with persisted report output", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-export-cli-"));
    const projectPath = join(tempDir, "apps", "godot-client", "project");
    const outputPath = join(tempDir, "export-report.json");
    try {
      await mkdir(projectPath, { recursive: true });
      await writeFile(
        join(projectPath, "export_presets.cfg"),
        readFileSync("apps/godot-client/project/export_presets.cfg", "utf8"),
        "utf8",
      );
      await writeFile(join(projectPath, "project.godot"), readFileSync("apps/godot-client/project/project.godot", "utf8"), "utf8");
      await seedPhase21GodotProductionSceneEvidence(projectPath);

      const report = await runPhase21GodotExportExecutionCli(
        ["--project-path", projectPath, "--godot-bin", "godot-test", "--target", "linux", "--out", outputPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
          mkdir: (path) => mkdir(path, { recursive: true }).then(() => undefined),
          readBinary: (path) => readFile(path),
          fileSize: async (path) => (await stat(path)).size,
          collectProjectFiles: (path) => collectPhase21GodotProjectFiles(path),
          runCommand: async (_command, args) => {
            if (!args.includes("--export-release")) return { exitCode: 0, stdout: "ok", stderr: "" };
            const artifactPath = String(args[args.length - 1]);
            await mkdir(dirname(artifactPath), { recursive: true });
            await writeFile(artifactPath, "frontierbattle linux export", "utf8");
            return { exitCode: 0, stdout: "ok", stderr: "" };
          },
        },
      );
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("passed");
      expect(report.artifacts[0]?.target).toBe("linux");
      expect(persisted).toContain("phase21.godot_export_execution_cli.v1");
      expect(persisted).toContain("linux_desktop_dev_unsigned");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs deterministic Phase 21 Godot runtime snapshots outside the scaffold harness", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-runtime-snapshot-"));
    const outputPath = join(tempDir, "runtime-snapshot-report.json");
    const snapshots = [
      buildPhase21GodotRuntimeSnapshotFixture(),
      buildPhase21GodotRuntimeSnapshotFixture(),
    ];
    const writtenSnapshots = new Map<string, string>();
    try {
      const report = await runPhase21GodotRuntimeSnapshotCli(
        ["--project-path", "apps/godot-client/project", "--godot", "godot-test", "--out", outputPath, "--pretty"],
        {
          runCommand: async (_command, _args, _cwd, env) => {
            const snapshotPath = String(env?.PHASE21_RUNTIME_SNAPSHOT_OUT);
            const snapshot = snapshots[writtenSnapshots.size] ?? snapshots[0];
            writtenSnapshots.set(snapshotPath, JSON.stringify(snapshot));
            return { exitCode: 0, stdout: "ok", stderr: "" };
          },
          readText: async (path) => writtenSnapshots.get(path) ?? "",
          writeText: (path, text) => writeFile(path, text, "utf8"),
          makeTempDir: async () => tempDir,
          removeDir: async () => undefined,
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("passed");
      expect(report.canonicalAuthority).toBe(false);
      expect(report.settlementAuthority).toBe(false);
      expect(report.snapshotScript).toBe("res://tests/Phase21RuntimeSnapshotRunner.gd");
      expect(report.snapshots).toHaveLength(2);
      expect(report.checks).toContain("godot_runtime_snapshot_first_validated");
      expect(report.checks).toContain("godot_runtime_snapshot_second_validated");
      expect(report.checks).toContain("godot_runtime_snapshot_stable:flow_hash");
      expect(report.checks).toContain("godot_runtime_snapshot_stable:origin_pipeline_hash");
      expect(report.checks).toContain("godot_runtime_snapshot_stable:handoff_matrix_hash");
      expect(report.blockers).toEqual([]);
      expect(report.warnings).toContain("godot_runtime_snapshot_is_local_headless_evidence_not_device_store_or_platform_approval");
      expect(persisted).toContain("phase21.godot_runtime_snapshot_cli.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 21 Godot runtime snapshots when deterministic hashes drift", async () => {
    const first = buildPhase21GodotRuntimeSnapshotFixture();
    const second = {
      ...buildPhase21GodotRuntimeSnapshotFixture(),
      flow_hash: "sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    };
    const writtenSnapshots = new Map<string, string>();

    const report = await buildPhase21GodotRuntimeSnapshotCliReport(
      { projectPath: "apps/godot-client/project", godotExecutable: "godot-test" },
      {
        runCommand: async (_command, _args, _cwd, env) => {
          const snapshotPath = String(env?.PHASE21_RUNTIME_SNAPSHOT_OUT);
          const snapshot = writtenSnapshots.size === 0 ? first : second;
          writtenSnapshots.set(snapshotPath, JSON.stringify(snapshot));
          return { exitCode: 0, stdout: "ok", stderr: "" };
        },
        readText: async (path) => writtenSnapshots.get(path) ?? "",
        makeTempDir: async () => "frontier-runtime-snapshot-test",
        removeDir: async () => undefined,
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("godot_runtime_snapshot_drift:flow_hash");
    expect(report.blockers).not.toContain("godot_runtime_snapshot_drift:origin_pipeline_hash");
    expect(report.canonicalAuthority).toBe(false);
  });

  it("serves and probes the exported Godot Web bundle with local COOP/COEP smoke", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-web-smoke-"));
    const webRoot = join(tempDir, "build", "exports", "web");
    const reportPath = join(tempDir, "godot-export.json");
    const outputPath = join(tempDir, "web-smoke.json");
    try {
      await mkdir(webRoot, { recursive: true });
      await writeFile(
        join(webRoot, "index.html"),
        '<link rel="icon" href="index.icon.png"><link rel="apple-touch-icon" href="index.apple-touch-icon.png"><img src="index.png"><script src="index.js"></script><script>const GODOT_CONFIG={"fileSizes":{"index.pck":1,"index.wasm":1}}</script>',
        "utf8",
      );
      await writeFile(join(webRoot, "index.js"), "frontierbattle web runtime", "utf8");
      await writeFile(join(webRoot, "index.wasm"), "frontierbattle web wasm", "utf8");
      await writeFile(join(webRoot, "index.pck"), "frontierbattle web pack", "utf8");
      await writeFile(join(webRoot, "index.audio.worklet.js"), "frontierbattle audio worklet", "utf8");
      await writeFile(join(webRoot, "index.audio.position.worklet.js"), "frontierbattle audio position worklet", "utf8");
      await writeFile(join(webRoot, "index.icon.png"), "frontierbattle icon", "utf8");
      await writeFile(join(webRoot, "index.apple-touch-icon.png"), "frontierbattle apple icon", "utf8");
      await writeFile(join(webRoot, "index.png"), "frontierbattle splash", "utf8");
      await writeFile(
        reportPath,
        JSON.stringify({
          schemaVersion: "phase21.godot_export_execution_cli.v1",
          authority: "non_canonical_godot_export_executor",
          canonicalAuthority: false,
          status: "passed",
          selectedTargets: ["web"],
          artifacts: [{ target: "web", artifactPath: join(webRoot, "index.html") }],
          webBundleStaticSmoke: [
            {
              schemaVersion: "phase21.godot_web_bundle_static_smoke.v1",
              authority: "non_canonical_godot_web_bundle_static_smoke",
              canonicalAuthority: false,
              target: "web",
              indexHtmlPath: join(webRoot, "index.html"),
              blockers: [],
            },
          ],
        }),
        "utf8",
      );

      const report = await runPhase21GodotWebExportSmokeCli(["--export-report", reportPath, "--out", outputPath, "--pretty"]);
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("passed");
      expect(report.canonicalAuthority).toBe(false);
      expect(report.localServer?.crossOriginOpenerPolicy).toBe("same-origin");
      expect(report.localServer?.crossOriginEmbedderPolicy).toBe("require-corp");
      expect(report.probes).toHaveLength(9);
      expect(report.probes.every((probe) => probe.passed)).toBe(true);
      expect(report.probes.find((probe) => probe.path === "/index.wasm")?.contentType).toBe("application/wasm");
      expect(report.checks).toContain("godot_web_export_http_probe_passed:/index.html");
      expect(report.checks).toContain("godot_web_export_http_probe_passed:/index.wasm");
      expect(report.blockers).toEqual([]);
      expect(report.warnings).toContain("godot_web_export_smoke_is_local_http_probe_not_browser_device_or_platform_approval");
      expect(persisted).toContain("phase21.godot_web_export_smoke.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Godot Web export smoke before serving when export evidence is incomplete", async () => {
    const exportReport = JSON.stringify({
      schemaVersion: "phase21.godot_export_execution_cli.v1",
      status: "failed",
      selectedTargets: ["web"],
      webBundleStaticSmoke: [],
    });
    let started = false;

    const report = await buildPhase21GodotWebExportSmokeReport(
      { exportReportPath: "godot-export.json" },
      {
        readText: async () => exportReport,
        startServer: async () => {
          started = true;
          return { url: "http://127.0.0.1:1", close: async () => undefined };
        },
        requestBinary: async () => ({ statusCode: 200, headers: {}, body: Buffer.from("ok") }),
      },
    );

    expect(report.status).toBe("blocked");
    expect(started).toBe(false);
    expect(report.blockers).toContain("godot_export_report_not_passed:failed");
    expect(report.blockers).toContain("godot_web_bundle_static_smoke_missing_or_blocked");
  });

  it("runs local browser smoke against a served Godot Web export when a browser executable is provided", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-web-browser-smoke-"));
    const webRoot = join(tempDir, "build", "exports", "web");
    const reportPath = join(tempDir, "godot-export.json");
    const outputPath = join(tempDir, "web-browser-smoke.json");
    let serverClosed = false;
    try {
      await mkdir(webRoot, { recursive: true });
      await writeFile(join(webRoot, "index.html"), '<main>FrontierBattle</main><script src="index.js"></script><canvas></canvas>', "utf8");
      const exportReport = {
        ...buildPhase21GodotExportReportFixture(["web"]),
        artifacts: [{ target: "web", artifactPath: join(webRoot, "index.html") }],
        webBundleStaticSmoke: [{ indexHtmlPath: join(webRoot, "index.html"), blockers: [] }],
      };
      await writeFile(reportPath, JSON.stringify(exportReport), "utf8");

      const report = await runPhase21GodotWebBrowserSmokeCli(
        [
          "--export-report",
          reportPath,
          "--browser-executable",
          "C:/Program Files/Google/Chrome/Application/chrome.exe",
          "--out",
          outputPath,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          startServer: async (root) => {
            expect(root.replace(/\\/g, "/")).toContain("/build/exports/web");
            return {
              url: "http://127.0.0.1:49221",
              close: async () => {
                serverClosed = true;
              },
            };
          },
          runBrowserSmoke: async (input) => ({
            url: input.url,
            statusCode: 200,
            title: "FrontierBattle",
            readyState: "complete",
            scriptCount: 1,
            canvasCount: 1,
            bodyTextLength: 14,
            consoleErrors: [],
            pageErrors: [],
          }),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = await readFile(outputPath, "utf8");

      expect(report.status).toBe("passed");
      expect(report.canonicalAuthority).toBe(false);
      expect(report.checks).toContain("godot_web_bundle_static_smoke_present");
      expect(report.checks).toContain("godot_web_browser_page_loaded");
      expect(report.checks).toContain("godot_web_browser_page_smoke_passed");
      expect(report.localServer?.crossOriginOpenerPolicy).toBe("same-origin");
      expect(report.page?.canvasCount).toBe(1);
      expect(report.blockers).toEqual([]);
      expect(report.warnings).toContain("godot_web_browser_smoke_is_local_browser_not_device_store_or_platform_approval");
      expect(serverClosed).toBe(true);
      expect(persisted).toContain("phase21.godot_web_browser_smoke.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks local browser smoke before serving when the browser executable is missing", async () => {
    let started = false;
    let read = false;
    const report = await buildPhase21GodotWebBrowserSmokeReport(
      { exportReportPath: "godot-export.json" },
      {
        readText: async () => {
          read = true;
          return "{}";
        },
        startServer: async () => {
          started = true;
          return { url: "http://127.0.0.1:1", close: async () => undefined };
        },
        runBrowserSmoke: async () => {
          throw new Error("should not launch browser");
        },
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(["browser_executable_path_missing"]);
    expect(read).toBe(false);
    expect(started).toBe(false);
  });

  it("fails Godot Web export smoke when local hosting omits cross-origin isolation headers", async () => {
    const exportReport = JSON.stringify({
      schemaVersion: "phase21.godot_export_execution_cli.v1",
      status: "passed",
      selectedTargets: ["web"],
      artifacts: [{ target: "web", artifactPath: "build/exports/web/index.html" }],
      webBundleStaticSmoke: [{ indexHtmlPath: "build/exports/web/index.html", blockers: [] }],
    });

    const report = await buildPhase21GodotWebExportSmokeReport(
      { exportReportPath: "godot-export.json" },
      {
        readText: async () => exportReport,
        startServer: async () => ({ url: "http://127.0.0.1:9999", close: async () => undefined }),
        requestBinary: async (url) => ({
          statusCode: 200,
          headers: {
            "content-type": url.endsWith(".wasm")
              ? "application/wasm"
              : url.endsWith(".png")
                ? "image/png"
                : url.endsWith(".pck")
                  ? "application/octet-stream"
                  : url.endsWith(".html")
                    ? "text/html; charset=utf-8"
                    : "application/javascript; charset=utf-8",
            "content-length": "2",
          },
          body: Buffer.from("ok"),
        }),
      },
    );

    expect(report.status).toBe("failed");
    expect(report.probes).toHaveLength(9);
    expect(report.blockers).toContain("godot_web_export_http_probe:/index.html:coop_header_invalid:<missing>");
    expect(report.blockers).toContain("godot_web_export_http_probe:/index.wasm:coep_header_invalid:<missing>");
  });

  it("bundles Phase 21 Godot Web export evidence from executed export and smoke reports", async () => {
    const exportReport = buildPhase21GodotExportReportFixture(["web"]) as Phase21GodotExportExecutionCliReport;
    const webArtifact = exportReport.artifacts.find((artifact) => artifact.target === "web")!;
    webArtifact.artifactPath = "build/exports/web/index.html";
    webArtifact.sha256 = "sha256:" + "a".repeat(64);
    webArtifact.sizeBytes = 5470;
    webArtifact.executedExport = true;
    webArtifact.smokeTestPassed = true;
    exportReport.supportingArtifacts = [
      ["web_runtime_js", "index.js", "b", 315759],
      ["web_runtime_wasm", "index.wasm", "c", 37700666],
      ["web_resource_pack", "index.pck", "d", 365296],
      ["web_audio_worklet", "index.audio.worklet.js", "e", 7298],
      ["web_audio_position_worklet", "index.audio.position.worklet.js", "f", 2973],
      ["web_icon", "index.icon.png", "1", 3552],
      ["web_apple_touch_icon", "index.apple-touch-icon.png", "2", 10843],
      ["web_splash_image", "index.png", "3", 21443],
    ].map(([role, fileName, hashChar, sizeBytes]) => ({
      target: "web" as const,
      role: role as Phase21GodotSupportingExportArtifact["role"],
      artifactPath: `build/exports/web/${fileName}`,
      sha256: `sha256:${String(hashChar).repeat(64)}`,
      sizeBytes: Number(sizeBytes),
    })) as Phase21GodotSupportingExportArtifact[];
    const smokeReport = {
      ...buildPhase21GodotWebSmokeReportFixture(),
      exportReportPath: "godot-export.json",
      localServer: {
        url: "http://127.0.0.1:54321",
        crossOriginOpenerPolicy: "same-origin",
        crossOriginEmbedderPolicy: "require-corp",
      },
      probes: [
        { path: "/index.html", contentLength: 5470, sha256: webArtifact.sha256 },
        ...exportReport.supportingArtifacts.map((artifact) => ({
          path: `/${artifact.artifactPath.split("/").at(-1)}`,
          contentLength: artifact.sizeBytes,
          sha256: artifact.sha256,
        })),
      ].map((probe) => ({
        statusCode: 200,
        contentType: probe.path.endsWith(".wasm")
          ? "application/wasm"
          : probe.path.endsWith(".png")
            ? "image/png"
            : probe.path.endsWith(".pck")
              ? "application/octet-stream"
              : probe.path.endsWith(".html")
                ? "text/html; charset=utf-8"
                : "application/javascript; charset=utf-8",
        crossOriginOpenerPolicy: "same-origin",
        crossOriginEmbedderPolicy: "require-corp",
        passed: true,
        blockers: [],
        ...probe,
      })),
    };
    const browserSmokeReport = {
      schemaVersion: "phase21.godot_web_browser_smoke.v1",
      authority: "non_canonical_godot_web_browser_smoke",
      canonicalAuthority: false,
      status: "passed",
      exportReportPath: "godot-export.json",
      browserExecutablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
      localServer: {
        url: "http://127.0.0.1:54321",
        crossOriginOpenerPolicy: "same-origin",
        crossOriginEmbedderPolicy: "require-corp",
      },
      page: {
        url: "http://127.0.0.1:54321/index.html",
        statusCode: 200,
        title: "FrontierBattle",
        readyState: "complete",
        scriptCount: 1,
        canvasCount: 1,
        bodyTextLength: 14,
        consoleErrors: [],
        pageErrors: [],
      },
      checks: ["godot_web_browser_page_smoke_passed"],
      blockers: [],
      warnings: ["godot_web_browser_smoke_is_local_browser_not_device_store_or_platform_approval"],
    };

    const report = await buildPhase21GodotWebExportEvidenceBundleReport(
      {
        exportReportPath: "godot-export.json",
        webSmokeReportPath: "web-smoke.json",
        webBrowserSmokeReportPath: "browser-smoke.json",
      },
      {
        readText: async (path) => {
          if (path === "godot-export.json") return JSON.stringify(exportReport);
          if (path === "web-smoke.json") return JSON.stringify(smokeReport);
          if (path === "browser-smoke.json") return JSON.stringify(browserSmokeReport);
          throw new Error(`unexpected read ${path}`);
        },
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.godot_web_export_evidence_bundle.v1",
      authority: "non_canonical_godot_web_export_evidence_bundle",
      canonicalAuthority: false,
      settlementAuthority: false,
      releaseApprovalAuthority: false,
      status: "ready_for_web_export_review",
      smokeProbeCount: 9,
      blockers: [],
    });
    expect(report.webArtifact).toMatchObject({
      role: "web_index_html",
      artifactPath: "build/exports/web/index.html",
      sha256: "sha256:" + "a".repeat(64),
    });
    expect(report.supportingArtifacts).toHaveLength(8);
    expect(report.localServer?.urlRedacted).toBe("http://127.0.0.1:<local-port>");
    expect(report.checks).toContain("godot_web_smoke_probe_hash_bound:web_index_html");
    expect(report.checks).toContain("godot_web_smoke_coep_header_present");
    expect(report.checks).toContain("godot_web_browser_smoke_report_passed");
    expect(report.checks).toContain("godot_web_browser_smoke_console_errors_absent");
    expect(report.browserSmoke?.pageUrlRedacted).toBe("http://127.0.0.1:<local-port>/index.html");
    expect(report.browserSmoke?.browserExecutablePathRedacted).toBe("<browser-executable>/chrome.exe");
    expect(report.webBrowserSmokeReportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.browserSmokePageHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.externalEvidenceRequired).toContain("signed_or_notarized_web_release_artifact");
    expect(report.externalEvidenceRequired).toContain("real_browser_device_matrix_smoke");
    expect(report.evidenceBundleHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("blocks Phase 21 Godot Web export evidence on hash drift or missing smoke headers", async () => {
    const exportReport = buildPhase21GodotExportReportFixture(["web"]) as Phase21GodotExportExecutionCliReport;
    exportReport.artifacts[0] = {
      ...exportReport.artifacts[0]!,
      artifactPath: "build/exports/web/index.html",
      sha256: "sha256:" + "a".repeat(64),
      sizeBytes: 10,
    };
    exportReport.supportingArtifacts = [];
    const smokeReport = {
      ...buildPhase21GodotWebSmokeReportFixture(),
      exportReportPath: "godot-export.json",
      localServer: {
        url: "http://127.0.0.1:54321",
        crossOriginOpenerPolicy: "unsafe-none",
        crossOriginEmbedderPolicy: "unsafe-none",
      },
      probes: [
        {
          path: "/index.html",
          statusCode: 200,
          contentType: "text/html; charset=utf-8",
          contentLength: 11,
          sha256: "sha256:" + "b".repeat(64),
          crossOriginOpenerPolicy: "unsafe-none",
          crossOriginEmbedderPolicy: "unsafe-none",
          passed: true,
          blockers: [],
        },
      ],
    };

    const report = await buildPhase21GodotWebExportEvidenceBundleReport(
      {
        exportReportPath: "godot-export.json",
        webSmokeReportPath: "web-smoke.json",
        webBrowserSmokeReportPath: "browser-smoke.json",
      },
      {
        readText: async (path) =>
          path === "godot-export.json"
            ? JSON.stringify(exportReport)
            : path === "web-smoke.json"
              ? JSON.stringify(smokeReport)
              : JSON.stringify({
                  schemaVersion: "phase21.godot_web_browser_smoke.v1",
                  authority: "non_canonical_godot_web_browser_smoke",
                  canonicalAuthority: false,
                  status: "passed",
                  exportReportPath: "other-export.json",
                  localServer: {
                    url: "http://127.0.0.1:54321",
                    crossOriginOpenerPolicy: "unsafe-none",
                    crossOriginEmbedderPolicy: "unsafe-none",
                  },
                  page: {
                    url: "http://127.0.0.1:54321/index.html",
                    statusCode: 200,
                    title: "",
                    readyState: "loading",
                    scriptCount: 0,
                    canvasCount: 0,
                    bodyTextLength: 0,
                    consoleErrors: ["boom"],
                    pageErrors: ["bad"],
                  },
                  checks: [],
                  blockers: [],
                  warnings: [],
                }),
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("godot_web_supporting_artifact_missing:web_runtime_js");
    expect(report.blockers).toContain("godot_web_smoke_coop_header_missing");
    expect(report.blockers).toContain("godot_web_smoke_coep_header_missing");
    expect(report.blockers).toContain("godot_web_smoke_required_probe_count_missing");
    expect(report.blockers).toContain("godot_web_smoke_probe_hash_mismatch:web_index_html");
    expect(report.blockers).toContain("godot_web_smoke_probe_size_mismatch:web_index_html");
    expect(report.blockers).toContain("godot_web_browser_smoke_export_report_path_mismatch");
    expect(report.blockers).toContain("godot_web_browser_smoke_coop_header_missing");
    expect(report.blockers).toContain("godot_web_browser_smoke_ready_state_invalid:loading");
    expect(report.blockers).toContain("godot_web_browser_smoke_scripts_missing");
    expect(report.blockers).toContain("godot_web_browser_smoke_console_errors_present");
  });

  it("runs the Phase 21 Godot Web export evidence CLI", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-web-export-evidence-"));
    try {
      const exportReportPath = join(tempDir, "godot-export.json");
      const smokeReportPath = join(tempDir, "web-smoke.json");
      const browserSmokeReportPath = join(tempDir, "browser-smoke.json");
      const outPath = join(tempDir, "web-evidence.json");
      const exportReport = buildPhase21GodotExportReportFixture(["web"]) as Phase21GodotExportExecutionCliReport;
      exportReport.artifacts[0] = {
        ...exportReport.artifacts[0]!,
        artifactPath: "build/exports/web/index.html",
        sha256: "sha256:" + "a".repeat(64),
        sizeBytes: 5470,
      };
      exportReport.supportingArtifacts = [];
      const roles = [
        "web_runtime_js",
        "web_runtime_wasm",
        "web_resource_pack",
        "web_audio_worklet",
        "web_audio_position_worklet",
        "web_icon",
        "web_apple_touch_icon",
        "web_splash_image",
      ] as const;
      exportReport.supportingArtifacts = roles.map((role, index) => ({
        target: "web" as const,
        role,
        artifactPath: `build/exports/web/sidecar-${index}.bin`,
        sha256: `sha256:${String(index + 1).repeat(64)}`,
        sizeBytes: 100 + index,
      })) as Phase21GodotSupportingExportArtifact[];
      const smokeReport = {
        ...buildPhase21GodotWebSmokeReportFixture(),
        exportReportPath,
        localServer: {
          url: "http://127.0.0.1:54321",
          crossOriginOpenerPolicy: "same-origin",
          crossOriginEmbedderPolicy: "require-corp",
        },
        probes: [
          {
            path: "/index.html",
            statusCode: 200,
            contentType: "text/html; charset=utf-8",
            contentLength: 5470,
            sha256: "sha256:" + "a".repeat(64),
            crossOriginOpenerPolicy: "same-origin",
            crossOriginEmbedderPolicy: "require-corp",
            passed: true,
            blockers: [],
          },
          ...exportReport.supportingArtifacts.map((artifact) => ({
            path: `/${artifact.artifactPath.split("/").at(-1)}`,
            statusCode: 200,
            contentType: "application/octet-stream",
            contentLength: artifact.sizeBytes,
            sha256: artifact.sha256,
            crossOriginOpenerPolicy: "same-origin",
            crossOriginEmbedderPolicy: "require-corp",
            passed: true,
            blockers: [],
          })),
        ],
      };
      const browserSmokeReport = {
        schemaVersion: "phase21.godot_web_browser_smoke.v1",
        authority: "non_canonical_godot_web_browser_smoke",
        canonicalAuthority: false,
        status: "passed",
        exportReportPath,
        browserExecutablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
        localServer: {
          url: "http://127.0.0.1:54321",
          crossOriginOpenerPolicy: "same-origin",
          crossOriginEmbedderPolicy: "require-corp",
        },
        page: {
          url: "http://127.0.0.1:54321/index.html",
          statusCode: 200,
          title: "FrontierBattle",
          readyState: "complete",
          scriptCount: 1,
          canvasCount: 1,
          bodyTextLength: 14,
          consoleErrors: [],
          pageErrors: [],
        },
        checks: ["godot_web_browser_page_smoke_passed"],
        blockers: [],
        warnings: [],
      };
      await writeFile(exportReportPath, JSON.stringify(exportReport), "utf8");
      await writeFile(smokeReportPath, JSON.stringify(smokeReport), "utf8");
      await writeFile(browserSmokeReportPath, JSON.stringify(browserSmokeReport), "utf8");

      const report = await runPhase21GodotWebExportEvidenceBundleCli([
        "--export-report",
        exportReportPath,
        "--web-smoke-report",
        smokeReportPath,
        "--web-browser-smoke-report",
        browserSmokeReportPath,
        "--out",
        outPath,
        "--pretty",
      ]);
      const persisted = await readFile(outPath, "utf8");

      expect(report.status).toBe("ready_for_web_export_review");
      expect(report.checks).toContain("godot_web_smoke_probe_hash_bound:web_index_html");
      expect(report.checks).toContain("godot_web_browser_smoke_report_passed");
      expect(persisted).toContain("phase21.godot_web_export_evidence_bundle.v1");
      expect(persisted).toContain("browserSmokePageHash");
      expect(persisted).toContain("signed_platform_artifacts_and_platform_approval_remain_external");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("bundles Phase 21 Godot platform export evidence from executed unsigned exports", async () => {
    const exportReport = buildPhase21GodotExportReportFixture(["android", "windows", "macos", "linux", "web"]) as Phase21GodotExportExecutionCliReport;
    exportReport.platformReview.blockers = [
      "export_signing_evidence_missing:android",
      "export_signing_evidence_missing:windows",
      "export_signing_evidence_missing:macos",
      "export_notarization_evidence_missing:macos",
      "export_platform_policy_review_missing:android",
      "export_platform_policy_review_missing:web",
      "export_artifact_missing:ios",
    ];
    const webEvidenceReport = {
      schemaVersion: "phase21.godot_web_export_evidence_bundle.v1",
      authority: "non_canonical_godot_web_export_evidence_bundle",
      canonicalAuthority: false,
      settlementAuthority: false,
      releaseApprovalAuthority: false,
      status: "ready_for_web_export_review",
      exportReportPath: "godot-export.json",
      webSmokeReportPath: "web-smoke.json",
      supportingArtifacts: [],
      smokeProbeCount: 9,
      checks: [],
      blockers: [],
      warnings: [],
      externalEvidenceRequired: ["signed_or_notarized_web_release_artifact"],
      evidenceBundleHash: "sha256:" + "a".repeat(64),
    };

    const report = await buildPhase21GodotPlatformExportEvidenceBundleReport(
      { exportReportPath: "godot-export.json", webEvidenceReportPath: "web-evidence.json" },
      {
        readText: async (path) => {
          if (path === "godot-export.json") return JSON.stringify(exportReport);
          if (path === "web-evidence.json") return JSON.stringify(webEvidenceReport);
          throw new Error(`unexpected read ${path}`);
        },
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.godot_platform_export_evidence_bundle.v1",
      authority: "non_canonical_godot_platform_export_evidence_bundle",
      canonicalAuthority: false,
      settlementAuthority: false,
      releaseApprovalAuthority: false,
      status: "ready_for_unsigned_platform_export_review",
      artifactCount: 5,
      missingSelectedTargets: [],
      missingProductionTargets: ["ios"],
      blockers: [],
    });
    expect(report.checks).toContain("godot_platform_selected_exports_covered");
    expect(report.checks).toContain("godot_platform_export_artifact_bound:android");
    expect(report.checks).toContain("godot_export_production_scene_evidence_bound");
    expect(report.checks).toContain("godot_production_runtime_dependencies_required_set_bound");
    expect(report.checks).toContain("godot_web_evidence_report_ready");
    expect(report.externalPlatformReviewBlockers).toContain("export_signing_evidence_missing:android");
    expect(report.externalPlatformReviewBlockers).toContain("export_artifact_missing:ios");
    expect(report.externalEvidenceRequired).toContain("ios_apple_developer_team_and_provisioning_assets");
    expect(report.externalEvidenceRequired).toContain("real_device_browser_matrix_smoke");
    expect(report.artifactHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.evidenceBundleHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("blocks Phase 21 Godot platform export evidence when selected exports are missing web evidence or artifact checks fail", async () => {
    const exportReport = buildPhase21GodotExportReportFixture(["android", "web"]) as Phase21GodotExportExecutionCliReport;
    exportReport.artifacts = [
      {
        ...exportReport.artifacts[0]!,
        artifactPath: "tmp/android.apk",
        sha256: "bad-hash",
        sizeBytes: 0,
        executedExport: false,
        smokeTestPassed: false,
        secretsBundled: true,
      },
    ];
    exportReport.productionSceneEvidence!.blockers = ["content_manifest_missing"];
    exportReport.preExportSmoke!.blockers = ["headless_bootstrap_failed"];

    const report = await buildPhase21GodotPlatformExportEvidenceBundleReport(
      { exportReportPath: "godot-export.json" },
      { readText: async () => JSON.stringify(exportReport) },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("godot_export_artifact_missing_for_selected_target:web");
    expect(report.blockers).toContain("godot_platform_export_artifact:android:path_invalid");
    expect(report.blockers).toContain("godot_platform_export_artifact:android:hash_invalid");
    expect(report.blockers).toContain("godot_platform_export_artifact:android:size_invalid");
    expect(report.blockers).toContain("godot_platform_export_artifact:android:not_executed");
    expect(report.blockers).toContain("godot_platform_export_artifact:android:smoke_missing");
    expect(report.blockers).toContain("godot_platform_export_artifact:android:secrets_bundled");
    expect(report.blockers).toContain("godot_export_production_scene_has_blockers");
    expect(report.blockers).toContain("godot_export_pre_export_smoke_has_blockers");
    expect(report.blockers).toContain("godot_web_evidence_report_required_for_web_target");
  });

  it("runs the Phase 21 Godot platform export evidence CLI", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-platform-export-evidence-"));
    try {
      const exportReportPath = join(tempDir, "godot-export.json");
      const webEvidenceReportPath = join(tempDir, "web-evidence.json");
      const outPath = join(tempDir, "platform-evidence.json");
      const exportReport = buildPhase21GodotExportReportFixture(["linux", "web"]) as Phase21GodotExportExecutionCliReport;
      const webEvidenceReport = {
        schemaVersion: "phase21.godot_web_export_evidence_bundle.v1",
        authority: "non_canonical_godot_web_export_evidence_bundle",
        canonicalAuthority: false,
        settlementAuthority: false,
        releaseApprovalAuthority: false,
        status: "ready_for_web_export_review",
        exportReportPath,
        webSmokeReportPath: join(tempDir, "web-smoke.json"),
        supportingArtifacts: [],
        smokeProbeCount: 9,
        checks: [],
        blockers: [],
        warnings: [],
        externalEvidenceRequired: ["signed_or_notarized_web_release_artifact"],
        evidenceBundleHash: "sha256:" + "b".repeat(64),
      };
      await writeFile(exportReportPath, JSON.stringify(exportReport), "utf8");
      await writeFile(webEvidenceReportPath, JSON.stringify(webEvidenceReport), "utf8");

      const report = await runPhase21GodotPlatformExportEvidenceBundleCli([
        "--export-report",
        exportReportPath,
        "--web-evidence-report",
        webEvidenceReportPath,
        "--out",
        outPath,
        "--pretty",
      ]);
      const persisted = await readFile(outPath, "utf8");

      expect(report.status).toBe("ready_for_unsigned_platform_export_review");
      expect(report.checks).toContain("godot_web_evidence_bundle_hash_bound");
      expect(report.coveredTargets).toEqual(["linux", "web"]);
      expect(persisted).toContain("phase21.godot_platform_export_evidence_bundle.v1");
      expect(persisted).toContain("non_canonical_godot_platform_export_evidence_bundle");
      expect(persisted).toContain("real_device_browser_matrix_smoke");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 21 signed artifact evidence until signatures and approvals are present", () => {
    const report = evaluatePhase21SignedArtifactEvidenceReadiness({
      artifacts: [
        {
          target: "android",
          artifactSha256: "sha256:" + "a".repeat(64),
          signaturePath: "release/signatures/android.apk.sig",
          publicVerificationHash: "sha256:" + "b".repeat(64),
          managedSigningKeyReference: "GODOT_ANDROID_KEYSTORE",
          signingLogRedacted: false,
          manualApprovalRecorded: false,
          rawSigningMaterialPresent: false,
        },
        {
          target: "release_manifest",
          artifactSha256: "not-a-hash",
          signaturePath: "tmp/release.sig",
          publicVerificationHash: "sha256:" + "c".repeat(64),
          managedSigningKeyReference: "",
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: true,
        },
      ],
      releaseManifestSignaturePresent: false,
      canonPackageSignaturePresent: false,
      signingSecretsManaged: false,
      productionSigningEnvironmentProtected: false,
      verificationInstructionsPublished: false,
    });

    expect(isPhase21SignedArtifactEvidenceCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase21.signed_artifact_evidence.v1",
      authority: "non_canonical_signed_artifact_evidence_gate",
      status: "blocked",
      canonicalAuthority: false,
      warnings: ["signed_artifact_evidence_gate_is_not_signature_or_release_approval"],
    });
    expect(report.blockers).toContain("signed_artifact_log_redaction_missing:android");
    expect(report.blockers).toContain("signed_artifact_manual_approval_missing:android");
    expect(report.blockers).toContain("signed_artifact_hash_invalid:release_manifest");
    expect(report.blockers).toContain("signed_artifact_signature_path_invalid:release_manifest");
    expect(report.blockers).toContain("signed_artifact_managed_key_missing:release_manifest");
    expect(report.blockers).toContain("signed_artifact_raw_signing_material_present:release_manifest");
    expect(report.blockers).toContain("signed_artifact_evidence_missing:ios");
    expect(report.blockers).toContain("signed_artifact_evidence_missing:canon_package");
    expect(report.blockers).toContain("release_manifest_signature_missing");
    expect(report.blockers).toContain("canon_package_signature_missing");
    expect(report.blockers).toContain("signing_secrets_not_managed");
    expect(report.blockers).toContain("production_signing_environment_protection_missing");
    expect(report.blockers).toContain("public_verification_instructions_missing");
  });

  it("accepts Phase 21 signed artifact evidence only as signature-review evidence", () => {
    const targets: Phase21SignedArtifactTarget[] = [
      "android",
      "ios",
      "windows",
      "macos",
      "linux",
      "web",
      "release_manifest",
      "canon_package",
    ];
    const artifacts: Phase21SignedArtifactEvidence[] = targets.map((target, index) => ({
      target,
      artifactSha256: `sha256:${String(index + 1).repeat(64)}`,
      signaturePath: `release/signatures/frontierbattle-${target}.sig`,
      publicVerificationHash: `sha256:${String(index + 2).repeat(64)}`,
      managedSigningKeyReference: `${target.toUpperCase()}_SIGNING_KEY`.replace(/[^A-Z0-9_]/g, "_"),
      signingLogRedacted: true,
      manualApprovalRecorded: true,
      rawSigningMaterialPresent: false,
    }));

    const report = evaluatePhase21SignedArtifactEvidenceReadiness({
      artifacts,
      releaseManifestSignaturePresent: true,
      canonPackageSignaturePresent: true,
      signingSecretsManaged: true,
      productionSigningEnvironmentProtected: true,
      verificationInstructionsPublished: true,
    });

    expect(report.status).toBe("ready_for_signature_review");
    expect(report.blockers).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.requiredTargets).toEqual(targets);
    expect(report.checks).toEqual([
      "signed_artifact_required_targets_present",
      "signed_artifact_evidence_parsed",
      "release_manifest_signature_present",
      "canon_package_signature_present",
      "signing_secrets_managed",
      "production_signing_environment_protected",
      "public_verification_instructions_published",
      "signed_artifacts_ready_for_review",
    ]);
  });

  it("blocks signed artifact evidence CLI before reads when evidence input is missing", async () => {
    let reads = 0;
    const report = await buildPhase21SignedArtifactEvidenceCliReport(
      {},
      {
        readText: async () => {
          reads++;
          throw new Error("should not read inputs");
        },
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(["signed_artifact_evidence_path_missing"]);
    expect(report.canonicalAuthority).toBe(false);
    expect(reads).toBe(0);
  });

  it("binds signed artifact evidence to release manifest artifact hashes", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-signed-artifact-evidence-cli-"));
    const evidencePath = join(tempDir, "signed-artifact-evidence.json");
    const manifestPath = join(tempDir, "release-manifest.json");
    const reportPath = join(tempDir, "signed-artifact-report.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const targets: Phase21SignedArtifactTarget[] = [
      "android",
      "ios",
      "windows",
      "macos",
      "linux",
      "web",
      "release_manifest",
      "canon_package",
    ];
    const manifest = buildPhase21ReleaseExportManifest({
      releaseId: "frontierbattle-signed-artifact-cli",
      version: "0.0.0-phase21",
      channel: "release-candidate",
      buildRef: "604b27b",
      generatedAtIso: new Date(0).toISOString(),
      chainId: settlementPackage.chainId,
      contractAddresses: {
        settlementRegistry: settlementPackage.settlementRegistryAddress,
        titleRegistry: settlementPackage.titleRegistryAddress,
      },
      artifacts: ["android", "ios", "windows", "macos", "linux", "web"].map((target, index) => ({
        target: target as Phase21ReleaseExportTarget,
        artifactPath: `build/exports/${target}/frontierbattle-${target}.artifact`,
        sha256: `sha256:${String(index + 1).repeat(64)}`,
        sizeBytes: 4096 + index,
        signed: true,
      })),
      settlementPackage,
    });
    const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
    const releaseManifestHash = `sha256:${generateHash(manifestText)}`;
    const evidence = {
      artifacts: targets.map((target, index) => ({
        target,
        artifactSha256:
          target === "release_manifest"
            ? releaseManifestHash
            : target === "canon_package"
              ? `sha256:${"8".repeat(64)}`
              : manifest.artifacts.find((artifact) => artifact.target === target)?.sha256 ?? `sha256:${String(index + 1).repeat(64)}`,
        signaturePath: `release/signatures/frontierbattle-${target}.sig`,
        publicVerificationHash: `sha256:${String(index + 2).repeat(64)}`,
        managedSigningKeyReference: `${target.toUpperCase()}_SIGNING_KEY`.replace(/[^A-Z0-9_]/g, "_"),
        signingLogRedacted: true,
        manualApprovalRecorded: true,
        rawSigningMaterialPresent: false,
      })),
      releaseManifestSignaturePresent: true,
      canonPackageSignaturePresent: true,
      signingSecretsManaged: true,
      productionSigningEnvironmentProtected: true,
      verificationInstructionsPublished: true,
    };

    try {
      await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, "utf8");
      await writeFile(manifestPath, manifestText, "utf8");
      const report = await runPhase21SignedArtifactEvidenceCli(
        ["--evidence", evidencePath, "--release-manifest", manifestPath, "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("ready_for_signature_review");
      expect(report.artifactCount).toBe(8);
      expect(report.blockers).toEqual([]);
      expect(report.checks).toContain("signed_artifact_evidence_bound_to_release_manifest");
      expect(report.readiness.checks).toContain("signed_artifacts_ready_for_review");
      expect(persisted).toContain("phase21.signed_artifact_evidence_cli.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks signed artifact evidence CLI when hashes drift from the release manifest", async () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const manifest = buildPhase21ReleaseExportManifest({
      releaseId: "frontierbattle-signed-artifact-mismatch",
      version: "0.0.0-phase21",
      channel: "release-candidate",
      buildRef: "604b27b",
      generatedAtIso: new Date(0).toISOString(),
      chainId: settlementPackage.chainId,
      contractAddresses: { settlementRegistry: settlementPackage.settlementRegistryAddress },
      artifacts: ["android", "ios", "windows", "macos", "linux", "web"].map((target, index) => ({
        target: target as Phase21ReleaseExportTarget,
        artifactPath: `build/exports/${target}/frontierbattle-${target}.artifact`,
        sha256: `sha256:${String(index + 1).repeat(64)}`,
        sizeBytes: 4096 + index,
        signed: true,
      })),
      settlementPackage,
    });
    const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
    const evidence = {
      artifacts: [
        ...manifest.artifacts.map((artifact, index) => ({
          target: artifact.target,
          artifactSha256: artifact.target === "web" ? `sha256:${"f".repeat(64)}` : artifact.sha256,
          signaturePath: `release/signatures/frontierbattle-${artifact.target}.sig`,
          publicVerificationHash: `sha256:${String(index + 2).repeat(64)}`,
          managedSigningKeyReference: `${artifact.target.toUpperCase()}_SIGNING_KEY`,
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        })),
        {
          target: "release_manifest",
          artifactSha256: `sha256:${"e".repeat(64)}`,
          signaturePath: "release/signatures/frontierbattle-release_manifest.sig",
          publicVerificationHash: `sha256:${"9".repeat(64)}`,
          managedSigningKeyReference: "RELEASE_MANIFEST_SIGNING_KEY",
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        },
        {
          target: "canon_package",
          artifactSha256: `sha256:${"8".repeat(64)}`,
          signaturePath: "release/signatures/frontierbattle-canon_package.sig",
          publicVerificationHash: `sha256:${"7".repeat(64)}`,
          managedSigningKeyReference: "CANON_PACKAGE_SIGNING_KEY",
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        },
      ],
      releaseEvidenceArtifacts: [
        {
          artifactId: "phase19-local-security-evidence-20260606",
          artifactKind: "phase19_local_security_evidence",
          artifactPath: PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
          sha256: `sha256:${"a".repeat(64)}`,
          authority: "release_evidence_not_release_approval",
        },
      ],
      releaseManifestSignaturePresent: true,
      canonPackageSignaturePresent: true,
      signingSecretsManaged: true,
      productionSigningEnvironmentProtected: true,
      verificationInstructionsPublished: true,
    };

    const report = await buildPhase21SignedArtifactEvidenceCliReport(
      { evidencePath: "signed-artifacts.json", releaseManifestPath: "release-manifest.json" },
      {
        readText: async (path) => (path.includes("release-manifest") ? manifestText : JSON.stringify(evidence)),
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("signed_artifact_hash_mismatch_with_release_manifest:web");
    expect(report.blockers).toContain("signed_artifact_hash_mismatch_with_release_manifest_file");
  });

  it("blocks signed artifact evidence generation from manifest before reads when inputs are missing", async () => {
    let reads = 0;
    const report = await buildPhase21SignedArtifactEvidenceFromManifestReport(
      {},
      {
        readText: async () => {
          reads++;
          throw new Error("should not read inputs");
        },
        writeText: async () => {
          throw new Error("should not write outputs");
        },
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "release_manifest_path_missing",
      "signature_metadata_path_missing",
      "evidence_output_missing",
    ]);
    expect(report.canonicalAuthority).toBe(false);
    expect(reads).toBe(0);
  });

  it("generates signed artifact evidence from a release manifest and signature metadata", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-signed-artifacts-from-manifest-"));
    const manifestPath = join(tempDir, "release-manifest.json");
    const metadataPath = join(tempDir, "signature-metadata.json");
    const evidenceOut = join(tempDir, "signed-artifact-evidence.json");
    const reportOut = join(tempDir, "signed-artifact-generation-report.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const platformTargets: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
    const targets: Phase21SignedArtifactTarget[] = [
      ...platformTargets,
      "release_manifest",
      "canon_package",
    ];
    const manifest = buildPhase21ReleaseExportManifest({
      releaseId: "frontierbattle-signed-artifacts-from-manifest",
      version: "0.0.0-phase21",
      channel: "release-candidate",
      buildRef: "95e1210",
      generatedAtIso: new Date(0).toISOString(),
      chainId: settlementPackage.chainId,
      contractAddresses: {
        settlementRegistry: settlementPackage.settlementRegistryAddress,
        titleRegistry: settlementPackage.titleRegistryAddress,
      },
      artifacts: platformTargets.map((target, index) => ({
        target,
        artifactPath: `build/exports/${target}/frontierbattle-${target}.artifact`,
        sha256: `sha256:${String(index + 1).repeat(64)}`,
        sizeBytes: 4096 + index,
        signed: true,
      })),
      settlementPackage,
    });
    const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
    const releaseManifestHash = `sha256:${generateHash(manifestText)}`;
    const canonPackageHash = `sha256:${"8".repeat(64)}`;
    const metadata = {
      artifacts: targets.map((target, index) => ({
        target,
        artifactSha256:
          target === "release_manifest"
            ? releaseManifestHash
            : target === "canon_package"
              ? canonPackageHash
              : manifest.artifacts.find((artifact) => artifact.target === target)?.sha256,
        signaturePath: `release/signatures/frontierbattle-${target}.sig`,
        publicVerificationHash: `sha256:${String(index + 2).repeat(64)}`,
        managedSigningKeyReference: `${target.toUpperCase()}_SIGNING_KEY`.replace(/[^A-Z0-9_]/g, "_"),
        signingLogRedacted: true,
        manualApprovalRecorded: true,
        rawSigningMaterialPresent: false,
      })),
      releaseManifestSignaturePresent: true,
      canonPackageSignaturePresent: true,
      signingSecretsManaged: true,
      productionSigningEnvironmentProtected: true,
      verificationInstructionsPublished: true,
    };

    try {
      await writeFile(manifestPath, manifestText, "utf8");
      await writeFile(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`, "utf8");
      const report = await runPhase21SignedArtifactEvidenceFromManifestCli(
        [
          "--release-manifest",
          manifestPath,
          "--signature-metadata",
          metadataPath,
          "--evidence-out",
          evidenceOut,
          "--out",
          reportOut,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const evidence = JSON.parse(await readFile(evidenceOut, "utf8")) as { artifacts: Phase21SignedArtifactEvidence[] };
      const persisted = await readFile(reportOut, "utf8");

      expect(report.status).toBe("ready_for_signature_review");
      expect(report.artifactCount).toBe(8);
      expect(report.blockers).toEqual([]);
      expect(report.releaseManifestSha256).toBe(releaseManifestHash);
      expect(report.checks).toContain("signed_artifact_evidence_assembled_from_release_manifest");
      expect(report.checks).toContain("signed_artifact_evidence_written");
      expect(report.readiness.checks).toContain("signed_artifacts_ready_for_review");
      expect(evidence.artifacts.find((artifact) => artifact.target === "web")?.artifactSha256).toBe(
        manifest.artifacts.find((artifact) => artifact.target === "web")?.sha256,
      );
      expect(evidence.artifacts.find((artifact) => artifact.target === "release_manifest")?.artifactSha256).toBe(
        releaseManifestHash,
      );
      expect(evidence.artifacts.find((artifact) => artifact.target === "canon_package")?.artifactSha256).toBe(
        canonPackageHash,
      );
      expect(persisted).toContain("phase21.signed_artifact_evidence_from_manifest.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks signed artifact evidence generation when signature metadata hashes drift", async () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const platformTargets: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
    const manifest = buildPhase21ReleaseExportManifest({
      releaseId: "frontierbattle-signed-artifacts-mismatch",
      version: "0.0.0-phase21",
      channel: "release-candidate",
      buildRef: "95e1210",
      generatedAtIso: new Date(0).toISOString(),
      chainId: settlementPackage.chainId,
      contractAddresses: { settlementRegistry: settlementPackage.settlementRegistryAddress },
      artifacts: platformTargets.map((target, index) => ({
        target,
        artifactPath: `build/exports/${target}/frontierbattle-${target}.artifact`,
        sha256: `sha256:${String(index + 1).repeat(64)}`,
        sizeBytes: 4096 + index,
        signed: true,
      })),
      settlementPackage,
    });
    const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
    const metadata = {
      artifacts: [
        ...platformTargets.map((target, index) => ({
          target,
          artifactSha256: target === "web" ? `sha256:${"f".repeat(64)}` : manifest.artifacts[index].sha256,
          signaturePath: `release/signatures/frontierbattle-${target}.sig`,
          publicVerificationHash: `sha256:${String(index + 2).repeat(64)}`,
          managedSigningKeyReference: `${target.toUpperCase()}_SIGNING_KEY`,
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        })),
        {
          target: "release_manifest",
          artifactSha256: `sha256:${"e".repeat(64)}`,
          signaturePath: "release/signatures/frontierbattle-release_manifest.sig",
          publicVerificationHash: `sha256:${"9".repeat(64)}`,
          managedSigningKeyReference: "RELEASE_MANIFEST_SIGNING_KEY",
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        },
        {
          target: "canon_package",
          artifactSha256: `sha256:${"8".repeat(64)}`,
          signaturePath: "release/signatures/frontierbattle-canon_package.sig",
          publicVerificationHash: `sha256:${"7".repeat(64)}`,
          managedSigningKeyReference: "CANON_PACKAGE_SIGNING_KEY",
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        },
      ],
      releaseManifestSignaturePresent: true,
      canonPackageSignaturePresent: true,
      signingSecretsManaged: true,
      productionSigningEnvironmentProtected: true,
      verificationInstructionsPublished: true,
    };
    let writes = 0;

    const report = await buildPhase21SignedArtifactEvidenceFromManifestReport(
      {
        releaseManifestPath: "release-manifest.json",
        signatureMetadataPath: "signature-metadata.json",
        evidenceOut: "signed-artifact-evidence.json",
      },
      {
        readText: async (path) => (path.includes("signature") ? JSON.stringify(metadata) : manifestText),
        writeText: async () => {
          writes++;
        },
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("signature_metadata_hash_mismatch:web");
    expect(report.blockers).toContain("signature_metadata_hash_mismatch:release_manifest");
    expect(writes).toBe(0);
  });

  it("generates public verification instructions from complete signed artifact evidence", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-verification-bundle-"));
    const evidencePath = join(tempDir, "signed-artifact-evidence.json");
    const instructionsOut = join(tempDir, "VERIFY_PHASE21_RELEASE.md");
    const reportOut = join(tempDir, "verification-bundle-report.json");
    const targets: Phase21SignedArtifactTarget[] = [
      "android",
      "ios",
      "windows",
      "macos",
      "linux",
      "web",
      "release_manifest",
      "canon_package",
    ];
    const evidence = {
      artifacts: targets.map((target, index) => ({
        target,
        artifactSha256: `sha256:${String(index + 1).repeat(64)}`,
        signaturePath: `release/signatures/frontierbattle-${target}.sig`,
        publicVerificationHash: `sha256:${String(index + 2).repeat(64)}`,
        managedSigningKeyReference: `${target.toUpperCase()}_SIGNING_KEY`.replace(/[^A-Z0-9_]/g, "_"),
        signingLogRedacted: true,
        manualApprovalRecorded: true,
        rawSigningMaterialPresent: false,
      })),
      releaseEvidenceArtifacts: [
        {
          artifactId: "phase19-local-security-evidence-20260606",
          artifactKind: "phase19_local_security_evidence",
          artifactPath: PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
          sha256: `sha256:${"a".repeat(64)}`,
          authority: "release_evidence_not_release_approval",
        },
      ],
      releaseManifestSignaturePresent: true,
      canonPackageSignaturePresent: true,
      signingSecretsManaged: true,
      productionSigningEnvironmentProtected: true,
      verificationInstructionsPublished: false,
    };

    try {
      await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, "utf8");
      const report = await runPhase21PublicVerificationBundleCli(
        [
          "--evidence",
          evidencePath,
          "--instructions-out",
          instructionsOut,
          "--out",
          reportOut,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const instructions = await readFile(instructionsOut, "utf8");
      const persisted = await readFile(reportOut, "utf8");

      expect(isPhase21PublicVerificationBundleCanonicalAuthority()).toBe(false);
      expect(report).toMatchObject({
        schemaVersion: "phase21.public_verification_bundle.v1",
        authority: "non_canonical_public_verification_bundle_generator",
        canonicalAuthority: false,
        status: "ready_for_publication",
        artifactCount: targets.length,
        releaseEvidenceArtifactCount: 1,
      });
      expect(report.checks).toEqual([
        "signed_artifact_evidence_loaded",
        "signed_artifact_evidence_valid_for_public_instructions",
        "release_evidence_artifacts_bound_to_public_verification",
        "public_verification_instructions_written",
      ]);
      expect(report.blockers).toEqual([]);
      expect(report.instructionsSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(report.evidenceSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(instructions).toContain("FrontierBattle Phase 21 Release Verification");
      expect(instructions).toContain("Artifact SHA-256");
      expect(instructions).toContain("Required Release Evidence");
      expect(instructions).toContain("phase19_local_security_evidence");
      expect(instructions).toContain("release approval requires the external signoffs");
      expect(persisted).toContain("phase21.public_verification_bundle.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks public verification bundle generation before reads when outputs are missing", async () => {
    let reads = 0;
    const report = await buildPhase21PublicVerificationBundleReport(
      {},
      {
        readText: async () => {
          reads++;
          throw new Error("should not read evidence");
        },
        writeText: async () => undefined,
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual(["evidence_path_missing", "instructions_output_missing", "report_output_missing"]);
    expect(report.artifactCount).toBe(0);
    expect(reads).toBe(0);
  });

  it("blocks Godot platform promotion evidence before reads when required reports are missing", async () => {
    let reads = 0;
    const report = await buildPhase21GodotPlatformPromotionEvidenceReport(
      {},
      {
        readText: async () => {
          reads++;
          throw new Error("should not read inputs");
        },
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "godot_export_report_path_missing",
      "release_manifest_path_missing",
      "signed_artifact_evidence_path_missing",
      "verification_bundle_report_path_missing",
    ]);
    expect(report.canonicalAuthority).toBe(false);
    expect(reads).toBe(0);
  });

  it("proves Godot platform promotion evidence across export, manifest, signatures, and verification bundle", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-platform-promotion-"));
    const godotExportReportPath = join(tempDir, "godot-export.json");
    const godotWebSmokeReportPath = join(tempDir, "godot-web-smoke.json");
    const godotWebBrowserSmokeReportPath = join(tempDir, "godot-web-browser-smoke.json");
    const settlementPackagePath = join(tempDir, "settlement-package.json");
    const manifestOut = join(tempDir, "release-manifest.json");
    const signatureMetadataPath = join(tempDir, "signature-metadata.json");
    const signedEvidenceOut = join(tempDir, "signed-artifact-evidence.json");
    const verificationInstructionsOut = join(tempDir, "VERIFY.md");
    const verificationReportOut = join(tempDir, "verification-bundle.json");
    const promotionReportOut = join(tempDir, "platform-promotion.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const platformTargets: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
    const signedTargets: Phase21SignedArtifactTarget[] = [...platformTargets, "release_manifest", "canon_package"];

    try {
      await writeFile(godotExportReportPath, JSON.stringify(buildPhase21GodotExportReportFixture(platformTargets)), "utf8");
      await writeFile(godotWebSmokeReportPath, JSON.stringify(buildPhase21GodotWebSmokeReportFixture()), "utf8");
      await writeFile(godotWebBrowserSmokeReportPath, JSON.stringify(buildPhase21GodotWebBrowserSmokeReportFixture()), "utf8");
      await writeFile(settlementPackagePath, JSON.stringify(settlementPackage), "utf8");
      await runPhase21ReleaseManifestFromGodotExportCli(
        [
          "--godot-export-report",
          godotExportReportPath,
          "--godot-web-smoke-report",
          godotWebSmokeReportPath,
          "--settlement-package",
          settlementPackagePath,
          "--security-evidence-package",
          PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
          "--release-id",
          "frontierbattle-platform-promotion",
          "--version",
          "0.0.0-phase21",
          "--channel",
          "release-candidate",
          "--build-ref",
          "a440e39",
          "--chain-id",
          String(settlementPackage.chainId),
          "--settlement-registry",
          settlementPackage.settlementRegistryAddress,
          "--title-registry",
          settlementPackage.titleRegistryAddress as string,
          ...platformTargets.flatMap((target) => ["--signed-target", target]),
          "--manifest-out",
          manifestOut,
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const manifestText = await readFile(manifestOut, "utf8");
      const releaseManifestHash = `sha256:${generateHash(manifestText)}`;
      const manifest = JSON.parse(manifestText) as Phase21ReleaseExportManifest;
      const signatureMetadata = {
        artifacts: signedTargets.map((target, index) => ({
          target,
          artifactSha256:
            target === "release_manifest"
              ? releaseManifestHash
              : target === "canon_package"
                ? `sha256:${"8".repeat(64)}`
                : manifest.artifacts.find((artifact) => artifact.target === target)?.sha256,
          signaturePath: `release/signatures/frontierbattle-${target}.sig`,
          publicVerificationHash: `sha256:${String(index + 2).repeat(64)}`,
          managedSigningKeyReference: `${target.toUpperCase()}_SIGNING_KEY`.replace(/[^A-Z0-9_]/g, "_"),
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        })),
        releaseManifestSignaturePresent: true,
        canonPackageSignaturePresent: true,
        signingSecretsManaged: true,
        productionSigningEnvironmentProtected: true,
        verificationInstructionsPublished: true,
      };
      await writeFile(signatureMetadataPath, JSON.stringify(signatureMetadata), "utf8");
      await runPhase21SignedArtifactEvidenceFromManifestCli(
        [
          "--release-manifest",
          manifestOut,
          "--signature-metadata",
          signatureMetadataPath,
          "--evidence-out",
          signedEvidenceOut,
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      await runPhase21PublicVerificationBundleCli(
        [
          "--evidence",
          signedEvidenceOut,
          "--instructions-out",
          verificationInstructionsOut,
          "--out",
          verificationReportOut,
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );

      const report = await runPhase21GodotPlatformPromotionEvidenceCli(
        [
          "--godot-export-report",
          godotExportReportPath,
          "--godot-web-smoke-report",
          godotWebSmokeReportPath,
          "--godot-web-browser-smoke-report",
          godotWebBrowserSmokeReportPath,
          "--release-manifest",
          manifestOut,
          "--signed-artifact-evidence",
          signedEvidenceOut,
          "--verification-bundle-report",
          verificationReportOut,
          "--out",
          promotionReportOut,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = await readFile(promotionReportOut, "utf8");

      expect(report.status).toBe("ready_for_platform_review");
      expect(report.artifactCount).toBe(6);
      expect(report.signedArtifactCount).toBe(8);
      expect(report.blockers).toEqual([]);
      expect(report.checks).toContain("release_manifest_bound_to_godot_export_artifacts");
      expect(report.checks).toContain("release_manifest_ready_for_platform_promotion");
      expect(report.checks).toContain("godot_production_runtime_dependencies_required_set_bound");
      expect(report.checks).toContain("godot_web_browser_smoke_bound");
      expect(report.checks).toContain("signed_artifact_evidence_ready_for_review");
      expect(report.checks).toContain("verification_bundle_bound_to_signed_evidence");
      expect(report.checks).toContain("release_evidence_artifacts_bound_to_public_verification");
      expect(report.verificationInstructionsSha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(persisted).toContain("phase21.godot_platform_promotion_evidence.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Godot platform promotion evidence when signed artifact hashes drift from the manifest", async () => {
    const godotExport = buildPhase21GodotExportReportFixture(["android", "ios", "windows", "macos", "linux", "web"]);
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const manifest = buildPhase21ReleaseExportManifest({
      releaseId: "frontierbattle-platform-promotion-drift",
      version: "0.0.0-phase21",
      channel: "release-candidate",
      buildRef: "a440e39",
      generatedAtIso: new Date(0).toISOString(),
      chainId: settlementPackage.chainId,
      contractAddresses: { settlementRegistry: settlementPackage.settlementRegistryAddress },
      artifacts: godotExport.artifacts.map((artifact) => ({
        target: artifact.target,
        artifactPath: artifact.artifactPath,
        sha256: artifact.sha256,
        sizeBytes: artifact.sizeBytes,
        signed: true,
      })),
      settlementPackage,
    });
    const evidence = {
      artifacts: [
        ...manifest.artifacts.map((artifact, index) => ({
          target: artifact.target,
          artifactSha256: artifact.target === "web" ? `sha256:${"f".repeat(64)}` : artifact.sha256,
          signaturePath: `release/signatures/frontierbattle-${artifact.target}.sig`,
          publicVerificationHash: `sha256:${String(index + 2).repeat(64)}`,
          managedSigningKeyReference: `${artifact.target.toUpperCase()}_SIGNING_KEY`,
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        })),
        {
          target: "release_manifest",
          artifactSha256: `sha256:${"8".repeat(64)}`,
          signaturePath: "release/signatures/frontierbattle-release_manifest.sig",
          publicVerificationHash: `sha256:${"9".repeat(64)}`,
          managedSigningKeyReference: "RELEASE_MANIFEST_SIGNING_KEY",
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        },
        {
          target: "canon_package",
          artifactSha256: `sha256:${"7".repeat(64)}`,
          signaturePath: "release/signatures/frontierbattle-canon_package.sig",
          publicVerificationHash: `sha256:${"6".repeat(64)}`,
          managedSigningKeyReference: "CANON_PACKAGE_SIGNING_KEY",
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        },
      ],
      releaseManifestSignaturePresent: true,
      canonPackageSignaturePresent: true,
      signingSecretsManaged: true,
      productionSigningEnvironmentProtected: true,
      verificationInstructionsPublished: true,
    };
    const evidenceText = JSON.stringify(evidence);
    const verificationBundle = {
      schemaVersion: "phase21.public_verification_bundle.v1",
      authority: "non_canonical_public_verification_bundle_generator",
      canonicalAuthority: false,
      status: "ready_for_publication",
      artifactCount: evidence.artifacts.length,
      releaseEvidenceArtifactCount: 0,
      evidenceSha256: `sha256:${generateHash(evidenceText)}`,
      instructionsSha256: `sha256:${"5".repeat(64)}`,
      checks: [],
      blockers: [],
      warnings: [],
      artifacts: evidence.artifacts,
      releaseEvidenceArtifacts: [],
    };

    const report = await buildPhase21GodotPlatformPromotionEvidenceReport(
      {
        godotExportReportPath: "godot-export.json",
        godotWebSmokeReportPath: "web-smoke.json",
        releaseManifestPath: "release-manifest.json",
        signedArtifactEvidencePath: "signed-evidence.json",
        verificationBundleReportPath: "verification.json",
      },
      {
        readText: async (path) => {
          if (path.includes("godot-export")) return JSON.stringify(godotExport);
          if (path.includes("web-smoke")) return JSON.stringify(buildPhase21GodotWebSmokeReportFixture());
          if (path.includes("release-manifest")) return JSON.stringify(manifest);
          if (path.includes("signed-evidence")) return evidenceText;
          return JSON.stringify(verificationBundle);
        },
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("signed_artifact_evidence_manifest_hash_mismatch:web");
  });

  it("blocks Godot platform promotion evidence when Phase 19 release evidence is absent from the manifest", async () => {
    const godotExport = buildPhase21GodotExportReportFixture(["android", "ios", "windows", "macos", "linux", "web"]);
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const manifest = buildPhase21ReleaseExportManifest({
      releaseId: "frontierbattle-platform-promotion-security-missing",
      version: "0.0.0-phase21",
      channel: "release-candidate",
      buildRef: "a440e39",
      generatedAtIso: new Date(0).toISOString(),
      chainId: settlementPackage.chainId,
      contractAddresses: { settlementRegistry: settlementPackage.settlementRegistryAddress },
      artifacts: godotExport.artifacts.map((artifact) => ({
        target: artifact.target,
        artifactPath: artifact.artifactPath,
        sha256: artifact.sha256,
        sizeBytes: artifact.sizeBytes,
        signed: true,
      })),
      settlementPackage,
    });
    const evidence = {
      artifacts: [
        ...manifest.artifacts.map((artifact, index) => ({
          target: artifact.target,
          artifactSha256: artifact.sha256,
          signaturePath: `release/signatures/frontierbattle-${artifact.target}.sig`,
          publicVerificationHash: `sha256:${String(index + 2).repeat(64)}`,
          managedSigningKeyReference: `${artifact.target.toUpperCase()}_SIGNING_KEY`,
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        })),
        {
          target: "release_manifest",
          artifactSha256: `sha256:${"8".repeat(64)}`,
          signaturePath: "release/signatures/frontierbattle-release_manifest.sig",
          publicVerificationHash: `sha256:${"9".repeat(64)}`,
          managedSigningKeyReference: "RELEASE_MANIFEST_SIGNING_KEY",
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        },
        {
          target: "canon_package",
          artifactSha256: `sha256:${"7".repeat(64)}`,
          signaturePath: "release/signatures/frontierbattle-canon_package.sig",
          publicVerificationHash: `sha256:${"6".repeat(64)}`,
          managedSigningKeyReference: "CANON_PACKAGE_SIGNING_KEY",
          signingLogRedacted: true,
          manualApprovalRecorded: true,
          rawSigningMaterialPresent: false,
        },
      ],
      releaseManifestSignaturePresent: true,
      canonPackageSignaturePresent: true,
      signingSecretsManaged: true,
      productionSigningEnvironmentProtected: true,
      verificationInstructionsPublished: true,
    };
    const evidenceText = JSON.stringify(evidence);
    const verificationBundle = {
      schemaVersion: "phase21.public_verification_bundle.v1",
      authority: "non_canonical_public_verification_bundle_generator",
      canonicalAuthority: false,
      status: "ready_for_publication",
      artifactCount: evidence.artifacts.length,
      releaseEvidenceArtifactCount: 0,
      evidenceSha256: `sha256:${generateHash(evidenceText)}`,
      instructionsSha256: `sha256:${"5".repeat(64)}`,
      checks: [],
      blockers: [],
      warnings: [],
      artifacts: evidence.artifacts,
      releaseEvidenceArtifacts: [],
    };

    const report = await buildPhase21GodotPlatformPromotionEvidenceReport(
      {
        godotExportReportPath: "godot-export.json",
        godotWebSmokeReportPath: "web-smoke.json",
        releaseManifestPath: "release-manifest.json",
        signedArtifactEvidencePath: "signed-evidence.json",
        verificationBundleReportPath: "verification.json",
      },
      {
        readText: async (path) => {
          if (path.includes("godot-export")) return JSON.stringify(godotExport);
          if (path.includes("web-smoke")) return JSON.stringify(buildPhase21GodotWebSmokeReportFixture());
          if (path.includes("release-manifest")) return JSON.stringify(manifest);
          if (path.includes("signed-evidence")) return evidenceText;
          return JSON.stringify(verificationBundle);
        },
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("release_manifest_phase19_security_evidence_missing");
    expect(report.blockers).toContain("release_manifest_phase19_security_evidence_check_missing");
    expect(report.canonicalAuthority).toBe(false);
  });

  it("blocks Godot promotion pipeline before reads when required inputs are missing", async () => {
    let reads = 0;
    const report = await buildPhase21GodotPromotionPipelineReport(
      { signedTargets: [] },
      {
        readText: async () => {
          reads++;
          throw new Error("should not read inputs");
        },
        writeText: async () => {
          throw new Error("should not write outputs");
        },
      },
    );

    expect(report.status).toBe("blocked");
    expect(report.stage).toBe("preflight");
    expect(report.blockers).toContain("godot_export_report_path_missing");
    expect(report.blockers).toContain("security_evidence_package_path_missing");
    expect(report.blockers).toContain("signature_metadata_path_missing");
    expect(report.blockers).toContain("platform_promotion_report_output_missing");
    expect(reads).toBe(0);
  });

  it("runs the Godot promotion pipeline through manifest, signature evidence, validation, verification, and promotion reports", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "frontier-godot-promotion-pipeline-"));
    const godotExportReportPath = join(tempDir, "godot-export.json");
    const godotWebSmokeReportPath = join(tempDir, "godot-web-smoke.json");
    const godotWebBrowserSmokeOut = join(tempDir, "godot-web-browser-smoke.json");
    const settlementPackagePath = join(tempDir, "settlement-package.json");
    const signatureMetadataPath = join(tempDir, "signature-metadata.json");
    const manifestOut = join(tempDir, "release-manifest.json");
    const signedEvidenceOut = join(tempDir, "signed-artifact-evidence.json");
    const verificationInstructionsOut = join(tempDir, "VERIFY.md");
    const verificationReportOut = join(tempDir, "verification-bundle.json");
    const promotionReportOut = join(tempDir, "platform-promotion.json");
    const pipelineReportOut = join(tempDir, "promotion-pipeline.json");
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const platformTargets: Phase21ReleaseExportTarget[] = ["android", "ios", "windows", "macos", "linux", "web"];
    const godotExport = {
      ...buildPhase21GodotExportReportFixture(platformTargets),
      webBundleStaticSmoke: [{ indexHtmlPath: join(tempDir, "build", "exports", "web", "index.html"), blockers: [] }],
    };
    const securityEvidenceReport = evaluatePhase19LocalSecurityEvidencePackage(
      parsePhase19LocalSecurityEvidencePackage(readFileSync(PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH, "utf8")),
      PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
    );
    const manifestPreview = buildPhase21ReleaseExportManifest({
      releaseId: "frontierbattle-promotion-pipeline",
      version: "0.0.0-phase21",
      channel: "release-candidate",
      buildRef: "ef8c49e",
      generatedAtIso: new Date(0).toISOString(),
      chainId: settlementPackage.chainId,
      contractAddresses: {
        settlementRegistry: settlementPackage.settlementRegistryAddress,
        titleRegistry: settlementPackage.titleRegistryAddress,
      },
      artifacts: godotExport.artifacts.map((artifact) => ({
        target: artifact.target,
        artifactPath: artifact.artifactPath,
        sha256: artifact.sha256,
        sizeBytes: artifact.sizeBytes,
        signed: true,
      })),
      settlementPackage,
      releaseEvidenceArtifacts: [
        {
          artifactId: securityEvidenceReport.packageId as string,
          artifactKind: "phase19_local_security_evidence",
          artifactPath: PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
          sha256: securityEvidenceReport.packageHash as string,
          authority: "release_evidence_not_release_approval",
        },
      ],
    });
    const manifestPreviewText = `${JSON.stringify(manifestPreview, null, 2)}\n`;
    const releaseManifestHash = `sha256:${generateHash(manifestPreviewText)}`;
    const signedTargets: Phase21SignedArtifactTarget[] = [...platformTargets, "release_manifest", "canon_package"];
    const signatureMetadata = {
      artifacts: signedTargets.map((target, index) => ({
        target,
        artifactSha256:
          target === "release_manifest"
            ? releaseManifestHash
            : target === "canon_package"
              ? `sha256:${"8".repeat(64)}`
              : manifestPreview.artifacts.find((artifact) => artifact.target === target)?.sha256,
        signaturePath: `release/signatures/frontierbattle-${target}.sig`,
        publicVerificationHash: `sha256:${String(index + 2).repeat(64)}`,
        managedSigningKeyReference: `${target.toUpperCase()}_SIGNING_KEY`.replace(/[^A-Z0-9_]/g, "_"),
        signingLogRedacted: true,
        manualApprovalRecorded: true,
        rawSigningMaterialPresent: false,
      })),
      releaseManifestSignaturePresent: true,
      canonPackageSignaturePresent: true,
      signingSecretsManaged: true,
      productionSigningEnvironmentProtected: true,
      verificationInstructionsPublished: true,
    };

    try {
      await writeFile(godotExportReportPath, JSON.stringify(godotExport), "utf8");
      await writeFile(godotWebSmokeReportPath, JSON.stringify(buildPhase21GodotWebSmokeReportFixture()), "utf8");
      await writeFile(settlementPackagePath, JSON.stringify(settlementPackage), "utf8");
      await writeFile(signatureMetadataPath, JSON.stringify(signatureMetadata), "utf8");

      const report = await runPhase21GodotPromotionPipelineCli(
        [
          "--godot-export-report",
          godotExportReportPath,
          "--godot-web-smoke-report",
          godotWebSmokeReportPath,
          "--godot-web-browser-executable",
          "C:/Program Files/Google/Chrome/Application/chrome.exe",
          "--godot-web-browser-smoke-out",
          godotWebBrowserSmokeOut,
          "--settlement-package",
          settlementPackagePath,
          "--security-evidence-package",
          PHASE19_LOCAL_SECURITY_EVIDENCE_PACKAGE_PATH,
          "--signature-metadata",
          signatureMetadataPath,
          "--release-id",
          "frontierbattle-promotion-pipeline",
          "--version",
          "0.0.0-phase21",
          "--channel",
          "release-candidate",
          "--build-ref",
          "ef8c49e",
          "--chain-id",
          String(settlementPackage.chainId),
          "--settlement-registry",
          settlementPackage.settlementRegistryAddress,
          "--title-registry",
          settlementPackage.titleRegistryAddress as string,
          ...platformTargets.flatMap((target) => ["--signed-target", target]),
          "--manifest-out",
          manifestOut,
          "--signed-artifact-evidence-out",
          signedEvidenceOut,
          "--verification-instructions-out",
          verificationInstructionsOut,
          "--verification-bundle-report-out",
          verificationReportOut,
          "--platform-promotion-report-out",
          promotionReportOut,
          "--out",
          pipelineReportOut,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          startServer: async () => ({
            url: "http://127.0.0.1:49221",
            close: async () => undefined,
          }),
          runBrowserSmoke: async (input) => ({
            url: input.url,
            statusCode: 200,
            title: "FrontierBattle",
            readyState: "complete",
            scriptCount: 1,
            canvasCount: 1,
            bodyTextLength: 14,
            consoleErrors: [],
            pageErrors: [],
          }),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = await readFile(pipelineReportOut, "utf8");
      const browserSmoke = JSON.parse(await readFile(godotWebBrowserSmokeOut, "utf8")) as { status: string };

      expect(report.status).toBe("ready_for_platform_review");
      expect(report.stage).toBe("platform_promotion");
      expect(report.blockers).toEqual([]);
      expect(report.checks).toContain("release_manifest_stage_executed");
      expect(report.checks).toContain("signed_artifacts_stage_executed");
      expect(report.checks).toContain("signed_artifact_validation_stage_executed");
      expect(report.checks).toContain("verification_bundle_stage_executed");
      expect(report.checks).toContain("web_browser_smoke_stage_executed");
      expect(report.checks).toContain("web_browser_smoke_report_written");
      expect(report.checks).toContain("platform_promotion_stage_executed");
      expect(report.checks).toContain("godot_promotion_pipeline_ready_for_platform_review");
      expect(report.manifest?.status).toBe("ready_for_signature");
      expect(report.manifest?.checks).toContain("phase19_security_evidence_package_validated_for_release_manifest");
      expect(report.signedArtifacts?.status).toBe("ready_for_signature_review");
      expect(report.signedArtifactValidation?.status).toBe("ready_for_signature_review");
      expect(report.signedArtifactValidation?.checks).toContain("signed_artifact_evidence_bound_to_release_manifest");
      expect(report.verificationBundle?.status).toBe("ready_for_publication");
      expect(report.verificationBundle?.releaseEvidenceArtifactCount).toBe(1);
      expect(report.webBrowserSmoke?.status).toBe("passed");
      expect(report.platformPromotion?.status).toBe("ready_for_platform_review");
      expect(report.platformPromotion?.checks).toContain("release_manifest_ready_for_platform_promotion");
      expect(report.platformPromotion?.checks).toContain("godot_production_runtime_dependencies_required_set_bound");
      expect(report.platformPromotion?.checks).toContain("godot_web_browser_smoke_bound");
      expect(browserSmoke.status).toBe("passed");
      const promotion = JSON.parse(await readFile(promotionReportOut, "utf8")) as { status: string };
      expect(promotion.status).toBe("ready_for_platform_review");
      expect(persisted).toContain("phase21.godot_promotion_pipeline.v1");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 20 release when required evidence is missing", () => {
    const result = evaluatePhase20ReleaseGates({
      secretScanPassed: true,
      phase19RegressionPassed: true,
      phase20PackagingPassed: true,
      securityGatePassed: false,
      privacyGatePassed: true,
      signedManifestPresent: false,
      criticalFindingsOpen: 1,
    });

    expect(result.passed).toBe(false);
    expect(result.blockers).toContain("security_gate_failed");
    expect(result.blockers).toContain("missing_signed_release_manifest");
    expect(result.blockers).toContain("critical_findings_open");
  });

  it("blocks Phase 20 CI/CD evidence readiness until remote production evidence exists", () => {
    const report = evaluatePhase20CiCdEvidence({
      workflowText: readFileSync(PHASE20_CI_WORKFLOW_PATH, "utf8"),
      remoteRunEvidencePresent: false,
      runnerHardeningPolicyPresent: false,
      managedSecretStoragePresent: false,
      externalScanOrAuditIntegrationPresent: false,
      executedPlatformExportsPresent: false,
      signedArtifactEvidencePresent: false,
      deploymentApprovalPresent: false,
    });

    expect(isPhase20CiCdEvidenceCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase20.cicd_evidence.v1",
      authority: "non_canonical_cicd_evidence_gate",
      status: "blocked",
      canonicalAuthority: false,
      warnings: ["cicd_evidence_gate_is_not_release_approval"],
    });
    expect(report.checks).toEqual(["phase20_workflow_scaffold_contains_required_local_gates"]);
    expect(report.blockers).toEqual([
      "remote_ci_execution_evidence_missing",
      "runner_hardening_policy_missing",
      "managed_secret_storage_missing",
      "external_scan_or_audit_integration_missing",
      "executed_platform_exports_missing",
      "signed_artifact_evidence_missing",
      "deployment_approval_missing",
    ]);
  });

  it("accepts Phase 20 CI/CD evidence only when production approvals are present", () => {
    const report = evaluatePhase20CiCdEvidence({
      workflowText: readFileSync(PHASE20_CI_WORKFLOW_PATH, "utf8"),
      remoteRunEvidencePresent: true,
      runnerHardeningPolicyPresent: true,
      managedSecretStoragePresent: true,
      externalScanOrAuditIntegrationPresent: true,
      executedPlatformExportsPresent: true,
      signedArtifactEvidencePresent: true,
      deploymentApprovalPresent: true,
    });

    expect(report).toMatchObject({
      status: "passed",
      blockers: [],
      canonicalAuthority: false,
    });
    expect(report.checks).toEqual([
      "phase20_workflow_scaffold_contains_required_local_gates",
      "remote_ci_execution_evidence_present",
      "runner_hardening_policy_present",
      "managed_secret_storage_present",
      "external_scan_or_audit_integration_present",
      "executed_platform_exports_present",
      "signed_artifact_evidence_present",
      "deployment_approval_present",
    ]);
  });

  it("validates the Phase 21 external evidence checklist operator artifact", () => {
    const checklist = parsePhase21ExternalEvidenceOperatorChecklist(
      readFileSync(PHASE21_EXTERNAL_EVIDENCE_OPERATOR_CHECKLIST_PATH, "utf8"),
    );
    const report = evaluatePhase21ExternalEvidenceOperatorChecklist(checklist);

    expect(report).toMatchObject({
      schemaVersion: "phase21.external_evidence_operator_checklist_check.v1",
      authority: "non_canonical_external_evidence_operator_checklist_validator",
      canonicalAuthority: false,
      settlementAuthority: false,
      releaseApprovalAuthority: false,
      productionComplete: false,
      status: "passed",
      blockers: [],
      missingSectionIds: [],
      duplicateSectionIds: [],
    });
    expect(report.coveredSectionIds.sort()).toEqual([...PHASE21_REQUIRED_EXTERNAL_EVIDENCE_SECTIONS].sort());
    expect(report.checks).toContain("checklist_sections_validated");
    expect(report.checklistHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    for (const sectionReport of report.sectionReports) {
      expect(sectionReport.blockers).toEqual([]);
      expect(sectionReport.commandCount).toBeGreaterThan(0);
      expect(sectionReport.requiredCredentialCount).toBeGreaterThan(0);
      expect(sectionReport.expectedArtifactCount).toBeGreaterThan(0);
      expect(sectionReport.blockerBehaviorCount).toBeGreaterThan(0);
      expect(sectionReport.sectionHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    }
  });

  it("blocks incomplete or authority-claiming Phase 21 external evidence checklist inputs", () => {
    const checklist = parsePhase21ExternalEvidenceOperatorChecklist(
      readFileSync(PHASE21_EXTERNAL_EVIDENCE_OPERATOR_CHECKLIST_PATH, "utf8"),
    );
    const missingSectionReport = evaluatePhase21ExternalEvidenceOperatorChecklist({
      ...checklist,
      requiredSections: checklist.requiredSections.filter((section) => section.sectionId !== "signed_platform_exports"),
    });
    expect(missingSectionReport.status).toBe("blocked");
    expect(missingSectionReport.blockers).toContain("checklist_missing_required_sections");
    expect(missingSectionReport.missingSectionIds).toContain("signed_platform_exports");

    const unsafeAuthorityReport = evaluatePhase21ExternalEvidenceOperatorChecklist({
      ...checklist,
      releaseApprovalAuthority: true as false,
      productionComplete: true as false,
      globalRules: { ...checklist.globalRules, externalEvidenceCannotBeFabricated: false },
    });
    expect(unsafeAuthorityReport.status).toBe("blocked");
    expect(unsafeAuthorityReport.blockers).toContain("checklist_claims_release_approval_authority");
    expect(unsafeAuthorityReport.blockers).toContain("checklist_claims_production_complete");
    expect(unsafeAuthorityReport.blockers).toContain("global_rule_no_fabricated_evidence_missing");

    const vagueSectionReport = evaluatePhase21ExternalEvidenceOperatorChecklist({
      ...checklist,
      requiredSections: [
        {
          ...checklist.requiredSections[0],
          commands: ["npm run test:managed-secrets"],
          blockerBehavior: ["review later"],
        },
        ...checklist.requiredSections.slice(1),
      ],
    });
    expect(vagueSectionReport.status).toBe("blocked");
    expect(vagueSectionReport.blockers).toContain("checklist_section_blockers_present");
    expect(vagueSectionReport.sectionReports[0].blockers).toContain("section_command_missing_rtk_prefix");
    expect(vagueSectionReport.sectionReports[0].blockers).toContain("section_blocker_behavior_lacks_blocking_rule");
  });

  it("runs the Phase 21 external evidence checklist CLI", async () => {
    const output: string[] = [];
    const report = await runPhase21ExternalEvidenceOperatorChecklistCli(
      ["--checklist", PHASE21_EXTERNAL_EVIDENCE_OPERATOR_CHECKLIST_PATH],
      {
        stdout: (text) => output.push(text),
        stderr: (text) => output.push(text),
      },
    );

    expect(report.status).toBe("passed");
    expect(output.join("")).toContain("phase21.external_evidence_operator_checklist_check.v1");
    expect(output.join("")).toContain("phase21_external_evidence_operator_checklist_20260606");
    expect(output.join("")).toContain("non_canonical_external_evidence_operator_checklist_validator");
  });

  it("blocks Phase 21 production evidence until every external release artifact exists", () => {
    const report = evaluatePhase21ProductionEvidenceReadiness({
      gitRemoteConfigured: false,
      remoteCiRunHistoryPresent: false,
      liveRpcCredentialsPresent: false,
      baseSepoliaDeploymentExecuted: false,
      sourceVerificationCompleted: false,
      deployedDatabaseDryRunCompleted: false,
      hostedServiceDeploymentPresent: false,
      deployedMonitoringAlertingPresent: false,
      productionDrRestoreCompleted: false,
      formalGasReviewCompleted: false,
      governanceTimelockReviewCompleted: false,
      externalAuditCompleted: false,
      signingSecretsManaged: false,
      signedArtifactsProduced: false,
      platformExportsExecuted: false,
      releaseApprovalsPresent: false,
      platformLegalSecurityPrivacyApprovalsPresent: false,
    });

    expect(isPhase21ProductionEvidenceCanonicalAuthority()).toBe(false);
    expect(report).toMatchObject({
      schemaVersion: "phase21.production_evidence.v1",
      authority: "non_canonical_production_evidence_gate",
      status: "blocked",
      canonicalAuthority: false,
      warnings: ["production_evidence_gate_is_not_release_approval"],
      checks: [],
    });
    expect(report.blockers).toEqual([
      "git_remote_configured_missing",
      "remote_ci_run_history_present_missing",
      "live_rpc_credentials_present_missing",
      "base_sepolia_deployment_executed_missing",
      "source_verification_completed_missing",
      "deployed_database_dry_run_completed_missing",
      "hosted_service_deployment_present_missing",
      "deployed_monitoring_alerting_present_missing",
      "production_dr_restore_completed_missing",
      "formal_gas_review_completed_missing",
      "governance_timelock_review_completed_missing",
      "external_audit_completed_missing",
      "signing_secrets_managed_missing",
      "signed_artifacts_produced_missing",
      "platform_exports_executed_missing",
      "release_approvals_present_missing",
      "platform_legal_security_privacy_approvals_present_missing",
    ]);
  });

  it("accepts Phase 21 production evidence only as release-review evidence", () => {
    const report = evaluatePhase21ProductionEvidenceReadiness({
      gitRemoteConfigured: true,
      remoteCiRunHistoryPresent: true,
      liveRpcCredentialsPresent: true,
      baseSepoliaDeploymentExecuted: true,
      sourceVerificationCompleted: true,
      deployedDatabaseDryRunCompleted: true,
      hostedServiceDeploymentPresent: true,
      deployedMonitoringAlertingPresent: true,
      productionDrRestoreCompleted: true,
      formalGasReviewCompleted: true,
      governanceTimelockReviewCompleted: true,
      externalAuditCompleted: true,
      signingSecretsManaged: true,
      signedArtifactsProduced: true,
      platformExportsExecuted: true,
      releaseApprovalsPresent: true,
      platformLegalSecurityPrivacyApprovalsPresent: true,
    });

    expect(report.status).toBe("ready_for_release_review");
    expect(report.blockers).toEqual([]);
    expect(report.canonicalAuthority).toBe(false);
    expect(report.checks).toEqual([
      "git_remote_configured",
      "remote_ci_run_history_present",
      "live_rpc_credentials_present",
      "base_sepolia_deployment_executed",
      "source_verification_completed",
      "deployed_database_dry_run_completed",
      "hosted_service_deployment_present",
      "deployed_monitoring_alerting_present",
      "production_dr_restore_completed",
      "formal_gas_review_completed",
      "governance_timelock_review_completed",
      "external_audit_completed",
      "signing_secrets_managed",
      "signed_artifacts_produced",
      "platform_exports_executed",
      "release_approvals_present",
      "platform_legal_security_privacy_approvals_present",
    ]);
  });

  it("captures Base Sepolia registry deployment addresses for release and verification handoff", async () => {
    const deployment = buildReadyPhase21BaseSepoliaDeployment();
    const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment,
      deploymentBlock: 12_345_678,
      deploymentTransactionHash: "0x" + "f".repeat(64),
      buildRef: "phase21-deploy-sha",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
    });

    expect(artifact).toMatchObject({
      schemaVersion: "phase21.base_sepolia_deployment_artifact.v1",
      authority: "deployment_address_capture_requires_chain_evidence",
      canonicalAuthority: false,
      status: "ready_for_source_verification",
      chainId: 84532,
      network: "base-sepolia",
      releaseManifestContractAddresses: {
        settlementRegistry: deployment.settlementRegistry,
        titleRegistry: deployment.titleRegistry,
      },
      blockers: [],
      checks: [
        "base_sepolia_chain_id_confirmed",
        "registry_addresses_captured",
        "release_manifest_contract_addresses_ready",
        "source_verification_plan_ready",
      ],
    });
    expect(artifact.artifactHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(artifact.sourceVerificationPlan.map((entry) => entry.contractName)).toEqual([
      "UniverseRegistry",
      "DefinitionRegistry",
      "GovernanceProposalRegistry",
      "SettlementRegistry",
      "TitleRegistry",
    ]);
    expect(artifact.sourceVerificationPlan[3]).toMatchObject({
      address: deployment.settlementRegistry,
      constructorArgs: [deployment.governance, deployment.guardian],
      commandArgsRedacted: expect.arrayContaining(["<redacted-etherscan-api-key>"]),
    });
    expect(artifact.sourceVerificationPlan[4].constructorArgs).toEqual([
      deployment.governance,
      deployment.guardian,
      deployment.settlementRegistry,
    ]);
    expect(JSON.stringify(artifact)).not.toContain("ETHERSCAN_API_KEY");
  });

  it("blocks deployment address artifacts until Base Sepolia chain evidence exists", () => {
    const blocked = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment: {
        ...buildReadyPhase21BaseSepoliaDeployment(),
        chainId: 31337,
        titleRegistry: "0x" + "4".repeat(40),
      },
      buildRef: "",
      generatedAtIso: "not-a-date",
    });

    expect(blocked.status).toBe("blocked");
    expect(blocked.blockers).toEqual([
      "base_sepolia_chain_id_required",
      "build_ref_missing",
      "deployment_block_missing",
      "deployment_transaction_hash_missing",
      "generated_at_invalid",
      "registry_addresses_must_be_unique",
    ]);
    expect(blocked.warnings).toContain("deployment_artifact_is_not_chain_finality_or_source_verification_evidence");
  });

  it("runs the Base Sepolia deployment artifact CLI with redacted verification output", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-deployment-artifact-"));
    try {
      const inputPath = join(tempDir, "deployment.json");
      const outputPath = join(tempDir, "artifact.json");
      await writeFile(
        inputPath,
        JSON.stringify({
          deployment: buildReadyPhase21BaseSepoliaDeployment(),
          deploymentBlock: 12_345_678,
          deploymentTransactionHash: "0x" + "e".repeat(64),
        }),
        "utf8",
      );

      const artifact = await runPhase21BaseSepoliaDeploymentArtifactCli(
        [
          "--deployment-json",
          inputPath,
          "--build-ref",
          "phase21-cli-sha",
          "--generated-at",
          "2026-05-31T00:00:00.000Z",
          "--out",
          outputPath,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persisted = await readFile(outputPath, "utf8");

      expect(artifact.status).toBe("ready_for_source_verification");
      expect(persisted).toContain("<redacted-etherscan-api-key>");
      expect(persisted).toContain("\"releaseManifestContractAddresses\"");
      expect(persisted).not.toContain("sk_live");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Base Sepolia deployment broadcast before Forge when RPC or deployer key is missing", async () => {
    let execCalls = 0;
    const report = await buildPhase21BaseSepoliaDeployReport(
      {
        rpcUrl: undefined,
        deployerKey: undefined,
      },
      {
        exec: async () => {
          execCalls++;
          return { exitCode: 0, stdout: "", stderr: "" };
        },
        readText: (path) => readFile(path, "utf8"),
        writeText: (path, text) => writeFile(path, text, "utf8"),
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.base_sepolia_deploy_cli.v1",
      authority: "guarded_base_sepolia_deployment_operator",
      canonicalAuthority: false,
      status: "blocked",
      chainId: 84532,
      blockers: ["base_sepolia_rpc_url_missing", "deployer_credential_missing"],
    });
    expect(report.commandPlan.commandArgsRedacted).toContain("<redacted-url>");
    expect(execCalls).toBe(0);
  });

  it("runs Base Sepolia deployment broadcast plumbing and writes a ready deployment artifact", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-base-sepolia-deploy-"));
    const reportPath = join(tempDir, "deploy-report.json");
    const artifactPath = join(tempDir, "deployment-artifact.json");
    const deployment = buildReadyPhase21BaseSepoliaDeployment();
    const forgeOutput = [
      "Script ran successfully.",
      `deployment: Deployment({ universeRegistry: ${deployment.universeRegistry}, definitionRegistry: ${deployment.definitionRegistry}, governanceProposalRegistry: ${deployment.governanceProposalRegistry}, settlementRegistry: ${deployment.settlementRegistry}, titleRegistry: ${deployment.titleRegistry}, governance: ${deployment.governance}, guardian: ${deployment.guardian}, chainId: 84532 })`,
      "deploymentBlock: 12345678",
      `deploymentTransactionHash: ${"0x" + "f".repeat(64)}`,
      "rpc=https://user:secret@base-sepolia.example/rpc?apikey=secret",
    ].join("\n");
    const execCalls: Array<{ command: string; args: readonly string[]; env: Record<string, string> }> = [];
    try {
      const report = await runPhase21BaseSepoliaDeployCli(
        [
          "--rpc-url",
          "https://user:secret@base-sepolia.example/rpc?apikey=secret",
          "--deployer-key",
          "0x" + "1".repeat(64),
          "--governance",
          deployment.governance,
          "--guardian",
          deployment.guardian,
          "--artifact-out",
          artifactPath,
          "--out",
          reportPath,
          "--build-ref",
          "phase21-base-sepolia-deploy-sha",
          "--generated-at",
          "2026-06-03T00:00:00.000Z",
          "--pretty",
        ],
        {
          exec: async (command, args, options) => {
            execCalls.push({ command, args, env: options.env });
            if (command === "cast" && args[0] === "chain-id") {
              return { exitCode: 0, stdout: "84532\n", stderr: "" };
            }
            return { exitCode: 0, stdout: forgeOutput, stderr: "" };
          },
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persistedReport = await readFile(reportPath, "utf8");
      const persistedArtifact = await readFile(artifactPath, "utf8");

      expect(report.status).toBe("broadcast_executed");
      expect(report.deploymentArtifact?.status).toBe("ready_for_source_verification");
      expect(report.checks).toContain("rpc_chain_id_verified:84532");
      expect(report.checks).toContain("forge_base_sepolia_deployment_broadcast_executed");
      expect(report.checks).toContain("deployment_artifact_written");
      expect(execCalls).toHaveLength(2);
      expect(execCalls[0]?.command).toBe("cast");
      expect(execCalls[0]?.args).toEqual(["chain-id", "--rpc-url", "https://user:secret@base-sepolia.example/rpc?apikey=secret"]);
      expect(execCalls[1]?.command).toBe("forge");
      expect(execCalls[1]?.args).toEqual([
        "script",
        "script/DeployPhase07BaseSepolia.s.sol:DeployPhase07BaseSepolia",
        "--rpc-url",
        "https://user:secret@base-sepolia.example/rpc?apikey=secret",
        "--broadcast",
      ]);
      expect(execCalls[1]?.env[["DEPLOYER", "PRIVATE", "KEY"].join("_")]).toBe("0x" + "1".repeat(64));
      expect(persistedArtifact).toContain("ready_for_source_verification");
      expect(persistedReport).toContain("https://<redacted>@base-sepolia.example/rpc?apikey=<redacted>");
      expect(persistedReport).not.toContain("user:secret");
      expect(persistedReport).not.toContain("1111111111111111111111111111111111111111111111111111111111111111");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("accepts --private-key as deployer credential alias", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-base-sepolia-deploy-keyalias-"));
    const artifactPath = join(tempDir, "deployment-artifact.json");
    const forgeOutput = [
      "Script ran successfully.",
      "deployment: Deployment({ universeRegistry: 0x1bA9Ff8f5d1FaF3D4D2D5a4a8d6f9B123456789ab, definitionRegistry: 0x2bA9Ff8f5d1FaF3D4D2D5a4a8d6f9B123456789ac, governanceProposalRegistry: 0x3bA9Ff8f5d1FaF3D4D2D5a4a8d6f9B123456789ad, settlementRegistry: 0x4bA9Ff8f5d1FaF3D4D2D5a4a8d6f9B123456789ae, governance: 0x5bA9Ff8f5d1FaF3D4D2D5a4a8d6f9B123456789af, guardian: 0x6bA9Ff8f5d1FaF3D4D2D5a4a8d6f9B123456789b0, chainId: 84532 })",
      "deploymentBlock: 987654",
      `deploymentTransactionHash: 0x${"a".repeat(64)}`,
    ].join("\n");

    try {
      const execCalls: Array<{ env: Record<string, string> }> = [];
      const report = await runPhase21BaseSepoliaDeployCli(
        [
          "--rpc-url",
          "https://base-sepolia.example/rpc",
          "--private-key",
          "0x" + "9".repeat(64),
          "--artifact-out",
          artifactPath,
          "--plan-only",
        ],
        {
          exec: async (_command, _args, options) => {
            execCalls.push({ env: options.env });
            return { exitCode: 0, stdout: forgeOutput, stderr: "" };
          },
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );

      expect(report.checks).toContain("base_sepolia_rpc_url_configured");
      expect(report.checks).toContain("deployer_credential_configured");
      expect(report.status).toBe("planned");
      expect(execCalls).toHaveLength(0);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Base Sepolia deployment broadcast on wrong chain IDs with actionable blockers", async () => {
    const report = await buildPhase21BaseSepoliaDeployReport(
      {
        rpcUrl: "https://base-mainnet.g.alchemy.com/v2/test",
        deployerKey: "0x" + "1".repeat(64),
      },
      {
        exec: async (command, args) => {
          if (command === "cast" && args[0] === "chain-id") return { exitCode: 0, stdout: "8453\n", stderr: "" };
          throw new Error(`unexpected command ${command} ${args.join(" ")}`);
        },
        readText: (path) => readFile(path, "utf8"),
        writeText: (path, text) => writeFile(path, text, "utf8"),
      },
    );

    expect(report).toMatchObject({
      schemaVersion: "phase21.base_sepolia_deploy_cli.v1",
      authority: "guarded_base_sepolia_deployment_operator",
      canonicalAuthority: false,
      status: "failed",
      chainId: 84532,
    });
    expect(report.blockers).toContain("rpc_chain_id_not_base_sepolia:8453");
    expect(report.blockers).not.toContain("forge_deployment_failed:1");
  });

  it("captures Base Sepolia deployment block and transaction hash from Foundry broadcast output", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-base-sepolia-broadcast-evidence-"));
    const reportPath = join(tempDir, "deploy-report.json");
    const artifactPath = join(tempDir, "deployment-artifact.json");
    const broadcastPath = join(tempDir, "run-latest.json");
    const deployment = buildReadyPhase21BaseSepoliaDeployment();
    const deploymentTxHash = "0x" + "a".repeat(64);
    try {
      await writeFile(
        broadcastPath,
        JSON.stringify({
          receipts: [
            {
              blockNumber: "0xbc614e",
              transactionHash: deploymentTxHash,
            },
          ],
        }),
        "utf8",
      );
      const forgeOutput = [
        "Script ran successfully.",
        `deployment: Deployment({ universeRegistry: ${deployment.universeRegistry}, definitionRegistry: ${deployment.definitionRegistry}, governanceProposalRegistry: ${deployment.governanceProposalRegistry}, settlementRegistry: ${deployment.settlementRegistry}, titleRegistry: ${deployment.titleRegistry}, governance: ${deployment.governance}, guardian: ${deployment.guardian}, chainId: 84532 })`,
        `Transactions saved to: ${broadcastPath}`,
      ].join("\n");

      const report = await runPhase21BaseSepoliaDeployCli(
        [
          "--rpc-url",
          "https://base-sepolia.example/rpc",
          "--deployer-key",
          "0x" + "2".repeat(64),
          "--artifact-out",
          artifactPath,
          "--out",
          reportPath,
          "--pretty",
        ],
        {
          exec: async (command, args) => {
            if (command === "cast" && args[0] === "chain-id") return { exitCode: 0, stdout: "84532\n", stderr: "" };
            if (command === "forge") return { exitCode: 0, stdout: forgeOutput, stderr: "" };
            throw new Error(`unexpected command ${command} ${args.join(" ")}`);
          },
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const persistedArtifact = await readFile(artifactPath, "utf8");

      expect(report.status).toBe("broadcast_executed");
      expect(report.checks).toContain("deployment_block_captured");
      expect(report.checks).toContain("deployment_transaction_hash_captured");
      expect(report.deploymentArtifact?.deploymentBlock).toBe(12_345_678);
      expect(report.deploymentArtifact?.deploymentTransactionHash).toBe(deploymentTxHash);
      expect(persistedArtifact).toContain("\"status\": \"ready_for_source_verification\"");
      expect(persistedArtifact).toContain("\"deploymentBlock\": 12345678");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("checks Base Sepolia post-deploy bytecode and authority wiring through JSON-RPC", async () => {
    const deployment = buildReadyPhase21BaseSepoliaDeployment();
    const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment,
      deploymentBlock: 12_345_678,
      deploymentTransactionHash: "0x" + "d".repeat(64),
      buildRef: "phase21-post-deploy-sha",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
    });
    const calls: string[][] = [];
    const report = await buildPhase21BaseSepoliaPostDeployReport(artifact, {
      rpcUrl: "https://user:secret@example.invalid/base-sepolia?apikey=secret",
      exec: async (command, args) => {
        expect(command).toBe("cast");
        calls.push([...args]);
        if (args[0] === "chain-id") return { stdout: "84532\n", stderr: "" };
        if (args[0] === "code") return { stdout: "0x60016000\n", stderr: "" };
        if (args[0] === "call" && args[2] === "governance()(address)") {
          return { stdout: `${abiAddress(deployment.governance)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "guardian()(address)") {
          return { stdout: `${abiAddress(deployment.guardian)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "paused()(bool)") {
          return { stdout: `${abiUint(0)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "settlementOperator()(address)") {
          return { stdout: `${abiAddress(deployment.settlementRegistry)}\n`, stderr: "" };
        }
        throw new Error(`unexpected cast args ${args.join(" ")}`);
      },
    });

    expect(report).toMatchObject({
      schemaVersion: "phase21.base_sepolia_post_deploy_check.v1",
      authority: "non_canonical_chain_post_deploy_observation",
      canonicalAuthority: false,
      status: "passed",
      chainId: 84532,
      observedChainId: 84532,
      deploymentArtifactHash: artifact.artifactHash,
      releaseManifestContractAddresses: artifact.releaseManifestContractAddresses,
      blockers: [],
      failures: [],
      checks: [
        "base_sepolia_chain_id_observed",
        "registry_bytecode_present",
        "registry_governance_matches_artifact",
        "registry_guardian_matches_artifact",
        "registries_unpaused",
        "title_registry_settlement_operator_matches_settlement_registry",
      ],
    });
    expect(report.observations).toHaveLength(5);
    expect(report.observations.find((entry) => entry.contractName === "TitleRegistry")).toMatchObject({
      settlementOperator: deployment.settlementRegistry,
    });
    expect(report.commandPlan[0]).toMatchObject({ label: "chain-id", command: "cast" });
    expect(JSON.stringify(report.commandPlan)).not.toContain("secret");
    expect(calls.some((args) => args.includes("settlementOperator()(address)"))).toBe(true);
  });

  it("blocks Base Sepolia post-deploy checks before RPC execution when evidence is missing", async () => {
    const blockedArtifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment: {
        ...buildReadyPhase21BaseSepoliaDeployment(),
        chainId: 31337,
      },
      buildRef: "phase21-blocked",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
    });
    let execCount = 0;
    const report = await buildPhase21BaseSepoliaPostDeployReport(blockedArtifact, {
      exec: async () => {
        execCount++;
        return { stdout: "", stderr: "" };
      },
    });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "base_sepolia_chain_id_required",
      "deployment_artifact_not_ready",
      "deployment_block_missing",
      "deployment_transaction_hash_missing",
      "rpc_url_missing",
    ]);
    expect(report.observations).toEqual([]);
    expect(execCount).toBe(0);
  });

  it("reports failed Base Sepolia post-deploy wiring mismatches without claiming source verification", async () => {
    const deployment = buildReadyPhase21BaseSepoliaDeployment();
    const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment,
      deploymentBlock: 12_345_678,
      deploymentTransactionHash: "0x" + "c".repeat(64),
      buildRef: "phase21-post-deploy-fail-sha",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
    });
    const report = await buildPhase21BaseSepoliaPostDeployReport(artifact, {
      rpcUrl: "https://example.invalid/base-sepolia",
      exec: async (_command, args) => {
        if (args[0] === "chain-id") return { stdout: "84532\n", stderr: "" };
        if (args[0] === "code") return { stdout: args[1] === deployment.definitionRegistry ? "0x\n" : "0x60016000\n", stderr: "" };
        if (args[0] === "call" && args[2] === "governance()(address)") {
          return { stdout: `${abiAddress(deployment.governance)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "guardian()(address)") {
          return { stdout: `${abiAddress(deployment.guardian)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "paused()(bool)") {
          return { stdout: `${abiUint(0)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "settlementOperator()(address)") {
          return { stdout: `${abiAddress("0x" + "8".repeat(40))}\n`, stderr: "" };
        }
        throw new Error(`unexpected cast args ${args.join(" ")}`);
      },
    });

    expect(report.status).toBe("failed");
    expect(report.failures).toEqual([
      "DefinitionRegistry:bytecode_missing",
      "TitleRegistry:settlement_operator_mismatch",
    ]);
    expect(report.checks).toEqual([]);
    expect(report.warnings).toContain("post_deploy_check_is_not_source_verification_audit_or_finality_evidence");
  });

  it("runs the Base Sepolia post-deploy check CLI with redacted RPC output", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-post-deploy-check-"));
    try {
      const deployment = buildReadyPhase21BaseSepoliaDeployment();
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment,
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "b".repeat(64),
        buildRef: "phase21-post-deploy-cli-sha",
        generatedAtIso: "2026-05-31T00:00:00.000Z",
      });
      const artifactPath = join(tempDir, "artifact.json");
      const reportPath = join(tempDir, "post-deploy.json");
      await writeFile(artifactPath, JSON.stringify(artifact), "utf8");

      const report = await runPhase21BaseSepoliaPostDeployCheckCli(
        ["--deployment-artifact", artifactPath, "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: { BASE_SEPOLIA_RPC_URL: "https://user:secret@example.invalid/rpc?apikey=secret" },
          exec: async (_command, args) => {
            if (args[0] === "chain-id") return { stdout: "84532\n", stderr: "" };
            if (args[0] === "code") return { stdout: "0x60016000\n", stderr: "" };
            if (args[0] === "call" && args[2] === "governance()(address)") {
              return { stdout: `${abiAddress(deployment.governance)}\n`, stderr: "" };
            }
            if (args[0] === "call" && args[2] === "guardian()(address)") {
              return { stdout: `${abiAddress(deployment.guardian)}\n`, stderr: "" };
            }
            if (args[0] === "call" && args[2] === "paused()(bool)") {
              return { stdout: `${abiUint(0)}\n`, stderr: "" };
            }
            if (args[0] === "call" && args[2] === "settlementOperator()(address)") {
              return { stdout: `${abiAddress(deployment.settlementRegistry)}\n`, stderr: "" };
            }
            throw new Error(`unexpected cast args ${args.join(" ")}`);
          },
        },
      );
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("passed");
      expect(persisted).toContain("\"schemaVersion\": \"phase21.base_sepolia_post_deploy_check.v1\"");
      expect(persisted).toContain("<redacted>");
      expect(persisted).not.toContain("secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs Base Sepolia source verification commands with encoded constructor args and redaction", async () => {
    const deployment = buildReadyPhase21BaseSepoliaDeployment();
    const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment,
      deploymentBlock: 12_345_678,
      deploymentTransactionHash: "0x" + "a".repeat(64),
      buildRef: "phase21-source-verify-sha",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
    });
    const calls: string[][] = [];
    const report = await buildPhase21BaseSepoliaSourceVerificationReport(artifact, {
      apiKey: "basescan-secret",
      exec: async (command, args) => {
        expect(command).toBe("forge");
        calls.push([...args]);
        return { stdout: `Pass - Verified ${args[1]}\n`, stderr: "" };
      },
    });

    expect(report).toMatchObject({
      schemaVersion: "phase21.base_sepolia_source_verification.v1",
      authority: "external_explorer_source_verification",
      canonicalAuthority: false,
      status: "verified",
      chainId: 84532,
      deploymentArtifactHash: artifact.artifactHash,
      verifiedContractCount: 5,
      plannedContractCount: 5,
      blockers: [],
      failures: [],
    });
    expect(report.results).toHaveLength(5);
    expect(report.results[0]).toMatchObject({
      contractName: "UniverseRegistry",
      executed: true,
      status: "verified",
      constructorArgsEncoded: `${abiAddress(deployment.governance)}${abiAddress(deployment.guardian).slice(2)}`,
    });
    expect(report.results[4]).toMatchObject({
      contractName: "TitleRegistry",
      constructorArgsEncoded: `${abiAddress(deployment.governance)}${abiAddress(deployment.guardian).slice(2)}${abiAddress(deployment.settlementRegistry).slice(2)}`,
    });
    expect(calls).toHaveLength(5);
    expect(calls[0]).toEqual([
      "verify-contract",
      deployment.universeRegistry,
      "src/UniverseRegistry.sol:UniverseRegistry",
      "--chain",
      "84532",
      "--constructor-args",
      report.results[0].constructorArgsEncoded,
      "--etherscan-api-key",
      "basescan-secret",
      "--watch",
    ]);
    expect(JSON.stringify(report)).not.toContain("basescan-secret");
    expect(JSON.stringify(report.results[0].commandArgsRedacted)).toContain("<redacted-etherscan-api-key>");
    expect(report.warnings).toContain("source_verification_report_is_not_audit_or_mainnet_deployment_approval");
  });

  it("blocks Base Sepolia source verification before forge when artifact or API key evidence is missing", async () => {
    const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment: {
        ...buildReadyPhase21BaseSepoliaDeployment(),
        chainId: 31337,
      },
      buildRef: "phase21-source-verify-blocked",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
    });
    let execCount = 0;
    const report = await buildPhase21BaseSepoliaSourceVerificationReport(artifact, {
      exec: async () => {
        execCount++;
        return { stdout: "", stderr: "" };
      },
    });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "base_sepolia_chain_id_required",
      "deployment_artifact_not_ready",
      "deployment_block_missing",
      "deployment_transaction_hash_missing",
      "etherscan_api_key_missing",
    ]);
    expect(report.verifiedContractCount).toBe(0);
    expect(report.results.every((result) => result.executed === false && result.status === "blocked")).toBe(true);
    expect(execCount).toBe(0);
  });

  it("plans Base Sepolia source verification without executing forge", async () => {
    const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment: buildReadyPhase21BaseSepoliaDeployment(),
      deploymentBlock: 12_345_678,
      deploymentTransactionHash: "0x" + "9".repeat(64),
      buildRef: "phase21-source-verify-plan",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
    });
    const report = await buildPhase21BaseSepoliaSourceVerificationReport(artifact, {
      planOnly: true,
      exec: async () => {
        throw new Error("plan-only must not execute");
      },
    });

    expect(report.status).toBe("planned");
    expect(report.blockers).toEqual([]);
    expect(report.results.every((result) => result.status === "planned" && result.executed === false)).toBe(true);
    expect(JSON.stringify(report)).toContain("<redacted-etherscan-api-key>");
  });

  it("runs the Base Sepolia source verification CLI with env API key redaction", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-source-verification-"));
    try {
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment: buildReadyPhase21BaseSepoliaDeployment(),
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "8".repeat(64),
        buildRef: "phase21-source-verify-cli",
        generatedAtIso: "2026-05-31T00:00:00.000Z",
      });
      const artifactPath = join(tempDir, "artifact.json");
      const reportPath = join(tempDir, "source-verification.json");
      await writeFile(artifactPath, JSON.stringify(artifact), "utf8");

      const report = await runPhase21BaseSepoliaSourceVerificationCli(
        ["--deployment-artifact", artifactPath, "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: { BASESCAN_API_KEY: "basescan-secret" },
          exec: async (_command, args) => ({ stdout: `already verified ${args[1]}\n`, stderr: "" }),
        },
      );
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("verified");
      expect(persisted).toContain("\"schemaVersion\": \"phase21.base_sepolia_source_verification.v1\"");
      expect(persisted).toContain("<redacted-etherscan-api-key>");
      expect(persisted).not.toContain("basescan-secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("audits Phase 21 contract deployment evidence across artifact, post-deploy, and source verification reports", async () => {
    const deployment = buildReadyPhase21BaseSepoliaDeployment();
    const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment,
      deploymentBlock: 12_345_678,
      deploymentTransactionHash: "0x" + "7".repeat(64),
      buildRef: "phase21-contract-evidence-audit",
      generatedAtIso: "2026-06-07T00:00:00.000Z",
    });
    const postDeploy = await buildPhase21BaseSepoliaPostDeployReport(artifact, {
      rpcUrl: "https://base-sepolia.example/rpc",
      exec: async (_command, args) => {
        if (args[0] === "chain-id") return { stdout: "84532\n", stderr: "" };
        if (args[0] === "code") return { stdout: "0x60016000\n", stderr: "" };
        if (args[0] === "call" && args[2] === "governance()(address)") {
          return { stdout: `${abiAddress(deployment.governance)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "guardian()(address)") {
          return { stdout: `${abiAddress(deployment.guardian)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "paused()(bool)") {
          return { stdout: `${abiUint(0)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "settlementOperator()(address)") {
          return { stdout: `${abiAddress(deployment.settlementRegistry)}\n`, stderr: "" };
        }
        throw new Error(`unexpected cast args ${args.join(" ")}`);
      },
    });
    const sourceVerification = await buildPhase21BaseSepoliaSourceVerificationReport(artifact, {
      apiKey: "basescan-secret",
      exec: async (_command, args) => ({ stdout: `Pass - Verified ${args[1]}\n`, stderr: "" }),
    });

    const audit = evaluatePhase21ContractDeploymentEvidenceAudit({
      deploymentArtifact: artifact,
      postDeployReport: postDeploy,
      sourceVerificationReport: sourceVerification,
    });

    expect(audit).toMatchObject({
      schemaVersion: "phase21.contract_deployment_evidence_audit.v1",
      authority: "non_canonical_contract_deployment_evidence_audit",
      canonicalAuthority: false,
      settlementAuthority: false,
      releaseApprovalAuthority: false,
      status: "passed",
      chainId: 84532,
      network: "base-sepolia",
      deploymentArtifactHash: artifact.artifactHash,
      deploymentBlock: 12_345_678,
      deploymentTransactionHash: "0x" + "7".repeat(64),
      auditedContractCount: 5,
      verifiedContractCount: 5,
      postDeployObservationCount: 5,
      blockers: [],
    });
    expect(audit.auditHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(audit.checks).toEqual(
      expect.arrayContaining([
        "deployment_artifact_hash_bound_to_reports",
        "all_contracts_source_verified",
        "all_contracts_observed_post_deploy",
        "reports_do_not_claim_canonical_authority",
        "reports_have_no_raw_secret_material",
      ]),
    );
    expect(audit.warnings).toContain("contract_deployment_evidence_audit_is_base_sepolia_testnet_evidence_only");
    expect(JSON.stringify(audit)).not.toContain("basescan-secret");
  });

  it("blocks Phase 21 contract deployment evidence audits when report hashes or wiring drift", async () => {
    const deployment = buildReadyPhase21BaseSepoliaDeployment();
    const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment,
      deploymentBlock: 12_345_678,
      deploymentTransactionHash: "0x" + "6".repeat(64),
      buildRef: "phase21-contract-evidence-audit-blocked",
      generatedAtIso: "2026-06-07T00:00:00.000Z",
    });
    const postDeploy = await buildPhase21BaseSepoliaPostDeployReport(artifact, {
      rpcUrl: "https://base-sepolia.example/rpc",
      exec: async (_command, args) => {
        if (args[0] === "chain-id") return { stdout: "84532\n", stderr: "" };
        if (args[0] === "code") return { stdout: args[1] === deployment.titleRegistry ? "0x\n" : "0x60016000\n", stderr: "" };
        if (args[0] === "call" && args[2] === "governance()(address)") {
          return { stdout: `${abiAddress(deployment.governance)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "guardian()(address)") {
          return { stdout: `${abiAddress(deployment.guardian)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "paused()(bool)") {
          return { stdout: `${abiUint(0)}\n`, stderr: "" };
        }
        if (args[0] === "call" && args[2] === "settlementOperator()(address)") {
          return { stdout: `${abiAddress("0x" + "9".repeat(40))}\n`, stderr: "" };
        }
        throw new Error(`unexpected cast args ${args.join(" ")}`);
      },
    });
    const sourceVerification = await buildPhase21BaseSepoliaSourceVerificationReport(artifact, {
      apiKey: "basescan-secret",
      exec: async (_command, args) => ({ stdout: `Pass - Verified ${args[1]}\n`, stderr: "" }),
    });
    const driftedSource = {
      ...sourceVerification,
      deploymentArtifactHash: "sha256:" + "0".repeat(64),
      results: sourceVerification.results.map((result) =>
        result.contractName === "SettlementRegistry"
          ? { ...result, constructorArgsEncoded: abiAddress(deployment.guardian) }
          : result,
      ),
    };

    const audit = evaluatePhase21ContractDeploymentEvidenceAudit({
      deploymentArtifact: artifact,
      postDeployReport: postDeploy,
      sourceVerificationReport: driftedSource,
    });

    expect(audit.status).toBe("failed");
    expect(audit.auditHash).toBeUndefined();
    expect(audit.blockers).toEqual(
      expect.arrayContaining([
        "deployment_artifact_hash_mismatch",
        "post_deploy_report_not_passed",
        "SettlementRegistry:constructor_args_mismatch",
        "TitleRegistry:bytecode_not_observed",
      ]),
    );
  });

  it("runs the Phase 21 contract deployment evidence audit CLI with persisted report output", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-contract-evidence-audit-"));
    try {
      const deployment = buildReadyPhase21BaseSepoliaDeployment();
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment,
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "5".repeat(64),
        buildRef: "phase21-contract-evidence-audit-cli",
        generatedAtIso: "2026-06-07T00:00:00.000Z",
      });
      const postDeploy = await buildPhase21BaseSepoliaPostDeployReport(artifact, {
        rpcUrl: "https://base-sepolia.example/rpc",
        exec: async (_command, args) => {
          if (args[0] === "chain-id") return { stdout: "84532\n", stderr: "" };
          if (args[0] === "code") return { stdout: "0x60016000\n", stderr: "" };
          if (args[0] === "call" && args[2] === "governance()(address)") {
            return { stdout: `${abiAddress(deployment.governance)}\n`, stderr: "" };
          }
          if (args[0] === "call" && args[2] === "guardian()(address)") {
            return { stdout: `${abiAddress(deployment.guardian)}\n`, stderr: "" };
          }
          if (args[0] === "call" && args[2] === "paused()(bool)") {
            return { stdout: `${abiUint(0)}\n`, stderr: "" };
          }
          if (args[0] === "call" && args[2] === "settlementOperator()(address)") {
            return { stdout: `${abiAddress(deployment.settlementRegistry)}\n`, stderr: "" };
          }
          throw new Error(`unexpected cast args ${args.join(" ")}`);
        },
      });
      const sourceVerification = await buildPhase21BaseSepoliaSourceVerificationReport(artifact, {
        apiKey: "basescan-secret",
        exec: async (_command, args) => ({ stdout: `already verified ${args[1]}\n`, stderr: "" }),
      });
      const artifactPath = join(tempDir, "artifact.json");
      const postDeployPath = join(tempDir, "post-deploy.json");
      const sourceVerificationPath = join(tempDir, "source-verification.json");
      const reportPath = join(tempDir, "contract-evidence-audit.json");
      await writeFile(artifactPath, JSON.stringify(artifact), "utf8");
      await writeFile(postDeployPath, JSON.stringify(postDeploy), "utf8");
      await writeFile(sourceVerificationPath, JSON.stringify(sourceVerification), "utf8");

      const report = await runPhase21ContractDeploymentEvidenceAuditCli(
        [
          "--deployment-artifact",
          artifactPath,
          "--post-deploy",
          postDeployPath,
          "--source-verification",
          sourceVerificationPath,
          "--out",
          reportPath,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("passed");
      expect(persisted).toContain("phase21.contract_deployment_evidence_audit.v1");
      expect(persisted).toContain("contract_deployment_evidence_audit_is_not_mainnet_audit_timelock_or_release_approval");
      expect(persisted).not.toContain("basescan-secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("builds a Phase 21 contract access-control review package from Solidity sources", async () => {
    const report = await buildPhase21ContractAccessControlReviewReport("chain/contracts/src", {
      readText: (path) => readFile(path, "utf8"),
    });

    expect(report).toMatchObject({
      schemaVersion: "phase21.contract_access_control_review.v1",
      authority: "non_canonical_contract_access_control_review",
      canonicalAuthority: false,
      settlementAuthority: false,
      auditAuthority: false,
      releaseApprovalAuthority: false,
      status: "ready_for_external_access_control_review",
      reviewedCaseCount: 26,
      passedCaseCount: 26,
      failedCaseCount: 0,
      unguardedMutationWarnings: [],
      blockers: [],
    });
    expect(report.reviewHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(report.checks).toEqual(
      expect.arrayContaining([
        "contract_access_control_matrix_loaded",
        "all_required_access_control_cases_evaluated",
        "all_required_access_modifiers_present",
        "no_unexpected_unguarded_mutation_surfaces_detected",
      ]),
    );
    expect(report.warnings).toEqual(
      expect.arrayContaining([
        "contract_access_control_review_is_not_external_audit",
        "formal_governance_timelock_review_required_for_production",
        "independent_security_audit_required_for_mainnet",
      ]),
    );
    expect(report.cases).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          contractName: "SettlementRegistry",
          functionName: "recordSettlement",
          expectedModifiers: ["onlyValidatorOrGovernance", "whenNotPaused"],
          observedModifiers: ["onlyValidatorOrGovernance", "whenNotPaused"],
          status: "passed",
        }),
        expect.objectContaining({
          contractName: "TitleRegistry",
          functionName: "settleTitleTransfer",
          expectedModifiers: ["onlySettlementOperatorOrGovernance", "whenNotPaused"],
          observedModifiers: ["onlySettlementOperatorOrGovernance", "whenNotPaused"],
          status: "passed",
        }),
        expect.objectContaining({
          contractName: "UniverseRegistry",
          functionName: "registerWorld",
          expectedDelegatedGuard: "registerCanonRecord",
          checks: expect.arrayContaining(["delegated_guard_call_present:registerCanonRecord"]),
        }),
      ]),
    );
    expect(report.sourceFileHashes["SettlementRegistry.sol"]).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("blocks Phase 21 contract access-control review when a guarded mutation loses its modifier", async () => {
    const report = await buildPhase21ContractAccessControlReviewReport("chain/contracts/src", {
      readText: async (path) => {
        const text = await readFile(path, "utf8");
        if (path.endsWith("SettlementRegistry.sol")) {
          return text.replace("function setValidator(address validator, bool approved) external onlyGovernance", "function setValidator(address validator, bool approved) external");
        }
        return text;
      },
    });

    expect(report.status).toBe("blocked");
    expect(report.reviewHash).toBeUndefined();
    expect(report.failedCaseCount).toBe(1);
    expect(report.blockers).toEqual(
      expect.arrayContaining([
        "SettlementRegistry.setValidator:modifier_missing:onlyGovernance",
        "unexpected_unguarded_mutation_surfaces_detected",
      ]),
    );
    expect(report.unguardedMutationWarnings).toContain("SettlementRegistry.sol:setValidator");
  });

  it("runs the Phase 21 contract access-control review CLI with persisted report output", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-contract-access-control-"));
    try {
      const reportPath = join(tempDir, "access-control-review.json");
      const report = await runPhase21ContractAccessControlReviewCli(
        ["--source-root", "chain/contracts/src", "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
        },
      );
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("ready_for_external_access_control_review");
      expect(persisted).toContain("phase21.contract_access_control_review.v1");
      expect(persisted).toContain("contract_access_control_review_is_not_external_audit");
      expect(persisted).not.toContain("DEPLOYER_PRIVATE_KEY");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("builds a Base Sepolia indexer runtime handoff from deployment block evidence", () => {
    const deployment = buildReadyPhase21BaseSepoliaDeployment();
    const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment,
      deploymentBlock: 12_345_678,
      deploymentTransactionHash: "0x" + "7".repeat(64),
      buildRef: "phase21-indexer-handoff",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
    });
    const report = buildPhase21BaseSepoliaIndexerHandoffReport(artifact, {
      rpcUrl: "https://user:secret@example.invalid/base-sepolia?apikey=secret",
      databaseUrl: "postgres://user:secret@db.example.invalid/frontier?sslmode=require",
      healthPort: "8787",
      confirmationDepth: "24",
    });

    expect(report).toMatchObject({
      schemaVersion: "phase21.base_sepolia_indexer_handoff.v1",
      authority: "non_canonical_indexer_deployment_handoff",
      canonicalAuthority: false,
      status: "ready_for_runtime",
      chainId: 84532,
      deploymentArtifactHash: artifact.artifactHash,
      deploymentBlock: 12_345_678,
      deploymentStartBlock: 12_345_666,
      logLookbackBlocks: 12,
      settlementRegistryAddress: deployment.settlementRegistry,
      runtimeConfigStatus: "ready_for_dry_run",
      runtimeConfigBlockers: [],
      blockers: [],
      checks: [
        "base_sepolia_deployment_artifact_ready",
        "indexer_deployment_start_block_derived_with_log_lookback",
        "phase08_registry_addresses_derived",
        "phase21_settlement_registry_address_derived",
        "runtime_config_ready_for_dry_run",
      ],
    });
    expect(report.runtimeEnv).toMatchObject({
      PHASE08_INDEXER_CHAIN_ID: "84532",
      PHASE08_INDEXER_DEPLOYMENT_START_BLOCK: "12345666",
      PHASE08_INDEXER_CONFIRMATION_DEPTH: "24",
      PHASE08_INDEXER_HEALTH_PORT: "8787",
      PHASE21_SETTLEMENT_REGISTRY_ADDRESSES: deployment.settlementRegistry,
    });
    expect(report.runtimeEnv.PHASE08_INDEXER_CONTRACT_ADDRESSES.split(",")).toEqual([
      deployment.universeRegistry,
      deployment.definitionRegistry,
      deployment.governanceProposalRegistry,
      deployment.settlementRegistry,
      deployment.titleRegistry,
    ]);
    expect(report.redactedRuntimeEnv.PHASE08_INDEXER_RPC_URL).toContain("<redacted>");
    expect(report.redactedRuntimeEnv.PHASE08_INDEXER_DATABASE_URL).toContain("<redacted>");
    expect(JSON.stringify(report.redactedRuntimeEnv)).not.toContain("secret");
    expect(report.warnings).toContain("indexer_handoff_is_not_deployed_service_or_chain_finality_evidence");
  });

  it("blocks Base Sepolia indexer handoff until artifact and runtime endpoints are ready", () => {
    const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
      deployment: {
        ...buildReadyPhase21BaseSepoliaDeployment(),
        chainId: 31337,
      },
      buildRef: "phase21-indexer-handoff-blocked",
      generatedAtIso: "2026-05-31T00:00:00.000Z",
    });
    const report = buildPhase21BaseSepoliaIndexerHandoffReport(artifact, {});

    expect(report.status).toBe("blocked");
    expect(report.blockers).toEqual([
      "base_sepolia_chain_id_required",
      "deployment_artifact_not_ready",
      "deployment_block_missing",
      "runtime:missing_phase08_indexer_database_url",
      "runtime:missing_phase08_indexer_deployment_start_block",
      "runtime:missing_phase08_indexer_rpc_url",
    ]);
    expect(report.checks).toEqual([]);
    expect(report.runtimeConfigStatus).toBe("blocked");
  });

  it("runs the Base Sepolia indexer handoff CLI with env fallbacks and redaction", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-handoff-"));
    try {
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment: buildReadyPhase21BaseSepoliaDeployment(),
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "6".repeat(64),
        buildRef: "phase21-indexer-handoff-cli",
        generatedAtIso: "2026-05-31T00:00:00.000Z",
      });
      const artifactPath = join(tempDir, "artifact.json");
      const reportPath = join(tempDir, "indexer-handoff.json");
      await writeFile(artifactPath, JSON.stringify(artifact), "utf8");

      const report = await runPhase21BaseSepoliaIndexerHandoffCli(
        ["--deployment-artifact", artifactPath, "--log-lookback-blocks", "24", "--out", reportPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {
            BASE_SEPOLIA_RPC_URL: "https://user:secret@example.invalid/rpc?apikey=secret",
            DATABASE_URL: "postgres://user:secret@db.example.invalid/frontier",
          },
        },
      );
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("ready_for_runtime");
      expect(report.deploymentStartBlock).toBe(12_345_654);
      expect(report.logLookbackBlocks).toBe(24);
      expect(persisted).toContain("\"schemaVersion\": \"phase21.base_sepolia_indexer_handoff.v1\"");
      expect(persisted).toContain("PHASE21_SETTLEMENT_REGISTRY_ADDRESSES");
      expect(persisted).toContain("<redacted>");
      expect(persisted).not.toContain("secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("generates a Phase 21 indexer runtime env script from Base Sepolia handoff evidence", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-runtime-env-"));
    try {
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment: buildReadyPhase21BaseSepoliaDeployment(),
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "7".repeat(64),
        buildRef: "phase21-indexer-runtime-env",
        generatedAtIso: "2026-06-04T00:00:00.000Z",
      });
      const handoff = buildPhase21BaseSepoliaIndexerHandoffReport(artifact, {
        rpcUrl: "https://base-sepolia.example/rpc",
        databaseUrl: "postgres://<redacted>@db.example.invalid/frontier",
        logLookbackBlocks: "24",
      });
      const handoffPath = join(tempDir, "handoff.json");
      const scriptPath = join(tempDir, "indexer-runtime-env.ps1");
      const reportPath = join(tempDir, "indexer-runtime-env-report.json");
      await writeFile(handoffPath, JSON.stringify(handoff), "utf8");

      const report = await runPhase21IndexerRuntimeEnvCli(
        ["--handoff", handoffPath, "--out", scriptPath, "--report", reportPath, "--health-port", "8787", "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {
            BASE_SEPOLIA_RPC_URL: "https://operator:secret@base-sepolia.example/rpc?apikey=secret",
            DATABASE_URL: "postgres://operator:secret@db.example.invalid/frontier?sslmode=require",
          },
        },
      );
      const script = await readFile(scriptPath, "utf8");
      const persistedReport = await readFile(reportPath, "utf8");

      expect(report.status).toBe("ready_for_start_indexer");
      expect(report.canonicalAuthority).toBe(false);
      expect(report.runtimeConfigStatus).toBe("ready_for_dry_run");
      expect(report.checks).toContain("start_indexer_env_script_ready");
      expect(report.runtimeEnvRedacted.PHASE08_INDEXER_RPC_URL).toBe(
        "https://<redacted>@base-sepolia.example/rpc?apikey=<redacted>",
      );
      expect(report.runtimeEnvRedacted.PHASE08_INDEXER_DATABASE_URL).toBe(
        "postgres://<redacted>@db.example.invalid/frontier?sslmode=<redacted>",
      );
      expect(script).toContain("$env:PHASE08_INDEXER_CHAIN_ID = '84532'");
      expect(script).toContain("$env:PHASE08_INDEXER_HEALTH_PORT = '8787'");
      expect(script).toContain("$env:PHASE21_SETTLEMENT_REGISTRY_ADDRESSES");
      expect(script).toContain("rtk npm run start:indexer");
      expect(persistedReport).toContain("<redacted>");
      expect(persistedReport).not.toContain("secret");
      expect(persistedReport).not.toContain("operator:");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 21 indexer runtime env script generation without unredacted database input", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-runtime-env-blocked-"));
    try {
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment: buildReadyPhase21BaseSepoliaDeployment(),
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "8".repeat(64),
        buildRef: "phase21-indexer-runtime-env-blocked",
        generatedAtIso: "2026-06-04T00:00:00.000Z",
      });
      const handoff = buildPhase21BaseSepoliaIndexerHandoffReport(artifact, {
        rpcUrl: "https://base-sepolia.example/rpc",
        databaseUrl: "postgres://<redacted>@db.example.invalid/frontier",
      });
      const handoffPath = join(tempDir, "handoff.json");
      const scriptPath = join(tempDir, "indexer-runtime-env.ps1");
      await writeFile(handoffPath, JSON.stringify(handoff), "utf8");

      const report = await runPhase21IndexerRuntimeEnvCli(["--handoff", handoffPath, "--out", scriptPath], {
        readText: (path) => readFile(path, "utf8"),
        writeText: (path, text) => writeFile(path, text, "utf8"),
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          BASE_SEPOLIA_RPC_URL: "https://base-sepolia.example/rpc",
        },
      });

      await expect(readFile(scriptPath, "utf8")).rejects.toThrow();
      expect(report.status).toBe("blocked");
      expect(report.checks).toEqual([]);
      expect(report.blockers).toContain("phase08_indexer_database_url_requires_unredacted_operator_input");
      expect(JSON.stringify(report)).not.toContain("secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("generates a Phase 21 indexer container package from Base Sepolia handoff evidence", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-container-package-"));
    try {
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment: buildReadyPhase21BaseSepoliaDeployment(),
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "c".repeat(64),
        buildRef: "phase21-indexer-container-package",
        generatedAtIso: "2026-06-04T00:00:00.000Z",
      });
      const handoff = buildPhase21BaseSepoliaIndexerHandoffReport(artifact, {
        rpcUrl: "https://base-sepolia.example/rpc",
        databaseUrl: "postgres://<redacted>@db.example.invalid/frontier",
        logLookbackBlocks: "24",
      });
      const handoffPath = join(tempDir, "handoff.json");
      const envPath = join(tempDir, "indexer.env");
      const composePath = join(tempDir, "indexer-compose.yml");
      const mockRpcLogsPath = join(tempDir, "mock-base-sepolia-logs.json");
      const reportPath = join(tempDir, "indexer-container-report.json");
      await writeFile(handoffPath, JSON.stringify(handoff), "utf8");
      await writeFile(mockRpcLogsPath, "[]\n", "utf8");

      const report = await runPhase21IndexerContainerPackageCli(
        [
          "--handoff",
          handoffPath,
          "--env-out",
          envPath,
          "--compose-out",
          composePath,
          "--compose-postgres",
          "--compose-mock-rpc",
          "--compose-mock-rpc-logs",
          mockRpcLogsPath,
          "--report",
          reportPath,
          "--health-port",
          "8787",
          "--image-name",
          "frontierbattle-indexer:test",
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {},
        },
      );
      const envFile = await readFile(envPath, "utf8");
      const composeFile = await readFile(composePath, "utf8");
      const persistedReport = await readFile(reportPath, "utf8");

      expect(report.status).toBe("ready_for_container_build");
      expect(report.canonicalAuthority).toBe(false);
      expect(report.runtimeConfigStatus).toBe("ready_for_dry_run");
      expect(report.checks).toContain("indexer_dockerfile_validated");
      expect(report.checks).toContain("container_env_file_ready");
      expect(report.checks).toContain("container_compose_file_ready");
      expect(report.dockerBuildCommand).toContain("docker build -f deploy/indexer/Dockerfile");
      expect(report.dockerRunCommand).toContain("--env-file");
      expect(report.dockerRunCommand).toContain("-p 8787:8787");
      expect(report.dockerComposeCommand).toContain("docker compose");
      expect(report.composeMockRpcLogsPath).toBe(mockRpcLogsPath);
      expect(report.warnings).toContain("compose_mock_rpc_uses_local_fixture_logs_not_live_chain_evidence");
      expect(report.runtimeEnvRedacted.PHASE08_INDEXER_RPC_URL).toBe(
        "http://frontierbattle-base-sepolia-rpc:8545/",
      );
      expect(report.runtimeEnvRedacted.PHASE08_INDEXER_DATABASE_URL).toBe(
        "postgres://<redacted>@frontierbattle-indexer-postgres:5432/frontierbattle",
      );
      expect(envFile).toContain("PHASE08_INDEXER_CHAIN_ID=84532");
      expect(envFile).toContain("PHASE08_INDEXER_RPC_URL=http://frontierbattle-base-sepolia-rpc:8545");
      expect(envFile).toContain(
        "PHASE08_INDEXER_DATABASE_URL=postgres://frontierbattle:frontierbattle@frontierbattle-indexer-postgres:5432/frontierbattle",
      );
      expect(envFile).toContain("PHASE08_INDEXER_HEALTH_PORT=8787");
      expect(envFile).toContain("PHASE08_INDEXER_CONTRACT_ADDRESSES=");
      expect(envFile).toContain("frontierbattle");
      expect(composeFile).toContain("frontierbattle-base-sepolia-rpc:");
      expect(composeFile).toContain("start:mock-base-sepolia-rpc");
      expect(composeFile).toContain("MOCK_BASE_SEPOLIA_LOGS_PATH: \"/mock-rpc/logs.json\"");
      expect(composeFile).toContain(":/mock-rpc/logs.json:ro");
      expect(composeFile).toContain("disable: true");
      expect(composeFile).toContain("frontierbattle-indexer-postgres:");
      expect(composeFile).toContain("condition: service_healthy");
      expect(composeFile).toContain(`- ${envPath}`);
      expect(persistedReport).toContain("<redacted>");
      expect(persistedReport).not.toContain("operator:");
      expect(persistedReport).not.toContain("secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("serves a local Phase 21 mock Base Sepolia RPC for compose rehearsals", () => {
    const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
    const settlementId = "0x" + "9".repeat(64);
    const rawSettlementLog: Phase08JsonRpcLog = {
      address: settlementPackage.settlementRegistryAddress,
      blockNumber: "0x150",
      transactionHash: "0x" + "f".repeat(64),
      logIndex: "0x0",
      topics: [SETTLEMENT_RECORDED_TOPIC0, settlementId, settlementPackage.settlementInput.sessionId, abiTopicUint(2)],
      data: abiWords([
        abiAddress(settlementPackage.settlementInput.validator),
        settlementPackage.finalBalanceRoot,
        abiUint(2),
        abiUint(2),
      ]),
    };
    const rawBalanceLog: Phase08JsonRpcLog = {
      address: settlementPackage.settlementRegistryAddress,
      blockNumber: "0x151",
      transactionHash: "0x" + "e".repeat(64),
      logIndex: "0x1",
      topics: [
        ECONOMY_BALANCE_CHANGED_TOPIC0,
        settlementId,
        abiAddress(settlementPackage.balanceDeltas[0].account),
        settlementPackage.balanceDeltas[0].assetId,
      ],
      data: abiWords([abiInt(100), abiUint(105), settlementPackage.balanceDeltas[0].reasonHash]),
    };
    expect(handleMockBaseSepoliaJsonRpc({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] })).toEqual({
      jsonrpc: "2.0",
      id: 1,
      result: "0x14a34",
    });
    expect(handleMockBaseSepoliaJsonRpc({ jsonrpc: "2.0", id: 2, method: "eth_getLogs", params: [{}] })).toEqual({
      jsonrpc: "2.0",
      id: 2,
      result: [],
    });
    expect(
      handleMockBaseSepoliaJsonRpc(
        {
          jsonrpc: "2.0",
          id: 4,
          method: "eth_getLogs",
          params: [
            {
              address: settlementPackage.settlementRegistryAddress,
              fromBlock: "0x150",
              toBlock: "0x150",
              topics: [[SETTLEMENT_RECORDED_TOPIC0, ECONOMY_BALANCE_CHANGED_TOPIC0]],
            },
          ],
        },
        [rawBalanceLog, rawSettlementLog],
      ),
    ).toEqual({
      jsonrpc: "2.0",
      id: 4,
      result: [rawSettlementLog],
    });
    expect(handleMockBaseSepoliaJsonRpc({ jsonrpc: "2.0", id: 3, method: "unsupported", params: [] })).toMatchObject({
      jsonrpc: "2.0",
      id: 3,
      error: { code: -32601 },
    });
  });

  it("runs a Phase 21 indexer compose smoke rehearsal and tears down the stack", async () => {
      const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-compose-smoke-"));
    try {
      const composePath = join(tempDir, "indexer-compose.yml");
      const outPath = join(tempDir, "compose-smoke-report.json");
      const expectedSettlementId = "0x" + "7".repeat(64);
      const expectedEconomyAccount = "0x0000000000000000000000000000000000000007";
      const expectedEconomyAssetId = "0x" + "8".repeat(64);
      const expectedTitleId = "0x" + "9".repeat(64);
      const expectedTitleOwner = "0x0000000000000000000000000000000000000009";
      const expectedGovernance = buildReadyPhase13GovernanceIndexerDiff();
      const expectedGovernanceProposalId = expectedGovernance.changedProposals[0].proposalId;
      const expectedGovernanceVoter = expectedGovernance.changedVotes[0].vote.voter;
      await writeFile(
        composePath,
        [
          "services:",
          "  frontierbattle-indexer:",
          "    image: frontierbattle-indexer:test",
          "    env_file:",
          "      - indexer.env",
          "",
        ].join("\n"),
        "utf8",
      );
      const calls: string[] = [];
      const report = await runPhase21IndexerComposeSmokeCli(
        [
          "--compose",
          composePath,
          "--health-url",
          "http://operator:secret@127.0.0.1:8788/phase08/indexer/health?token=secret",
          "--api-base-url",
          "http://api-user:api-secret@127.0.0.1:8788/api-root?token=secret",
          "--expect-settlement-id",
          expectedSettlementId,
          "--expect-economy-account",
          expectedEconomyAccount,
          "--expect-economy-asset-id",
          expectedEconomyAssetId,
          "--expect-economy-balance",
          "105",
          "--expect-title-id",
          expectedTitleId,
          "--expect-title-owner",
          expectedTitleOwner,
          "--expect-governance-proposal-id",
          expectedGovernanceProposalId,
          "--expect-governance-voter",
          expectedGovernanceVoter,
          "--poll-attempts",
          "2",
          "--poll-delay-ms",
          "0",
          "--out",
          outPath,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          requestJson: async (request) => {
            if (request.url.includes("/phase08/indexer/health")) {
              return {
                statusCode: 503,
                body: {
                  authority: "non_canonical_indexer_health_endpoint",
                  endpoint: "/phase08/indexer/health",
                  readyForTraffic: false,
                },
              };
            }
            if (request.url.includes("/phase08/verified-canon/sync")) {
              return {
                statusCode: 200,
                body: { authority: "non_canonical_indexer_api", endpoint: "/phase08/verified-canon/sync" },
              };
            }
            if (request.url.includes("/phase21/settlement/sync")) {
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_settlement_indexer_api",
                  endpoint: "/phase21/settlement/sync",
                  diff: {
                    changedSettlements: [{ settlementId: expectedSettlementId }],
                    changedBalances: [],
                  },
                },
              };
            }
            if (request.url.includes("/phase21/economy/balance")) {
              expect(request.body).toMatchObject({
                account: expectedEconomyAccount,
                assetId: expectedEconomyAssetId,
              });
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_settlement_indexer_api",
                  endpoint: "/phase21/economy/balance",
                  found: true,
                  balance: {
                    account: expectedEconomyAccount,
                    assetId: expectedEconomyAssetId,
                    balance: "105",
                  },
                },
              };
            }
            if (request.url.includes("/phase21/title/get")) {
              expect(request.body).toMatchObject({
                titleId: expectedTitleId,
              });
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_title_indexer_api",
                  endpoint: "/phase21/title/get",
                  found: true,
                  title: {
                    titleId: expectedTitleId,
                    owner: expectedTitleOwner,
                  },
                },
              };
            }
            if (request.url.includes("/phase21/title/by-owner")) {
              expect(request.body).toMatchObject({
                owner: expectedTitleOwner,
              });
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_title_indexer_api",
                  endpoint: "/phase21/title/by-owner",
                  titles: [
                    {
                      titleId: expectedTitleId,
                      owner: expectedTitleOwner,
                    },
                  ],
                },
              };
            }
            if (request.url.includes("/phase13/governance/sync")) {
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_governance_indexer_api",
                  endpoint: "/phase13/governance/sync",
                  diff: expectedGovernance,
                },
              };
            }
            if (request.url.includes("/phase13/governance/proposal")) {
              expect(request.body).toMatchObject({
                proposalId: expectedGovernanceProposalId,
              });
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_governance_indexer_api",
                  endpoint: "/phase13/governance/proposal",
                  proposal: expectedGovernance.changedProposals[0],
                  found: true,
                  canonicalAuthority: false,
                  activationAuthority: false,
                },
              };
            }
            if (request.url.includes("/phase13/governance/votes")) {
              expect(request.body).toMatchObject({
                proposalId: expectedGovernanceProposalId,
              });
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_governance_indexer_api",
                  endpoint: "/phase13/governance/votes",
                  proposalId: expectedGovernanceProposalId,
                  votes: [expectedGovernance.changedVotes[0].vote],
                  canonicalAuthority: false,
                  activationAuthority: false,
                },
              };
            }
            return { statusCode: 404, body: {} };
          },
          run: async (_command, args) => {
            calls.push(args.join(" "));
            if (args.includes("config")) return { exitCode: 0, stdout: "", stderr: "" };
            if (args.includes("up")) return { exitCode: 0, stdout: "", stderr: "" };
            if (args.includes("ps")) {
              return { exitCode: 0, stdout: '{"Name":"frontierbattle-indexer","State":"running","Health":"healthy"}', stderr: "" };
            }
            if (args.includes("logs")) {
              return {
                exitCode: 0,
                stdout: '{"status":"started","checks":["startup_smoke_passed","indexer_http_runtime_started"]}',
                stderr: "",
              };
            }
            if (args.includes("down")) return { exitCode: 0, stdout: "", stderr: "" };
            return { exitCode: 1, stdout: "", stderr: "unexpected command" };
          },
        },
      );

      const persisted = await readFile(outPath, "utf8");
      expect(report.status).toBe("passed");
      expect(report.checks).toContain("compose_config_validated");
      expect(report.checks).toContain("compose_stack_started");
      expect(report.checks).toContain("indexer_container_running_or_healthy");
      expect(report.checks).toContain("indexer_startup_smoke_passed_in_container_logs");
      expect(report.checks).toContain("indexer_health_endpoint_reachable");
      expect(report.checks).toContain("indexer_health_endpoint_non_canonical_body_valid");
      expect(report.checks).toContain("phase08_verified_canon_sync_api_reachable");
      expect(report.checks).toContain("phase21_settlement_sync_api_reachable");
      expect(report.checks).toContain("phase21_economy_balance_api_reachable");
      expect(report.checks).toContain("phase21_expected_settlement_mirror_visible");
      expect(report.checks).toContain("phase21_expected_economy_balance_mirror_visible");
      expect(report.checks).toContain("phase21_title_get_api_reachable");
      expect(report.checks).toContain("phase21_titles_by_owner_api_reachable");
      expect(report.checks).toContain("phase21_expected_title_mirror_visible");
      expect(report.checks).toContain("phase21_expected_title_owner_mirror_visible");
      expect(report.checks).toContain("phase13_governance_sync_api_reachable");
      expect(report.checks).toContain("phase13_governance_proposal_api_reachable");
      expect(report.checks).toContain("phase13_governance_votes_api_reachable");
      expect(report.checks).toContain("phase13_expected_governance_proposal_mirror_visible");
      expect(report.checks).toContain("phase13_expected_governance_vote_mirror_visible");
      expect(report.checks).toContain("compose_stack_torn_down");
      expect(report.warnings).toContain("indexer_health_endpoint_not_ready_for_traffic_local_rehearsal");
      expect(report.warnings).toContain("phase21_expected_settlement_mirror_is_local_rehearsal_not_canonical");
      expect(report.warnings).toContain("phase21_expected_economy_balance_mirror_is_local_rehearsal_not_canonical");
      expect(report.warnings).toContain("phase21_expected_title_mirror_is_local_rehearsal_not_canonical");
      expect(report.warnings).toContain("phase21_expected_title_owner_mirror_is_local_rehearsal_not_canonical");
      expect(report.warnings).toContain("phase13_expected_governance_mirror_is_local_rehearsal_not_activation_or_canon");
      expect(report.healthUrlRedacted).toBe("http://<redacted>@127.0.0.1:8788/phase08/indexer/health?token=<redacted>");
      expect(report.apiBaseUrlRedacted).toBe("http://<redacted>@127.0.0.1:8788/api-root?token=<redacted>");
      expect(report.commandLabels).toContain("compose_stack_torn_down");
      expect(calls.some((call) => call.includes("down -v"))).toBe(true);
      expect(persisted).toContain("phase21.indexer_compose_smoke.v1");
      expect(persisted).not.toContain("operator:secret");
      expect(persisted).not.toContain("api-user:api-secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("probes hosted/indexer APIs without compose", async () => {
    const calls: string[] = [];
    const expectedSettlementId = "0x" + "1".repeat(64);
    const expectedEconomyAccount = "0x00000000000000000000000000000000000000aa";
    const expectedEconomyAssetId = "0x" + "2".repeat(64);
    const expectedEconomyBalance = "42";
    const expectedTitleId = "0x" + "3".repeat(64);
    const expectedTitleOwner = "0x00000000000000000000000000000000000000bb";
    const expectedGovernanceProposalId = "0x" + "4".repeat(64);
    const expectedGovernanceVoter = "0x00000000000000000000000000000000000000cc";
    const report = await runPhase21IndexerComposeSmokeCli(
      [
        "--skip-compose",
        "--health-url",
        "http://operator:secret@127.0.0.1:8788/phase08/indexer/health?token=secret",
        "--api-base-url",
        "http://api-user:api-secret@127.0.0.1:8788/api-root?token=secret",
        "--expect-settlement-id",
        expectedSettlementId,
        "--expect-economy-account",
        expectedEconomyAccount,
        "--expect-economy-asset-id",
        expectedEconomyAssetId,
        "--expect-economy-balance",
        expectedEconomyBalance,
        "--expect-title-id",
        expectedTitleId,
        "--expect-title-owner",
        expectedTitleOwner,
        "--expect-governance-proposal-id",
        expectedGovernanceProposalId,
        "--expect-governance-voter",
        expectedGovernanceVoter,
        "--poll-attempts",
        "1",
        "--poll-delay-ms",
        "0",
      ],
      {
        readText: async () => {
          throw new Error("compose file should not be read");
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        requestJson: async (request) => {
          if (request.url.includes("/phase08/indexer/health")) {
            return {
              statusCode: 200,
              body: {
                authority: "non_canonical_indexer_health_endpoint",
                endpoint: "/phase08/indexer/health",
                readyForTraffic: true,
              },
            };
          }
          if (request.url.includes("/phase08/verified-canon/sync")) {
            return { statusCode: 200, body: { authority: "non_canonical_indexer_api", endpoint: "/phase08/verified-canon/sync" } };
          }
            if (request.url.includes("/phase21/settlement/sync")) {
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_settlement_indexer_api",
                  endpoint: "/phase21/settlement/sync",
                  diff: {
                    changedSettlements: [{ settlementId: expectedSettlementId }],
                    changedBalances: [],
                  },
                },
              };
            }
            if (request.url.includes("/phase21/economy/balance")) {
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_settlement_indexer_api",
                  endpoint: "/phase21/economy/balance",
                  found: true,
                  balance: {
                    account: expectedEconomyAccount,
                    assetId: expectedEconomyAssetId,
                    balance: expectedEconomyBalance,
                  },
                },
              };
            }
            if (request.url.includes("/phase21/title/get")) {
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_title_indexer_api",
                  endpoint: "/phase21/title/get",
                  found: true,
                  title: {
                    titleId: expectedTitleId,
                    owner: expectedTitleOwner,
                  },
                },
              };
            }
            if (request.url.includes("/phase21/title/by-owner")) {
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_title_indexer_api",
                  endpoint: "/phase21/title/by-owner",
                  titles: [{ titleId: expectedTitleId, owner: expectedTitleOwner }],
                },
              };
            }
          if (request.url.includes("/phase13/governance/sync")) {
            return {
              statusCode: 200,
              body: {
                authority: "non_canonical_governance_indexer_api",
                endpoint: "/phase13/governance/sync",
                diff: { changedProposals: [], changedVotes: [] },
              },
            };
          }
            if (request.url.includes("/phase13/governance/proposal")) {
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_governance_indexer_api",
                  endpoint: "/phase13/governance/proposal",
                  proposal: {
                    proposalId: expectedGovernanceProposalId,
                  },
                  found: true,
                  canonicalAuthority: false,
                  activationAuthority: false,
                },
              };
            }
            if (request.url.includes("/phase13/governance/votes")) {
              return {
                statusCode: 200,
                body: {
                  authority: "non_canonical_governance_indexer_api",
                  endpoint: "/phase13/governance/votes",
                  proposalId: expectedGovernanceProposalId,
                  votes: [{ voter: expectedGovernanceVoter }],
                  canonicalAuthority: false,
                  activationAuthority: false,
                },
              };
            }
          return { statusCode: 404, body: {} };
        },
        run: async (..._args) => {
          calls.push(_args.join(" "));
          return { exitCode: 0, stdout: "", stderr: "" };
        },
      },
    );

    expect(report.status).toBe("passed");
    expect(report.checks).toContain("compose_smoke_not_requested_hosted_indexer_probe");
    expect(report.checks).not.toContain("compose_stack_started");
    expect(report.checks).toContain("indexer_health_endpoint_reachable");
    expect(report.checks).toContain("indexer_health_endpoint_non_canonical_body_valid");
    expect(report.checks).toContain("indexer_health_endpoint_ready_for_traffic");
    expect(report.checks).toContain("phase08_verified_canon_sync_api_reachable");
    expect(report.checks).toContain("phase21_settlement_sync_api_reachable");
    expect(report.checks).toContain("phase21_economy_balance_api_reachable");
    expect(report.checks).toContain("phase21_title_get_api_reachable");
    expect(report.checks).toContain("phase21_titles_by_owner_api_reachable");
    expect(report.checks).toContain("phase13_governance_sync_api_reachable");
    expect(report.checks).toContain("phase13_governance_proposal_api_reachable");
    expect(report.checks).toContain("phase13_governance_votes_api_reachable");
    expect(report.warnings).toContain("compose_smoke_is_hosted_endpoint_probe_not_local_rehearsal_evidence");
    expect(report.warnings).toContain("indexer_api_is_rebuildable_not_hosted_deployment_evidence");
    expect(report.warnings).toContain("phase21_expected_settlement_mirror_is_hosted_deployment_not_canonical");
    expect(report.warnings).toContain("phase21_expected_economy_balance_mirror_is_hosted_deployment_not_canonical");
    expect(report.warnings).toContain("phase21_expected_title_mirror_is_hosted_deployment_not_canonical");
    expect(report.warnings).toContain("phase21_expected_title_owner_mirror_is_hosted_deployment_not_canonical");
    expect(report.warnings).toContain("phase13_expected_governance_mirror_is_hosted_deployment_not_activation_or_canon");
    expect(report.healthUrlRedacted).toBe("http://<redacted>@127.0.0.1:8788/phase08/indexer/health?token=<redacted>");
    expect(report.apiBaseUrlRedacted).toBe("http://<redacted>@127.0.0.1:8788/api-root?token=<redacted>");
    expect(report.commandLabels).toEqual([]);
    expect(calls).toEqual([]);
  });

  it("supports --hosted as a hosted/indexer rehearsal alias", async () => {
    const calls: string[] = [];
    const report = await runPhase21IndexerComposeSmokeCli(
      [
        "--hosted",
        "--hosted-auth-token-env",
        "INDEXER_HOSTED_MONITOR_TOKEN",
        "--health-url",
        "http://operator:secret@127.0.0.1:8788/phase08/indexer/health?token=secret",
        "--api-base-url",
        "http://api-user:api-secret@127.0.0.1:8788/api-root?token=secret",
        "--poll-attempts",
        "1",
        "--poll-delay-ms",
        "0",
      ],
      {
        readText: async () => {
          throw new Error("compose file should not be read");
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          INDEXER_HOSTED_PROFILE: "indexer-hosted-cli",
          INDEXER_HOSTED_AUTH_HEADER_NAME: "Authorization",
          INDEXER_HOSTED_AUTH_SCHEME: "Bearer",
          INDEXER_HOSTED_AUTH_TOKEN_ENV: "INDEXER_HOSTED_MONITOR_TOKEN",
          INDEXER_HOSTED_MONITOR_TOKEN: "monitor-token",
        },
        requestJson: async (request) => {
          if (request.url.includes("/phase08/indexer/health")) {
            return {
              statusCode: 200,
              body: {
                authority: "non_canonical_indexer_health_endpoint",
                endpoint: "/phase08/indexer/health",
                readyForTraffic: true,
              },
            };
          }
          if (request.url.includes("/phase08/verified-canon/sync")) {
            return { statusCode: 200, body: { authority: "non_canonical_indexer_api", endpoint: "/phase08/verified-canon/sync" } };
          }
          if (request.url.includes("/phase21/settlement/sync")) {
            return { statusCode: 200, body: { authority: "non_canonical_settlement_indexer_api", endpoint: "/phase21/settlement/sync", diff: { changedSettlements: [], changedBalances: [] } } };
          }
          if (request.url.includes("/phase21/economy/balance")) {
            return {
              statusCode: 200,
              body: {
                authority: "non_canonical_settlement_indexer_api",
                endpoint: "/phase21/economy/balance",
                found: false,
              },
            };
          }
          if (request.url.includes("/phase21/title/get")) {
            return { statusCode: 200, body: { authority: "non_canonical_title_indexer_api", endpoint: "/phase21/title/get", title: { titleId: "0x0", owner: "0x0" }, found: false } };
          }
          if (request.url.includes("/phase21/title/by-owner")) {
            return { statusCode: 200, body: { authority: "non_canonical_title_indexer_api", endpoint: "/phase21/title/by-owner", titles: [] } };
          }
          if (request.url.includes("/phase13/governance/sync")) {
            return { statusCode: 200, body: { authority: "non_canonical_governance_indexer_api", endpoint: "/phase13/governance/sync", diff: { changedProposals: [], changedVotes: [] } } };
          }
          if (request.url.includes("/phase13/governance/proposal")) {
            return { statusCode: 200, body: { authority: "non_canonical_governance_indexer_api", endpoint: "/phase13/governance/proposal", found: false, proposal: { proposalId: "0x0" } } };
          }
          if (request.url.includes("/phase13/governance/votes")) {
            return {
              statusCode: 200,
              body: {
                authority: "non_canonical_governance_indexer_api",
                endpoint: "/phase13/governance/votes",
                proposalId: "0x0",
                votes: [],
                canonicalAuthority: false,
                activationAuthority: false,
              },
            };
          }
          return { statusCode: 404, body: {} };
        },
        run: async (..._args) => {
          calls.push(_args.join(" "));
          return { exitCode: 0, stdout: "", stderr: "" };
        },
      },
    );

    expect(report.status).toBe("passed");
    expect(report.blockers).toEqual([]);
    expect(report.checks).toContain("compose_smoke_not_requested_hosted_indexer_probe");
    expect(report.checks).toContain("compose_smoke_hosted_auth_token_env_configured");
    expect(report.checks).toContain("compose_smoke_hosted_auth_token_configured");
    expect(report.checks).toContain("indexer_health_endpoint_reachable");
    expect(report.checks).toContain("phase08_verified_canon_sync_api_reachable");
    expect(report.checks).toContain("phase21_settlement_sync_api_reachable");
    expect(report.healthUrlRedacted).toBe("http://<redacted>@127.0.0.1:8788/phase08/indexer/health?token=<redacted>");
    expect(report.apiBaseUrlRedacted).toBe("http://<redacted>@127.0.0.1:8788/api-root?token=<redacted>");
    expect(report.commandLabels).toEqual([]);
    expect(calls).toEqual([]);
  });

  it("supports hosted compose metadata and deploy proof", async () => {
    const metadata = JSON.stringify({
      profileId: "indexer-hosted-metadata",
      hostedAuthHeaderName: "X-Compose-Token",
      hostedAuthScheme: "Token",
      hostedAuthTokenEnv: "INDEXER_HOSTED_MONITOR_TOKEN",
      hostedDeployProofHeader: "x-hosted-proof",
      hostedDeployProofValue: "proof-ok",
      requireHostedDeployProof: true,
    });
    const calls: Array<{ headers?: Record<string, string> }> = [];
    const report = await runPhase21IndexerComposeSmokeCli(
      [
        "--hosted",
        "--hosted-profile-metadata",
        metadata,
        "--health-url",
        "http://operator:secret@127.0.0.1:8788/phase08/indexer/health?token=secret",
        "--poll-attempts",
        "1",
        "--poll-delay-ms",
        "0",
      ],
      {
        readText: async () => {
          throw new Error("compose file should not be read");
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          INDEXER_HOSTED_MONITOR_TOKEN: "compose-monitor-token",
        },
        requestJson: async (request) => {
          calls.push(request);
          return monitorResponseForRequest(
            request,
            evaluatePhase08IndexerHealth({
              expectedChainId: 84532,
              cursor: {
                chainId: 84532,
                lastFinalizedBlock: 0,
                lastProcessedBlock: 0,
                lastProcessedLogIndex: 0,
              },
              currentHeadBlock: 1,
              readiness: {
                productionRpcConfigured: true,
                productionDatabaseConfigured: true,
                deployedServiceConfigured: true,
                alertingConfigured: true,
              },
              records: [buildPersistedPhase08Record({ recordId: "compose-hosted-metadata", status: "ACTIVE", blockNumber: 1 })],
            }).telemetry,
            {
              [PHASE08_INDEXER_HEALTH_PATH]: {
                "x-hosted-proof": "proof-ok",
                "x-compose-token": "Token compose-monitor-token",
              },
            },
          );
        },
        run: async () => ({
          exitCode: 0,
          stdout: "",
          stderr: "",
        }),
      },
    );

    expect(report.status).toBe("passed");
    expect(report.hostedProfile).toBe("indexer-hosted-metadata");
    expect(report.hostedProfileMetadataConfigured).toBe(true);
    expect(report.hostedDeployProofRequired).toBe(true);
    expect(report.hostedDeployProofStatus).toBe("configured_matched");
    expect(report.hostedDeployProofCheckedEndpoint).toBe("health");
    expect(report.checks).toContain("compose_smoke_hosted_deploy_proof_configured");
    expect(report.checks).toContain("compose_smoke_hosted_deploy_proof_matched");
    expect(calls.some((request) => request.headers?.["X-Compose-Token"] === "Token compose-monitor-token")).toBe(true);
  });

  it("enforces hosted compose deploy proof when endpoint is required", async () => {
    const report = await runPhase21IndexerComposeSmokeCli(
      [
        "--hosted",
        "--hosted-profile",
        "indexer-hosted-cli",
        "--hosted-auth-header",
        "Authorization",
        "--hosted-auth-scheme",
        "Bearer",
        "--hosted-auth-token-env",
        "INDEXER_HOSTED_MONITOR_TOKEN",
        "--hosted-deploy-proof-header",
        "x-hosted-proof",
        "--hosted-deploy-proof-value",
        "proof-ok",
        "--hosted-deploy-proof-endpoint",
        "/phase21/deploy-proof",
        "--health-url",
        "http://operator:secret@127.0.0.1:8788/phase08/indexer/health?token=secret",
        "--poll-attempts",
        "1",
        "--poll-delay-ms",
        "0",
      ],
      {
        readText: async () => {
          throw new Error("compose file should not be read");
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          INDEXER_HOSTED_MONITOR_TOKEN: "compose-monitor-token",
        },
        requestJson: async (request) =>
          monitorResponseForRequest(
            request,
            evaluatePhase08IndexerHealth({
              expectedChainId: 84532,
              cursor: {
                chainId: 84532,
                lastFinalizedBlock: 0,
                lastProcessedBlock: 0,
                lastProcessedLogIndex: 0,
              },
              currentHeadBlock: 1,
              readiness: {
                productionRpcConfigured: true,
                productionDatabaseConfigured: true,
                deployedServiceConfigured: true,
                alertingConfigured: true,
              },
              records: [buildPersistedPhase08Record({ recordId: "compose-hosted-proof-required", status: "ACTIVE", blockNumber: 1 })],
            }).telemetry,
            {
              ["/phase21/deploy-proof"]: {
                "x-hosted-proof": "wrong-proof",
              },
            },
          ),
        run: async () => ({
          exitCode: 0,
          stdout: "",
          stderr: "",
        }),
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("compose_smoke_hosted_deploy_proof_mismatch");
  });

  it("validates hosted compose deploy proof from custom endpoint", async () => {
    const proofPath = "/phase21/deploy-proof";
    const report = await runPhase21IndexerComposeSmokeCli(
      [
        "--hosted",
        "--hosted-auth-header",
        "Authorization",
        "--hosted-auth-scheme",
        "Bearer",
        "--hosted-auth-token-env",
        "INDEXER_HOSTED_MONITOR_TOKEN",
        "--hosted-deploy-proof-header",
        "x-hosted-proof",
        "--hosted-deploy-proof-value",
        "proof-ok",
        "--hosted-deploy-proof-endpoint",
        proofPath,
        "--health-url",
        "http://operator:secret@127.0.0.1:8788/phase08/indexer/health?token=secret",
        "--poll-attempts",
        "1",
        "--poll-delay-ms",
        "0",
      ],
      {
        readText: async () => {
          throw new Error("compose file should not be read");
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          INDEXER_HOSTED_MONITOR_TOKEN: "compose-monitor-token",
        },
        requestJson: async (request) => {
          const healthReport = evaluatePhase08IndexerHealth({
            expectedChainId: 84532,
            cursor: {
              chainId: 84532,
              lastFinalizedBlock: 0,
              lastProcessedBlock: 0,
              lastProcessedLogIndex: 0,
            },
            currentHeadBlock: 1,
            readiness: {
              productionRpcConfigured: true,
              productionDatabaseConfigured: true,
              deployedServiceConfigured: true,
              alertingConfigured: true,
            },
            records: [buildPersistedPhase08Record({ recordId: "compose-hosted-proof", status: "ACTIVE", blockNumber: 1 })],
          }).telemetry;
          return monitorResponseForRequest(request, healthReport, {
            [proofPath]: {
              "x-hosted-proof": "proof-ok",
            },
          });
        },
        run: async () => ({
          exitCode: 0,
          stdout: "",
          stderr: "",
        }),
      },
    );

    expect(report.status).toBe("passed");
    expect(report.hostedDeployProofStatus).toBe("configured_matched");
    expect(report.hostedDeployProofCheckedEndpoint).toBe(proofPath);
    expect(report.hostedDeployProofEndpoint).toBe(proofPath);
    expect(report.checks).toContain("compose_smoke_hosted_deploy_proof_matched");
  });

  it("surfaces hosted compose profile metadata parse errors", async () => {
    const report = await runPhase21IndexerComposeSmokeCli(
      [
        "--hosted",
        "--hosted-profile-metadata",
        "{invalid-json",
        "--hosted-auth-token-env",
        "INDEXER_HOSTED_MONITOR_TOKEN",
        "--health-url",
        "http://operator:secret@127.0.0.1:8788/phase08/indexer/health?token=secret",
        "--poll-attempts",
        "1",
        "--poll-delay-ms",
        "0",
      ],
      {
        readText: async () => {
          throw new Error("compose file should not be read");
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          INDEXER_HOSTED_MONITOR_TOKEN: "compose-monitor-token",
        },
        requestJson: async () =>
          monitorResponseForRequest(
            {
              method: "GET",
              url: "http://127.0.0.1:8788/phase08/indexer/health?token=secret",
              headers: {},
            },
            evaluatePhase08IndexerHealth({
              expectedChainId: 84532,
              cursor: {
                chainId: 84532,
                lastFinalizedBlock: 0,
                lastProcessedBlock: 0,
                lastProcessedLogIndex: 0,
              },
              currentHeadBlock: 1,
              readiness: {
                productionRpcConfigured: true,
                productionDatabaseConfigured: true,
                deployedServiceConfigured: true,
                alertingConfigured: true,
              },
              records: [buildPersistedPhase08Record({ recordId: "compose-hosted-metadata-error", status: "ACTIVE", blockNumber: 1 })],
            }).telemetry,
          ),
        run: async () => ({
          exitCode: 0,
          stdout: "",
          stderr: "",
        }),
      },
    );

    expect(report.hostedProfileMetadataConfigured).toBe(false);
    expect(report.hostedProfileMetadataParseError).toContain("Unexpected token");
    expect(report.blockers).toContain("compose_smoke_hosted_profile_metadata_parse_error");
  });

  it("fails hosted deploy proof when only header or value is configured", async () => {
    const report = await runPhase21IndexerComposeSmokeCli(
      [
        "--hosted",
        "--hosted-profile",
        "indexer-hosted-cli",
        "--hosted-auth-header",
        "Authorization",
        "--hosted-auth-scheme",
        "Bearer",
        "--hosted-auth-token-env",
        "INDEXER_HOSTED_MONITOR_TOKEN",
        "--hosted-deploy-proof-header",
        "x-hosted-proof",
        "--health-url",
        "http://operator:secret@127.0.0.1:8788/phase08/indexer/health?token=secret",
        "--poll-attempts",
        "1",
        "--poll-delay-ms",
        "0",
      ],
      {
        readText: async () => {
          throw new Error("compose file should not be read");
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          INDEXER_HOSTED_MONITOR_TOKEN: "compose-monitor-token",
        },
        requestJson: async (request) =>
          monitorResponseForRequest(
            request,
            evaluatePhase08IndexerHealth({
              expectedChainId: 84532,
              cursor: {
                chainId: 84532,
                lastFinalizedBlock: 0,
                lastProcessedBlock: 0,
                lastProcessedLogIndex: 0,
              },
              currentHeadBlock: 1,
              readiness: {
                productionRpcConfigured: true,
                productionDatabaseConfigured: true,
                deployedServiceConfigured: true,
                alertingConfigured: true,
              },
              records: [buildPersistedPhase08Record({ recordId: "compose-hosted-proof-pair", status: "ACTIVE", blockNumber: 1 })],
            }).telemetry,
            {
              [PHASE08_INDEXER_HEALTH_PATH]: {
                "x-hosted-proof": "proof-ok",
              },
            },
          ),
        run: async () => ({
          exitCode: 0,
          stdout: "",
          stderr: "",
        }),
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("compose_smoke_hosted_deploy_proof_header_value_or_none_required");
  });

  it("requires hosted auth settings for compose smoke when hosted mode is requested", async () => {
    const report = await runPhase21IndexerComposeSmokeCli(
      [
        "--hosted",
        "--health-url",
        "http://operator:secret@127.0.0.1:8788/phase08/indexer/health?token=secret",
        "--api-base-url",
        "http://api-user:api-secret@127.0.0.1:8788/api-root?token=secret",
      ],
      {
        readText: async () => {
          throw new Error("compose file should not be read");
        },
        writeText: async () => undefined,
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          INDEXER_HOSTED_PROFILE: "indexer-hosted-cli",
        },
        requestJson: async () => {
          throw new Error("requests should fail because auth is not configured");
        },
        run: async (..._args) => {
          return { exitCode: 0, stdout: "", stderr: "" };
        },
      },
    );

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("compose_smoke_hosted_auth_token_env_missing");
    expect(report.blockers).toContain("compose_smoke_hosted_auth_token_missing");
  });

  it("tears down the Phase 21 indexer compose stack when startup smoke markers are missing", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-compose-smoke-failed-"));
    try {
      const composePath = join(tempDir, "indexer-compose.yml");
      await writeFile(
        composePath,
        "services:\n  frontierbattle-indexer:\n    image: frontierbattle-indexer:test\n    env_file:\n      - indexer.env\n",
        "utf8",
      );
      const calls: string[] = [];
      const report = await runPhase21IndexerComposeSmokeCli(
        ["--compose", composePath, "--poll-attempts", "1", "--poll-delay-ms", "0"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          requestJson: async () => ({ statusCode: 503, body: {} }),
          run: async (_command, args) => {
            calls.push(args.join(" "));
            if (args.includes("config") || args.includes("up") || args.includes("down")) {
              return { exitCode: 0, stdout: "", stderr: "" };
            }
            if (args.includes("ps")) return { exitCode: 0, stdout: '{"State":"running","Health":"healthy"}', stderr: "" };
            if (args.includes("logs")) return { exitCode: 0, stdout: "started without marker", stderr: "" };
            return { exitCode: 1, stdout: "", stderr: "unexpected command" };
          },
        },
      );

      expect(report.status).toBe("failed");
      expect(report.blockers).toContain("indexer_startup_smoke_log_marker_missing");
      expect(report.checks).toContain("compose_stack_torn_down");
      expect(calls.some((call) => call.includes("down -v"))).toBe(true);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 21 indexer compose smoke before Docker calls when compose input is incomplete", async () => {
    const report = await runPhase21IndexerComposeSmokeCli(["--compose", "missing-indexer.yml"], {
      readText: async () => "services:\n  not-the-indexer:\n    image: test\n",
      writeText: async () => undefined,
      stdout: () => undefined,
      stderr: () => undefined,
      requestJson: async () => {
        throw new Error("http should not be called");
      },
      run: async () => {
        throw new Error("docker should not be called");
      },
    });

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("compose_indexer_service_missing");
    expect(report.blockers).toContain("compose_indexer_env_file_missing");
    expect(report.commandLabels).toEqual([]);
  });

  it("blocks Phase 21 indexer container packages before writing env files when inputs are not deployable", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-container-package-blocked-"));
    try {
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment: buildReadyPhase21BaseSepoliaDeployment(),
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "d".repeat(64),
        buildRef: "phase21-indexer-container-package-blocked",
        generatedAtIso: "2026-06-04T00:00:00.000Z",
      });
      const handoff = buildPhase21BaseSepoliaIndexerHandoffReport(artifact, {
        rpcUrl: "https://base-sepolia.example/rpc",
        databaseUrl: "postgres://<redacted>@db.example.invalid/frontier",
      });
      const handoffPath = join(tempDir, "handoff.json");
      const envPath = join(tempDir, "indexer.env");
      await writeFile(handoffPath, JSON.stringify(handoff), "utf8");

      const report = await runPhase21IndexerContainerPackageCli(["--handoff", handoffPath, "--env-out", envPath], {
        readText: (path) => readFile(path, "utf8"),
        writeText: (path, text) => writeFile(path, text, "utf8"),
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          BASE_SEPOLIA_RPC_URL: "https://base-sepolia.example/rpc",
        },
      });

      await expect(readFile(envPath, "utf8")).rejects.toThrow();
      expect(report.status).toBe("blocked");
      expect(report.checks).toEqual([]);
      expect(report.blockers).toContain("phase08_indexer_database_url_requires_unredacted_operator_input");
      expect(JSON.stringify(report)).not.toContain("secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("generates a Phase 21 indexer rebuild script from Base Sepolia handoff evidence", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-rebuild-script-"));
    try {
      const deployment = buildReadyPhase21BaseSepoliaDeployment();
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment,
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "9".repeat(64),
        buildRef: "phase21-indexer-rebuild-script",
        generatedAtIso: "2026-06-04T00:00:00.000Z",
      });
      const handoff = buildPhase21BaseSepoliaIndexerHandoffReport(artifact, {
        rpcUrl: "https://base-sepolia.example/rpc",
        databaseUrl: "postgres://<redacted>@db.example.invalid/frontier",
        logLookbackBlocks: "24",
      });
      const handoffPath = join(tempDir, "handoff.json");
      const scriptPath = join(tempDir, "indexer-rebuild.ps1");
      const reportPath = join(tempDir, "indexer-rebuild-report.json");
      await writeFile(handoffPath, JSON.stringify(handoff), "utf8");

      const report = await runPhase21IndexerRebuildScriptCli(
        [
          "--handoff",
          handoffPath,
          "--to-block",
          "12345999",
          "--batch-size",
          "250",
          "--out",
          scriptPath,
          "--report",
          reportPath,
          "--pretty",
        ],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {
            BASE_SEPOLIA_RPC_URL: "https://operator:secret@base-sepolia.example/rpc?apikey=secret",
            DATABASE_URL: "postgres://operator:secret@db.example.invalid/frontier?sslmode=require",
          },
          createRpcTransport: () => ({
            request: async () => {
              throw new Error("should not read rpc head when to-block is explicit");
            },
          }),
        },
      );
      const script = await readFile(scriptPath, "utf8");
      const persistedReport = await readFile(reportPath, "utf8");

      expect(report).toMatchObject({
        schemaVersion: "phase21.indexer_rebuild_script.v1",
        authority: "non_canonical_indexer_rebuild_operator_setup",
        canonicalAuthority: false,
        status: "ready_for_rebuild",
        chainId: 84532,
        fromBlock: 12_345_654,
        toBlock: 12_345_999,
        toBlockSource: "argument",
        confirmationDepth: 12,
        governanceRegistryAddress: deployment.governanceProposalRegistry,
        settlementRegistryAddress: deployment.settlementRegistry,
        titleRegistryAddress: deployment.titleRegistry,
        blockers: [],
      });
      expect(report.checks).toContain("governance_rebuild_command_ready");
      expect(report.checks).toContain("settlement_rebuild_command_ready");
      expect(report.checks).toContain("title_rebuild_command_ready");
      expect(report.rpcUrlRedacted).toBe("https://<redacted>@base-sepolia.example/rpc?apikey=<redacted>");
      expect(report.databaseUrlRedacted).toBe("postgres://<redacted>@db.example.invalid/frontier?sslmode=<redacted>");
      expect(script).toContain("rtk npm run indexer:governance-rebuild");
      expect(script).toContain("rtk npm run indexer:settlement-rebuild");
      expect(script).toContain("rtk npm run indexer:title-rebuild");
      expect(script).toContain(`--governance-registry ${deployment.governanceProposalRegistry}`);
      expect(script).toContain(`--settlement-registry ${deployment.settlementRegistry}`);
      expect(script).toContain(`--title-registry ${deployment.titleRegistry}`);
      expect(script).toContain("--from-block 12345654 --to-block 12345999 --batch-size 250");
      expect(persistedReport).toContain("<redacted>");
      expect(persistedReport).not.toContain("secret");
      expect(persistedReport).not.toContain("operator:");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("derives a finalized Phase 21 indexer rebuild target block from RPC head", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-rebuild-script-rpc-head-"));
    try {
      const deployment = buildReadyPhase21BaseSepoliaDeployment();
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment,
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "b".repeat(64),
        buildRef: "phase21-indexer-rebuild-script-rpc-head",
        generatedAtIso: "2026-06-04T00:00:00.000Z",
      });
      const handoff = buildPhase21BaseSepoliaIndexerHandoffReport(artifact, {
        rpcUrl: "https://base-sepolia.example/rpc",
        databaseUrl: "postgres://<redacted>@db.example.invalid/frontier",
        logLookbackBlocks: "24",
        confirmationDepth: "12",
      });
      const handoffPath = join(tempDir, "handoff.json");
      const scriptPath = join(tempDir, "indexer-rebuild.ps1");
      await writeFile(handoffPath, JSON.stringify(handoff), "utf8");
      const rpcCalls: { method: string; params: readonly unknown[] }[] = [];

      const report = await runPhase21IndexerRebuildScriptCli(
        ["--handoff", handoffPath, "--confirmation-depth", "18", "--out", scriptPath, "--pretty"],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {
            BASE_SEPOLIA_RPC_URL: "https://operator:secret@base-sepolia.example/rpc?apikey=secret",
            DATABASE_URL: "postgres://operator:secret@db.example.invalid/frontier?sslmode=require",
          },
          createRpcTransport: () => ({
            request: async (method, params) => {
              rpcCalls.push({ method, params });
              if (method === "eth_blockNumber") return "0xbc6219";
              throw new Error(`Unexpected RPC method ${method}`);
            },
          }),
        },
      );
      const script = await readFile(scriptPath, "utf8");

      expect(report.status).toBe("ready_for_rebuild");
      expect(report.toBlockSource).toBe("rpc_finalized_head");
      expect(report.rpcHeadBlock).toBe(12_345_881);
      expect(report.confirmationDepth).toBe(18);
      expect(report.toBlock).toBe(12_345_863);
      expect(report.checks).toContain("rpc_finalized_to_block_derived");
      expect(rpcCalls).toEqual([{ method: "eth_blockNumber", params: [] }]);
      expect(script).toContain("--from-block 12345654 --to-block 12345863");
      expect(JSON.stringify(report)).not.toContain("secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks Phase 21 indexer rebuild scripts before writing commands when handoff inputs are not executable", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-rebuild-script-blocked-"));
    try {
      const artifact = buildPhase21BaseSepoliaDeploymentArtifact({
        deployment: buildReadyPhase21BaseSepoliaDeployment(),
        deploymentBlock: 12_345_678,
        deploymentTransactionHash: "0x" + "a".repeat(64),
        buildRef: "phase21-indexer-rebuild-script-blocked",
        generatedAtIso: "2026-06-04T00:00:00.000Z",
      });
      const handoff = buildPhase21BaseSepoliaIndexerHandoffReport(artifact, {
        rpcUrl: "https://base-sepolia.example/rpc",
        databaseUrl: "postgres://<redacted>@db.example.invalid/frontier",
      });
      const handoffPath = join(tempDir, "handoff.json");
      const scriptPath = join(tempDir, "indexer-rebuild.ps1");
      await writeFile(handoffPath, JSON.stringify(handoff), "utf8");

      const report = await runPhase21IndexerRebuildScriptCli(
        ["--handoff", handoffPath, "--to-block", "12345600", "--out", scriptPath],
        {
          readText: (path) => readFile(path, "utf8"),
          writeText: (path, text) => writeFile(path, text, "utf8"),
          stdout: () => undefined,
          stderr: () => undefined,
          env: {
            BASE_SEPOLIA_RPC_URL: "https://base-sepolia.example/rpc",
          },
          createRpcTransport: () => ({
            request: async () => {
              throw new Error("should not read rpc head when explicit to-block is blocked");
            },
          }),
        },
      );

      await expect(readFile(scriptPath, "utf8")).rejects.toThrow();
      expect(report.status).toBe("blocked");
      expect(report.checks).toEqual([]);
      expect(report.blockers).toEqual(["block_range_invalid", "database_url_requires_unredacted_operator_input"]);
      expect(JSON.stringify(report)).not.toContain("secret");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("runs Phase 21 indexer startup smoke probes with redacted runtime evidence", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-startup-smoke-"));
    try {
      const reportPath = join(tempDir, "startup-smoke.json");
      const report = await runPhase21IndexerStartupSmokeCli(["--out", reportPath, "--pretty"], {
        writeText: (path, text) => writeFile(path, text, "utf8"),
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          PHASE08_INDEXER_RPC_URL: "https://operator:secret@base-sepolia.example/rpc?apikey=secret",
          PHASE08_INDEXER_DATABASE_URL: "postgres://operator:secret@db.example.invalid/frontier?sslmode=require",
          PHASE08_INDEXER_CHAIN_ID: "84532",
          PHASE08_INDEXER_CONTRACT_ADDRESSES: [
            "0x" + "1".repeat(40),
            "0x" + "2".repeat(40),
            "0x" + "3".repeat(40),
            "0x" + "4".repeat(40),
            "0x" + "5".repeat(40),
          ].join(","),
          PHASE08_INDEXER_DEPLOYMENT_START_BLOCK: "42410046",
          PHASE08_INDEXER_CONFIRMATION_DEPTH: "12",
          PHASE08_INDEXER_HEALTH_PORT: "8080",
        },
        createRpcTransport: () => ({
          request: async (method) => {
            if (method === "eth_chainId") return "0x14a34";
            if (method === "eth_blockNumber") return "0x28723f6";
            throw new Error(`unexpected_rpc_method:${method}`);
          },
        }),
        probeDatabase: async () => undefined,
      });
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("passed");
      expect(report.canonicalAuthority).toBe(false);
      expect(report.rpcChainId).toBe(84532);
      expect(report.rpcHeadBlock).toBe(42410998);
      expect(report.databaseProbePassed).toBe(true);
      expect(report.checks).toEqual([
        "database_select_one_passed",
        "rpc_chain_id_matched",
        "rpc_head_block_read",
        "runtime_config_ready_for_dry_run",
      ]);
      expect(report.rpcUrlRedacted).toBe("https://<redacted>@base-sepolia.example/rpc?apikey=<redacted>");
      expect(report.databaseUrlRedacted).toBe("postgres://<redacted>@db.example.invalid/frontier?sslmode=<redacted>");
      expect(persisted).toContain("<redacted>");
      expect(persisted).not.toContain("secret");
      expect(persisted).not.toContain("operator:");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("fails Phase 21 indexer startup smoke when RPC chain ID does not match runtime env", async () => {
    const report = await runPhase21IndexerStartupSmokeCli([], {
      writeText: async () => undefined,
      stdout: () => undefined,
      stderr: () => undefined,
      env: {
        PHASE08_INDEXER_RPC_URL: "https://base-sepolia.example/rpc",
        PHASE08_INDEXER_DATABASE_URL: "postgres://db.example.invalid/frontier",
        PHASE08_INDEXER_CHAIN_ID: "84532",
        PHASE08_INDEXER_CONTRACT_ADDRESSES: "0x" + "1".repeat(40),
        PHASE08_INDEXER_DEPLOYMENT_START_BLOCK: "42410046",
        PHASE08_INDEXER_CONFIRMATION_DEPTH: "12",
        PHASE08_INDEXER_HEALTH_PORT: "8080",
      },
      createRpcTransport: () => ({
        request: async (method) => {
          if (method === "eth_chainId") return "0x2105";
          if (method === "eth_blockNumber") return "0x28723f6";
          throw new Error(`unexpected_rpc_method:${method}`);
        },
      }),
      probeDatabase: async () => undefined,
    });

    expect(report.status).toBe("failed");
    expect(report.blockers).toContain("rpc_chain_id_mismatch:8453:expected:84532");
    expect(report.databaseProbePassed).toBe(true);
    expect(report.runtimeConfigStatus).toBe("ready_for_dry_run");
  });

  it("starts the Phase 21 indexer runtime only after startup smoke passes", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "phase21-indexer-start-"));
    try {
      const reportPath = join(tempDir, "indexer-start.json");
      const startedPorts: number[] = [];
      const report = await runPhase21IndexerStartCli(["--out", reportPath, "--pretty"], {
        writeText: (path, text) => writeFile(path, text, "utf8"),
        stdout: () => undefined,
        stderr: () => undefined,
        env: {
          PHASE08_INDEXER_RPC_URL: "https://operator:secret@base-sepolia.example/rpc?apikey=secret",
          PHASE08_INDEXER_DATABASE_URL: "postgres://operator:secret@db.example.invalid/frontier?sslmode=require",
          PHASE08_INDEXER_CHAIN_ID: "84532",
          PHASE08_INDEXER_CONTRACT_ADDRESSES: "0x" + "1".repeat(40),
          PHASE08_INDEXER_DEPLOYMENT_START_BLOCK: "42410046",
          PHASE08_INDEXER_CONFIRMATION_DEPTH: "12",
          PHASE08_INDEXER_HEALTH_PORT: "8787",
        },
        createRpcTransport: () => ({
          request: async (method) => {
            if (method === "eth_chainId") return "0x14a34";
            if (method === "eth_blockNumber") return "0x28723f6";
            throw new Error(`unexpected_rpc_method:${method}`);
          },
        }),
        probeDatabase: async () => undefined,
        startServer: async (env) => {
          startedPorts.push(Number(env.PHASE08_INDEXER_HEALTH_PORT));
          return {
            port: 8787,
            server: undefined,
            pool: undefined,
            close: async () => undefined,
          } as never;
        },
      });
      const persisted = await readFile(reportPath, "utf8");

      expect(report.status).toBe("started");
      expect(report.port).toBe(8787);
      expect(report.checks).toEqual(["startup_smoke_passed", "indexer_http_runtime_started"]);
      expect(startedPorts).toEqual([8787]);
      expect(report.smoke.databaseProbePassed).toBe(true);
      expect(persisted).toContain("<redacted>");
      expect(persisted).not.toContain("secret");
      expect(persisted).not.toContain("operator:");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it("blocks supervised Phase 21 indexer start before server launch when startup smoke fails", async () => {
    let serverStarted = false;
    const report = await runPhase21IndexerStartCli([], {
      writeText: async () => undefined,
      stdout: () => undefined,
      stderr: () => undefined,
      env: {
        PHASE08_INDEXER_RPC_URL: "https://base-sepolia.example/rpc",
        PHASE08_INDEXER_DATABASE_URL: "postgres://db.example.invalid/frontier",
        PHASE08_INDEXER_CHAIN_ID: "84532",
        PHASE08_INDEXER_CONTRACT_ADDRESSES: "0x" + "1".repeat(40),
        PHASE08_INDEXER_DEPLOYMENT_START_BLOCK: "42410046",
        PHASE08_INDEXER_CONFIRMATION_DEPTH: "12",
        PHASE08_INDEXER_HEALTH_PORT: "8787",
      },
      createRpcTransport: () => ({
        request: async (method) => {
          if (method === "eth_chainId") return "0x2105";
          if (method === "eth_blockNumber") return "0x28723f6";
          throw new Error(`unexpected_rpc_method:${method}`);
        },
      }),
      probeDatabase: async () => undefined,
      startServer: async () => {
        serverStarted = true;
        throw new Error("server must not start");
      },
    });

    expect(report.status).toBe("blocked");
    expect(report.blockers).toContain("startup_smoke_failed");
    expect(report.blockers).toContain("rpc_chain_id_mismatch:8453:expected:84532");
    expect(report.checks).toEqual([]);
    expect(serverStarted).toBe(false);
  });
});

function buildReadyPhase21SettlementPackageInput(): Phase21OnChainSettlementPackageInput {
  const session = {
    sessionId: "phase21-on-chain-settlement-clean",
    sessionType: "lootable_arena" as const,
    participants: ["alpha", "beta"],
    canonManifestHash: "sha256:" + "a".repeat(64),
    rulesetHash: "sha256:" + "b".repeat(64),
    preStateHash: "sha256:" + "c".repeat(64),
    reconnectGraceMs: 30_000,
    requiredRiskConfirmations: ["lootable_match", "at_risk_inventory"],
    createdAtMs: 10_000,
  };
  const runtime = new Phase15SessionRuntime(session);
  const move = {
    session_id: session.sessionId,
    participant_id: "alpha",
    character_id: "alpha-char",
    sequence: 1,
    command_type: "MOVE_UNIT",
    payload: { from: { x: 0, y: 0 }, to: { x: 1, y: 0 } },
    client_timestamp_ms: 10_100,
    previous_hash: session.preStateHash,
    risk_confirmations: ["lootable_match", "at_risk_inventory"],
  };
  expect(runtime.submitCommand(move, 10_110).accepted).toBe(true);
  const attack = {
    session_id: session.sessionId,
    participant_id: "alpha",
    character_id: "alpha-char",
    sequence: 2,
    command_type: "BASIC_ATTACK",
    payload: { target: "beta-char" },
    client_timestamp_ms: 10_900,
    previous_hash: phase15StableHash(move),
    risk_confirmations: ["lootable_match", "at_risk_inventory"],
  };
  expect(runtime.submitCommand(attack, 10_920).accepted).toBe(true);

  const replayEvidence = runtime.assembleReplayEvidence({
    alpha: "sha256:" + "d".repeat(64),
    beta: "sha256:" + "d".repeat(64),
  });
  const replayDecision = enforcePhase15AntiCheatReplay({
    session,
    replayEvidence,
    commandLog: runtime.commandLog(),
    highValueRewardAttempt: true,
    rules: {
      allowedCommandTypes: ["MOVE_UNIT", "BASIC_ATTACK"],
      maxMovementDistanceByCommandType: { MOVE_UNIT: 3 },
      validCharactersByParticipant: { alpha: ["alpha-char"], beta: ["beta-char"] },
    },
  });
  expect(replayDecision.settlementGate).toBe("validator_review");

  const alphaAccount = "0x" + "a".repeat(40);
  const betaAccount = "0x" + "b".repeat(40);
  const deltas: Phase21EconomyBalanceDelta[] = [
    {
      account: alphaAccount,
      assetId: "0x" + "1".repeat(64),
      amount: "100",
      reasonHash: "0x" + "3".repeat(64),
    },
    {
      account: betaAccount,
      assetId: "0x" + "2".repeat(64),
      amount: "1",
      reasonHash: "0x" + "4".repeat(64),
    },
  ];

  return {
    chainId: 84532,
    settlementRegistryAddress: "0x" + "5".repeat(40),
    titleRegistryAddress: "0x" + "6".repeat(40),
    validatorAddress: "0x" + "7".repeat(40),
    settlementKind: "PvPResult",
    replayDecision,
    replayEvidence,
    participants: [
      { participantId: "alpha", account: alphaAccount },
      { participantId: "beta", account: betaAccount },
    ],
    postStateHash: "sha256:" + "8".repeat(64),
    resultHash: "sha256:" + "9".repeat(64),
    rewards: [
      { account: alphaAccount, assetId: deltas[0].assetId, amount: "100" },
      { account: betaAccount, assetId: deltas[1].assetId, amount: "1" },
    ],
    balanceDeltas: deltas,
    startingBalances: [{ account: alphaAccount, assetId: deltas[0].assetId, balance: "5" }],
    evidenceUri: "ipfs://phase21-validator-evidence",
    salt: "phase21-settlement-package",
  };
}

function buildReadyPhase21SettlementValidatorPolicy(
  settlementPackage: Phase21OnChainSettlementPackage,
): Phase21SettlementValidatorPolicy {
  return {
    chainId: settlementPackage.chainId,
    settlementRegistryAddress: settlementPackage.settlementRegistryAddress,
    approvedValidators: [settlementPackage.settlementInput.validator],
    maxBalanceDeltaCount: 4,
    maxPositiveDeltaByAsset: {
      ["0x" + "1".repeat(64)]: "500",
      ["0x" + "2".repeat(64)]: "50",
    },
    maxNegativeDeltaAbsByAsset: {
      ["0x" + "1".repeat(64)]: "50",
      ["0x" + "2".repeat(64)]: "50",
    },
    maxFinalBalanceByAsset: {
      ["0x" + "1".repeat(64)]: "1000",
      ["0x" + "2".repeat(64)]: "100",
    },
    requireIndexedSessionUniqueness: true,
  };
}

function buildCleanPhase15RiskPolicyDecision(settlementPackage: Phase21OnChainSettlementPackage) {
  return evaluatePhase15AccountDeviceSessionRiskPolicy(
    {
      highValueRewardThreshold: 500,
      repeatedPairEventThreshold: 3,
      blockedAccounts: [],
      requiredConfirmationsBySessionType: {
        lootable_arena: ["lootable_match", "at_risk_inventory"],
      },
    },
    {
      sessionId: settlementPackage.settlementInput.sessionId,
      sessionType: "lootable_arena",
      participants: settlementPackage.settlementInput.participants.map((account, index) => ({
        participantId: index === 0 ? "alpha" : "beta",
        account,
        deviceId: `device-${index + 1}`,
        trustTier: "standard",
        activeSessionIds: [settlementPackage.settlementInput.sessionId],
      })),
      rewardAttemptValue: 100,
      recentPairEvents: 0,
      pairEvents: [],
      commandConfirmations: [
        {
          participantId: "alpha",
          sequence: 1,
          confirmations: ["lootable_match", "at_risk_inventory"],
        },
      ],
    },
  );
}

function buildHighRiskPhase15RiskPolicyDecision(settlementPackage: Phase21OnChainSettlementPackage) {
  return evaluatePhase15AccountDeviceSessionRiskPolicy(
    {
      highValueRewardThreshold: 500,
      repeatedPairEventThreshold: 3,
      blockedAccounts: [],
      requiredConfirmationsBySessionType: {
        lootable_arena: ["lootable_match", "at_risk_inventory"],
      },
    },
    {
      sessionId: settlementPackage.settlementInput.sessionId,
      sessionType: "lootable_arena",
      participants: settlementPackage.settlementInput.participants.map((account, index) => ({
        participantId: index === 0 ? "alpha" : "beta",
        account,
        deviceId: "shared-device",
        trustTier: index === 0 ? "new" : "restricted",
        activeSessionIds:
          index === 0
            ? [settlementPackage.settlementInput.sessionId, "parallel-risk-session"]
            : [settlementPackage.settlementInput.sessionId],
      })),
      rewardAttemptValue: 1_250,
      recentPairEvents: 4,
      pairEvents: [
        {
          sourceAccount: settlementPackage.settlementInput.participants[0]!,
          targetAccount: settlementPackage.settlementInput.participants[1]!,
          eventType: "loot",
          count: 4,
        },
      ],
      commandConfirmations: [
        {
          participantId: "alpha",
          sequence: 1,
          confirmations: ["lootable_match"],
        },
      ],
    },
  );
}

function buildEmptyPhase21SettlementIndexerDiff(chainId: number): Phase21SettlementIndexerDiff {
  return {
    schemaVersion: "phase21.settlement_indexer_diff.v1",
    authority: "non_canonical_settlement_indexer_mirror",
    chainId,
    fromVersion: "phase21-settlement-empty",
    toVersion: "phase21-settlement-empty",
    changedSettlements: [],
    changedBalances: [],
    warnings: ["settlement_indexer_is_rebuildable_not_canonical"],
    canonicalAuthority: false,
  };
}

function buildPhase09GuiManifestMetadata(): Phase09GuiManifestMetadata {
  return {
    manifestId: "phase09_gui_dev_manifest",
    manifestKind: "gui",
    manifestPath: "content/gui-manifests/dev_gui_manifest_phase09_20260521.json",
    manifestVersion: "phase09-20260521",
    minimumClientVersion: "0.0.1-phase09",
    approvedStatus: "draft",
    packageHash: "sha256:" + "3".repeat(64),
    trustedRecordStatus: "verified_local_fixture",
    trustRootId: "local_non_production_test_root",
    localFixture: true,
    canonicalAuthority: false,
    settlementAuthority: false,
    warnings: [
      "gui_manifest_metadata_is_rebuildable_indexer_view",
      "local_fixture_trust_root_is_not_production_approval",
    ],
  };
}

function buildPhase09GuiManifestStatusEndpoint(): Phase09GuiManifestStatusEndpoint {
  return new Phase09GuiManifestStatusEndpoint(
    new Phase09InMemoryGuiManifestStatusProvider([buildPhase09GuiManifestMetadata()]),
  );
}

function buildEmptyPhase21SettlementEndpoint(): Phase21SettlementSyncEndpoint {
  return new Phase21SettlementSyncEndpoint({
    createSettlementDiff: (fromVersion, chainId) => ({
      ...buildEmptyPhase21SettlementIndexerDiff(chainId),
      fromVersion,
    }),
    getBalance: () => undefined,
  });
}

function buildEmptyPhase21TitleEndpoint(): Phase21TitleSyncEndpoint {
  return new Phase21TitleSyncEndpoint({
    getTitle: () => undefined,
    listTitlesByOwner: () => [],
  });
}

function buildEmptyPhase13GovernanceEndpoint(): Phase13GovernanceSyncEndpoint {
  return new Phase13GovernanceSyncEndpoint({
    createGovernanceDiff: (fromVersion, chainId) => ({
      schemaVersion: "phase13.governance_indexer_diff.v1",
      authority: "non_canonical_governance_indexer_mirror",
      chainId,
      fromVersion,
      toVersion: `phase13-governance-empty-${chainId}`,
      changedProposals: [],
      changedVotes: [],
      warnings: [
        "governance_indexer_is_rebuildable_not_canonical",
        "governance_indexer_cannot_activate_or_approve_canon",
      ],
      canonicalAuthority: false,
      activationAuthority: false,
    }),
    getProposal: () => undefined,
    listVotes: () => [],
  });
}

function buildReadyPhase21TitleIndexerDiff() {
  return {
    schemaVersion: "phase21.title_indexer_diff.v1",
    authority: "non_canonical_title_indexer_mirror",
    chainId: 84532,
    fromVersion: "phase21-title-empty",
    toVersion: "phase21-title-84532-300-2",
    changedTitles: [
      {
        titleId: "0x" + "7".repeat(64),
        kind: "LandDeed",
        definitionId: "0x" + "1".repeat(64),
        locationId: "0x" + "2".repeat(64),
        owner: "0x" + "a".repeat(40),
        manifestHash: "0x" + "3".repeat(64),
        transferable: true,
        atRisk: false,
        active: true,
        createdAt: "1700000000",
        updatedAt: "1700000100",
        lastEventKind: "TITLE_SETTLEMENT_TRANSFERRED",
        lastSettlementId: "0x" + "e".repeat(64),
        sourceBlockNumber: 300,
        sourceLogIndex: 2,
        sourceTransactionHash: "0x" + "f".repeat(64),
        canonicalAuthority: false,
      },
    ],
    warnings: ["title_indexer_is_rebuildable_not_canonical"],
    canonicalAuthority: false,
  } satisfies Phase21TitleIndexerDiff;
}

function buildReadyPhase13GovernanceIndexerDiff() {
  const proposalId = "0x" + "8".repeat(64);
  return {
    schemaVersion: "phase13.governance_indexer_diff.v1",
    authority: "non_canonical_governance_indexer_mirror",
    chainId: 84532,
    fromVersion: "phase13-governance-empty",
    toVersion: "phase13-governance-84532-301-2",
    changedProposals: [
      {
        proposalId,
        targetRecordId: "0x" + "1".repeat(64),
        manifestHash: "sha256:" + "2".repeat(64),
        proposer: "0x" + "3".repeat(40),
        contentPackageHash: "0x" + "4".repeat(64),
        proposalKind: "RegionExpansion",
        status: "APPROVED",
        previousStatus: "VOTING",
        yesVotes: "7",
        noVotes: "1",
        voteCount: 1,
        votingStartsAt: 100,
        votingEndsAt: 200,
        timelockEndsAt: 300,
        reasonHash: "0x" + "5".repeat(64),
        sourceBlockNumber: 301,
        sourceLogIndex: 2,
        sourceTransactionHash: "0x" + "6".repeat(64),
        lastEventName: "ProposalStatusChanged",
        canonicalAuthority: false,
      },
    ],
    changedVotes: [
      {
        proposalId,
        vote: {
          voter: "0x" + "7".repeat(40),
          supportVote: true,
          weight: "7",
          sourceBlockNumber: 301,
          sourceLogIndex: 1,
          sourceTransactionHash: "0x" + "9".repeat(64),
          canonicalAuthority: false,
        },
      },
    ],
    warnings: [
      "governance_indexer_is_rebuildable_not_canonical",
      "governance_indexer_cannot_activate_or_approve_canon",
    ],
    canonicalAuthority: false,
    activationAuthority: false,
  } satisfies Phase13GovernanceIndexerDiff;
}

function buildReadyPhase21SettlementConfirmation() {
  const settlementPackage = buildPhase21OnChainSettlementPackage(buildReadyPhase21SettlementPackageInput());
  const settlementId = "0x" + "e".repeat(64);
  const transactionHash = "0x" + "f".repeat(64);
  const diff: Phase21SettlementIndexerDiff = {
    schemaVersion: "phase21.settlement_indexer_diff.v1",
    authority: "non_canonical_settlement_indexer_mirror",
    chainId: settlementPackage.chainId,
    fromVersion: "phase21-settlement-empty",
    toVersion: "phase21-settlement-84532-300-1",
    changedSettlements: [
      {
        settlementId,
        sessionId: settlementPackage.settlementInput.sessionId,
        settlementKind: settlementPackage.settlementKind,
        validator: settlementPackage.settlementInput.validator,
        finalBalanceRoot: settlementPackage.finalBalanceRoot,
        participantCount: 2,
        balanceDeltaCount: 2,
        sourceBlockNumber: 300,
        sourceLogIndex: 0,
        sourceTransactionHash: transactionHash,
        status: "RECORDED",
        canonicalAuthority: false,
      },
    ],
    changedBalances: [
      {
        account: settlementPackage.balanceDeltas[0].account,
        assetId: settlementPackage.balanceDeltas[0].assetId,
        balance: "105",
        lastSettlementId: settlementId,
        lastReasonHash: settlementPackage.balanceDeltas[0].reasonHash,
        sourceBlockNumber: 300,
        sourceLogIndex: 1,
        canonicalAuthority: false,
      },
    ],
    warnings: ["settlement_indexer_is_rebuildable_not_canonical"],
    canonicalAuthority: false,
  };

  return {
    schemaVersion: "phase21.settlement_confirmation.v1",
    authority: "non_canonical_settlement_confirmation_indexer_handoff",
    canonicalAuthority: false,
    chainId: settlementPackage.chainId,
    transactionHash,
    receiptStatus: "success",
    settlementRegistryAddress: settlementPackage.settlementRegistryAddress,
    decodedLogCount: 2,
    ignoredLogCount: 0,
    blockers: [],
    warnings: ["settlement_indexer_is_rebuildable_not_canonical"],
    indexerDiff: diff,
  } as const;
}

function buildReadyPhase21BaseSepoliaDeployment() {
  return {
    universeRegistry: "0x" + "1".repeat(40),
    definitionRegistry: "0x" + "2".repeat(40),
    governanceProposalRegistry: "0x" + "3".repeat(40),
    settlementRegistry: "0x" + "4".repeat(40),
    titleRegistry: "0x" + "5".repeat(40),
    governance: "0x" + "6".repeat(40),
    guardian: "0x" + "7".repeat(40),
    chainId: 84532,
  };
}

function abiWords(words: string[]): string {
  return `0x${words.map((word) => word.replace(/^0x/, "").padStart(64, "0")).join("")}`;
}

function abiAddress(address: string): string {
  return `0x${address.replace(/^0x/, "").toLowerCase().padStart(64, "0")}`;
}

function abiTopicUint(value: number): string {
  return abiUint(value);
}

function abiUint(value: number | bigint): string {
  return `0x${BigInt(value).toString(16).padStart(64, "0")}`;
}

function abiInt(value: number | bigint): string {
  const asBigInt = BigInt(value);
  const encoded = asBigInt >= 0n ? asBigInt : (1n << 256n) + asBigInt;
  return `0x${encoded.toString(16).padStart(64, "0")}`;
}

function buildPersistedPhase08Record(options: {
  recordId: string;
  status: PersistedPhase08CanonRecord["status"];
  blockNumber: number;
}): PersistedPhase08CanonRecord {
  return {
    recordId: options.recordId,
    recordType: "World",
    status: options.status,
    manifestHash: "sha256:" + "a".repeat(64),
    contentUri: `cid://${options.recordId}`,
    schemaVersion: "8",
    rulesetVersion: "9",
    verifiedAtIso: new Date(0).toISOString(),
    sourceBlockNumber: options.blockNumber,
    sourceLogIndex: 0,
    sourceTransactionHash: "0x" + "1".repeat(64),
  };
}

let monitorResponseForRequestCounter = 0;

function monitorResponseForRequest(
  request: Phase21IndexerMonitorHttpRequest,
  healthTelemetry: Phase18TelemetryReport,
  responseHeadersByPath?: Record<string, Record<string, string>>,
): Phase21IndexerMonitorHttpResponse {
  const requestLogId = ++monitorResponseForRequestCounter;
  if (process.env.MONITOR_PROOF_DEBUG === "1") {
    console.log(`MONITOR_PROOF_DEBUG id=${requestLogId} request.url=${request.url}`);
  } else if (process.env.MONITOR_PROOF_TRACE === "1") {
    console.log(`MONITOR_PROOF_TRACE id=${requestLogId} request.url=${request.url}`);
  }
  const path = new URL(request.url).pathname;
  const normalizedPath = path.endsWith("/") && path.length > 1 ? path.replace(/\/+$/, "") : path;
  const matchingHeadersByPath =
    responseHeadersByPath?.[path] ??
    responseHeadersByPath?.[normalizedPath] ??
    Object.entries(responseHeadersByPath ?? {}).find(([pathPattern]) => {
      const normalizedPattern = pathPattern.endsWith("/") && pathPattern.length > 1 ? pathPattern.replace(/\/+$/, "") : pathPattern;
      return (
        path === pathPattern ||
        path === normalizedPattern ||
        normalizedPath === normalizedPattern ||
        path.endsWith(pathPattern) ||
        path.endsWith(normalizedPattern) ||
        normalizedPath.endsWith(pathPattern) ||
        normalizedPath.endsWith(normalizedPattern)
      );
    })?.[1] ??
    {};
  if (process.env.MONITOR_PROOF_DEBUG === "1") {
    console.log(
      `MONITOR_PROOF_DEBUG id=${requestLogId} path=${path} matching=${Object.keys(responseHeadersByPath ?? {}).join(",")}`,
    );
    console.log(`MONITOR_PROOF_DEBUG id=${requestLogId} headers=${JSON.stringify(matchingHeadersByPath)}`);
  }
  const responseHeaders = {
    "content-type": "application/json",
    ...matchingHeadersByPath,
  };
  if (process.env.MONITOR_PROOF_DEBUG === "1") {
    console.log(`MONITOR_PROOF_DEBUG id=${requestLogId} responseHeaders=${JSON.stringify(responseHeaders)}`);
  }
  if (path.endsWith(PHASE08_INDEXER_HEALTH_PATH)) {
    return {
      statusCode: 200,
      headers: responseHeaders,
      body: {
        authority: "non_canonical_indexer_health_endpoint",
        endpoint: PHASE08_INDEXER_HEALTH_PATH,
        status: "healthy",
        readyForTraffic: true,
        endpointLatencyMs: 5,
        report: {
          schemaVersion: "phase08.indexer.health.v1",
          authority: "non_canonical_indexer_observability",
          status: "healthy",
          checks: [],
          blockers: [],
          warnings: [],
          metrics: { recordCount: 1, activeRecordCount: 1, removedOrPausedRecordCount: 0 },
          telemetry: healthTelemetry,
        },
      },
    };
  }
  if (path.endsWith(PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH)) {
    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: {
        authority: "non_canonical_settlement_validator_http_service",
        endpoint: PHASE21_SETTLEMENT_VALIDATOR_HEALTH_PATH,
        readyForTraffic: true,
        policyLoaded: true,
        canonicalAuthority: false,
        checks: ["settlement_validator_http_service_non_canonical", "settlement_validator_policy_loaded"],
        blockers: [],
        warnings: ["settlement_validator_http_service_is_prebroadcast_not_chain_authority"],
      },
    };
  }
  if (path.endsWith(PHASE08_VERIFIED_CANON_SYNC_PATH)) {
    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: {
        authority: "non_canonical_indexer_api",
        ok: true,
      },
    };
  }
  if (path.endsWith(PHASE21_SETTLEMENT_SYNC_PATH)) {
    const body = request.body as { chainId?: number } | undefined;
    const chainId = body?.chainId ?? 0;
    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: {
        authority: "non_canonical_settlement_indexer_api",
        endpoint: PHASE21_SETTLEMENT_SYNC_PATH,
        diff: {
          schemaVersion: "phase21.settlement_indexer_diff.v1",
          authority: "non_canonical_settlement_indexer_mirror",
          chainId,
          fromVersion: "phase21-settlement-empty",
          toVersion: `phase21-settlement-${chainId}`,
          changedSettlements: [
            {
              settlementId: "0x" + "7".repeat(64),
              sessionId: "0x" + "1".repeat(64),
              settlementKind: "PvPResult",
              validator: "0x" + "2".repeat(40),
              finalBalanceRoot: "0x" + "3".repeat(64),
              participantCount: 2,
              balanceDeltaCount: 1,
              sourceBlockNumber: 101,
              sourceLogIndex: 2,
              sourceTransactionHash: "0x" + "4".repeat(64),
              status: "RECORDED",
              canonicalAuthority: false,
            },
          ],
          changedBalances: [
            {
              account: "0x" + "7".repeat(40),
              assetId: "0x" + "8".repeat(64),
              balance: "105",
              lastSettlementId: "0x" + "7".repeat(64),
              lastReasonHash: "0x" + "9".repeat(64),
              sourceBlockNumber: 101,
              sourceLogIndex: 3,
              canonicalAuthority: false,
            },
          ],
          warnings: ["settlement_indexer_is_rebuildable_not_canonical"],
        },
      },
    };
  }
  if (path.endsWith(PHASE21_ECONOMY_BALANCE_PATH)) {
    const body = request.body as { account?: string; assetId?: string } | undefined;
    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: {
        authority: "non_canonical_settlement_indexer_api",
        endpoint: PHASE21_ECONOMY_BALANCE_PATH,
        found: true,
        balance: {
          account: body?.account ?? "0x" + "7".repeat(40),
          assetId: body?.assetId ?? "0x" + "8".repeat(64),
          balance: "105",
          lastSettlementId: "0x" + "7".repeat(64),
          lastReasonHash: "0x" + "9".repeat(64),
          sourceBlockNumber: 111,
          sourceLogIndex: 2,
          canonicalAuthority: false,
        },
        canonicalAuthority: false,
        warnings: ["economy_balance_api_is_rebuildable_not_canonical"],
      },
    };
  }
  if (path.endsWith(PHASE13_GOVERNANCE_SYNC_PATH)) {
    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: {
        authority: "non_canonical_governance_indexer_api",
        endpoint: PHASE13_GOVERNANCE_SYNC_PATH,
        diff: buildReadyPhase13GovernanceIndexerDiff(),
      },
    };
  }
  if (path.endsWith(PHASE13_GOVERNANCE_PROPOSAL_PATH)) {
    const body = request.body as { proposalId?: string } | undefined;
    const diff = buildReadyPhase13GovernanceIndexerDiff();
    const proposal = diff.changedProposals.find((entry) => entry.proposalId === body?.proposalId);
    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: {
        authority: "non_canonical_governance_indexer_api",
        endpoint: PHASE13_GOVERNANCE_PROPOSAL_PATH,
        proposal,
        found: proposal !== undefined,
        canonicalAuthority: false,
        activationAuthority: false,
        warnings: ["governance_api_is_rebuildable_not_activation_or_canon"],
      },
    };
  }
  if (path.endsWith(PHASE13_GOVERNANCE_VOTES_PATH)) {
    const body = request.body as { proposalId?: string } | undefined;
    const diff = buildReadyPhase13GovernanceIndexerDiff();
    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: {
        authority: "non_canonical_governance_indexer_api",
        endpoint: PHASE13_GOVERNANCE_VOTES_PATH,
        proposalId: body?.proposalId ?? "",
        votes: diff.changedVotes.filter((entry) => entry.proposalId === body?.proposalId).map((entry) => entry.vote),
        canonicalAuthority: false,
        activationAuthority: false,
        warnings: ["governance_vote_api_is_rebuildable_not_activation_or_canon"],
      },
    };
  }
  if (path.endsWith(PHASE21_TITLE_GET_PATH)) {
    const body = request.body as { titleId?: string } | undefined;
    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: {
        authority: "non_canonical_title_indexer_api",
        endpoint: PHASE21_TITLE_GET_PATH,
        found: body?.titleId === "0x" + "9".repeat(64),
        canonicalAuthority: false,
        title:
          body?.titleId === "0x" + "9".repeat(64)
            ? {
                titleId: "0x" + "9".repeat(64),
                owner: "0x0000000000000000000000000000000000000009",
              }
            : undefined,
        warnings: ["title_api_is_rebuildable_not_canonical"],
      },
    };
  }
  if (path.endsWith(PHASE21_TITLES_BY_OWNER_PATH)) {
    const body = request.body as { owner?: string } | undefined;
    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: {
        authority: "non_canonical_title_indexer_api",
        endpoint: PHASE21_TITLES_BY_OWNER_PATH,
        canonicalAuthority: false,
        titles:
          body?.owner === "0x0000000000000000000000000000000000000009"
            ? [
                {
                  titleId: "0x" + "9".repeat(64),
                  owner: "0x0000000000000000000000000000000000000009",
                },
              ]
            : [],
        warnings: ["title_api_is_rebuildable_not_canonical"],
      },
    };
  }
  return {
    statusCode: 404,
    headers: responseHeaders,
    body: { ok: false, errors: ["unexpected_monitor_path"] },
  };
}

function buildPhase15ReplayDecisionForOperatorReview(kind: "clean" | "quarantine" | "reject") {
  const session = {
    sessionId: `phase15-operator-review-${kind}`,
    sessionType: kind === "clean" ? ("lootable_arena" as const) : kind === "quarantine" ? ("hostile_zone_pvp" as const) : ("ranked_pvp" as const),
    participants: ["alpha", "beta"],
    canonManifestHash: "sha256:" + "a".repeat(64),
    rulesetHash: "sha256:" + "b".repeat(64),
    preStateHash: "sha256:" + "c".repeat(64),
    reconnectGraceMs: 30_000,
    requiredRiskConfirmations: kind === "clean" ? ["lootable_match", "at_risk_inventory"] : [],
    createdAtMs: 1_000,
  };
  const runtime = new Phase15SessionRuntime(session);
  const command = {
    session_id: session.sessionId,
    participant_id: "alpha",
    character_id: "alpha-char",
    sequence: 1,
    command_type: "MOVE_UNIT",
    payload: { from: { x: 0, y: 0 }, to: kind === "quarantine" ? { x: 9, y: 0 } : { x: 1, y: 0 } },
    client_timestamp_ms: 1_100,
    previous_hash: session.preStateHash,
    risk_confirmations: kind === "clean" ? ["lootable_match", "at_risk_inventory"] : [],
  };
  expect(runtime.submitCommand(command, 1_130).accepted).toBe(true);
  const evidence = runtime.assembleReplayEvidence({
    alpha: "sha256:" + "d".repeat(64),
    beta: "sha256:" + "d".repeat(64),
  });
  const replayEvidence =
    kind === "reject"
      ? {
          ...evidence,
          command_log_hash: "sha256:" + "0".repeat(64),
        }
      : evidence;
  return enforcePhase15AntiCheatReplay({
    session,
    replayEvidence,
    commandLog: runtime.commandLog(),
    highValueRewardAttempt: true,
    repeatedPairEvents: kind === "quarantine" ? 3 : 0,
    rules: {
      allowedCommandTypes: ["MOVE_UNIT"],
      maxMovementDistanceByCommandType: { MOVE_UNIT: 3 },
      validCharactersByParticipant: { alpha: ["alpha-char"], beta: ["beta-char"] },
    },
  });
}

class FakeJsonRpcTransport implements JsonRpcTransport {
  readonly calls: { method: string; params: readonly unknown[] }[] = [];
  private readonly logs: Phase08JsonRpcLog[];

  constructor(logs: Phase08JsonRpcLog | Phase08JsonRpcLog[]) {
    this.logs = Array.isArray(logs) ? logs : [logs];
  }

  async request(method: string, params: readonly unknown[]): Promise<unknown> {
    this.calls.push({ method, params });
    if (method === "eth_chainId") return "0x14a34";
    if (method === "eth_getLogs") return this.logs;
    throw new Error(`Unexpected JSON-RPC method ${method}`);
  }
}

class FakeReorgJsonRpcTransport implements JsonRpcTransport {
  readonly calls: { method: string; params: readonly unknown[] }[] = [];

  constructor(readonly blocks: Map<string, unknown>) {}

  async request(method: string, params: readonly unknown[]): Promise<unknown> {
    this.calls.push({ method, params });
    if (method === "eth_chainId") return "0x14a34";
    if (method === "eth_getBlockByNumber") return this.blocks.get(String(params[0])) ?? null;
    throw new Error(`Unexpected JSON-RPC method ${method}`);
  }
}

class FakePhase08PostgresTransactionRunner implements Phase08PostgresTransactionRunner {
  readonly transactions: Phase08PostgresStatement[][] = [];
  readonly commits: boolean[] = [];

  constructor(private readonly failOnLabel?: Phase08PostgresStatementLabel) {}

  async transaction<T>(work: (client: Phase08PostgresTransactionClient) => Promise<T>): Promise<T> {
    const statements: Phase08PostgresStatement[] = [];
    const client: Phase08PostgresTransactionClient = {
      query: async (statement) => {
        statements.push(statement);
        if (statement.label === this.failOnLabel) {
          throw new Error(`Injected Phase 08 Postgres failure at ${statement.label}`);
        }
      },
    };

    try {
      const result = await work(client);
      this.transactions.push(statements);
      this.commits.push(true);
      return result;
    } catch (error) {
      this.transactions.push(statements);
      this.commits.push(false);
      throw error;
    }
  }
}

class FakePhase08PgPool implements Phase08PgLikePool {
  readonly client: FakePhase08PgClient;
  connectCount = 0;

  constructor(failOnTextIncludes?: string) {
    this.client = new FakePhase08PgClient(failOnTextIncludes);
  }

  async connect(): Promise<Phase08PgLikeClient> {
    this.connectCount += 1;
    return this.client;
  }
}

class FakePhase08PgClient implements Phase08PgLikeClient {
  readonly queries: { text: string; values?: readonly unknown[] }[] = [];
  readonly releaseErrors: (Error | undefined)[] = [];

  constructor(private readonly failOnTextIncludes?: string) {}

  async query(text: string, values?: readonly unknown[]): Promise<unknown> {
    this.queries.push({ text, values });
    if (this.failOnTextIncludes && text.includes(this.failOnTextIncludes)) {
      throw new Error(`Injected live Postgres failure for ${this.failOnTextIncludes}`);
    }
    return { rowCount: 1 };
  }

  release(error?: Error): void {
    this.releaseErrors.push(error);
  }
}

class FakePhase08FlakyTransactionRunner implements Phase08PostgresTransactionRunner {
  readonly transactions: Phase08PostgresStatement[][] = [];

  constructor(private readonly failures: unknown[]) {}

  async transaction<T>(work: (client: Phase08PostgresTransactionClient) => Promise<T>): Promise<T> {
    const statements: Phase08PostgresStatement[] = [];
    const result = await work({
      query: async (statement) => {
        statements.push(statement);
      },
    });
    this.transactions.push(statements);

    const failure = this.failures.shift();
    if (failure) throw failure;
    return result;
  }
}

function postgresError(code: string, message: string): Error & { code: string } {
  return Object.assign(new Error(message), { code });
}

function blockedFixtureForCli(
  fixture: Phase18PrivacyRequestInput,
  unsafeMarker: string,
): Phase18PrivacyRequestInput {
  return {
    ...fixture,
    privacyRequest: {
      ...fixture.privacyRequest,
      subjectHash: "userhash:no-matching-reports",
    },
    reports: [
      {
        ...fixture.reports[0],
        message: `Unsafe telemetry includes ${unsafeMarker}`,
      },
    ],
  };
}

function steppedClock(values: number[]): () => number {
  let index = 0;
  return () => values[Math.min(index++, values.length - 1)] ?? 0;
}

function buildReadyPhase08RuntimeEnv(): Record<string, string> {
  return {
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.rpcUrl]: "https://rpc.example.invalid/v2/not-a-committed-secret",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.databaseUrl]:
      "postgresql://indexer:secret-password@db.example.invalid:5432/frontier?sslmode=require",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.chainId]: "84532",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.contractAddresses]: ["0x" + "a".repeat(40), "0x" + "b".repeat(40)].join(","),
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.deploymentStartBlock]: "100",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.confirmationDepth]: "12",
    [PHASE08_INDEXER_RUNTIME_ENV_KEYS.healthPort]: "8080",
  };
}

function buildCanonRecordRegisteredRpcLog(input: {
  address: string;
  blockNumber: number;
  logIndex: number;
  recordId: string;
  contentKind: number;
  contentUri: string;
  manifestHash: string;
  schemaVersion: bigint;
  rulesetVersion: bigint;
  creator: string;
}): Phase08JsonRpcLog {
  return {
    address: input.address,
    blockNumber: quantityHex(input.blockNumber),
    transactionHash: "0x" + "1".repeat(64),
    logIndex: quantityHex(input.logIndex),
    topics: [CANON_RECORD_REGISTERED_TOPIC0, input.recordId, "0x" + word(input.contentKind), "0x" + "0".repeat(64)],
    data: encodeCanonRecordRegisteredData(
      input.manifestHash,
      input.contentUri,
      input.schemaVersion,
      input.rulesetVersion,
      input.creator,
    ),
  };
}

function encodeCanonRecordRegisteredData(
  manifestHash: string,
  contentUri: string,
  schemaVersion: bigint,
  rulesetVersion: bigint,
  creator: string,
): string {
  const contentUriHex = Buffer.from(contentUri, "utf8").toString("hex");
  const paddedContentUriHex = contentUriHex.padEnd(Math.ceil(contentUriHex.length / 64) * 64, "0");
  return (
    "0x" +
    [
      strip0x(manifestHash),
      word(160),
      word(schemaVersion),
      word(rulesetVersion),
      word(BigInt(`0x${strip0x(creator)}`)),
      word(contentUri.length),
      paddedContentUriHex,
    ].join("")
  );
}

function word(value: number | bigint): string {
  return BigInt(value).toString(16).padStart(64, "0");
}

function quantityHex(value: number): string {
  return `0x${value.toString(16)}`;
}

function strip0x(value: string): string {
  return value.startsWith("0x") ? value.slice(2) : value;
}

function buildRpcBlock(hash: string, parentHash: string): { hash: string; parentHash: string } {
  return { hash, parentHash };
}

