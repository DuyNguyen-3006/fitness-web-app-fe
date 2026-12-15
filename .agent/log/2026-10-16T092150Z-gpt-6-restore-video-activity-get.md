---
agent: "gpt-6"
session: ""
started: "2026-10-16T09:19:30Z"
ended: "2026-10-16T09:21:50Z"
scope: "src/shared/api/apiConfig.js, src/shared/api/apiConfig.test.js, .agent/BOARD.md"
status: "done"
skills: "godkit-handoff, godkit-lazy"
---

## Task
Undo the assistant-added userId path route and restore the tutorial's activity-list API contract.

## Did
- Restored `getActivities` to GET `/activities` in `src/shared/api/apiConfig.js:24`.
- Kept the existing request interceptor so the request carries `X-User-ID`, matching the tutorial flow.
- Updated the API test to assert both `/activities` and the identity header.
- Coordinated the matching backend controller change in the backend workspace.

## Verified
- `node --test src/**/*.test.js` -> 5 passed, 0 failed.
- `npm run lint` -> exit 0.
- `npm run build` -> exit 0, 1061 modules transformed.
- Source search found no remaining `/activities/user` frontend caller.

## Bugs
- Fixed B-022: the assistant had changed `getActivities` away from the tutorial contract to `/activities/user/{userId}`.

## Decisions

## Left / next
- Restart the activity service and gateway before testing the updated route in the browser.
