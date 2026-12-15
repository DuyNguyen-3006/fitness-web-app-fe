# Feature ownership

activities, recommendations, profile and auth are reserved feature folders. Each has components, hooks and api directories, kept in Git with .gitkeep until real implementations exist.

- components: UI specific to the feature.
- hooks: feature state and data orchestration.
- api: feature endpoint calls, using shared/api/http.js once the backend contract is implemented.

Pages compose features. Features may import shared code. Shared code must not import features or pages. Active screens live in pages/ActivitiesPage.jsx and pages/ActivityDetailPage.jsx; add RecommendationsPage.jsx and ProfilePage.jsx when their screens are implemented.
