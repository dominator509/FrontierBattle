# DESKTOP BUILD CHECKLIST — PHASE 20 — 20260521

## Windows
- [ ] Build export profile.
- [ ] Code-sign installer/executable outside repository.
- [ ] Smoke test startup, local cache, logging path, and crash report path.
- [ ] Test firewall/network permissions for multiplayer.

## macOS
- [ ] Build export profile.
- [ ] Code signing and notarization plan.
- [ ] Test Gatekeeper behavior.
- [ ] Confirm app data/cache/log directories are correct.

## Linux
- [ ] Build export profile.
- [ ] Decide AppImage/tar/deb/rpm packaging route.
- [ ] Test common distributions or containerized smoke tests.

## Desktop Gates
- [ ] Deterministic replay fixtures.
- [ ] Sync/cache rebuild.
- [ ] GUI manifest verification.
- [ ] Telemetry privacy defaults.
- [ ] Host/relay connection behavior.
