---
agent: "gpt-5"
session: ""
started: "2026-10-14T18:41:12Z"
ended: "2026-10-14T18:41:36Z"
scope: "src/features/activities/components/ActivityForm.jsx, .agent/BOARD.md, .agent/log/2026-10-14T1841Z-gpt-5-activity-callback-regression.md"
status: "done"
skills: ""
---

## Task
Recheck and repair the tutorial callback change that the user could not see.

## Did
- Found ActivityForm had reverted to plural onActivitiesAdded while App still passed singular onActivityAdded.
- Restored the singular prop and invocation in src/features/activities/components/ActivityForm.jsx:17,37.
- Fixed the simultaneously regressed addActivity import, which incorrectly pointed to apiConfig, in src/features/activities/components/ActivityForm.jsx:12.

## Verified
- `rg -n "onActivitiesAdded|onActivityAdded|import \{ addActivity \}" src` -> only the expected singular callback and feature API import remain.
- `node --test src\features\activities\api\activitiesApi.test.js src\features\auth\session.test.js` -> 4 pass, 0 fail.
- `npm.cmd run lint` -> exit 0, no diagnostics.
- `npm.cmd run build` -> exit 0, 1063 modules transformed, built in 185ms.

## Bugs
- Fixed B-008: ActivityForm callback and addActivity import regressed after the earlier callback fix.

## Decisions

## Left / next
- Git metadata is unavailable, so no commit was made.
