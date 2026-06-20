from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
DATE = '20260521'
required = [
    f'PHASE_20_ROADMAP_PHASE20_{DATE}.md',
    f'PHASE_20_SOURCE_REVIEW_LOG_PHASE20_{DATE}.md',
    f'PRODUCTION_PACKAGING_PLAN_PHASE20_{DATE}.md',
    f'DEPLOYMENT_EXPORT_CHECKLIST_PHASE20_{DATE}.md',
    f'MOBILE_BUILD_CHECKLIST_PHASE20_{DATE}.md',
    f'DESKTOP_BUILD_CHECKLIST_PHASE20_{DATE}.md',
    f'WEB_BUILD_CHECKLIST_PHASE20_{DATE}.md',
    f'APP_SIGNING_NOTES_PHASE20_{DATE}.md',
    f'STORE_READINESS_CHECKLIST_PHASE20_{DATE}.md',
    f'SMART_CONTRACT_DEPLOYMENT_CHECKLIST_PHASE20_{DATE}.md',
    f'GOVERNANCE_DEPLOYMENT_CHECKLIST_PHASE20_{DATE}.md',
    f'INDEXER_DEPLOYMENT_CHECKLIST_PHASE20_{DATE}.md',
    f'MULTIPLAYER_DEPLOYMENT_NOTES_PHASE20_{DATE}.md',
    f'CICD_PLAN_PHASE20_{DATE}.md',
    f'RELEASE_VERSIONING_PLAN_PHASE20_{DATE}.md',
    f'CRASH_LOGGING_PLAN_PHASE20_{DATE}.md',
    f'TELEMETRY_PRIVACY_PLAN_PHASE20_{DATE}.md',
    f'BACKUP_RESTORE_PLAN_PHASE20_{DATE}.md',
    f'ROADMAP_STATUS_PHASE20_{DATE}.md',
    f'CHANGELOG_PHASE20_{DATE}.md',
    f'DECISIONS_PHASE20_{DATE}.md',
    f'GAPS_FOR_CODEX_PHASE20_{DATE}.md',
    f'BUILD_ROADMAP_PHASE20_{DATE}.md',
    f'release/phase20_release_gate_manifest_{DATE}.json',
    f'ops/deployment/phase20_environment_manifest_{DATE}.json',
    f'ops/deployment/phase20_backup_restore_runbook_{DATE}.md',
    f'tools/release/phase20_release_manifest_builder_{DATE}.ts',
    f'tools/release/phase20_release_gate_checker_{DATE}.ts',
    'tools/production-evidence/phase21_production_evidence_cli_20260620.ts',
    'tools/release/phase21_godot_web_export_evidence_bundle_cli_20260608.ts',
    'tools/release/phase21_godot_platform_export_evidence_bundle_cli_20260608.ts',
    f'.github/workflows/phase20_ci_plan_{DATE}.yml',
]
missing = [p for p in required if not (ROOT / p).exists()]
assert not missing, f'Missing Phase 20 artifacts: {missing}'

status = (ROOT / f'ROADMAP_STATUS_PHASE20_{DATE}.md').read_text()
assert 'Phase 20 is complete. Phase 21 is next.' in status
for stale in ['Phase 19 is complete. Phase 20 is next.', 'Phase 18 is complete. Phase 19 is next.', 'blockchain stack not selected', 'Phase 04']:
    assert stale not in status, f'Stale status language in roadmap status: {stale}'

packaging = (ROOT / f'PRODUCTION_PACKAGING_PLAN_PHASE20_{DATE}.md').read_text()
for term in ['Godot client', 'Smart contracts', 'Indexer/API', 'Release Channels', 'Release Blockers', 'Canon Package Rule']:
    assert term in packaging, f'Missing packaging term: {term}'

cicd = (ROOT / f'CICD_PLAN_PHASE20_{DATE}.md').read_text()
for term in ['Secret scan', 'Phase 19 tests', 'release manifest', 'Solidity/Foundry', 'Godot']:
    assert term.lower() in cicd.lower(), f'Missing CI/CD term: {term}'
workflow = (ROOT / f'.github/workflows/phase20_ci_plan_{DATE}.yml').read_text()
for term in [
    'FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: true',
    'actions/checkout@v6',
    'actions/setup-node@v6',
    'actions/setup-python@v6',
    'node-version: 24',
    'foundry-rs/foundry-toolchain@v1',
    'chickensoft-games/setup-godot@v2',
    'npm ci',
    'npm run validate:phase06-21',
    'npm run typecheck',
    'npm test',
    'npm run test:secrets',
    'npm run test:managed-secrets',
    'npm run test:external-audit',
    'npm run build:contracts',
    'npm run test:contracts',
    'npm run test:contracts:gas',
    'npm run deploy:contracts:dry-run',
    'npm run test:godot:phase',
    'npm run build:godot:headless',
    'npm run test:exports',
    'npm run test:export-execution',
    'npm run test:godot-web-evidence',
    'npm run test:godot-platform-evidence',
    'npm run test:signed-artifacts',
]:
    assert term in workflow, f'Missing CI workflow command: {term}'
for removed_placeholder in ['Godot export placeholder', 'Foundry placeholder', 'Foundry test placeholder']:
    assert removed_placeholder not in workflow, f'CI workflow still has placeholder: {removed_placeholder}'
export_presets = (ROOT / 'apps/godot-client/project/export_presets.cfg').read_text()
for platform in ['Android', 'iOS', 'Windows Desktop', 'macOS', 'Linux', 'Web']:
    assert f'platform="{platform}"' in export_presets, f'Missing Godot export profile: {platform}'
assert 'keystore/release=""' in export_presets
assert 'codesign/codesign=0' in export_presets
assert 'notarization/notarization=0' in export_presets

store = (ROOT / f'STORE_READINESS_CHECKLIST_PHASE20_{DATE}.md').read_text()
for term in ['No gambling/wagering framing', 'No purchasable credits', 'lootable PvP', 'hardcore death', 'Privacy policy']:
    assert term in store, f'Missing store-readiness term: {term}'

contract = (ROOT / f'SMART_CONTRACT_DEPLOYMENT_CHECKLIST_PHASE20_{DATE}.md').read_text()
for term in ['Foundry', 'audit', 'Base Sepolia', 'gas review', 'multisig']:
    assert term.lower() in contract.lower(), f'Missing contract deployment term: {term}'

manifest = json.loads((ROOT / f'release/phase20_release_gate_manifest_{DATE}.json').read_text())
assert manifest['phase'] == f'PHASE20_{DATE}'
assert 'release_manifest_signature' in manifest['required_gates']
assert 'failed_signature_verification' in manifest['production_blockers']
assert 'evidence only' in manifest['authority_boundary'].lower()
gate_checker = (ROOT / f'tools/release/phase20_release_gate_checker_{DATE}.ts').read_text()
for blocker in ['secret_scan_failed', 'phase19_regression_failed', 'phase20_packaging_failed', 'security_gate_failed', 'privacy_gate_failed', 'missing_signed_release_manifest', 'critical_findings_open']:
    assert blocker in gate_checker, f'Missing release gate blocker: {blocker}'
for term in [
    'reportHash',
    'computePhase20CiCdEvidenceReportHash',
    'computePhase21ProductionEvidenceReportHash',
    'cicd_evidence_gate_is_not_release_approval',
    'production_evidence_gate_is_not_release_approval',
    'godot_web_evidence_bundle_present',
    'web_browser_matrix_smoke_present',
    'desktop_installer_smoke_evidence_present',
    'mobile_store_readiness_evidence_present',
    'manifest_trust_evidence_present',
    'platform_export_evidence_bundle_present',
    'platform_promotion_evidence_present',
    'promotion_pipeline_evidence_present',
]:
    assert term in gate_checker, f'Missing release evidence self-hash term: {term}'
production_evidence_tool = (ROOT / 'tools/production-evidence/phase21_production_evidence_cli_20260620.ts').read_text()
for term in [
    'runPhase21ProductionEvidenceCli',
    'evaluatePhase21ProductionEvidenceReadiness',
    'Phase21ProductionEvidenceInput',
    '--manifest-trust-evidence-present',
    '--platform-export-evidence-bundle-present',
    '--platform-promotion-evidence-present',
    '--promotion-pipeline-evidence-present',
    'PHASE21_PLATFORM_LEGAL_SECURITY_PRIVACY_APPROVALS_PRESENT',
    'ready_for_release_review',
    'non-canonical Phase 21 production evidence report',
]:
    assert term in production_evidence_tool, f'Missing production evidence CLI term: {term}'
manifest_builder = (ROOT / f'tools/release/phase20_release_manifest_builder_{DATE}.ts').read_text()
for field in ['releaseId', 'packageHashes', 'schemaVersions', 'contractAddresses', 'signature']:
    assert field in manifest_builder, f'Missing release manifest field: {field}'

web_export_evidence = (ROOT / 'tools/release/phase21_godot_web_export_evidence_bundle_cli_20260608.ts').read_text()
for term in [
    'phase21.godot_web_export_evidence_bundle.v1',
    'non_canonical_godot_web_export_evidence_bundle',
    'ready_for_web_export_review',
    'godot_web_smoke_probe_hash_bound',
    'godot_web_smoke_coop_header_missing',
    'godot_web_browser_smoke_report_passed',
    'godot_web_browser_matrix_report_passed',
    'godot_web_browser_matrix_report_hash_verified',
    'browserMatrixSmokeHash',
    'browserSmokePageHash',
    'reportHash',
    'computePhase21GodotWebExportEvidenceBundleReportHash',
    'local_browser_smoke_is_not_real_device_matrix_or_platform_approval',
    'signed_or_notarized_web_release_artifact',
    'releaseApprovalAuthority: false',
]:
    assert term in web_export_evidence, f'Missing Web export evidence term: {term}'

web_browser_matrix = (ROOT / 'tools/release/phase21_godot_web_browser_matrix_smoke_cli_20260620.ts').read_text()
for term in [
    'phase21.godot_web_browser_matrix_smoke.v1',
    'non_canonical_godot_web_browser_matrix_smoke',
    'LOCAL_BROWSER_MATRIX_NOT_DEVICE_LAB_OR_PLATFORM_APPROVAL',
    'browser_matrix_two_browser_families_covered',
    'browser_profile_report_hash_verified',
    'real_device_browser_matrix_smoke',
    'godot_web_browser_matrix_is_local_desktop_smoke_not_real_device_lab',
    'releaseApprovalAuthority: false',
    'computePhase21GodotWebBrowserMatrixSmokeReportHash',
]:
    assert term in web_browser_matrix, f'Missing Web browser matrix smoke term: {term}'

platform_export_evidence = (ROOT / 'tools/release/phase21_godot_platform_export_evidence_bundle_cli_20260608.ts').read_text()
for term in [
    'phase21.godot_platform_export_evidence_bundle.v1',
    'non_canonical_godot_platform_export_evidence_bundle',
    'ready_for_unsigned_platform_export_review',
    'godot_platform_export_artifact_bound',
    'godot_web_evidence_report_ready',
    'computePhase21GodotPlatformExportEvidenceBundleReportHash',
    'godot_web_evidence_report_hash_mismatch',
    'godot_web_evidence_report_hash_verified',
    'godot_web_browser_matrix_smoke_hash_bound',
    'godot_web_browser_matrix_report_hash_verified',
    'godot_web_browser_matrix_summary_bound',
    'webBrowserMatrixSmokeHash',
    'externalPlatformReviewBlockers',
    'real_device_browser_matrix_smoke',
    'releaseApprovalAuthority: false',
]:
    assert term in platform_export_evidence, f'Missing platform export evidence term: {term}'

source_review = (ROOT / f'PHASE_20_SOURCE_REVIEW_LOG_PHASE20_{DATE}.md').read_text()
assert 'Extracted Phase 19 Bundle Sources' in source_review
assert 'Active Markdown Sources' in source_review

print('Phase 20 validation passed: 11 check groups passed.')
