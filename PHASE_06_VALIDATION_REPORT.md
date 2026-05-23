# PHASE_06_VALIDATION_REPORT.md

## Validation Performed

Command run:

```bash
cd /mnt/data/abandonware_resurrection_project
python3 tests/run_phase06_tests.py
```

Result:

```text
test_manifest_hash_matches_package ... ok
test_manifest_status_is_local_draft ... ok
test_package_has_baseline_human_species ... ok
test_cache_declares_not_canonical ... ok
test_project_declares_bootstrap_scene ... ok
test_required_files_exist ... ok
test_ordered_command_hash_is_stable ... ok

Ran 7 tests
OK
```

## What This Validates
- Phase 06 required scaffold files exist.
- Godot project points to the bootstrap scene.
- Local verified cache explicitly reports that it is not canonical authority.
- Placeholder manifest hash matches its content package.
- Placeholder canon package includes the baseline Human/Terran species fixture.
- A deterministic command fixture produces stable hash behavior.

## What This Does Not Validate
- Godot editor load.
- GDScript syntax/runtime execution.
- Mobile/desktop/web export.
- Blockchain/indexer connectivity.
- Production combat, RPG progression, law/bounty, land, economy, or anti-cheat behavior.

These gaps are recorded in `GAPS_FOR_CODEX.md`.
