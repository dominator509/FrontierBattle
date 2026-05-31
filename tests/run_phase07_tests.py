#!/usr/bin/env python3
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]

required = [
    "PHASE_07_ROADMAP.md",
    "PHASE_07_VALIDATION_REPORT.md",
    "BLOCKCHAIN_WORLD_PROTOCOL.md",
    "SMART_CONTRACT_SPEC.md",
    "ON_CHAIN_DATA_SCHEMA.md",
    "content/schemas/on_chain_record_phase07.schema.json",
    "chain/contracts/src/UniverseAccess.sol",
    "chain/contracts/src/CanonicalTypes.sol",
    "chain/contracts/src/CanonManifestRegistry.sol",
    "chain/contracts/src/DefinitionRegistry.sol",
    "chain/contracts/src/TitleRegistry.sol",
    "chain/contracts/src/SettlementRegistry.sol",
    "chain/contracts/src/UniverseRegistry.sol",
    "chain/contracts/src/GovernanceProposalRegistry.sol",
]

missing = [path for path in required if not (ROOT / path).exists()]
assert not missing, f"Missing Phase 07 artifacts: {missing}"

canonical_types = (ROOT / "chain/contracts/src/CanonicalTypes.sol").read_text(encoding="utf-8")
for term in ["UniverseRoot", "Zone", "LawRuleset", "TitleKind", "GovernanceConfig", "SettlementKind", "BalanceDelta", "SettlementRecord"]:
    assert term in canonical_types, f"CanonicalTypes missing {term}"

canon_registry = (ROOT / "chain/contracts/src/CanonManifestRegistry.sol").read_text(encoding="utf-8")
for term in ["CanonRecordRegistered", "CanonRecordStatusChanged", "CanonRecordSuperseded"]:
    assert term in canon_registry, f"CanonManifestRegistry missing append-only event {term}"

title_registry = (ROOT / "chain/contracts/src/TitleRegistry.sol").read_text(encoding="utf-8")
assert "not a final ERC-721/ERC-1155 implementation" in title_registry
for term in ["settlementOperator", "settleTitleTransfer", "TitleSettlementTransferred"]:
    assert term in title_registry, f"TitleRegistry missing settlement transfer term {term}"

settlement_registry = (ROOT / "chain/contracts/src/SettlementRegistry.sol").read_text(encoding="utf-8")
for term in ["SettlementRecorded", "EconomyBalanceChanged", "FinalBalanceRootMismatch", "SessionAlreadySettled"]:
    assert term in settlement_registry, f"SettlementRegistry missing settlement/economy term {term}"

schema = json.loads((ROOT / "content/schemas/on_chain_record_phase07.schema.json").read_text(encoding="utf-8"))
for status in ["Draft", "Proposed", "Validated", "UnderReview", "Approved", "Timelocked", "Active", "Paused", "Deprecated", "Superseded", "Rejected"]:
    assert status in schema["properties"]["status"]["enum"], f"schema missing status {status}"

contract_text = "\n".join(path.read_text(encoding="utf-8") for path in (ROOT / "chain/contracts/src").glob("*.sol"))
for pattern in [r"private[_-]?key\s*=", r"mnemonic\s*=", r"mainnet.*broadcast"]:
    assert not re.search(pattern, contract_text, re.IGNORECASE), f"contract scaffold contains unsafe pattern {pattern}"

report = (ROOT / "PHASE_07_VALIDATION_REPORT.md").read_text(encoding="utf-8")
for phrase in ["Foundry installation", "Solidity compilation", "Foundry unit tests"]:
    assert phrase in report, f"Phase 07 report missing unverified Foundry boundary: {phrase}"

print("Phase 07 validation passed: 7 tests")
