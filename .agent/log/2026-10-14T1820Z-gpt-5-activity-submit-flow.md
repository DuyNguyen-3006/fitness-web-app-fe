---
agent: "gpt-5"
session: ""
started: "2026-10-14T18:17:40Z"
ended: "2026-10-14T18:20:21Z"
scope: "src/features/activities/**, src/app/App.jsx, vite.config.js, .agent/BOARD.md, .agent/log/2026-10-14T1820Z-gpt-5-activity-submit-flow.md"
status: "done"
skills: ""
---

## Task
Check the activity form end to end and make it ready for the user to test.

## Did
- Added the feature-owned POST client with JSON parsing and backend error propagation in src/features/activities/api/activitiesApi.js:1-20.
- Added duration, submission state, visible errors, numeric payload conversion, token and userId handling in src/features/activities/components/ActivityForm.jsx:14-105.
- Passed OAuth token and token subject into ActivityForm in src/app/App.jsx:18-25,72-75.
- Proxied `/api` to the confirmed API Gateway at localhost:8080 in vite.config.js:7-10.
- Removed unused React imports that prevented full-project lint in ActivityDetail.jsx and ActivityList.jsx.
- Added API request and backend error tests in src/features/activities/api/activitiesApi.test.js.

## Verified
- Backend source confirms POST `/api/activities`, gateway port 8080, Bearer JWT security, and ActivityRequest fields userId/type/duration/caloriesBurned/additionalMetrics.
- `node --test src\features\activities\api\activitiesApi.test.js src\features\auth\session.test.js` -> 3 pass, 0 fail.
- `npm.cmd run lint` -> exit 0, no diagnostics.
- `npm.cmd run build` -> exit 0, 1005 modules transformed, built in 176ms.
- Ports 5173, 8080, 8181 and 8761 are listening.
- HTTP smoke: frontend 200; Keycloak discovery 200; unauthenticated frontend-proxied activity endpoint 401 as expected.

## Bugs
- Fixed B-005: Submit silently returned because no addActivity function was passed; the form now calls the real authenticated API client.

## Decisions
- Use the Vite `/api` proxy for local development to avoid browser CORS errors while keeping production configurable through VITE_API_BASE_URL.

## Left / next
- An authenticated POST was not performed because it requires the user's Keycloak login.
- ActivityList remains a placeholder and will not display the saved record yet; submission success reloads the page.
- Git metadata is unavailable, so no commit was made.
