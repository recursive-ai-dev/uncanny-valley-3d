# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start Vite dev server
npm run build      # Build to dist/ as a single self-contained HTML file
npm run preview    # Preview the production build
npm run test       # Run tests once with vitest
npm run test:watch # Run tests in watch mode
```

To run a single test file: `npx vitest run src/utils/collision.test.ts`

## Architecture

This is a first-person horror walking-sim called *Overgrowth at Marrowby*, built with React + Three.js (no React Three Fiber — Three.js is used directly via refs). The entire game lives in a single React component (`src/App.tsx`) which owns both the render loop and all game state.

**Key architectural decisions:**

- **Single component design**: `App.tsx` manages the Three.js scene, animation loop, player movement, collision detection, and React UI state. Three.js objects are stored in `useRef` to avoid re-renders; game state (progress, messages, targets) lives in `useState`.
- **Ref/state duality**: Many values are duplicated as both `useRef` and `useState` (e.g. `started`/`startedRef`, `locked`/`lockedRef`). The ref is read inside animation callbacks (which close over the initial render); the state drives React UI re-renders.
- **Chunked world loading**: The scene is built across multiple `setTimeout` calls (0–70ms offsets) to yield to the browser between chunks, which keeps the loading screen responsive. Chunks are processed in order: ground → grass → houses → trees → sign → well → villagers → door → reeds.
- **Spatial grid**: `SpatialGrid` (`src/utils/SpatialGrid.ts`) partitions collision boxes into 15-unit cells for O(1) nearby-collider lookup. It's initialized after houses are built and passed to `canMoveTo`.
- **Collision resolution**: `canMoveTo` (`src/utils/collision.ts`) uses sphere-box intersection, then attempts axis-aligned sliding (try X-only, then Z-only) before blocking movement entirely.
- **Frustum culling**: Swayers (reeds) and villagers are hidden via `visible = false` when outside the camera frustum. Distant villagers (>30 units) get simplified animation.
- **Build output**: `vite-plugin-singlefile` bundles the entire app (JS, CSS, assets) into a single `dist/index.html` — no external dependencies at runtime.

**File layout:**
- `src/App.tsx` — everything: scene setup, animation loop, player input, interaction logic, React UI
- `src/types/game.ts` — shared types and `DEFAULT_CONFIG` (world bounds, player physics, fog)
- `src/utils/objects.ts` — pure Three.js factory functions (`makeHouse`, `makeVillager`, `makeTree`, etc.) and `seededRandom`
- `src/utils/collision.ts` — `canMoveTo`, `wouldCollide`, `sphereIntersectsBox`, helper constructors
- `src/utils/SpatialGrid.ts` — hash-map spatial partitioning for collision queries
- `src/components/UI/` — React UI components (HUD, Messages, StartScreen, LoadingScreen, ErrorBoundary)

**Game loop flow:** `requestAnimationFrame` → move player via `canMoveTo` → camera bob → animate swayers/villagers (with frustum culling) → animate well water shader → `updatePrompt` → `renderer.render`

**Interaction system:** `GameTarget` objects (`src/types/game.ts`) are placed in the scene with a `radius`. Each frame `updatePrompt` finds the nearest target within its radius; pressing `E` calls `interact()`. The door target is hidden in state until the player has spoken to 4 villagers and read the sign.

**Path alias:** `@` resolves to `src/` (configured in `vite.config.ts`).
