---
agent: "gpt-6"
session: ""
started: "2026-10-14T04:56:57.3078589Z"
ended: "2026-10-14T04:56:57.3078589Z"
scope: "src/app/App.jsx, src/app/App.test.js, src/features/auth/authConfig.js, .agent/BOARD.md, .agent/log/*auth-landing*"
status: "done"
skills: ""
---

## Task
Investigate missing Login button and blank page after activity import repair.

## Did
- src/app/App.jsx:29 reads provider logout/error state; :45 displays OAuth errors; authenticated branch includes Logout and activities on both / and /activities, with a wildcard redirect.
- src/features/auth/authConfig.js:2 sets autoLogin false so the provider's default auto redirect does not bypass the Login screen.
- src/app/App.test.js:11 adds SSR regression checks for unauthenticated /, /activities, /unknown; authenticated / and /activities; and visible OAuth error with Login.
- Root cause: stored provider token hides Login while only /activities matched; OAuth callback returns to / and therefore rendered no route content. CSS does not hide the button.

## Verified
- node --test src/app/App.test.js: 1 pass, 0 fail. Initial test harness lacked document; fixed the browser stub and reran successfully.
- npm.cmd run build: exit 0, 493 modules, built in 195ms.
- .\\node_modules\\.bin\\eslint.cmd src/app/App.jsx src/app/App.test.js src/features/auth/authConfig.js: exit 0, no diagnostics.

## Bugs
- B-003 fixed: missing authenticated root route in src/app/App.jsx, causing blank root landing page.

## Left / next
Live Keycloak login/logout and browser navigation remain untested; checks cover static rendered UI states. Activity components are existing placeholders. Existing map predates activity routes; inspected current source directly. Git absent; no commit made.