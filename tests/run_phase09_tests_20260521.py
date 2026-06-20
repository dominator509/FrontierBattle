#!/usr/bin/env python3
from pathlib import Path
import hashlib, json, re, sys

ROOT = Path(__file__).resolve().parents[1]
VERSION = "20260521"
REQUIRED = [
    f"PHASE_09_ROADMAP_PHASE09_{VERSION}.md",
    f"PHASE_09_SOURCE_REVIEW_LOG_PHASE09_{VERSION}.md",
    f"GUI_UPDATE_SYSTEM_PHASE09_{VERSION}.md",
    f"ROADMAP_STATUS_PHASE09_{VERSION}.md",
    f"CHANGELOG_PHASE09_{VERSION}.md",
    f"DECISIONS_PHASE09_{VERSION}.md",
    f"GAPS_FOR_CODEX_PHASE09_{VERSION}.md",
    f"BUILD_ROADMAP_PHASE09_{VERSION}.md",
    f"content/schemas/gui_manifest_phase09_{VERSION}.schema.json",
    f"content/gui-manifests/dev_gui_manifest_phase09_{VERSION}.json",
    f"engine/gui-runtime/phase09_gui_manifest_verifier_{VERSION}.gd",
    f"engine/gui-runtime/phase09_gui_manifest_loader_{VERSION}.gd",
    f"engine/gui-runtime/phase09_gui_update_service_{VERSION}.gd",
    f"engine/gui-runtime/phase09_gui_warning_model_{VERSION}.gd",
    f"engine/gui-runtime/phase09_platform_capability_detector_{VERSION}.gd",
    f"apps/godot-client/project/src/gui/phase09_gui_update_overlay_{VERSION}.gd",
]

def fail(msg):
    print("FAIL:", msg)
    sys.exit(1)

for rel in REQUIRED:
    p = ROOT / rel
    if not p.exists():
        fail(f"missing required file: {rel}")
    if VERSION not in p.name:
        fail(f"required generated file is not versioned: {rel}")

# Check stale current-phase claims in generated control docs.
stale_phrases = [
    "blockchain stack not selected",
    "current phase: phase 04",
    "phase 07 next",
    "phase 08 next",
    "phase 06 is next",
    "phase 07 is next",
    "phase 08 is next",
]
control = [
    f"ROADMAP_STATUS_PHASE09_{VERSION}.md",
    f"CHANGELOG_PHASE09_{VERSION}.md",
    f"DECISIONS_PHASE09_{VERSION}.md",
    f"GAPS_FOR_CODEX_PHASE09_{VERSION}.md",
    f"BUILD_ROADMAP_PHASE09_{VERSION}.md",
]
for rel in control:
    text = (ROOT / rel).read_text(encoding="utf-8").lower()
    if "phase 09 complete" not in text:
        fail(f"{rel} does not state Phase 09 complete")
    if "phase 10" not in text:
        fail(f"{rel} does not identify Phase 10 as next")
    for phrase in stale_phrases:
        if phrase in text:
            fail(f"{rel} contains stale phrase: {phrase}")

schema = json.loads((ROOT / f"content/schemas/gui_manifest_phase09_{VERSION}.schema.json").read_text())
manifest = json.loads((ROOT / f"content/gui-manifests/dev_gui_manifest_phase09_{VERSION}.json").read_text())
if manifest["security"]["allows_executable_code"] is not False:
    fail("GUI manifest allows executable code")
if manifest["security"]["allows_eval"] is not False:
    fail("GUI manifest allows eval")
if "dev_manifest_sha256" not in schema.get("properties", {}):
    fail("GUI manifest schema missing deterministic dev_manifest_sha256 metadata field")
if not re.fullmatch(r"[a-fA-F0-9]{64}", str(manifest.get("dev_manifest_sha256", ""))):
    fail("GUI manifest dev_manifest_sha256 must be 64 hex characters")
manifest_without_self_hash = dict(manifest)
manifest_without_self_hash.pop("dev_manifest_sha256", None)
manifest_without_self_hash.pop("trusted_record", None)
manifest_without_self_hash.pop("trustedRecord", None)
expected_manifest_sha256 = hashlib.sha256(
    (json.dumps(manifest_without_self_hash, indent=2) + "\n").encode("utf-8")
).hexdigest()
if manifest["dev_manifest_sha256"] != expected_manifest_sha256:
    fail("GUI manifest dev_manifest_sha256 does not match normalized manifest content")
if "HOSTILE_ZONE_ENTRY" not in [w["warning_id"] for w in manifest["warnings"]]:
    fail("hostile zone warning missing from GUI manifest")
if "HARDCORE_ZONE_ENTRY" not in [w["warning_id"] for w in manifest["warnings"]]:
    fail("hardcore zone warning missing from GUI manifest")
for asset_key, asset_ref in manifest.get("assets", {}).items():
    if "placeholder" in str(asset_ref).lower():
        fail(f"GUI manifest asset ref still uses placeholder value: {asset_key}")
for required_asset_ref in [
    "cid://dev/native-icon-sync-phase09-20260521",
    "cid://dev/native-icon-danger-phase09-20260521",
    "cid://dev/native-icon-update-phase09-20260521",
]:
    if required_asset_ref not in manifest.get("assets", {}).values():
        fail(f"GUI manifest missing reviewed dev asset ref: {required_asset_ref}")

spec = (ROOT / f"GUI_UPDATE_SYSTEM_PHASE09_{VERSION}.md").read_text(encoding="utf-8").lower()
for phrase in ["must not contain", "arbitrary scripts", "executable code", "presentation-only"]:
    if phrase not in spec:
        fail(f"GUI update system spec missing security phrase: {phrase}")

gui_manifest_verifier = (ROOT / f"engine/gui-runtime/phase09_gui_manifest_verifier_{VERSION}.gd").read_text(encoding="utf-8")
for phrase in [
    "var normalized := value.strip_edges()",
    "if not character in \"0123456789abcdef\"",
]:
    if phrase not in gui_manifest_verifier:
        fail(f"Phase 09 GUI manifest verifier missing strict hash marker: {phrase}")
for stale in ["var normalized := value.strip_edges().to_lower()", "is_upper_hex", "code >= 65", "code <= 70"]:
    if stale in gui_manifest_verifier:
        fail(f"Phase 09 GUI manifest verifier retains stale hash normalization term: {stale}")

capability_detector = (ROOT / f"engine/gui-runtime/phase09_platform_capability_detector_{VERSION}.gd").read_text(encoding="utf-8")
for phrase in [
    "phase09.platform_capability_snapshot.v1",
    "phase09.platform_manifest_support.v1",
    "CLIENT_PLATFORM_CAPABILITY_DETECTION_NOT_CERTIFICATION",
    "platform_capability_snapshot",
    "manifest_support_report",
    "phase09_manifest_platform_supported",
    "phase09_platform_capability_detection_preserves_non_canonical_boundary",
    "manifest_claims_canonical_authority",
]:
    if phrase not in capability_detector:
        fail(f"Phase 09 platform capability detector missing marker: {phrase}")

gui_manifest_status_endpoint = (ROOT / "indexer/api/phase09_gui_manifest_status_endpoint_20260607.ts").read_text(encoding="utf-8")
for phrase in [
    "phase09.gui_manifest_status.v1",
    "/phase09/gui-manifest/status",
    "non_canonical_gui_manifest_status_api",
    "trustedRecordStatus",
    "verified_local_fixture",
    "gui_manifest_status_is_indexer_metadata_not_canonical_authority",
    "production_trust_roots_chain_registration_and_platform_review_required",
]:
    if phrase not in gui_manifest_status_endpoint:
        fail(f"Phase 09 GUI manifest status endpoint missing marker: {phrase}")

print("Phase 09 validation passed: 6 checks passed.")
