# MOBILE BUILD CHECKLIST — PHASE 20 — 20260521

## Android
- [ ] Configure Godot Android export templates.
- [ ] Configure package name/application ID.
- [ ] Configure keystore outside repository.
- [ ] Confirm blockchain/NFT disclosures are reviewed for Google Play.
- [ ] Confirm no claims that users can earn money from gameplay/trading.
- [ ] Confirm lootable/full-risk areas require explicit warning and confirmation.
- [ ] Confirm wallet/marketplace behavior is platform-compliant.
- [ ] Test install/update/uninstall/cache behavior.
- [ ] Test low-memory behavior and crash telemetry redaction.

## iOS
- [ ] Configure Godot iOS export and Xcode project requirements.
- [ ] Configure bundle identifier/team/profile outside repository.
- [ ] Confirm App Store NFT/wallet/unlock constraints are reviewed.
- [ ] Confirm no external purchase/power unlock flows violate platform rules.
- [ ] Confirm platform-limited client mode for wallet/trade/market functionality where required.
- [ ] Test TestFlight build, crash logs, background/resume, and network instability.

## Mobile-Specific Gates
- [ ] Touch UI readability.
- [ ] Accessibility settings.
- [ ] Battery/thermal budget.
- [ ] Offline queue behavior.
- [ ] Reconnect behavior.
- [ ] No accidental full-loot/hardcore entry.

## Non-Claim
Phase 20 does not certify Android or iOS store acceptance.
