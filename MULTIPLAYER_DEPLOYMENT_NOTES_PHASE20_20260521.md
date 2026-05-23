# MULTIPLAYER DEPLOYMENT NOTES — PHASE 20 — 20260521

## Deployment Components
- official session relay
- matchmaking/lobby service
- invite-code service
- replay/evidence submission endpoint
- host discovery service
- relay fallback service
- session validation worker

## Required Gates
- [ ] Session command-log integrity test.
- [ ] Desync detection test.
- [ ] Reconnect/mobile instability test.
- [ ] Host migration test.
- [ ] Abuse/rate-limit test.
- [ ] Replay retention test.
- [ ] Settlement-intent review test.

## Authority Rule
Multiplayer infrastructure coordinates sessions and evidence. It does not finalize XP, loot, NFT transfers, bounties, hardcore deaths, governance outcomes, or canon.
