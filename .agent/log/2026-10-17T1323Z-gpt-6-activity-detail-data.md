---
agent: "gpt-6"
session: "activity-detail-data"
started: "2026-10-17"
ended: "2026-10-17T13:23Z"
scope: "src/shared/api/apiConfig.js, src/shared/api/apiConfig.test.js, src/features/activities/components/ActivityDetail.jsx, .agent/BOARD.md"
status: "done"
skills: "godkit-handoff, godkit-lazy, godkit-test"
---

## Task
Fix missing duration/calories on the activity detail page by using the correct activity and recommendation responses.

## Did
- getActivityDetail now calls /activities/{id}; added getActivityRecommendation for /recommendations/activity/{id}. Existing list/POST/authentication behavior is preserved.
- ActivityDetail requests both independently with Promise.allSettled, stores each response in its own object, and reads activity summary fields from the activity and AI sections from the recommendation.
- Missing recommendation (404) shows an informational notice while keeping activity fields; other recommendation failures show a warning, and an activity failure shows an error instead of indefinite Loading.
- The effect ignores results after unmount or navigation to another ID and does not display stale details from a different route ID.
- Updated existing API tests and added a regression proving both endpoint calls use the same activity ID and bearer/user headers.
- Backed up original files in ignored .agent/tmp/activity-detail-20261017/. No backend source or response contract changed.

## Verified
- Prior read-only live API checks confirmed activity 6ad1e7780ec13d7727ec805d has duration=120 and caloriesBurned=120, while its recommendation response omits these fields.
- node --test 'src/**/*.test.js' -> 6 pass, 0 fail.
- npm.cmd run lint -> pass.
- npm.cmd run build -> pass, 1062 modules transformed. Existing bundle-size warning remains.
- Chrome headless, separate temporary browser profile and mocked Axios adapter -> PASS complete: duration=120, calories=240 and all AI sections render from distinct fixture responses.
- Chrome headless -> PASS missing: activity fields still render when recommendation rejects with 404, and the missing-recommendation notice appears.
- The first headless GUI executable invocation returned before output capture; reran with Start-Process -WindowStyle Hidden -Wait and redirected output, which produced deterministic PASS markers.
- Initial patch check required --unidiff-zero because the prepared hunks have minimal context; checked and applied only after matching source and retaining backups.
- Browser fixture made no authenticated backend call, created no activities and issued no Gemini request. Browser results retained under the backend's ignored .agent/tmp/detail-chrome-* artifacts.

## Left / next
- Reload the frontend activity detail page to receive Vite's updated code.
- Frontend has no Git metadata, so no commit/push was created.
