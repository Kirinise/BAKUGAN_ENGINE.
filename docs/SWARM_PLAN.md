# BAKUGAN ENGINE — Coordinated Swarm Plan

## Operating model
This project is being developed as coordinated parallel workstreams with one integration owner. The available repository tools do not provision independent coding agents, so work is split into isolated lanes and integrated deliberately rather than pretending separate agents are running.

## Baseline audit
- Default branch: `main`; integration branch: `swarm/phase-1-foundation`.
- Runtime entry: `src/main.js` imports `src/game/Game.js`.
- Current renderer: `src/game/GameRenderer.js`; procedural environment and placeholder sphere actors.
- Model importer: `src/engine/GLBLoader.js`; embedded GLB geometry/material metadata only, no rendered texture pipeline yet.
- UI: `index.html` and `src/style.css`; XP, four ability slots, evolution preview, joystick and mobile breakpoints.
- No `package.json` is present at the repository root, so no npm test/build command is currently defined.
- Existing runtime has not been browser/device-tested as part of this audit.

## Workstreams
### A — Bakugan model pipeline
Owner: integration lead.
Scope: inspect available STL/GLB assets; implement a safe asset loader path; preserve source geometry; define transform/pivot metadata; integrate a first model only after its parts and coordinate system are verified.
Files: `src/engine/GLBLoader.js`, new model loader modules, `src/game/GameRenderer.js`, `src/assets/**`.
Acceptance: model loads without changing its source geometry; closed/open states are mechanically explainable; graceful fallback remains available.

### B — Renderer and environment performance
Scope: reduce draw-call pressure, batch/merge repeated grass and shrub geometry, add measured quality tiers for mobile hardware.
Files: `src/game/GameRenderer.js`.
Acceptance: no obvious frame-loop allocations; repeated environment geometry uses batching/instancing where practical; quality settings do not alter gameplay.

### C — Combat and progression correctness
Scope: audit enemy state transitions, defeat/XP award paths, card cooldowns, HP/death handling, evolution milestones and auto modes.
Files: `src/game/Game.js` and small UI hooks only when required.
Acceptance: each enemy awards XP once; cooldowns and card effects are consistent; player defeat has a defined state; no dead-target combat lock.

### D — UI and device resilience
Scope: review narrow-screen layout, safe-area handling, touch input, accessible labels and orientation/resizing.
Files: `index.html`, `src/style.css`, limited input code in `Game.js`.
Acceptance: card slots remain visible at phone widths; controls avoid overlap; resize/orientation updates renderer dimensions.

## Integration rules
1. Keep each workstream isolated by branch or non-overlapping file ownership.
2. Do not have two lanes edit the same file concurrently.
3. Preserve the existing Bakugan design constraints: toy-scale mechanical forms, anime Seasons 1–4 continuity, and no organic reinterpretation of mechanical Bakugan.
4. Do not claim a feature is tested unless a real automated or device/browser test was run.
5. Merge only after reviewing the diff and checking for conflicts/regressions.

## First execution order
1. Complete baseline code audit and define acceptance checks.
2. Fix correctness issues in combat/progression before adding more features.
3. Implement and verify the first asset-loading path.
4. Optimize environment draw calls for mobile.
5. Run responsive UI checks and request device validation for iPad/phone.

## Execution log — 2026-12-28
- Combat/progression lane merged into the integration branch via PR #1 (squash commit `410a2c53550b0d459f5ac6c8017cd8396caaa813`).
  - Added player recovery after HP reaches zero.
  - AUTO ABILITIES uses GUARD at 55 HP or below when ready.
- Rendering lane merged into the integration branch via PR #2 (squash commit `d3f16a1fdf9b9d21c2100bf7f0b0a7b0b6da8212`).
  - Static grass geometry is merged into one mesh; the render loop issues one grass draw call instead of up to 920.
- Model lane: `src/assets/` did not exist on the inspected default branch; no STL parts were found at that path. Model integration is blocked until the user uploads the STL parts to the repository or supplies a GLB.
- Device UI lane: responsive CSS already exists; real phone/iPad validation remains pending.
- No automated test command is configured at the repository root; no browser/device tests were run during this work.
