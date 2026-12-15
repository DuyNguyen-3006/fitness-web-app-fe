---
id: T-002
title: FE feature structure
owner: gpt-6
scope: "src/**, .env.example, README.md, .agent/**"
exit: "npm run lint && npm run build && npm run godkit:verify"
phase: done
created: "2026-10-10T07:22:57.314Z"
---

## Plan
Create app/layout/page/features/shared/styles folders. Move the existing screen to DashboardPage, retain its behavior and repair missing imports. Reserve future feature folders without inventing endpoints or features.

## Execute
Created 15 reserved feature/shared directories with .gitkeep; moved App to DashboardPage, CSS to global/page styles, and added app composition/MainLayout plus three source guides and .env.example. Restored missing starter imports while moving the page.

## Review
No dependency or backend-contract changes are needed for directory organization.

## Test
npm run lint: exit 0. npm run build: exit 0, 22 modules transformed. Vite SSR + React renderToStaticMarkup assertions: main landmark, starter heading and initial counter rendered correctly. Graph save: 21 nodes, 9 edges.

## Handoff
Structure complete. Next feature work can add routing/providers and actual API/UI files according to the guides. No backend endpoints or auth behavior were invented. Git absent; no commit was made and commit freshness remains unverified.
