# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Godkit workflow

Godkit is configured for this FE project. Its CLI is a pinned development dependency; run `npm install` on a new checkout.

`npm run godkit:doctor` checks setup and map freshness. `npm run godkit:verify` checks task and log structure. `npm run godkit -- scan` scans the project for a map refresh; use the godkit-map skill to analyze batches and `npm run godkit -- save` to generate the map.

Before edits, read `.agent/BOARD.md`, `.agent/MAP.md`, the latest two logs and the THREAD tail, then claim file scope on the board. After edits, run relevant checks, record evidence in the task/log and release the claim. Include `.agent/` with the related change when committing.

Rules are provided in `AGENTS.md` (Codex), `CLAUDE.md`, `.cursor/rules/godkit.mdc` and `.agents/rules/godkit.md` (Antigravity). This setup installs project rules and CLI only; machine-wide skills/hooks are not changed.

The app is currently the React/Vite starter, without fitness features, routing, API integration or authentication. No Git repository exists yet; commit-based map freshness becomes available once Git is initialized.

## FE source structure

`src/main.jsx -> src/app/App.jsx -> src/layouts/MainLayout.jsx -> src/pages/DashboardPage.jsx` is the current rendering path. DashboardPage preserves the starter screen and counter; MainLayout provides the main landmark. Global CSS lives in src/styles/global.css; screen CSS lives next to its page.

`src/features/{activities,recommendations,profile,auth}/{components,hooks,api}` reserves the feature boundaries. `src/shared/{ui,api,utils}` holds reusable code. Empty directories have .gitkeep so they survive a checkout. Runtime code is added when the corresponding feature is implemented; URL routing, global providers and backend integration are not configured yet.

Pages compose features; features depend on shared; shared never imports pages/features. Import static assets from src/assets, and use public for assets referenced directly by URL. Copy .env.example to .env.local for local configuration; VITE_* values are visible to the browser.
