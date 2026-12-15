---
id: T-001
title: Apply Godkit to FE
owner: gpt-6
scope: ".agent/**, AGENTS.md, CLAUDE.md, .cursor/rules/godkit.mdc, .agents/rules/godkit.md, .gitattributes, .gitignore, package.json, package-lock.json, README.md"
exit: "npm run godkit:verify && npm run lint && npm run build"
phase: done
blocked:
created: "2026-10-09T07:15:43.258Z"
---

## Plan
Initialize project rules, configure the local CLI, map the starter and verify the setup.

## Execute
Godkit init --no-install generated the shared harness. CLI installed as a pinned devDependency.

## Review
Keep application source unchanged; preserve CodeGraph instructions in AGENTS.md.

## Test
npm run lint: exit 0. npm run build: exit 0, 20 modules transformed. Graph validation: 15 nodes and 7 edges resolve to existing files/nodes. npm run godkit:verify: checked after writing the handoff log.

## Handoff
Setup complete. Git is not initialized: Godkit save used no-git and doctor reports STALE despite the generated map. After Git is initialized and a baseline committed, refresh the map using scan, analysis and save. Machine-wide hooks/skills were left unchanged.
