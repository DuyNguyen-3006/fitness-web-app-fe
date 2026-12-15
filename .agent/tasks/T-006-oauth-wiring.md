---
id: T-006
title: OAuth wiring repair
owner: gpt-6
scope: "src/app/**, src/main.jsx, src/features/auth/authSlice.js, src/features/auth/session.test.js, .agent/**"
exit: "node --test src/features/auth/session.test.js && npm run lint && npm run build && npm run godkit:verify"
phase: done
created: "2026-10-13T10:23:00.222Z"
---

## Plan
Import OAuth context/provider from installed library, register real auth credentials reducer and verify login callback wiring. Keep the tutorial TS counter untouched.

## Execute
Fixed library context/provider imports and connected feature JS auth reducer. App authSlice is a compatibility re-export. Removed nonexistent/unused context properties and unsupported provider props.

## Review
OAuth provider owns persisted token restoration; Redux mirrors provider state. No credentials/endpoints changed.

## Test
Two Node tests pass (counter and credentials). npm run lint/build pass; build transforms 417 modules. Full Keycloak login not tested.

## Handoff
Code wiring complete. Verify actual Keycloak login separately; OAuth provider defaults may auto-redirect to the configured realm. Git absent; no commit made.
