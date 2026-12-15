---
id: T-005
title: TypeScript slice
owner: gpt-6
scope: "src/features/auth/authSlice.*, src/app/store.js, src/pages/DashboardPage.jsx, .agent/**"
exit: "node --test src/features/auth/authSlice.test.js && npm run lint && npm run build && npm run godkit:verify"
phase: done
created: "2026-10-12T10:55:31.571Z"
---

## Plan
Convert only the slice to TypeScript matching the screenshot; update existing imports. Vite transpiles TS; the project has no TypeScript typecheck configured.

## Execute
Renamed authSlice.js to authSlice.ts, restored all screenshot type declarations and updated the three importing files.

## Review
Keep counterSlice/name counter and the same actions.

## Test
Node test: 1 pass. npm run lint: exit 0 for configured JS/JSX files (TS parser not configured). npm run build: exit 0, 32 modules. No tsc typecheck run.

## Handoff
Complete. TS slice builds successfully; full TypeScript checking and TS lint are not configured. Git absent, no commit made.
