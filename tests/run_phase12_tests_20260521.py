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
    f"engine/world-runtime/phase12_chunk_streamer_{VER}.gd",
    "content/world-fixtures/phase21_world_streaming_stress_matrix_20260606.json",
    "tools/world/phase21_world_streaming_stress_matrix_20260606.ts",
    "content/world-fixtures/phase12_region_content_breadth_matrix_20260606.json",
    "tools/world/phase12_region_content_breadth_matrix_20260606.ts",
    "content/world-fixtures/phase12_procedural_preview_plan_20260608.json",
    "tools/world/phase12_procedural_preview_generator_20260608.ts",
    "content/world-fixtures/phase12_coordinate_registry_hook_fixture_20260608.json",
    "tools/world/phase12_coordinate_registry_hook_validator_20260608.ts",
    "tools/world/phase12_title_location_handoff_package_20260608.ts",
    "content/world-fixtures/phase12_content_addressed_asset_package_manifest_20260608.json",
    "tools/world/phase12_content_addressed_asset_fetcher_20260608.ts",
    "content/world-fixtures/phase12_region_proposal_indexer_fixture_20260608.json",
    "indexer/world-indexer/phase12_world_region_proposal_indexer_20260608.ts",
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

expansion_proposal = json.loads((ROOT / f"content/world-fixtures/dev_expansion_proposal_phase12_{VER}.json").read_text(encoding="utf-8"))
assert "placeholder" not in expansion_proposal.get("creator", "").lower(), "Phase 12 expansion proposal creator still uses placeholder identity"
assert expansion_proposal.get("creator") == "dev_creator_wallet_local_phase12_20260521"

world_map_view = (ROOT / "apps/godot-client/project/src/world/phase12_world_map_view_20260527.gd").read_text(encoding="utf-8")
for marker in [
    "verify_content_addressed_asset_package",
    "build_combat_session_handoff",
    "launch_combat_session",
    "return_from_combat_session",
    "combat_session_lifecycle_snapshot",
    "estimate_streaming_memory_budget",
    "CONTENT_ADDRESSED_ASSET_VERIFICATION_ONLY",
    "COMBAT_HANDOFF_PREVIEW_ONLY",
    "CLIENT_COMBAT_SESSION_LAUNCH_NOT_CANONICAL",
    "CLIENT_COMBAT_SESSION_RETURN_NOT_CANONICAL",
    "CLIENT_COMBAT_SESSION_LIFECYCLE_NOT_CANONICAL",
    "phase12.combat_session_launch.v1",
    "phase12.combat_session_return.v1",
    "phase12.combat_session_lifecycle.v1",
    "requires_on_chain_settlement_before_rewards",
    "LOCAL_MEMORY_BUDGET_ESTIMATE_ONLY",
    "phase12.minimap_render.v1",
    "CLIENT_MINIMAP_RENDER_NOT_CANONICAL",
    "MinimapGrid",
    "MinimapLegendLabel",
    "native_color_token_plus_text_symbol",
    "symbol_and_tooltip_not_color_only",
    "legend_plus_selected_state_plus_tooltips",
    "legend_hash",
    "semantic_label",
    "is_lower_hex",
]:
    assert marker in world_map_view, f"Phase 12 Godot world map view missing marker: {marker}"
for stale in ["is_upper_hex", "code >= 65", "code <= 70"]:
    assert stale not in world_map_view, f"Phase 12 Godot world map view retains stale hash validation term: {stale}"

chunk_streamer = (ROOT / f"engine/world-runtime/phase12_chunk_streamer_{VER}.gd").read_text(encoding="utf-8")
for marker in [
    "phase12.chunk_stream_fetch.v1",
    "phase12.chunk_stream_neighbor_ring.v1",
    "phase12.chunk_stream_snapshot.v1",
    "CLIENT_CHUNK_STREAMER_NOT_CANONICAL",
    "fetch_chunk_from_file",
    "fetch_chunk_from_catalog",
    "stream_neighbor_ring",
    "streaming_stress_snapshot",
    "phase12.chunk_stream_stress_snapshot.v1",
    "phase12_chunk_stream_stress_snapshot_emitted",
    "phase12_streaming_stress_preserves_non_canonical_boundary",
    "stress_memory_budget_exceeded",
    "local_preview_only_requires_canon_approval",
    "chunk_fetch_is_local_rehearsal_not_cdn_or_canonical_evidence",
    "phase12_chunk_streamer_preserves_non_canonical_boundary",
    "is_lower_hex",
]:
    assert marker in chunk_streamer, f"Phase 12 chunk streamer missing marker: {marker}"
for stale in ["return value.begins_with(\"sha256:\") and value.length() == 71", "is_upper_hex", "code >= 65", "code <= 70"]:
    assert stale not in chunk_streamer, f"Phase 12 chunk streamer retains stale hash validation term: {stale}"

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
    "anchor_dense_mobile_pathing",
    "twenty_five_chunk_desktop_sweep",
    "web_export_streaming_cap",
    "procedural_seed_replay_stability",
]:
    assert case_id in stress_case_ids, f"Phase 21 world stress matrix missing Phase 12 case: {case_id}"
for case in stress_matrix["stressCases"]:
    assert case["phase"] == "12", f"world stress case has wrong phase: {case['caseId']}"
    assert case["proceduralGenerator"]["authority"] == "local_preview_only", f"world stress generator is not preview-only: {case['caseId']}"
    assert case["proceduralGenerator"]["requiresCanonApproval"] is True, f"world stress generator missing canon approval boundary: {case['caseId']}"
    assert case["proceduralGenerator"]["inputHash"] != "sha256:407aef770bad2d0f780e7ec7470238abb25a838cc4680d2a644728f0d5668a1e", f"world stress generator retains repeated input hash: {case['caseId']}"
    assert "anchor_projection_stable" in case["expectedOutcomes"], f"world stress case missing anchor projection evidence: {case['caseId']}"
    assert "minimap_projection_stable" in case["expectedOutcomes"], f"world stress case missing minimap projection evidence: {case['caseId']}"
    assert "client_cache_not_canonical" in case["warnings"], f"world stress case missing cache authority warning: {case['caseId']}"
    assert re.fullmatch(r"sha256:[a-fA-F0-9]{64}", case["stressHash"]), f"world stress hash invalid: {case['caseId']}"

content_breadth = json.loads((ROOT / "content/world-fixtures/phase12_region_content_breadth_matrix_20260606.json").read_text(encoding="utf-8"))
assert content_breadth["schemaVersion"] == "phase12.region_content_breadth_matrix.v1"
assert content_breadth["authority"] == "LOCAL_REGION_CONTENT_BREADTH_NOT_CANONICAL"
assert content_breadth["canonicalAuthority"] is False
assert content_breadth["settlementAuthority"] is False
content_policy = content_breadth["validationPolicy"]
assert content_policy["requiresContentAddressedRefs"] is True
assert content_policy["requiresTravelWarnings"] is True
assert content_policy["requiresEncounterAnchors"] is True
assert content_policy["requiresMinimapCoverage"] is True
assert content_policy["requiresLocalMemoryEstimate"] is True
assert content_policy["clientCanCanonizeRegion"] is False
assert content_policy["clientCanSettleLocation"] is False
required_categories = {
    "terrain_taxonomy",
    "biome_catalog",
    "poi_taxonomy",
    "dungeon_format",
    "city_layout",
    "base_layout",
    "ship_layout",
    "travel_route",
    "encounter_anchor",
    "map_event",
}
covered_categories = {category for case in content_breadth["cases"] for category in case["categories"]}
missing_categories = required_categories - covered_categories
assert not missing_categories, f"Phase 12 content breadth missing categories: {sorted(missing_categories)}"
for case in content_breadth["cases"]:
    assert case["travelWarnings"], f"Phase 12 content case missing travel warnings: {case['caseId']}"
    assert case["encounterAnchors"], f"Phase 12 content case missing encounter anchors: {case['caseId']}"
    assert case["mapEvents"], f"Phase 12 content case missing map events: {case['caseId']}"
    assert case["memoryEstimateBytes"] > 0, f"Phase 12 content case missing memory estimate: {case['caseId']}"
    assert re.fullmatch(r"sha256:[a-fA-F0-9]{64}", case["contentHash"]), f"Phase 12 content case hash invalid: {case['caseId']}"

content_tool = (ROOT / "tools/world/phase12_region_content_breadth_matrix_20260606.ts").read_text(encoding="utf-8")
for marker in [
    "PHASE12_REQUIRED_REGION_CONTENT_CATEGORIES",
    "computePhase12RegionContentHash",
    "phase12.region_content_breadth_matrix_check.v1",
    "matrix_missing_required_category_cases",
    "matrix_policy_allows_client_location_settlement",
    "content_hash_mismatch",
    "ship_layout_type_mismatch",
]:
    assert marker in content_tool, f"Phase 12 content breadth validator missing marker: {marker}"

procedural_plan = json.loads((ROOT / "content/world-fixtures/phase12_procedural_preview_plan_20260608.json").read_text(encoding="utf-8"))
assert procedural_plan["schemaVersion"] == "phase12.procedural_preview_plan.v1"
assert procedural_plan["authority"] == "LOCAL_PROCEDURAL_PREVIEW_NOT_CANONICAL"
assert procedural_plan["canonicalAuthority"] is False
assert procedural_plan["settlementAuthority"] is False
assert procedural_plan["generator"]["authority"] == "local_preview_only"
assert procedural_plan["generator"]["requiresProtocolApproval"] is True
assert procedural_plan["activationPolicy"]["requiresOutputValidation"] is True
assert procedural_plan["activationPolicy"]["requiresResultHash"] is True
assert procedural_plan["activationPolicy"]["requiresProtocolApprovedGeneratorVersion"] is True
assert procedural_plan["activationPolicy"]["clientCanRegisterCanonRegion"] is False
assert procedural_plan["activationPolicy"]["clientCanSettleLocation"] is False
assert procedural_plan["activationPolicy"]["clientCanMintRewards"] is False
assert re.fullmatch(r"sha256:[a-fA-F0-9]{64}", procedural_plan["generator"]["inputHash"]), "procedural generator input hash invalid"
assert procedural_plan["generator"]["inputHash"] != "sha256:1200000000000000000000000000000000000000000000000000000020260608", "procedural generator input hash retains constructed placeholder"
for anchor_kind in ["safe_return", "encounter", "poi", "map_event"]:
    assert anchor_kind in procedural_plan["constraints"]["requiredAnchorKinds"], f"procedural preview missing anchor kind: {anchor_kind}"

procedural_tool = (ROOT / "tools/world/phase12_procedural_preview_generator_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase12.procedural_preview_check.v1",
    "non_canonical_phase12_procedural_preview_validator",
    "buildPhase12ProceduralPreviewOutput",
    "procedural_preview_hash_deterministic",
    "generator_protocol_approval_boundary_missing",
    "client_region_registration_allowed",
    "client_location_settlement_allowed",
    "generated_anchor_coverage_missing",
    "PROCEDURAL_PREVIEW_OUTPUT_NOT_CANONICAL",
    "computePhase12ProceduralPreviewGeneratorInputHash",
    "procedural_preview_generator_input_hash_verified",
    "generator_input_hash_mismatch",
]:
    assert marker in procedural_tool, f"Phase 12 procedural preview tool missing marker: {marker}"

procedural_hook = (ROOT / f"engine/world-runtime/phase12_procedural_generation_hook_{VER}.gd").read_text(encoding="utf-8")
for marker in [
    "build_local_procedural_preview",
    "procedural_preview_validation_snapshot",
    "phase12.procedural_preview_output.v1",
    "phase12.procedural_preview_check.v1",
    "CLIENT_PROCEDURAL_PREVIEW_VALIDATOR_NOT_CANONICAL",
    "PROCEDURAL_PREVIEW_OUTPUT_NOT_CANONICAL",
    "procedural_preview_requires_protocol_approval",
    "client_region_registration_allowed",
]:
    assert marker in procedural_hook, f"Phase 12 procedural generation hook missing marker: {marker}"

world_asset_manifest = json.loads((ROOT / "content/world-fixtures/phase12_content_addressed_asset_package_manifest_20260608.json").read_text(encoding="utf-8"))
assert world_asset_manifest["schemaVersion"] == "phase12.content_addressed_asset_package_manifest.v1"
assert world_asset_manifest["authority"] == "LOCAL_WORLD_ASSET_FETCH_MANIFEST_NOT_CANONICAL"
assert world_asset_manifest["canonicalAuthority"] is False
assert world_asset_manifest["settlementAuthority"] is False
asset_policy = world_asset_manifest["storagePolicy"]
assert asset_policy["requiresContentAddressedStorage"] is True
assert asset_policy["requiresSha256Verification"] is True
assert asset_policy["requiresMirrorFallback"] is True
assert asset_policy["requiresWorldManifestBinding"] is True
assert asset_policy["clientCanCanonizeFetchedContent"] is False
assert asset_policy["clientCanSettleLocationFromFetch"] is False
asset_kinds = {record["kind"] for record in world_asset_manifest["assetPackages"]}
for kind in ["region_manifest", "chunk_catalog", "collision_layer", "minimap_tile"]:
    assert kind in asset_kinds, f"Phase 12 world asset manifest missing kind: {kind}"
for record in world_asset_manifest["assetPackages"]:
    assert re.fullmatch(r"sha256:[a-f0-9]{64}", record["expectedSha256"]), f"world asset hash invalid: {record['packageId']}"
    assert record["contentUri"].startswith("local-cas://sha256/"), f"world asset package missing local CAS URI: {record['packageId']}"
    assert record["mirrors"], f"world asset package missing mirror fallback: {record['packageId']}"
    assert "world_manifest_hash_check" in record["requiredReview"], f"world asset package missing manifest review: {record['packageId']}"
    assert record["canonicalAuthority"] is False
    assert record["settlementAuthority"] is False

world_asset_fetcher = (ROOT / "tools/world/phase12_content_addressed_asset_fetcher_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "PHASE12_REQUIRED_WORLD_ASSET_KINDS",
    "phase12.content_addressed_asset_fetch.v1",
    "non_canonical_world_asset_fetch_rehearsal",
    "phase12_world_asset_hashes_verified",
    "manifest_missing_required_world_asset_kinds",
    "policy_allows_client_canon_from_fetch",
    "policy_allows_client_location_settlement_from_fetch",
    "world_asset_fetch_is_local_or_operator_rehearsal_not_deployed_cdn_evidence",
    "computePhase12WorldAssetFetchReportHash",
    "reportHash",
]:
    assert marker in world_asset_fetcher, f"Phase 12 world asset fetcher missing marker: {marker}"

coordinate_fixture = json.loads((ROOT / "content/world-fixtures/phase12_coordinate_registry_hook_fixture_20260608.json").read_text(encoding="utf-8"))
assert coordinate_fixture["schemaVersion"] == "phase12.coordinate_registry_hook_fixture.v1"
assert coordinate_fixture["authority"] == "LOCAL_COORDINATE_REGISTRY_HOOK_FIXTURE_NOT_CANONICAL"
assert coordinate_fixture["canonicalAuthority"] is False
assert coordinate_fixture["activationAuthority"] is False
assert coordinate_fixture["settlementAuthority"] is False
coordinate_policy = coordinate_fixture["registryPolicy"]
assert coordinate_policy["requiresApprovedWorldRecord"] is True
assert coordinate_policy["requiresRegionBounds"] is True
assert coordinate_policy["requiresZoneBoundsInsideRegion"] is True
assert coordinate_policy["requiresChunkBoundsInsideZone"] is True
assert coordinate_policy["requiresContentAddressedManifestHash"] is True
assert coordinate_policy["requiresGovernanceApprovalReference"] is True
assert coordinate_policy["requiresValidatorReviewBeforeLocationSettlement"] is True
assert coordinate_policy["clientCanRegisterCanonRegion"] is False
assert coordinate_policy["clientCanActivateRegion"] is False
assert coordinate_policy["clientCanSettleLocation"] is False
assert coordinate_fixture["expected"]["regionCount"] == len(coordinate_fixture["regions"])
assert coordinate_fixture["expected"]["zoneCount"] == len(coordinate_fixture["zones"])
assert coordinate_fixture["expected"]["chunkCount"] == len(coordinate_fixture["chunks"])
assert coordinate_fixture["expected"]["titleLocationHandoffCount"] == len(coordinate_fixture["titleLocationHandoffs"])
for region_record in coordinate_fixture["regions"]:
    assert re.fullmatch(r"0x[a-fA-F0-9]{64}", region_record["recordId"]), f"coordinate region record id invalid: {region_record['regionId']}"
    assert re.fullmatch(r"sha256:[a-f0-9]{64}", region_record["manifestHash"]), f"coordinate region manifest hash invalid: {region_record['regionId']}"
    assert region_record["assetManifestRef"].startswith("cid://"), f"coordinate region asset ref is not content-addressed: {region_record['regionId']}"
for zone_record in coordinate_fixture["zones"]:
    assert re.fullmatch(r"0x[a-fA-F0-9]{64}", zone_record["recordId"]), f"coordinate zone record id invalid: {zone_record['zoneId']}"
    assert re.fullmatch(r"sha256:[a-f0-9]{64}", zone_record["manifestHash"]), f"coordinate zone manifest hash invalid: {zone_record['zoneId']}"
for chunk_record in coordinate_fixture["chunks"]:
    assert re.fullmatch(r"sha256:[a-f0-9]{64}", chunk_record["contentHash"]), f"coordinate chunk content hash invalid: {chunk_record['chunkKey']}"
    assert re.fullmatch(r"sha256:[a-f0-9]{64}", chunk_record["collisionHash"]), f"coordinate chunk collision hash invalid: {chunk_record['chunkKey']}"
for handoff in coordinate_fixture["titleLocationHandoffs"]:
    assert "validator_review" in handoff["requiredReviews"], f"title location handoff missing validator review: {handoff['handoffId']}"
    assert "indexer_mirror_confirmation" in handoff["requiredReviews"], f"title location handoff missing indexer review: {handoff['handoffId']}"
    assert "on_chain_title_registry_setTitleLocation" in handoff["requiredReviews"], f"title location handoff missing on-chain review: {handoff['handoffId']}"
    assert handoff["clientCanSettleLocation"] is False
    assert handoff["settlementAuthority"] is False

coordinate_tool = (ROOT / "tools/world/phase12_coordinate_registry_hook_validator_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase12.coordinate_registry_hook_check.v1",
    "non_canonical_phase12_coordinate_registry_hook_validator",
    "evaluatePhase12CoordinateRegistryHookFixture",
    "coordinate_bounds_nested",
    "chunk_coordinates_inside_zones",
    "title_location_handoffs_review_bound",
    "policy_allows_client_location_settlement",
    "computePhase12CoordinateChunkContentHash",
    "computePhase12CoordinateChunkCollisionHash",
    "computePhase12CoordinateRegionManifestHash",
    "computePhase12CoordinateZoneManifestHash",
    "manifest_hash_mismatch",
    "content_hash_mismatch",
    "collision_hash_mismatch",
    "on_chain_title_registry_setTitleLocation",
    "coordinate_registry_hook_is_local_not_deployed",
]:
    assert marker in coordinate_tool, f"Phase 12 coordinate registry hook validator missing marker: {marker}"

title_location_package_tool = (ROOT / "tools/world/phase12_title_location_handoff_package_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase12.title_location_handoff_package.v1",
    "non_canonical_title_location_handoff_packager",
    "setTitleLocation(bytes32,bytes32)",
    "title_location_handoff_package_is_not_location_finality",
    "governance_signature_broadcast_and_chain_confirmation_remain_external",
    "validator_indexer_review_required_before_title_location_execution",
    "title_registry_address_missing_or_invalid",
    "target_location_not_in_coordinate_fixture",
    "locationSettlementAuthority: false",
    "computePhase12TitleLocationCallPackageHash",
    "validatePhase12TitleLocationCallPackages",
    "call_package_hashes_verified",
    "call_package_hash_invalid",
    "call_package_hash_mismatch",
]:
    assert marker in title_location_package_tool, f"Phase 12 title location handoff package missing marker: {marker}"
assert '.startsWith("sha256:")' not in title_location_package_tool, "Phase 12 title location package must not use prefix-only hash validation"

region_proposal_fixture = json.loads((ROOT / "content/world-fixtures/phase12_region_proposal_indexer_fixture_20260608.json").read_text(encoding="utf-8"))
assert region_proposal_fixture["schemaVersion"] == "phase12.world_region_proposal_indexer_fixture.v1"
assert region_proposal_fixture["authority"] == "LOCAL_WORLD_REGION_PROPOSAL_INDEXER_FIXTURE_NOT_CANONICAL"
assert region_proposal_fixture["canonicalAuthority"] is False
assert region_proposal_fixture["activationAuthority"] is False
assert region_proposal_fixture["settlementAuthority"] is False
event_kinds = {event["kind"] for event in region_proposal_fixture["events"]}
assert "CANON_REGISTERED" in event_kinds, "Phase 12 region proposal index fixture missing canon registration"
assert "GOVERNANCE_PROPOSAL_REGISTERED" in event_kinds, "Phase 12 region proposal index fixture missing governance proposal"
assert any(event["payload"].get("recordType") == "Region" for event in region_proposal_fixture["events"]), "fixture missing Region record"
assert any(event["payload"].get("recordType") == "Zone" for event in region_proposal_fixture["events"]), "fixture missing Zone record"
assert any(event["payload"].get("proposalKind") == "REGION_EXPANSION" for event in region_proposal_fixture["events"]), "fixture missing REGION_EXPANSION proposal"

region_proposal_indexer = (ROOT / "indexer/world-indexer/phase12_world_region_proposal_indexer_20260608.ts").read_text(encoding="utf-8")
for marker in [
    "phase12.world_region_proposal_indexer_diff.v1",
    "non_canonical_world_region_proposal_indexer_mirror",
    "Phase12WorldRegionProposalEventStore",
    "decodePhase12WorldRegionOrProposalLog",
    "GOVERNANCE_PROPOSAL_REGISTERED",
    "REGION_EXPANSION",
    "computePhase12RegionProposalEventManifestHash",
    "event_manifest_hash_mismatch",
    "world_region_proposal_indexer_cannot_activate_regions_or_settle_locations",
    "isPhase12WorldRegionProposalIndexerCanonicalAuthority",
    "activationAuthority: false",
    "settlementAuthority: false",
]:
    assert marker in region_proposal_indexer, f"Phase 12 region proposal indexer missing marker: {marker}"

print("Phase 12 validation passed: 12 check groups passed.")
