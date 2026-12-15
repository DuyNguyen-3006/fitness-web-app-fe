---
name: fitness-ui-system
description: >
  Single source of truth for the fitness-web-fe UI system (Athletic Crimson dark theme).
  Load before editing any page, layout, theme token, or UI component so every screen stays
  cohesive, data-first, and free of generic AI defaults.
---

# Fitness UI System — Athletic Crimson

Every screen in `fitness-web-fe` shares one visual identity: matte obsidian surfaces, sharp athletic geometry, tabular telemetry readouts, and disciplined crimson accents. Never invent a new palette, font pairing, or wrapper style per page.

## 1. Design Dials

| Dial | Value | Reason |
|---|---|---|
| `DESIGN_VARIANCE` | `4` | Daily-use workout tracker; clarity and fast scanning beat experimental layouts |
| `MOTION_INTENSITY` | `3` | Subtle 150–180ms hover/focus transitions only; zero decorative motion |
| `VISUAL_DENSITY` | `6` | Telemetry-forward: compact KPI strips and scannable cards with clean breathing room |

## 2. Color Tokens (Athletic Crimson)

Defined once in `src/app/theme.js`. Always reference MUI theme tokens (`primary.main`, `background.paper`, `divider`, `text.secondary`) rather than hardcoding random hex values inside components.

| Role | Token | Value |
|---|---|---|
| Canvas background | `background.default` | `#0B0C0E` |
| Card / panel surface | `background.paper` | `#131519` |
| Subtle surface / input / hover | `surface.subtle` | `#1B1E24` |
| Divider / hairline border | `divider` | `rgba(255, 255, 255, 0.08)` |
| Hover border | `border.hover` | `rgba(255, 255, 255, 0.16)` |
| Text primary | `text.primary` | `#F4F5F7` |
| Text secondary | `text.secondary` | `#969CA8` |
| Text muted / micro-units | `text.muted` | `#6B717E` |
| Primary accent (Track Crimson) | `primary.main` | `#E02438` |
| Primary hover / dark | `primary.dark` | `#BD1B2D` |
| Primary text accent | `primary.light` | `#F25566` |
| Primary contrast text | `primary.contrastText` | `#FFFFFF` |
| Crimson soft fill / border | `primary` tint | `rgba(224, 36, 56, 0.12)` / `rgba(224, 36, 56, 0.36)` |
| Warning / safety | `warning.main` | `#E5A93B` |
| Info | `info.main` | `#7C98B6` |
| Error | `error.main` | `#F25566` |
| Success | `success.main` | `#34C77B` |

## 3. Typography & Hierarchy

Loaded in `index.html` and mapped in `src/app/theme.js`:

- **Display & KPI numbers (`DISPLAY_FONT`)**: `'Barlow Condensed', sans-serif` (weights `600`, `700`, `800`).
  - Used for `h1`–`h4` headings, brand wordmark, and all large numeric metrics.
  - Always apply `fontVariantNumeric: 'tabular-nums'` to numeric readouts (`MIN`, `KCAL`, `SESSIONS`, `KCAL/MIN`).
- **Body, forms, labels & AI coaching copy (`BODY_FONT`)**: `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif` (weights `400`, `500`, `600`, `700`).
  - Keep long-form prose (AI analysis, recommendations) constrained to `maxWidth: '68ch'` with comfortable line height (`1.7`).

## 4. Shape, Signature & Surfaces

- **Shape**: `shape.borderRadius: 8` (`8px` for cards/panels, `6px` for buttons, inputs, and tags). Watch MUI's spacing multiplier: with `borderRadius: 8`, `sx={{ borderRadius: 1 }}` = `8px`; use explicit `'8px'` / `'6px'` when precision matters.
- **Signature element**:
  1. A crisp `2px` crimson top rail (`borderTop: '2px solid'`, `borderTopColor: 'primary.main'`) on primary telemetry and action panels (`SectionCard accent`, `MetricTile accent`).
  2. Oversized `Barlow Condensed` tabular numerals paired with uppercase tracked micro-labels (`MIN`, `KCAL`, `SESSIONS`).

## 5. App Shell & Shared UI Primitives

All authenticated screens MUST route through `src/layouts/MainLayout.jsx` (`maxWidth: 1120`, sticky matte header, brand mark + `Log out`).

Reuse existing shared primitives before creating custom wrappers:

- `src/shared/ui/PageHeader.jsx` — Page title (`h1`), optional subtitle, optional `backTo` link, optional right `action` slot.
- `src/shared/ui/SectionCard.jsx` — Outlined matte card (`#131519`), supports `accent` crimson top rail.
- `src/shared/ui/MetricTile.jsx` — Telemetry KPI tile with `label`, `value`, `unit`, `accent`, and `loading` skeleton.

## 6. MUI v9 & Anti-AI-Slop Rules

- **Single styling system**: All styling goes through `src/app/theme.js` + `sx` theme tokens. Never reintroduce standalone CSS files that override `rem`, `h1`, `h2`, or `p`.
- **MUI v9 Grid API**: Use `<Grid container spacing={...}>` with `<Grid size={{ xs: 12, sm: 6, ... }}>`. Never nest `<Grid container>` without `size` or use the removed `item` prop.
- **Viewport height**: Always use `100dvh`, never `100vh`.
- **No raw backend enums in UI**: Map enums through `src/features/activities/activityTypes.js` (`formatActivityType`) so `WEIGHT_LIFTING` renders as `Weight Lifting`.
- **Required view states**: Every data-driven view must handle `Skeleton` loading, `Alert` error, actionable empty state, and `disabled` pending state during form submission. Never use `window.location.reload()` after mutations.
- **Motion & reduced motion**: Animate `transform`, `opacity`, or `border-color` only (`150–180ms`), and preserve `@media (prefers-reduced-motion: reduce)` reset in `MuiCssBaseline`.
- **Banned defaults**:
  - Purple-to-pink / purple-to-blue gradients, glowing neon borders, floating blur blobs, heavy glassmorphism.
  - Inter / Segoe UI / unstyled system fonts.
  - Generic equal-width 3-card feature rows or fake placeholder KPI numbers (all metrics must derive from real data).
