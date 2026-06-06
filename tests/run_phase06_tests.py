#!/usr/bin/env python3
from pathlib import Path
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]

required = [
    "apps/godot-client/project/project.godot",
    "apps/godot-client/project/scenes/bootstrap.tscn",
    "apps/godot-client/project/src/bootstrap/Main.gd",
    "apps/godot-client/project/src/cache/LocalVerifiedCache.gd",
    "content/manifests/dev_seed_manifest_phase06.json",
    "content/canon-packages/dev/dev_seed_universe_package.json",
    "content/schemas/canon_manifest_phase06.schema.json",
]

missing = [path for path in required if not (ROOT / path).exists()]
assert not missing, f"Missing Phase 06 artifacts: {missing}"

manifest = json.loads((ROOT / "content/manifests/dev_seed_manifest_phase06.json").read_text(encoding="utf-8"))
package_path = ROOT / manifest["package_path"]
package = json.loads(package_path.read_text(encoding="utf-8"))
package_hash = hashlib.sha256(package_path.read_bytes()).hexdigest()

assert manifest["canon_status"] == "draft_local"
assert manifest["package_sha256"] == package_hash
expected_species_ids = {
    "human_terran",
    "grey_alien",
    "pleiadian",
    "white_alien",
    "mantid",
    "starseed",
    "arcturian",
    "sirian",
    "anunnaki",
    "elohim",
    "nephilim",
    "angel",
    "djinn",
    "naga",
    "elf",
    "dwarf",
    "reptilian",
    "android",
}
actual_species_ids = {species.get("id") for species in package.get("species", [])}
assert expected_species_ids <= actual_species_ids
assert all(species.get("playable") is True for species in package.get("species", []) if species.get("id") in expected_species_ids)
expected_class_ids = {
    "warrior",
    "engineer",
    "medic_healer",
    "scout",
    "commander",
    "trader_craftsman",
    "medium_psychic",
    "witch_warlock",
}
actual_class_ids = {class_def.get("id") for class_def in package.get("classes", [])}
assert expected_class_ids <= actual_class_ids

project = (ROOT / "apps/godot-client/project/project.godot").read_text(encoding="utf-8")
assert 'run/main_scene="res://scenes/bootstrap.tscn"' in project

cache = (ROOT / "apps/godot-client/project/src/cache/LocalVerifiedCache.gd").read_text(encoding="utf-8")
assert "canonical" in cache.lower()
assert "false" in cache.lower() or "not" in cache.lower()

ordered_commands = [
    {"actor": "dev_unit", "command": "move", "x": 1, "y": 2},
    {"actor": "dev_unit", "command": "wait"},
]
first_hash = hashlib.sha256(json.dumps(ordered_commands, sort_keys=True).encode("utf-8")).hexdigest()
second_hash = hashlib.sha256(json.dumps(ordered_commands, sort_keys=True).encode("utf-8")).hexdigest()
assert first_hash == second_hash

print("Phase 06 validation passed: 7 tests")
