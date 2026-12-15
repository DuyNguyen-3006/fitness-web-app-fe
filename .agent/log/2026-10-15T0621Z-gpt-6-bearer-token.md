---
agent: "gpt-6"
session: "bearer-token-fix"
started: "2026-10-15"
ended: "2026-10-15T06:21Z"
scope: "src/shared/api/apiConfig.js, src/shared/api/apiConfig.test.js, src/app/App.jsx, .agent/BOARD.md"
status: "done"
skills: "godkit-handoff, godkit-lazy, godkit-test"
---

## Task
Apply the authorized frontend bearer-token fix after comparing the official course source, preserving the existing API module.

## Did
- Added a per-request token lookup and Authorization: Bearer header in src/shared/api/apiConfig.js. Preserved the existing X-User-ID header, direct gateway base URL, and exported functions.
- POST /activities was already corrected when this turn began; retained that user change.
- App now mirrors the current OAuth token into localStorage.token and removes it when OAuth token is absent, alongside its existing userId synchronization. The active Redux reducer does not persist tokens, so changing only the Axios interceptor would still omit credentials.
- Added three Node tests using a recording Axios adapter, covering POST path/body/credentials, refreshed-token use across API callers, and no credential reuse after logout storage clearing.
- Preserved unrelated endpoint edits and UI behavior. Latest explicit user authorization supersedes the earlier task that limited changes to the video's 1:14 stage.
- Saved original application files in ignored .agent/tmp/bearer-fix-20261015/ before editing.

## Verified
- node --test 'src/**/*.test.js' -> 5 pass, 0 fail (3 API tests and 2 existing auth tests).
- npm.cmd run lint -> pass. The initial plain npm invocation in the sandbox hit PowerShell script execution policy; using npm.cmd resolved it without changing system policy.
- npm run build -> pass; 1061 modules transformed. Vite reports a chunk over 500kB, unrelated to this fix.
- Before this fix, backend verification confirmed live OPTIONS 200 with CORS headers, and an unauthenticated POST 401 with WWW-Authenticate: Bearer.
- No real OAuth token was accessed or printed; API tests use synthetic tokens and an in-memory adapter without creating activities.

## Left / next
- Reload the frontend and submit using the current Keycloak session. No live authenticated activity creation was performed from the agent.
- Frontend has no Git repository metadata, so no frontend commit or push was made.
