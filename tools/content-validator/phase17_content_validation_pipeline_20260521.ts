import { assetReferenceIsProposalSafe, type Phase17AssetReference } from "./phase17_asset_reference_validator_20260521";
import { stableHashJson } from "../proposal-builder/phase17_content_packager_20260521";

export interface Phase17ValidationFinding {
  severity: 'info' | 'warning' | 'error';
  code: string;
  message: string;
}

export interface Phase17ContentModule {
  module_type: string;
  module_id: string;
  content_hash: string;
}

export interface Phase17EditorContentPack {
  schema_version: string;
  content_pack_id: string;
  content_pack_version: string;
  creator_id: string;
  content_mode: string;
  required_capabilities: string[];
  canon_status: string;
  declares_no_canonical_effect: boolean;
  manifest_hash: string;
  asset_manifest_hash: string;
  content_modules: Phase17ContentModule[];
  validation_requirements: string[];
  warnings: string[];
  governance_proposal_target?: string;
  activation_status?: string;
}

export interface Phase17ContentValidationReportInput {
  schema_version: string;
  content_pack_id: string;
  content_hash: string;
  asset_package_hash: string;
  can_submit_proposal: boolean;
  canonical_activation_allowed: boolean;
  findings: Phase17ValidationFinding[];
  governance_proposal_target?: string;
  validation_report_hash?: string;
}

export interface Phase17ValidationReport {
  contentPackId: string;
  schemaVersion: string;
  canSubmitProposal: boolean;
  findings: Phase17ValidationFinding[];
}

export interface Phase17CreatorContentReadinessInput {
  contentPack: Phase17EditorContentPack;
  manifest: unknown;
  assetManifest: unknown;
  assetReferences: Phase17AssetReference[];
  validationReport?: Phase17ContentValidationReportInput;
}

export interface Phase17CreatorContentReadinessReport {
  schemaVersion: 'phase17.creator_content_readiness.v1';
  authority: 'non_canonical_creator_content_validator';
  status: 'ready_for_proposal_review' | 'blocked';
  contentPackId: string;
  checks: string[];
  warnings: string[];
  blockers: string[];
  canSubmitProposal: boolean;
  canonicalActivationAllowed: false;
  computedManifestHash: string;
  computedAssetManifestHash: string;
  computedContentHash: string;
  computedAssetPackageHash: string;
  computedValidationReportHash?: string;
  unsafeAssetIds: string[];
  settlementAuthority: false;
}

const REQUIRED_VALIDATION_REQUIREMENTS = [
  'schema_validation',
  'asset_reference_validation',
  'canon_boundary_validation',
  'governance_review_before_activation',
] as const;

const REQUIRED_CAPABILITIES = ['content_validator', 'proposal_packager'] as const;
const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/;

export function validateCanonBoundary(contentPack: { canonStatus: string; declaresNoCanonicalEffect?: boolean }): Phase17ValidationFinding[] {
  const findings: Phase17ValidationFinding[] = [];
  if ((contentPack.canonStatus === 'local' || contentPack.canonStatus === 'draft') && !contentPack.declaresNoCanonicalEffect) {
    findings.push({ severity: 'error', code: 'LOCAL_CONTENT_MISSING_NON_CANON_WARNING', message: 'Local/draft content must declare no canonical effect.' });
  }
  return findings;
}

export function isPhase17CreatorContentReadinessCanonicalAuthority(): false {
  return false;
}

export function computePhase17EditorContentPackContentHash(contentPack: Phase17EditorContentPack): string {
  const { manifest_hash: _manifestHash, asset_manifest_hash: _assetManifestHash, ...hashableContentPack } = contentPack;
  return `sha256:${stableHashJson({
    schema_version: 'phase17.editor_content_pack_content_hash.v1',
    content_pack: hashableContentPack,
  })}`;
}

export function computePhase17ContentModuleHash(module: Phase17ContentModule): string {
  const { content_hash: _contentHash, ...hashableModule } = module;
  return `sha256:${stableHashJson({
    schema_version: 'phase17.content_module_hash.v1',
    module: hashableModule,
  })}`;
}

export function computePhase17AssetPackageHash(assetManifest: unknown): string {
  return `sha256:${stableHashJson({
    schema_version: 'phase17.asset_package_hash.v1',
    asset_manifest: assetManifest,
  })}`;
}

export function computePhase17ContentValidationReportHash(report: Phase17ContentValidationReportInput): string {
  const { validation_report_hash: _validationReportHash, ...hashableReport } = report;
  return `sha256:${stableHashJson({
    schema_version: 'phase17.content_validation_report_hash.v1',
    validation_report: hashableReport,
  })}`;
}

export function evaluatePhase17CreatorContentReadiness(
  input: Phase17CreatorContentReadinessInput,
): Phase17CreatorContentReadinessReport {
  const checks: string[] = [];
  const warnings: string[] = ['creator_content_readiness_gate_is_not_canonical_activation'];
  const blockers: string[] = [];
  const contentPack = input.contentPack;
  const computedManifestHash = `sha256:${stableHashJson(input.manifest)}`;
  const computedAssetManifestHash = `sha256:${stableHashJson(input.assetManifest)}`;
  const computedContentHash = computePhase17EditorContentPackContentHash(contentPack);
  const computedAssetPackageHash = computePhase17AssetPackageHash(input.assetManifest);
  const computedValidationReportHash = input.validationReport
    ? computePhase17ContentValidationReportHash(input.validationReport)
    : undefined;

  if (
    contentPack.schema_version === 'phase17_20260521' &&
    Boolean(contentPack.content_pack_id) &&
    Boolean(contentPack.creator_id) &&
    Array.isArray(contentPack.content_modules) &&
    contentPack.content_modules.length > 0
  ) {
    checks.push('creator_content_pack_shape_valid');
  } else {
    blockers.push('creator_content_pack_shape_invalid');
  }

  for (const capability of REQUIRED_CAPABILITIES) {
    if (!contentPack.required_capabilities.includes(capability)) {
      blockers.push(`missing_required_creator_capability:${capability}`);
    }
  }
  if (REQUIRED_CAPABILITIES.every((capability) => contentPack.required_capabilities.includes(capability))) {
    checks.push('creator_required_capabilities_present');
  }

  for (const requirement of REQUIRED_VALIDATION_REQUIREMENTS) {
    if (!contentPack.validation_requirements.includes(requirement)) {
      blockers.push(`missing_validation_requirement:${requirement}`);
    }
  }
  if (REQUIRED_VALIDATION_REQUIREMENTS.every((requirement) => contentPack.validation_requirements.includes(requirement))) {
    checks.push('creator_validation_requirements_present');
  }

  const canonFindings = validateCanonBoundary({
    canonStatus: contentPack.canon_status,
    declaresNoCanonicalEffect: contentPack.declares_no_canonical_effect,
  });
  blockers.push(...canonFindings.filter((finding) => finding.severity === 'error').map((finding) => finding.code));
  if (contentPack.declares_no_canonical_effect && contentPack.warnings.some((warning) => warning.includes('NON-CANONICAL'))) {
    checks.push('creator_canon_boundary_declared');
  } else {
    blockers.push('creator_non_canonical_warning_missing');
  }

  if (contentPack.canon_status === 'active' || contentPack.activation_status === 'active') {
    blockers.push('creator_pack_must_not_self_activate_canon');
  }

  if (contentPack.manifest_hash === computedManifestHash) {
    checks.push('creator_manifest_hash_matches_content');
  } else {
    blockers.push('creator_manifest_hash_mismatch');
  }

  if (contentPack.asset_manifest_hash === computedAssetManifestHash) {
    checks.push('creator_asset_manifest_hash_matches_assets');
  } else {
    blockers.push('creator_asset_manifest_hash_mismatch');
  }

  const moduleIds = new Set<string>();
  for (const module of contentPack.content_modules) {
    if (!module.module_id || !module.module_type || !SHA256_PATTERN.test(module.content_hash)) {
      blockers.push(`creator_module_shape_invalid:${module.module_id || 'unknown'}`);
    } else if (module.content_hash !== computePhase17ContentModuleHash(module)) {
      blockers.push(`creator_module_content_hash_mismatch:${module.module_id}`);
    }
    if (moduleIds.has(module.module_id)) {
      blockers.push(`creator_duplicate_module_id:${module.module_id}`);
    }
    moduleIds.add(module.module_id);
  }
  if (
    blockers.every((blocker) =>
      !blocker.startsWith('creator_module_shape_invalid') &&
      !blocker.startsWith('creator_module_content_hash_mismatch') &&
      !blocker.startsWith('creator_duplicate_module_id')
    )
  ) {
    checks.push('creator_content_modules_reference_hashes');
    checks.push('creator_content_module_hashes_verified');
  }

  const unsafeAssetIds = input.assetReferences
    .filter((asset) => !assetReferenceIsProposalSafe(asset))
    .map((asset) => asset.assetId || 'missing_asset_id');
  blockers.push(...unsafeAssetIds.map((assetId) => `unsafe_creator_asset_reference:${assetId}`));
  if (unsafeAssetIds.length === 0 && input.assetReferences.length > 0) {
    checks.push('creator_asset_references_proposal_safe');
  }

  if (input.validationReport) {
    if (input.validationReport.content_pack_id !== contentPack.content_pack_id) {
      blockers.push('creator_validation_report_pack_id_mismatch');
    }
    if (input.validationReport.canonical_activation_allowed) {
      blockers.push('creator_validation_report_must_not_allow_canonical_activation');
    }
    if (input.validationReport.can_submit_proposal && input.validationReport.findings.some((finding) => finding.severity === 'error')) {
      blockers.push('creator_validation_report_has_submit_with_errors');
    }
    if (input.validationReport.content_hash === computedContentHash) {
      checks.push('creator_validation_report_content_hash_matches_pack');
    } else {
      blockers.push('creator_validation_report_content_hash_mismatch');
    }
    if (input.validationReport.asset_package_hash === computedAssetPackageHash) {
      checks.push('creator_validation_report_asset_hash_matches_manifest');
    } else {
      blockers.push('creator_validation_report_asset_hash_mismatch');
    }
    if (input.validationReport.validation_report_hash) {
      if (input.validationReport.validation_report_hash === computedValidationReportHash) {
        checks.push('creator_validation_report_hash_matches_report');
      } else {
        blockers.push('creator_validation_report_hash_mismatch');
      }
    } else {
      warnings.push('creator_validation_report_hash_missing_for_local_fixture');
    }
    if (
      input.validationReport.content_pack_id === contentPack.content_pack_id &&
      !input.validationReport.canonical_activation_allowed
    ) {
      checks.push('creator_validation_report_preserves_non_canonical_boundary');
    }
  } else {
    blockers.push('creator_validation_report_missing');
  }

  const canSubmitProposal = blockers.length === 0 && contentPack.canon_status === 'submitted';
  if (contentPack.canon_status !== 'submitted') {
    warnings.push(`creator_pack_status_not_submitted:${contentPack.canon_status}`);
  }

  return {
    schemaVersion: 'phase17.creator_content_readiness.v1',
    authority: 'non_canonical_creator_content_validator',
    status: blockers.length === 0 ? 'ready_for_proposal_review' : 'blocked',
    contentPackId: contentPack.content_pack_id,
    checks,
    warnings,
    blockers: Array.from(new Set(blockers)),
    canSubmitProposal,
    canonicalActivationAllowed: false,
    computedManifestHash,
    computedAssetManifestHash,
    computedContentHash,
    computedAssetPackageHash,
    computedValidationReportHash,
    unsafeAssetIds,
    settlementAuthority: false,
  };
}
