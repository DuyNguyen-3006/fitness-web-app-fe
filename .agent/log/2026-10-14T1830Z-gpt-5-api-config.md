---
agent: "gpt-5"
session: ""
started: "2026-10-14T18:30:05Z"
ended: "2026-10-14T18:30:32Z"
scope: "src/shared/api/apiConfig.js, src/features/activities/api/activitiesApi.js, .agent/BOARD.md, .agent/log/2026-10-14T1830Z-gpt-5-api-config.md"
status: "done"
skills: ""
---

## Task
Store the shared API URI in one JavaScript file instead of environment files.

## Did
- Added API_BASE_URL in src/shared/api/apiConfig.js:1.
- Updated the activity API client to import the shared base and call `${API_BASE_URL}/activities` in src/features/activities/api/activitiesApi.js:1-5.

## Verified
- `node --test src\features\activities\api\activitiesApi.test.js src\features\auth\session.test.js` -> 3 pass, 0 fail.
- `npm.cmd run lint` -> exit 0, no diagnostics.
- `npm.cmd run build` -> exit 0, 1007 modules transformed, built in 274ms.

## Bugs

## Decisions
- Keep API_BASE_URL as `/api` so browser requests use the existing Vite proxy and avoid the backend's missing CORS configuration.

## Left / next
- Git metadata is unavailable, so no commit was made.
