#!/usr/bin/env python3
from pathlib import Path
import json, re, sys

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
if "HOSTILE_ZONE_ENTRY" not in [w["warning_id"] for w in manifest["warnings"]]:
    fail("hostile zone warning missing from GUI manifest")
if "HARDCORE_ZONE_ENTRY" not in [w["warning_id"] for w in manifest["warnings"]]:
    fail("hardcore zone warning missing from GUI manifest")

spec = (ROOT / f"GUI_UPDATE_SYSTEM_PHASE09_{VERSION}.md").read_text(encoding="utf-8").lower()
for phrase in ["must not contain", "arbitrary scripts", "executable code", "presentation-only"]:
    if phrase not in spec:
        fail(f"GUI update system spec missing security phrase: {phrase}")

print("Phase 09 validation passed: 6 checks passed.")
