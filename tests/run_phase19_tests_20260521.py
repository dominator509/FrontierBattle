from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
DATE = '20260521'
required = [
    f'PHASE_19_ROADMAP_PHASE19_{DATE}.md',
    f'TEST_PLAN_PHASE19_{DATE}.md',
    f'SECURITY_PHASE19_{DATE}.md',
    f'PERFORMANCE_BUDGET_PHASE19_{DATE}.md',
    f'ANTI_CHEAT_AND_ABUSE_TEST_PLAN_PHASE19_{DATE}.md',
    f'ROADMAP_STATUS_PHASE19_{DATE}.md',
    f'CHANGELOG_PHASE19_{DATE}.md',
    f'DECISIONS_PHASE19_{DATE}.md',
    f'GAPS_FOR_CODEX_PHASE19_{DATE}.md',
    f'BUILD_ROADMAP_PHASE19_{DATE}.md',
    f'security/phase19_security_checklist_{DATE}.md',
    f'security/phase19_threat_model_{DATE}.md',
    f'tests/phase19_test_matrix_{DATE}.json',
    f'performance/phase19_performance_budget_manifest_{DATE}.json',
    f'security/phase19_abuse_case_matrix_{DATE}.json',
    f'tools/testing/phase19_security_gate_model_{DATE}.ts',
    f'tools/testing/phase19_test_registry_{DATE}.ts',
    f'engine/testing-runtime/phase19_determinism_test_harness_{DATE}.gd',
    f'engine/testing-runtime/phase19_performance_probe_{DATE}.gd',
    f'engine/testing-runtime/phase19_security_event_model_{DATE}.gd',
    'content/security-fixtures/phase19_local_security_evidence_package_20260606.json',
    'tools/security/phase19_local_security_evidence_package_20260606.ts',
]
missing = [p for p in required if not (ROOT / p).exists()]
assert not missing, f'Missing Phase 19 artifacts: {missing}'

plan = (ROOT / f'TEST_PLAN_PHASE19_{DATE}.md').read_text()
plan_l = plan.lower()
for term in [
    'unit tests', 'integration tests', 'deterministic simulation tests',
    'combat formula tests', 'save/load tests', 'content validation tests',
    'blockchain contract tests', 'governance tests', 'indexer tests',
    'client sync tests', 'GUI manifest tests', 'multiplayer desync tests',
    'network security tests', 'mobile performance tests', 'memory tests',
    'asset-loading tests', 'crash recovery tests', 'bug-reporting tests',
    'anti-cheat tests', 'abuse-case tests', 'fuzz/property tests'
]:
    assert term.lower() in plan_l, f'Missing test-plan term: {term}'

security = (ROOT / f'SECURITY_PHASE19_{DATE}.md').read_text()
for term in ['Never trust the client', 'seed phrases', 'private keys', 'auth tokens', 'high-value outcomes', 'deterministic replay']:
    assert term in security, f'Missing security term: {term}'

perf = (ROOT / f'PERFORMANCE_BUDGET_PHASE19_{DATE}.md').read_text()
assert 'targets, not proven measurements' in perf or 'targets until measured' in perf
assert 'Do not claim any budget is met until measured' in perf

status = (ROOT / f'ROADMAP_STATUS_PHASE19_{DATE}.md').read_text()
assert 'Phase 19 is complete. Phase 20 is next.' in status
assert 'Phase 18 is complete. Phase 19 is next.' not in status

matrix = json.loads((ROOT / f'tests/phase19_test_matrix_{DATE}.json').read_text())
assert matrix['phase'] == 'PHASE19_20260521'
assert 'anti_cheat' in matrix['domains']
assert 'fuzz_property' in matrix['domains']
abuse = json.loads((ROOT / f'security/phase19_abuse_case_matrix_{DATE}.json').read_text())
for term in ['seed_phrases', 'private_keys', 'auth_tokens']:
    assert term in abuse['prohibited_collection'], f'Missing prohibited collection: {term}'
for actor in ['client', 'local_cache', 'indexer', 'host', 'telemetry', 'creator_package_upload']:
    assert actor in abuse['untrusted'], f'Missing untrusted actor: {actor}'
for outcome in ['lootable_pvp', 'rare_drop', 'bounty_claim', 'hardcore_death', 'title_transfer', 'canon_activation']:
    assert outcome in abuse['high_risk_outcomes'], f'Missing high-risk outcome: {outcome}'
for control in ['deterministic_replay', 'hash_verification', 'schema_validation', 'delayed_settlement', 'redaction']:
    assert control in abuse['required_controls'], f'Missing required control: {control}'
security_gate = (ROOT / f'tools/testing/phase19_security_gate_model_{DATE}.ts').read_text()
for term in ['evidence_only', 'deterministic_replay', 'canon_activation', 'creator_package_upload']:
    assert term in security_gate, f'Missing security gate term: {term}'
integrity_monitor = (ROOT / f'networking/anti-cheat/phase15_network_integrity_monitor_{DATE}.ts').read_text()
for term in [
    'non_canonical_anti_cheat_review',
    'command_timing_anomaly',
    'impossible_movement',
    'replay_determinism_mismatch',
    'reward_quarantine_required',
]:
    assert term in integrity_monitor, f'Missing anti-cheat integrity monitor term: {term}'
replay_enforcer = (ROOT / f'networking/anti-cheat/phase15_anti_cheat_replay_enforcer_{DATE}.ts').read_text()
for term in [
    'non_canonical_anti_cheat_replay_enforcement',
    'deterministic_replay_hashes_verified',
    'settlement_quarantined_pending_replay_review',
    'settlement_blocked_by_replay_enforcement',
    'clientSettlementAllowed: false',
]:
    assert term in replay_enforcer, f'Missing anti-cheat replay enforcement term: {term}'
security_evidence_package = (ROOT / 'content/security-fixtures/phase19_local_security_evidence_package_20260606.json').read_text()
for term in [
    'phase19.local_security_evidence_package.v1',
    'LOCAL_SECURITY_EVIDENCE_PACKAGE_NOT_AUDIT',
    'anti_cheat_replay',
    'transport_simulation',
    'world_streaming_stress',
    'telemetry_crash_paths',
    'chunk_streaming_telemetry_stress',
    'minimap_render_telemetry',
    'visual_surface_telemetry',
    'host_abuse_reputation_rehearsal',
    'repo_schema_fixture_matrix',
    'phase18.chunk_streaming_stress_telemetry.v1',
    'phase18.minimap_render_telemetry.v1',
    'phase18.visual_surface_telemetry.v1',
    'phase16.host_abuse_reputation_matrix_report.v1',
    'non_canonical_host_abuse_reputation_rehearsal',
    'phase21.schema_fixture_matrix.v1',
    'repo_json_schema_validation_uses_ajv_2020',
    'all_content_schemas_have_fixture_pairs',
    'schema_fixture_matrix_has_no_canonical_authority',
    'schema_fixture_matrix_has_no_settlement_authority',
    'host_high_risk_eligibility_covered',
    'host_ban_state_covered',
    'host_suspension_state_covered',
    'minimap_render_telemetry_is_local_diagnostic_only',
    'visual_surface_telemetry_is_local_diagnostic_only',
    'phase14_visual_surface_is_presentation_evidence_not_final_art',
    'production_telemetry_upload_requires_deployed_privacy_approval',
    'completed_smart_contract_audit',
    'legal_security_privacy_signoff',
    '"auditAuthority": false',
    '"releaseApprovalAuthority": false',
]:
    assert term in security_evidence_package, f'Missing local security evidence package term: {term}'
security_evidence_tool = (ROOT / 'tools/security/phase19_local_security_evidence_package_20260606.ts').read_text()
for term in [
    'phase19.local_security_evidence_package_report.v1',
    'non_canonical_phase19_local_security_evidence_packager',
    'local_security_evidence_package_is_not_audit_evidence',
    'package_claims_audit_authority',
    'package_claims_release_approval',
    'required_markers_missing',
    'chunk_streaming_telemetry_stress',
    'minimap_render_telemetry',
    'visual_surface_telemetry',
    'host_abuse_reputation_rehearsal',
    'repo_schema_fixture_matrix',
    'computePhase19LocalSecurityEvidenceRefHash',
    'reportHash: string',
    'computePhase19LocalSecurityEvidenceReportHash',
    'content_hash_mismatch',
    'redactSecretScanReport',
]:
    assert term in security_evidence_tool, f'Missing local security evidence tool term: {term}'
test_registry = (ROOT / f'tools/testing/phase19_test_registry_{DATE}.ts').read_text()
for term in ['REQUIRED_PHASE19_TEST_DOMAINS', 'do not directly settle canon', 'hardcore death']:
    assert term in test_registry, f'Missing test registry term: {term}'
runtime_checks = {
    f'engine/testing-runtime/phase19_determinism_test_harness_{DATE}.gd': ['class_name', 'deterministic_replay_evidence_only', 'settlement_allowed'],
    f'engine/testing-runtime/phase19_performance_probe_{DATE}.gd': ['class_name', 'targets_not_measured', 'release_claim_allowed'],
    f'engine/testing-runtime/phase19_security_event_model_{DATE}.gd': ['class_name', 'HIGH_RISK_OUTCOMES', 'requires_review', 'settlement_allowed'],
}
for rel, terms in runtime_checks.items():
    text = (ROOT / rel).read_text()
    for term in terms:
        assert term in text, f'{rel} missing runtime term: {term}'

print('Phase 19 validation passed: 12 check groups passed.')
