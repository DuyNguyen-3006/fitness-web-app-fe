# Session: React component data flow

## Learner Profile

- Level: beginner
- Language: Vietnamese
- Started: 2026-10-16T04:30:55Z
- Current strength: understands that `useState` stores component data
- Current gap: does not yet understand first render/mount and when `useEffect` runs

## Concept Map

| # | Concept | Prerequisites | Status | Score | Last Reviewed | Review Interval |
|---|---|---|---|---|---|---|
| 1 | Component function and render | - | in-progress | 30% | - | - |
| 2 | Mount, update and unmount | 1 | not-started | - | - | - |
| 3 | `useEffect(..., [])` | 1, 2 | not-started | - | - | - |
| 4 | Async API request | 3 | not-started | - | - | - |
| 5 | State update and re-render | 1, 4 | not-started | - | - | - |
| 6 | Rendering arrays and keys | 5 | not-started | - | - | - |
| 7 | Error handling with try/catch | 4 | not-started | - | - | - |

## Misconceptions

| # | Concept | Misconception | Root Cause | Status | Counter-Example Used |
|---|---|---|---|---|---|
| 1 | Component function and render | Component only runs after API data exists | Confusing the initial render with the later data-driven re-render | active | If ActivityList has not run, its useEffect cannot start the API request |

## Session Log

- 2026-10-16T04:30:55Z: Diagnosed beginner level. Learner correctly identified `useState` as data storage and reported no mental model for first render/mount.
- 2026-10-16: Learner predicted the second render is the component's first appearance because data exists then. Logged the initial-render versus re-render misconception.
- 2026-10-16: Learner could not identify how the first API request starts. Escalated to a minimal worked render sequence.
- 2026-10-16: Learner clarified that `useEffect` had been added by the assistant rather than written in their tutorial progress. Removed it from ActivityList and stopped the lesson before teaching invocation timing.
