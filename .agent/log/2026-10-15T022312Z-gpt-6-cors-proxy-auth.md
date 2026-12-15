---
agent: "gpt-6"
session: ""
started: "2026-10-15T02:22:20Z"
ended: "2026-10-15T02:23:12Z"
scope: "src/shared/api/apiConfig.js, src/app/App.jsx, .agent/BOARD.md"
status: "done"
skills: "godkit-handoff, godkit-lazy"
---

## Task
Fix the browser CORS failure shown for POST http://localhost:8080/api/activities while preserving apiConfig.js.

## Did
- Changed apiConfig's base URL to `/api` so browser requests remain on localhost:5173 and use the existing Vite proxy to localhost:8080.
- Persisted the current OAuth token in src/app/App.jsx:55-69.
- Added `Authorization: Bearer <token>` in src/shared/api/apiConfig.js:9-22 because the live gateway returned `401 Unauthorized` with `WWW-Authenticate: Bearer` when no token was supplied.
- Kept the user's apiConfig.js module and existing activity functions.

## Verified
- Direct CORS preflight to localhost:8080 returned `401 Unauthorized`, confirming the gateway rejected the cross-origin preflight.
- `curl http://localhost:5173/api/activities` reached the gateway through the Vite proxy and returned the expected unauthenticated `401`, confirming proxy routing works without a browser CORS block.
- `node --test src/**/*.test.js` -> 2 pass, 0 fail.
- `npm run lint` -> exit 0, no diagnostics.
- `npm run build` -> exit 0, 1061 modules transformed, built in 452ms.

## Bugs
- Fixed B-011: direct cross-origin activity requests were blocked because the secured gateway answered the OPTIONS preflight with 401 and no Access-Control-Allow-Origin header.

## Decisions

## Left / next
- Git metadata is unavailable, so no commit was made.
