# WEB BUILD CHECKLIST — PHASE 20 — 20260521

## Web Export Gates
- [ ] Confirm Godot web export compatibility with selected GDScript-first architecture.
- [ ] Confirm C# is not required for MVP web export.
- [ ] Test browser storage/cache behavior.
- [ ] Test content package fetch and hash verification.
- [ ] Test wallet connection boundaries separately from gameplay authority.
- [ ] Test reload/reconnect behavior.
- [ ] Confirm no secrets are bundled into static assets.
- [ ] Confirm CORS/CSP headers.
- [ ] Confirm WebAssembly/asset compression and CDN behavior.

## Web Risk Notes
- Browser clients are not authoritative.
- Web storage can be cleared or tampered with.
- Wallet UX varies by browser/device.
- Web build should support safe read/play flows even when wallet integration is unavailable.
