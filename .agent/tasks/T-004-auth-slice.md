---
id: T-004
title: Example authSlice
owner: gpt-6
scope: "src/features/auth/authSlice.js, src/features/auth/authSlice.test.js, src/app/store.js, src/main.jsx, src/pages/DashboardPage.jsx, .agent/**"
exit: "node --test src/features/auth/authSlice.test.js && npm run lint && npm run build && npm run godkit:verify"
phase: done
created: "2026-10-12T09:30:48.954Z"
---

## Plan
Port the screenshot counter example to JavaScript in authSlice. Register under state.auth and connect the existing counter via useSelector/useDispatch. This is an educational counter, not authentication logic.

## Execute
Implemented JS authSlice counter and registered authReducer in store. Wired dashboard selector/dispatch. Repaired user-edited duplicated store syntax and TypeScript-only main entry assertion/old imports while keeping StrictMode.

## Review
Retain screenshot actions increment, decrement, incrementByAmount and empty dependency diff.

## Test
Node test: 1 pass. npm run lint/build: exit 0, 32 modules. SSR UI assertions: count 0 initially and 1 after dispatch.

## Handoff
Complete. Counter is only an educational example; implement real auth state separately when login requirements are available. Git absent; no commit made.
