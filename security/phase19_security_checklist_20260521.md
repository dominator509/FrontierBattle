# SECURITY CHECKLIST — PHASE19_20260521

## Required Before Any Public High-Value Test

- [ ] Verify client cannot directly settle XP, loot, ownership, or canon.
- [ ] Verify local cache rebuild rejects mismatched hashes.
- [ ] Verify GUI/visual manifests cannot execute arbitrary code.
- [ ] Verify creator packages are private/local unless approved through governance.
- [ ] Verify telemetry redaction blocks secrets and auth tokens.
- [ ] Verify host/relay cannot finalize settlement.
- [ ] Verify strict sessions require replay/command-log validation.
- [ ] Verify high-value outcomes can be quarantined or delayed.
- [ ] Verify proposal activation requires timelock and approved hashes.
- [ ] Verify no private crash logs are placed on-chain by default.

## Deferred External Review

- [ ] Smart-contract audit.
- [ ] Multiplayer abuse review.
- [ ] Privacy/legal review.
- [ ] Platform compliance review.
- [ ] Mobile security review.
