# TELEMETRY PRIVACY AND SECURITY — PHASE18_20260521

## Core Privacy Rule

```text
Collect the minimum diagnostic context needed to fix bugs. Do not collect secrets. Do not put private crash logs on-chain by default.
```

## Never Collect

- seed phrases
- private keys
- raw wallet secrets
- raw auth tokens
- bearer tokens
- session cookies
- full local file paths when avoidable
- unnecessary personal data
- payment data
- full chat/private messages unless explicitly submitted by the user for a bug report

## Redaction Rules

The redactor must scan:

- log buffers
- stack traces
- headers
- URLs
- form fields
- serialized state snippets
- screenshot metadata, where accessible

For sensitive values, replace with deterministic-safe labels such as:

```text
[REDACTED_SECRET]
[REDACTED_TOKEN]
[REDACTED_PRIVATE_KEY]
[REDACTED_SEED_PHRASE]
[REDACTED_AUTH_HEADER]
```

## Consent / Opt Controls

Telemetry should support:

- crash-report opt-in/opt-out where legally required
- user-submitted bug reports
- optional screenshot attachment toggle
- visible diagnostics summary before manual submission
- deletion/retention controls where required

## Chain Boundary

Do not store private crash logs on-chain. On-chain records may reference high-level public incident IDs or governance/security reports only after human/governance review.

## Security Abuse Controls

The ingest API concept should include:

- request size limits
- rate limits
- spam detection
- attachment type/size validation
- duplicate suppression
- auth/session separation
- report quarantine for suspicious payloads
- no arbitrary script execution from reports

## Developer Handling Rule

Telemetry reports are sensitive operational data. Access must be limited, logged, and separated from public governance discussions unless a sanitized incident report is intentionally published.
