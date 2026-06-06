from pathlib import Path
import json, re
ROOT = Path(__file__).resolve().parents[1]
VER = "20260521"
required = [
    f"PHASE_12_ROADMAP_PHASE12_{VER}.md",
    f"PHASE_12_SOURCE_REVIEW_LOG_PHASE12_{VER}.md",
    f"LARGE_WORLD_MAP_SYSTEM_PHASE12_{VER}.md",
    f"WORLD_REGION_FORMAT_PHASE12_{VER}.md",
    f"WORLD_DESIGN_SPEC_PHASE12_{VER}.md",
    f"ROADMAP_STATUS_PHASE12_{VER}.md",
    f"CHANGELOG_PHASE12_{VER}.md",
    f"DECISIONS_PHASE12_{VER}.md",
    f"GAPS_FOR_CODEX_PHASE12_{VER}.md",
    f"BUILD_ROADMAP_PHASE12_{VER}.md",
    f"content/schemas/world_region_manifest_phase12_{VER}.schema.json",
    f"content/schemas/world_chunk_phase12_{VER}.schema.json",
    f"content/schemas/world_expansion_proposal_phase12_{VER}.schema.json",
    f"content/world-fixtures/dev_region_manifest_phase12_{VER}.json",
    f"content/world-fixtures/dev_chunk_phase12_{VER}.json",
    f"content/world-fixtures/dev_expansion_proposal_phase12_{VER}.json",
    "content/world-fixtures/phase21_world_streaming_stress_matrix_20260606.json",
    "tools/world/phase21_world_streaming_stress_matrix_20260606.ts",
]
missing = [p for p in required if not (ROOT / p).exists()]
assert not missing, f"Missing required Phase 12 files: {missing}"

for p in ROOT.glob(f"*PHASE12_{VER}*.md"):
    assert "PHASE12_" in p.name or "PHASE_12" in p.name

status_files = [ROOT / f"ROADMAP_STATUS_PHASE12_{VER}.md", ROOT / f"BUILD_ROADMAP_PHASE12_{VER}.md", ROOT / f"GAPS_FOR_CODEX_PHASE12_{VER}.md"]
stale = ["blockchain stack not selected", "Phase 04 current", "Phase 07 next", "Phase 08 next", "Phase 09 next", "Phase 10 next", "Phase 11 next", "Current phase: Phase 11"]
for p in status_files:
    txt = p.read_text(encoding="utf-8")
    assert "Phase 12 complete" in txt, f"{p.name} missing Phase 12 complete"
    assert "Phase 13" in txt, f"{p.name} missing Phase 13 next"
    lower = txt.lower()
    for phrase in stale:
        assert phrase.lower() not in lower, f"{p.name} contains stale phrase: {phrase}"

spec = (ROOT / f"LARGE_WORLD_MAP_SYSTEM_PHASE12_{VER}.md").read_text(encoding="utf-8")
for phrase in ["client cache is never canonical authority", "Encounter anchors do not mint loot or XP", "No legacy maps"]:
    assert phrase in spec, f"Large world spec missing authority/clean-room phrase: {phrase}"

world_map_view = (ROOT / "apps/godot-client/project/src/world/phase12_world_map_view_20260527.gd").read_text(encoding="utf-8")
for marker in [
    "verify_content_addressed_asset_package",
    "build_combat_session_handoff",
    "estimate_streaming_memory_budget",
    "CONTENT_ADDRESSED_ASSET_VERIFICATION_ONLY",
    "COMBAT_HANDOFF_PREVIEW_ONLY",
    "LOCAL_MEMORY_BUDGET_ESTIMATE_ONLY",
    "phase12.minimap_render.v1",
    "CLIENT_MINIMAP_RENDER_NOT_CANONICAL",
    "MinimapGrid",
    "native_color_token_plus_text_symbol",
    "symbol_and_tooltip_not_color_only",
]:
    assert marker in world_map_view, f"Phase 12 Godot world map view missing marker: {marker}"

source_log = (ROOT / f"PHASE_12_SOURCE_REVIEW_LOG_PHASE12_{VER}.md").read_text(encoding="utf-8")
assert "Markdown files reviewed:" in source_log
assert "clean_room_blockchain_tactical_rpg_master_prompt.md" in source_log
assert "WORLD_DESIGN_SPEC.md" in source_log

region = json.loads((ROOT / f"content/world-fixtures/dev_region_manifest_phase12_{VER}.json").read_text(encoding="utf-8"))
assert region["schema_version"] == "phase12.20260521"
assert any(z["safety"] == "hostile" and z.get("warning_required") for z in region["zones"])
assert any(z["safety"] == "hardcore" and z.get("warning_required") for z in region["zones"])
assert re.fullmatch(r"sha256:[a-fA-F0-9]{64}", region["manifest_hash"]), "region manifest hash must be content-addressed sha256"

chunk = json.loads((ROOT / f"content/world-fixtures/dev_chunk_phase12_{VER}.json").read_text(encoding="utf-8"))
assert re.fullmatch(r"sha256:[a-fA-F0-9]{64}", chunk["content_hash"]), "chunk content hash must be content-addressed sha256"

proposal = json.loads((ROOT / f"content/world-fixtures/dev_expansion_proposal_phase12_{VER}.json").read_text(encoding="utf-8"))
assert proposal["governance_status"] == "draft"
assert proposal["governance_status"] != "active_canon"
for key in ["region_manifest_hash", "validation_report_hash", "anti_bot_report_hash", "balance_report_hash"]:
    assert re.fullmatch(r"sha256:[a-fA-F0-9]{64}", proposal[key]), f"proposal {key} must be content-addressed sha256"

stress_matrix = json.loads((ROOT / "content/world-fixtures/phase21_world_streaming_stress_matrix_20260606.json").read_text(encoding="utf-8"))
assert stress_matrix["schemaVersion"] == "phase21.world_streaming_stress_matrix.v1"
assert stress_matrix["canonicalAuthority"] is False
assert stress_matrix["settlementAuthority"] is False
policy = stress_matrix["validationPolicy"]
assert policy["requiresMemoryBudgetAssertions"] is True
assert policy["requiresMinimapProjectionCoverage"] is True
assert policy["requiresProceduralPreviewBoundary"] is True
assert policy["clientCanRegisterCanonRegion"] is False
assert policy["clientCanSettleLocation"] is False
stress_case_ids = {case["caseId"] for case in stress_matrix["stressCases"]}
for case_id in [
    "nine_chunk_neighbor_ring",
    "twenty_five_chunk_desktop_sweep",
    "web_export_streaming_cap",
    "procedural_seed_replay_stability",
]:
    assert case_id in stress_case_ids, f"Phase 21 world stress matrix missing Phase 12 case: {case_id}"
for case in stress_matrix["stressCases"]:
    assert case["phase"] == "12", f"world stress case has wrong phase: {case['caseId']}"
    assert case["proceduralGenerator"]["authority"] == "local_preview_only", f"world stress generator is not preview-only: {case['caseId']}"
    assert case["proceduralGenerator"]["requiresCanonApproval"] is True, f"world stress generator missing canon approval boundary: {case['caseId']}"
    assert "minimap_projection_stable" in case["expectedOutcomes"], f"world stress case missing minimap projection evidence: {case['caseId']}"
    assert "client_cache_not_canonical" in case["warnings"], f"world stress case missing cache authority warning: {case['caseId']}"
    assert re.fullmatch(r"sha256:[a-fA-F0-9]{64}", case["stressHash"]), f"world stress hash invalid: {case['caseId']}"

print("Phase 12 validation passed: 7 check groups passed.")
