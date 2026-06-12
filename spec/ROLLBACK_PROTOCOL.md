---
title: "FrontierBattle Retrofit Rollback Protocol"
version: 0.1.0-frontierbattle
source_bundle: baseline-v1-retrofit
status: adopted-additively
---

# Rollback Protocol

The source bundle includes destructive rollback examples. In this repository, those commands are not automatic.

## Repo Rule

Use ordinary commits, targeted fixes, and explicit user-approved reverts. Do not run `git reset --hard`, `git checkout --`, or destructive filesystem rollback commands unless the user clearly asks for them.

## Triggers

- Full or targeted validation fails.
- Build breaks.
- User issues a HALT.

## Action

Fix forward when practical. If a change must be reverted, record why in the handoff/changelog and keep the worktree clean.

