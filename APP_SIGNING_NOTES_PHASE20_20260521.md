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

## Current Local Evidence Gate
`npm run test:signed-artifacts` validates a non-canonical signed-artifact evidence contract for Android, iOS, Windows, macOS, Linux, Web, release-manifest, and canon-package signatures. It requires SHA-256 artifact hashes, signature paths under `release/signatures/`, public verification hashes, managed signing-key references, redacted signing logs, manual approval evidence, protected signing environment evidence, and no raw signing material in the repository.

This gate is scaffold evidence only. It does not generate signatures, prove credentials exist, approve a release, notarize builds, or replace platform/security/legal signoff.

## Signature Verification
Every released package should include a signed release manifest containing:
- build version
- commit/reference
- content hashes
- platform target
- export profile
- contract addresses for target environment
- indexer/API endpoint configuration class, not secrets
