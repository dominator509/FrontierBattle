#!/usr/bin/env python3
from pathlib import Path
import json, re, sys
ROOT = Path(__file__).resolve().parents[1]
errors=[]
required = [
    'PHASE_10_ROADMAP_PHASE10_20260521.md',
    'PHASE_10_SOURCE_REVIEW_LOG_PHASE10_20260521.md',
    'TACTICAL_COMBAT_ENGINE_PHASE10_20260521.md',
    'COMBAT_RESULT_FORMAT_PHASE10_20260521.md',
    'PHASE_10_VALIDATION_REPORT_PHASE10_20260521.md',
    'ROADMAP_STATUS_PHASE10_20260521.md',
    'CHANGELOG_PHASE10_20260521.md',
    'DECISIONS_PHASE10_20260521.md',
    'GAPS_FOR_CODEX_PHASE10_20260521.md',
    'BUILD_ROADMAP_PHASE10_20260521.md',
    'engine/combat-runtime/phase10_tactical_board_20260521.gd',
    'engine/combat-runtime/phase10_pathfinder_20260521.gd',
    'engine/combat-runtime/phase10_targeting_model_20260521.gd',
    'engine/combat-runtime/phase10_initiative_tracker_20260521.gd',
    'engine/combat-runtime/phase10_combat_resolver_20260521.gd',
    'engine/combat-runtime/phase10_status_engine_20260521.gd',
    'engine/combat-runtime/phase10_death_state_machine_20260521.gd',
    'engine/combat-runtime/phase10_combat_command_log_20260521.gd',
    'engine/combat-runtime/phase10_combat_result_formatter_20260521.gd',
    'engine/combat-runtime/phase10_encounter_fixture_loader_20260527.gd',
    'content/schemas/combat_result_phase10_20260521.schema.json',
    'content/combat-fixtures/dev_combat_result_phase10_20260521.json',
    'content/combat-fixtures/dev_encounter_fixture_phase10_20260527.json',
    'content/combat-fixtures/phase10_encounter_archetype_matrix_20260606.json',
    'tools/combat/phase10_encounter_archetype_matrix_20260606.ts',
    'content/combat-fixtures/phase10_combat_balance_matrix_20260607.json',
    'tools/combat/phase10_combat_balance_matrix_20260607.ts',
    'content/combat-fixtures/phase10_death_workflow_matrix_20260608.json',
    'tools/combat/phase10_death_workflow_matrix_20260608.ts',
    'content/gameplay-fixtures/phase21_gameplay_breadth_matrix_20260606.json',
    'tools/gameplay/phase21_gameplay_breadth_matrix_20260606.ts',
]
for rel in required:
    if not (ROOT/rel).exists(): errors.append(f'Missing required file: {rel}')

for rel in required:
    name=Path(rel).name
    is_cross_phase21_bridge = name.startswith('phase21_gameplay_breadth_matrix_20260606')
    if not is_cross_phase21_bridge and 'phase10' not in name.lower() and '20260521' not in name:
        errors.append(f'Unversioned Phase 10 artifact name: {rel}')

control_files = [
    'ROADMAP_STATUS_PHASE10_20260521.md','CHANGELOG_PHASE10_20260521.md','DECISIONS_PHASE10_20260521.md','GAPS_FOR_CODEX_PHASE10_20260521.md','BUILD_ROADMAP_PHASE10_20260521.md'
]
stale_patterns = [
    r'Current phase status:\s*Phase 0[0-9] complete',
    r'Next phase:\s*Phase 10',
    r'blockchain stack not selected',
    r'still in phase 4',
    r'Phase 09 is next',
]
for rel in control_files:
    txt=(ROOT/rel).read_text(encoding='utf-8')
    if 'Phase 10 complete' not in txt:
        errors.append(f'Control doc does not state Phase 10 complete: {rel}')
    if 'Phase 11' not in txt:
        errors.append(f'Control doc does not identify Phase 11 next: {rel}')
    for pat in stale_patterns:
        if re.search(pat, txt, re.IGNORECASE):
            errors.append(f'Stale phrase matched {pat} in {rel}')

combat_doc=(ROOT/'TACTICAL_COMBAT_ENGINE_PHASE10_20260521.md').read_text(encoding='utf-8')
for phrase in ['Client prediction','deterministic simulation','command log','on-chain settlement','not trusted as final authority']:
    if phrase.lower() not in combat_doc.lower():
        errors.append(f'Missing combat authority phrase: {phrase}')

fixture=json.loads((ROOT/'content/combat-fixtures/dev_combat_result_phase10_20260521.json').read_text())
if fixture.get('validation_status') != 'UNVALIDATED_CLIENT_SUMMARY':
    errors.append('Fixture must remain unvalidated client summary placeholder')
for key in ['starting_state_hash','command_log_hash','final_state_hash']:
    if not re.fullmatch(r'sha256:[a-f0-9]{64}', str(fixture.get(key,''))):
        errors.append(f'Fixture {key} must be content-addressed sha256')
if not re.fullmatch(r'sha256:[a-f0-9]{64}', str(fixture.get('canon_package_hash',''))):
    errors.append('Fixture canon_package_hash must be content-addressed sha256')

encounter_fixture=json.loads((ROOT/'content/combat-fixtures/dev_encounter_fixture_phase10_20260527.json').read_text())
if encounter_fixture.get('schema_version') != 'phase10_encounter_fixture_20260527':
    errors.append('Encounter fixture must use phase10_encounter_fixture_20260527 schema')
if encounter_fixture.get('canonical_authority') is not False:
    errors.append('Encounter fixture must not claim canonical authority')
if encounter_fixture.get('settlement_authority') is not False:
    errors.append('Encounter fixture must not claim settlement authority')
if not re.fullmatch(r'sha256:[a-f0-9]{64}', str(encounter_fixture.get('canon_package_hash',''))):
    errors.append('Encounter fixture canon_package_hash must be content-addressed sha256')
if len(encounter_fixture.get('units', [])) < 4:
    errors.append('Encounter fixture must expand beyond the two-unit smoke fixture')
if len({unit.get('team_id') for unit in encounter_fixture.get('units', [])}) < 2:
    errors.append('Encounter fixture must cover opposing teams')
if not encounter_fixture.get('win_conditions'):
    errors.append('Encounter fixture must define data-driven win conditions')
if 'validator_required_for_rewards' not in encounter_fixture.get('risk_flags', []):
    errors.append('Encounter fixture must keep reward validation explicit')

loader_source=(ROOT/'engine/combat-runtime/phase10_encounter_fixture_loader_20260527.gd').read_text(encoding='utf-8')
for phrase in ['fixture_claims_canonical_authority', 'duplicate_unit_id', 'unsupported_win_condition', '_valid_sha256', 'is_lower_hex']:
    if phrase not in loader_source:
        errors.append(f'Encounter loader missing validation phrase: {phrase}')
for stale in ['canon_package_hash", "")).begins_with("sha256:")', 'is_upper_hex', 'code >= 65', 'code <= 70']:
    if stale in loader_source:
        errors.append(f'Encounter loader retains stale hash validation term: {stale}')

view_source=(ROOT/'apps/godot-client/project/src/combat/phase10_tactical_combat_view_20260527.gd').read_text(encoding='utf-8')
for phrase in ['line_of_sight_blocked', '_has_line_of_sight']:
    if phrase not in view_source:
        errors.append(f'Tactical combat view missing line-of-sight runtime phrase: {phrase}')

gameplay_tool=(ROOT/'tools/gameplay/phase21_gameplay_breadth_matrix_20260606.ts').read_text(encoding='utf-8')
for phrase in ['computePhase21GameplayCombatFixtureHash', 'fixture_hash_mismatch']:
    if phrase not in gameplay_tool:
        errors.append(f'Phase 21 gameplay breadth validator missing combat hash phrase: {phrase}')

gameplay_matrix=json.loads((ROOT/'content/gameplay-fixtures/phase21_gameplay_breadth_matrix_20260606.json').read_text())
combat_case_ids={case.get('caseId') for case in gameplay_matrix.get('combatCases', [])}
for case_id in [
    'ranged_blocked_los',
    'melee_engagement',
    'status_dot_and_stun',
    'multi_objective_extract',
    'retreat_failure',
    'nonlethal_resolution',
]:
    if case_id not in combat_case_ids:
        errors.append(f'Phase 21 gameplay breadth matrix missing Phase 10 case: {case_id}')
for case in gameplay_matrix.get('combatCases', []):
    if case.get('phase') != '10':
        errors.append(f"Phase 21 combat breadth case has wrong phase: {case.get('caseId')}")
    if 'no_settlement' not in case.get('riskFlags', []):
        errors.append(f"Phase 21 combat breadth case can imply settlement: {case.get('caseId')}")
    if 'anti_cheat_replay_required' not in case.get('reviewRequirements', []):
        errors.append(f"Phase 21 combat breadth case missing replay review: {case.get('caseId')}")
    if not re.fullmatch(r'sha256:[a-f0-9]{64}', str(case.get('fixtureHash',''))):
        errors.append(f"Phase 21 combat breadth case fixture hash invalid: {case.get('caseId')}")

archetype_matrix=json.loads((ROOT/'content/combat-fixtures/phase10_encounter_archetype_matrix_20260606.json').read_text())
if archetype_matrix.get('schemaVersion') != 'phase10.encounter_archetype_matrix.v1':
    errors.append('Phase 10 encounter archetype matrix schema invalid')
if archetype_matrix.get('authority') != 'LOCAL_COMBAT_ARCHETYPE_FIXTURES_NOT_CANONICAL':
    errors.append('Phase 10 encounter archetype matrix authority invalid')
if archetype_matrix.get('canonicalAuthority') is not False:
    errors.append('Phase 10 encounter archetype matrix must not claim canonical authority')
if archetype_matrix.get('settlementAuthority') is not False:
    errors.append('Phase 10 encounter archetype matrix must not claim settlement authority')
required_archetypes={
    'ranged',
    'melee',
    'blocked_terrain',
    'status_effects',
    'multi_objective',
    'retreat_failure',
    'nonlethal_resolution',
}
declared_archetypes=set(archetype_matrix.get('requiredArchetypes', []))
covered_archetypes={archetype for case in archetype_matrix.get('cases', []) for archetype in case.get('archetypes', [])}
missing_declared=required_archetypes-declared_archetypes
missing_covered=required_archetypes-covered_archetypes
if missing_declared:
    errors.append(f'Phase 10 encounter archetype matrix missing declarations: {sorted(missing_declared)}')
if missing_covered:
    errors.append(f'Phase 10 encounter archetype matrix missing coverage: {sorted(missing_covered)}')
for case in archetype_matrix.get('cases', []):
    if 'no_settlement' not in case.get('riskFlags', []):
        errors.append(f"Phase 10 archetype case can imply settlement: {case.get('caseId')}")
    if 'validator_required_for_rewards' not in case.get('riskFlags', []):
        errors.append(f"Phase 10 archetype case missing reward validator flag: {case.get('caseId')}")
    if 'anti_cheat_replay_required' not in case.get('reviewRequirements', []):
        errors.append(f"Phase 10 archetype case missing anti-cheat replay review: {case.get('caseId')}")
    if not re.fullmatch(r'sha256:[a-fA-F0-9]{64}', str(case.get('caseHash',''))):
        errors.append(f"Phase 10 archetype case hash invalid: {case.get('caseId')}")

archetype_tool=(ROOT/'tools/combat/phase10_encounter_archetype_matrix_20260606.ts').read_text(encoding='utf-8')
for phrase in [
    'PHASE10_REQUIRED_ARCHETYPES',
    'phase10.encounter_archetype_matrix_check.v1',
    'matrix_missing_required_archetype_cases',
    'computePhase10EncounterArchetypeCaseHash',
    'case_hash_mismatch',
    'nonlethal_resolution_mode_missing',
    'matrix_policy_allows_client_settlement',
]:
    if phrase not in archetype_tool:
        errors.append(f'Phase 10 archetype validator missing phrase: {phrase}')

balance_matrix=json.loads((ROOT/'content/combat-fixtures/phase10_combat_balance_matrix_20260607.json').read_text())
if balance_matrix.get('schemaVersion') != 'phase10.combat_balance_matrix.v1':
    errors.append('Phase 10 combat balance matrix schema invalid')
if balance_matrix.get('authority') != 'LOCAL_COMBAT_BALANCE_MATRIX_NOT_CANONICAL':
    errors.append('Phase 10 combat balance matrix authority invalid')
if balance_matrix.get('canonicalAuthority') is not False:
    errors.append('Phase 10 combat balance matrix must not claim canonical authority')
if balance_matrix.get('settlementAuthority') is not False:
    errors.append('Phase 10 combat balance matrix must not claim settlement authority')
for phase in ['10', '11', '21']:
    if phase not in balance_matrix.get('sourcePhases', []):
        errors.append(f'Phase 10 combat balance matrix missing source phase: {phase}')
for term in [
    'phase10_rpg_stat_equipment_power_budget_v1',
    'human_engineer_rifle_budget',
    'grey_psion_status_budget',
    'dwarf_guardian_armor_budget',
    'reptilian_raider_melee_budget',
    'android_tactician_nonlethal_budget',
    'clientCanApplyOfficialRewards',
]:
    if term not in json.dumps(balance_matrix):
        errors.append(f'Phase 10 combat balance matrix missing term: {term}')
for case in balance_matrix.get('cases', []):
    if case.get('expected', {}).get('officialRewardsAllowed') is not False:
        errors.append(f"Phase 10 combat balance case can imply official rewards: {case.get('caseId')}")
    for requirement in [
        'manifest_formula_inputs_required',
        'anti_cheat_replay_required',
        'validator_review_for_rewards',
        'settlement_required_before_official_reward',
    ]:
        if requirement not in case.get('reviewRequirements', []):
            errors.append(f"Phase 10 combat balance case missing requirement {requirement}: {case.get('caseId')}")
    if not re.fullmatch(r'sha256:[a-fA-F0-9]{64}', str(case.get('caseHash',''))):
        errors.append(f"Phase 10 combat balance case hash invalid: {case.get('caseId')}")

balance_tool=(ROOT/'tools/combat/phase10_combat_balance_matrix_20260607.ts').read_text(encoding='utf-8')
for phrase in [
    'PHASE10_REQUIRED_COMBAT_BALANCE_CASES',
    'phase10.combat_balance_matrix_check.v1',
    'non_canonical_phase10_combat_balance_validator',
    'computePhase10CombatBalanceCaseHash',
    'case_hash_mismatch',
    'damage_preview_mismatch',
    'power_budget_exceeded',
    'official_reward_boundary_missing',
    'matrix_combat_formula_outputs_verified',
]:
    if phrase not in balance_tool:
        errors.append(f'Phase 10 combat balance validator missing phrase: {phrase}')

death_matrix=json.loads((ROOT/'content/combat-fixtures/phase10_death_workflow_matrix_20260608.json').read_text())
if death_matrix.get('schemaVersion') != 'phase10.death_workflow_matrix.v1':
    errors.append('Phase 10 death workflow matrix schema invalid')
if death_matrix.get('authority') != 'LOCAL_DEATH_WORKFLOW_MATRIX_NOT_CANONICAL':
    errors.append('Phase 10 death workflow matrix authority invalid')
if death_matrix.get('canonicalAuthority') is not False:
    errors.append('Phase 10 death workflow matrix must not claim canonical authority')
if death_matrix.get('settlementAuthority') is not False:
    errors.append('Phase 10 death workflow matrix must not claim settlement authority')
for phase in ['10', '11', '15', '21']:
    if phase not in death_matrix.get('sourcePhases', []):
        errors.append(f'Phase 10 death workflow matrix missing source phase: {phase}')
for term in [
    'downed_revival_window_preview',
    'lootable_corpse_escrow_handoff',
    'ghost_guardian_timer_handoff',
    'hardcore_death_review_hold',
    'nonlethal_incapacitation_no_loot',
    'clientCanApplyOfficialLoot',
    'clientCanApplyHardcoreFinality',
]:
    if term not in json.dumps(death_matrix):
        errors.append(f'Phase 10 death workflow matrix missing term: {term}')
for case in death_matrix.get('cases', []):
    if case.get('expected', {}).get('officialLootAllowed') is not False:
        errors.append(f"Phase 10 death workflow case can imply official loot: {case.get('caseId')}")
    if case.get('expected', {}).get('hardcoreFinalityAllowed') is not False:
        errors.append(f"Phase 10 death workflow case can imply hardcore finality: {case.get('caseId')}")
    for requirement in [
        'anti_cheat_replay_required',
        'validator_death_review_required',
        'settlement_required_before_official_loot',
        'settlement_required_before_hardcore_finality',
    ]:
        if requirement not in case.get('reviewRequirements', []):
            errors.append(f"Phase 10 death workflow case missing requirement {requirement}: {case.get('caseId')}")
    if not re.fullmatch(r'sha256:[a-fA-F0-9]{64}', str(case.get('caseHash',''))):
        errors.append(f"Phase 10 death workflow case hash invalid: {case.get('caseId')}")

death_tool=(ROOT/'tools/combat/phase10_death_workflow_matrix_20260608.ts').read_text(encoding='utf-8')
for phrase in [
    'PHASE10_REQUIRED_DEATH_WORKFLOW_CASES',
    'phase10.death_workflow_matrix_check.v1',
    'non_canonical_phase10_death_workflow_validator',
    'computePhase10DeathWorkflowCaseHash',
    'case_hash_mismatch',
    'death_state_mismatch',
    'corpse_escrow_timer_missing',
    'hardcore_confirmation_missing',
    'matrix_policy_allows_client_death_settlement',
]:
    if phrase not in death_tool:
        errors.append(f'Phase 10 death workflow validator missing phrase: {phrase}')

if errors:
    print('Phase 10 validation failed:')
    for e in errors: print('-', e)
    sys.exit(1)
print('Phase 10 validation passed: 7 check groups passed.')
