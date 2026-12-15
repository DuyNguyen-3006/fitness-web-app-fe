---
agent: "gpt-5"
session: ""
started: "2026-10-14T18:35:32Z"
ended: "2026-10-14T18:37:21Z"
scope: "src/shared/api/**, src/features/activities/api/**, src/features/activities/components/ActivityForm.jsx, src/app/App.jsx, .agent/BOARD.md, .agent/log/2026-10-14T1837Z-gpt-5-axios-client.md"
status: "done"
skills: ""
---

## Task
Check the user's Axios import and make the Axios configuration functional.

## Did
- Confirmed axios 1.20.0 is installed but was not imported anywhere in source.
- Added the shared Axios instance and request interceptor in src/shared/api/apiClient.js:1-29; every interceptor path returns config or a rejected promise.
- Kept the OAuth access token in memory and synchronized it from AuthContext in src/app/App.jsx:16,56-64.
- Migrated addActivity to Axios and added getActivities with the backend's real `/activities/user/{userId}` endpoint in src/features/activities/api/activitiesApi.js:1-31.
- Removed the now-unneeded token argument from ActivityForm in src/features/activities/components/ActivityForm.jsx:19-36.
- Replaced fetch mocks with Axios adapter tests covering auth headers, POST payload, GET endpoint encoding and backend errors.

## Verified
- `node --test src\features\activities\api\activitiesApi.test.js src\features\auth\session.test.js` -> 4 pass, 0 fail.
- `npm.cmd run lint` -> exit 0, no diagnostics.
- `npm.cmd run build` -> exit 0, 1063 modules transformed, built in 253ms.

## Bugs
- Fixed B-007: Axios was installed but unused; the proposed empty interceptor did not return config and getActivities targeted the wrong backend path.

## Decisions
- The Axios interceptor receives the token from AuthContext through an in-memory setter rather than duplicating the access token in localStorage.

## Left / next
- ActivityList is still a placeholder and does not call getActivities yet.
- The production bundle reports the existing greater-than-500-kB chunk warning; it does not block the build.
- Git metadata is unavailable, so no commit was made.
