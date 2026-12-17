# Board - fitness-web-fe

## Roster

| model | tool | can | use for |
|---|---|---|---|
| gpt-6 | Codex | repo, shell, review | setup and scoped FE tasks |
| commands | shell | lint, build, Godkit verification | deterministic checks |

## Now (claims)

| model | scope (file globs) | task | since (UTC) | status |
|---|---|---|---|---|
















## Tasks

| id | title | owner | phase | file |
|---|---|---|---|---|
| T-001 | Apply Godkit to FE | gpt-6 | done | tasks/T-001-apply-godkit.md |

| T-002 | FE feature structure | gpt-6 | done | tasks/T-002-fe-structure.md |

| T-003 | Redux Provider entry | gpt-6 | done | tasks/T-003-redux-provider.md |

| T-004 | Example authSlice | gpt-6 | done | tasks/T-004-auth-slice.md |

| T-005 | TypeScript slice | gpt-6 | done | tasks/T-005-ts-slice.md |

| T-006 | OAuth wiring repair | gpt-6 | done | tasks/T-006-oauth-wiring.md |

## Bugs

- [x] B-024: ActivityDetail displayed recommendation data as an activity, leaving duration/calories blank and using the recommendation timestamp. Split the two API calls and data objects; activity remains visible on recommendation 404. Six tests, lint/build and two headless browser cases pass. See log/2026-10-17T1323Z-gpt-6-activity-detail-data.md.

- [x] B-023: activity UI/API flow had assistant-added refresh behavior, a missing detail route/incomplete detail component and the wrong plural recommendation URL; aligned with the official tutorial source while retaining the requested dark theme and full activity enum. See log/2026-10-16T093556Z-gpt-6-align-official-tutorial-flow.md.

- [x] B-022: assistant-added `/activities/user/{userId}` diverged from the requested tutorial flow; restored GET `/activities` with `X-User-ID` supplied by the interceptor and synchronized the backend controller. See log/2026-10-16T092150Z-gpt-6-restore-video-activity-get.md.

- [x] B-021: getActivities called nonexistent GET `/api/activities`, and ActivityList did not refetch after POST; switched to `/api/activities/user/{userId}` and added callback-driven refetch. See log/2026-10-16T090308Z-gpt-6-activity-get-refresh.md.

- [x] B-020: fetchActivities was uninvoked after useEffect was removed before the next tutorial frame was supplied; restored `useEffect(() => fetchActivities(), [])` in the clip's structure. See log/2026-10-16T052856Z-gpt-6-useeffect-video-structure.md.

- [x] B-019: useEffect was added beyond the user's current ActivityList tutorial code and was incorrectly treated as user-authored; removed from src/features/activities/components/ActivityList.jsx:1-20. See log/2026-10-16T052719Z-gpt-6-remove-added-useeffect.md.

- [x] B-018: ActivityForm.jsx declared `tokenData` but no longer used it; removed the unused context access while fixing B-021. See log/2026-10-16T090308Z-gpt-6-activity-get-refresh.md.

- [x] B-017: ActivityList imported useNavigate from uninstalled `react-router-dom`; switched it to the installed `react-router` package. See log/2026-10-16T052238Z-gpt-6-router-import.md.

- [x] B-016: ActivityList had an invalid `catch {error)` clause, unmatched braces, undefined Grid2 usage and an uncalled fetch; corrected in src/features/activities/components/ActivityList.jsx:1-40. See log/2026-10-16T040312Z-gpt-6-activity-list-syntax.md.

- [x] B-015: ActivitiesPage explicitly called `window.location.reload()` after a successful activity POST; removed the reload and kept the form reset. See log/2026-10-15T080937Z-gpt-6-remove-activity-reload.md.

- [x] B-014: Shared Axios requests omitted the bearer token, and App did not mirror the OAuth token into the token key. Added the Authorization header and login/refresh/logout token synchronization; POST /activities was already corrected by the user and retained. Five tests plus lint/build pass. See log/2026-10-15T0621Z-gpt-6-bearer-token.md.

- [x] B-013: Gateway CORS was repaired in the backend workspace; live OPTIONS from localhost:5173 now returns 200 with the allowed-origin header. The subsequent 401 was missing frontend Authorization, fixed as B-014. See log/2026-10-15T0621Z-gpt-6-bearer-token.md.

- [x] B-012: Frontend configuration advanced beyond the requested video timestamp with a Vite proxy and Bearer token; restored the exact direct-API/userId-interceptor stage. See log/2026-10-15T022646Z-gpt-6-match-video-1h14.md.

- [x] B-011: Direct localhost:5173-to-8080 activity requests were blocked because the secured gateway rejected the CORS preflight with 401; a temporary frontend proxy solution was verified and later reverted by B-012 to match the requested tutorial stage. See log/2026-10-15T022312Z-gpt-6-cors-proxy-auth.md.

- [x] B-010: apiConfig.js was incorrectly removed and later-video Bearer-token behavior was introduced; restored the user's file and limited the active flow to timestamp 1:13. See log/2026-10-15T010701Z-gpt-6-restore-api-config.md.

- [x] B-009: An incorrect GET addActivity call and literal `${id}` URL were corrected in src/shared/api/apiConfig.js:21-24. The original consolidation target was corrected by B-010. See log/2026-10-15T010421Z-gpt-6-single-api-file.md.

- [x] B-008: ActivityForm reverted to plural onActivitiesAdded and imported addActivity from apiConfig; restored singular callback and feature API import. See log/2026-10-14T1841Z-gpt-5-activity-callback-regression.md.

- [x] B-007: Axios was installed but unused; the empty interceptor did not return config and getActivities targeted the wrong route. Fixed with the shared authenticated Axios client and `/activities/user/{userId}` endpoint. See log/2026-10-14T1837Z-gpt-5-axios-client.md.

- [x] B-006: MUI light defaults rendered black labels and inputs over the dark page; fixed with a centralized MUI dark theme and responsive dark surfaces. See log/2026-10-14T1827Z-gpt-5-dark-theme.md.

- [x] B-005: Activity submit silently returned because App supplied no addActivity function; fixed with authenticated feature API client, OAuth identity props and Vite gateway proxy. See log/2026-10-14T1820Z-gpt-5-activity-submit-flow.md.

- [x] B-004: Malformed activity Select and invalid MUI import fixed in src/features/activities/components/ActivityForm.jsx:1-58; build and scoped lint pass. See log/2026-10-14T1812Z-gpt-5-activity-types.md.

- [x] B-001: Fixed unfinished reducers by feature-owned authSlice.js and app compatibility re-export; lint passes. See log/2026-10-12T1306Z-gpt-6-router-import.md.

- [x] B-002: Incorrect activity component imports fixed in src/app/App.jsx:13-14; build and App ESLint pass. See log/2026-10-14T0453Z-gpt-6-activity-import.md.

- [x] B-003: Authenticated root route missing in src/app/App.jsx; root now renders activities with Logout. OAuth autoLogin disabled to keep manual Login visible. See log/2026-10-14T0456Z-gpt-6-auth-landing.md.

## Decisions

None recorded.

## Last 3 handoffs

2026-12-17T1015Z - gemini-3.6-pro - Completed FE-6 (Day 12 Task 6 + code splitting) on feat/fe-hardening-toasts-boundary-auth: added AppErrorBoundary, ToastProvider + apiEvents error classifier/bus, 401 session-expiry logout handling, and React.lazy route code splitting inside MainLayout (main chunk 750kB -> 291kB, 0 warnings); 38 tests, lint, Vite build, godkit:verify, and independent pro Verifier pass. See log/2026-12-17T1015Z-gemini-3.6-pro-fe6-hardening-toasts-boundary-auth.md.

2026-12-17T0905Z - gemini-3.6-pro - Completed FE-5 on feat/goals-badges-templates (completing all 5 Week 1 FE slices): built GoalsPage (/goals) with goal CRUD/progress bars & 10-badge Achievement gallery, TemplatesPage (/templates) with system/personal template guards & 1-tap Quick Log, and wired all 5 nav links in MainLayout; 35 tests, lint, Vite build, godkit:verify, and independent pro Verifier pass. See log/2026-12-17T0905Z-gemini-3.6-pro-fe5-goals-badges-templates.md.

2026-12-17T0534Z - gemini-3.6-pro - Completed FE-4 on feat/fitness-profile-body-metrics: built ProfilePage (/profile) with FitnessProfileForm (BMI/BMR/TDEE/recommendedDailyCalories), WeightProgressChart against targetWeightKg, BodyMetricsSection check-in & history table, and Profile nav link; 30 tests, lint, Vite build, and independent pro Verifier (issues: 0) pass. See log/2026-12-17T0534Z-gemini-3.6-pro-fe4-fitness-profile-body-metrics.md.

2026-12-16T0555Z - gemini-3.6-pro - Completed FE-3 on feat/analytics-dashboard: built DashboardPage (/dashboard) with 7d/30d/90d/all KPIs, interactive TrendChartCard, ActivityMixCard, StreakHeatmapCard (90-day heatmap), PersonalRecordsCard, and responsive mobile/desktop MainLayout nav; 25 tests, lint, Vite build, and independent pro Verifier (issues: 0) pass. See log/2026-12-16T0555Z-gemini-3.6-pro-fe3-analytics-dashboard.md.

2026-12-16T0509Z - gemini-3.6-pro - Completed FE-2 on feat/activity-crud-filter-export: added PUT/DELETE /api/activities/{id} dialogs on list & detail pages, type/date/keyword filters, sorting, pagination, CSV export with Blob JSON error parsing; 19 tests, lint, Vite build, and independent pro Verifier pass. See log/2026-12-16T0509Z-gemini-3.6-pro-fe2-activity-crud-filter-export.md.

2026-12-15T1631Z - gemini-3.6-pro - Completed FE-1 on feat/api-contract-nav-notifications: added ApiResponse<T> & ActivityPageResponse unwrapping in apiConfig.js/useActivities.js, AI RecommendationStatus (PENDING polling / FAILED / COMPLETED) in ActivityDetail.jsx, and Header Nav + NotificationBell (/api/notifications/**) in MainLayout.jsx; 13 tests, lint, Vite build, and independent pro Verifier pass. See log/2026-12-15T1631Z-gemini-3.6-pro-fe1-api-nav-notifications.md.

2026-12-15T0727Z - gemini-4-neon - Created .agent/skills/fitness-ui-system/SKILL.md and applied the Athletic Crimson dark theme across Login, MainLayout, ActivitiesPage, and ActivityDetailPage; 5 tests, lint, and Vite build pass. See log/2026-12-15T0727Z-gemini-4-neon-athletic-crimson-ui.md.

2026-12-15T0210Z - gemini-4-neon - Cleaned up FE foundation: added npm test & @/ alias, removed global.css/starter artifacts, unified MainLayout/pages/shared UI primitives, and fixed form/list/detail states; 5 tests, lint and Vite build pass. See log/2026-12-15T0210Z-gemini-4-neon-fe-cleanup.md.

2026-10-17T1323Z - gpt-6 - Activity details now come from /activities/{id} and AI content from /recommendations/activity/{id}; recommendation 404 preserves activity fields. Six tests, lint/build and two Chrome browser cases pass. See log/2026-10-17T1323Z-gpt-6-activity-detail-data.md.

2026-10-16T0939Z - gpt-6 - Filled ActivityDetail with the tutorial's activity summary and complete AI recommendation sections; scoped lint and production build pass. See log/2026-10-16T093916Z-gpt-6-fill-activity-detail.md.

2026-10-16T0935Z - gpt-6 - Aligned the complete activity flow with the official tutorial source; frontend tests/lint/build and matching backend activity/AI tests pass. See log/2026-10-16T093556Z-gpt-6-align-official-tutorial-flow.md.

2026-10-16T0921Z - gpt-6 - Restored the tutorial GET `/activities` plus `X-User-ID` contract across frontend and backend; frontend tests/lint/build and backend 14 tests pass. See log/2026-10-16T092150Z-gpt-6-restore-video-activity-get.md.

2026-10-16T0903Z - gpt-6 - Corrected getActivities to the backend's `/activities/user/{userId}` route and refetched after successful POST without a page reload. Five tests, lint and build pass. See log/2026-10-16T090308Z-gpt-6-activity-get-refresh.md.

2026-10-16T0528Z - gpt-6 - Re-added useEffect using the exact function-outside/effect-calls-function structure shown in the newly supplied tutorial frame. Scoped lint, tests and build pass. See log/2026-10-16T052856Z-gpt-6-useeffect-video-structure.md.

2026-10-16T0527Z - gpt-6 - Removed the assistant-added useEffect from ActivityList and left fetchActivities uninvoked to match the user's current tutorial stage. Build passes; the expected unused-function lint remains. See log/2026-10-16T052719Z-gpt-6-remove-added-useeffect.md.

2026-10-16T0522Z - gpt-6 - Fixed ActivityList's unresolved react-router-dom import by using the installed react-router package; scoped lint, tests and build pass. See log/2026-10-16T052238Z-gpt-6-router-import.md.

2026-10-16T0403Z - gpt-6 - Fixed ActivityList catch syntax and surrounding compile/runtime issues; it now fetches and renders activities. Five tests, lint and build pass. See log/2026-10-16T040312Z-gpt-6-activity-list-syntax.md.

2026-10-15T0809Z - gpt-6 - Removed the explicit window.location.reload callback after activity creation; the form now resets without a full-page reload. Five tests, lint and build pass. See log/2026-10-15T080937Z-gpt-6-remove-activity-reload.md.

2026-10-15T0621Z - gpt-6 - Added Bearer token to the existing apiConfig client and synchronized the token key with OAuth login/refresh/logout in App; retained POST /activities. Five tests, lint and build pass. Latest user request authorizes advancing beyond the earlier 1:14 tutorial snapshot. See log/2026-10-15T0621Z-gpt-6-bearer-token.md.

2026-10-15T0226Z - gpt-6 - Matched the frontend exactly to the video's 1:14 stage; the expected CORS issue is the next backend tutorial step, while the shown CSP messages come from a Chrome extension. See log/2026-10-15T022646Z-gpt-6-match-video-1h14.md.

2026-10-15T0223Z - gpt-6 - Routed apiConfig through the existing Vite proxy and supplied the OAuth Bearer token, fixing the shown CORS failure and subsequent gateway 401. See log/2026-10-15T022312Z-gpt-6-cors-proxy-auth.md.

2026-10-15T0107Z - gpt-6 - Restored the user's src/shared/api/apiConfig.js, removed the replacement services module and limited behavior to the tutorial's 1:13 timestamp. See log/2026-10-15T010701Z-gpt-6-restore-api-config.md.

2026-10-15T0104Z - gpt-6 - Consolidated Axios and activity endpoints into src/services/api.js, removed apiClient/apiConfig wrappers, and passed tests, lint and build. See log/2026-10-15T010421Z-gpt-6-single-api-file.md.

2026-10-14T1841Z - gpt-5 - Repaired the reverted singular activity callback and addActivity feature import; 4 tests, lint and build pass. See log/2026-10-14T1841Z-gpt-5-activity-callback-regression.md.

2026-10-14T1840Z - gpt-5 - ActivityForm and ActivitiesPage now use the tutorial's singular onActivityAdded callback; tests, lint and build pass. See log/2026-10-14T1840Z-gpt-5-activity-callback.md.

2026-10-14T1837Z - gpt-5 - Axios is now the real shared client with an authenticated interceptor and correct activity endpoints; 4 tests, lint and build pass. See log/2026-10-14T1837Z-gpt-5-axios-client.md.










