# APP SIGNING NOTES — PHASE 20 — 20260521

## Rule
Signing credentials are never stored in the repository, generated artifacts, telemetry, content packages, or public CI logs.

## Signing Scope
- Android keystore.
- iOS signing certificate/provisioning profiles.
- Windows code-signing certificate.
- macOS signing/notarization credentials.
- Release manifest signing key.
- Canon package signing key, if separate from governance approval.

## Required Controls
- [ ] Store signing secrets in a dedicated secrets manager.
- [ ] Use least-privilege CI access.
- [ ] Require manual approval for production signing.
- [ ] Rotate compromised credentials.
- [ ] Log signing events without leaking secrets.
- [ ] Keep public verification hashes available.

## Signature Verification
Every released package should include a signed release manifest containing:
- build version
- commit/reference
- content hashes
- platform target
- export profile
- contract addresses for target environment
- indexer/API endpoint configuration class, not secrets
