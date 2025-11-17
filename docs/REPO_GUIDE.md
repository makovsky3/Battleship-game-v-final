# Battleship Game – Repository Guide

This guide documents how the repository is currently organized, what each area is responsible for, and how to work with the project in development and testing. It does not change any code or file locations.

## Top-Level Layout

- package.json
- tsconfig.json, tsconfig.app.json, tsconfig.node.json
- vite config (via package.json scripts)
- playwright.config.ts (E2E runner config)
- README.md (project overview)
- docs/
  - REPO_GUIDE.md (this document)
- public/ (static assets)
- src/ (application source)
- tests/
  - e2e/ (Playwright E2E tests)

## src/ Structure (Current)

- src/App.tsx
  - Top-level application component handling phases, layout composition, event wiring, and score/message display.
- src/App.css
  - Global app CSS (backgrounds, animations, theme accents).
- src/components/
  - Board.tsx
    - Renders a grid with player/AI boards, cell states (empty/ship/hit/miss/sunk), hover/drag, and click handlers.
    - Used in both placement and battle phases.
  - HUD.tsx
    - Top toolbar (mute/unmute, restart, edit names, help/alert popovers). No title/messages/scores here.
  - MiniLog.tsx
    - Compact battle log display.
  - Scorecard.tsx
    - Per-side ship/board status panel used during battle.
  - Toasts.tsx
    - Stack of ephemeral alert toasts (success/info/error) rendered by the app.
  - ui/
    - Reusable UI primitives (e.g., Button) sourced from shadcn/ui pattern.
- src/constants/
  - game.ts
    - Shared constants: board size, ships, audio SFX frequencies/durations, AI delays.
- src/types/
  - game.ts
    - Type definitions for game entities (cells, ships, phases, etc.).
- src/utils/
  - board.ts
    - Utilities for coordinate formatting and board helpers.
- src/hooks/
  - useGameState.ts
    - Central state machine: phases (welcome → difficulty → placement → battle → gameover), boards, events, toasts, scoring.
  - useAI.ts
    - AI shot selection (easy/medium/hard), memory updates and resets.
  - useAudio.ts
    - Web Audio SFX with lazy context creation and per-hook reuse; mute toggle. Test-friendly creation path.
  - __tests__/useGameState.test.tsx
    - Unit tests for game state logic.
- src/test/
  - setup.ts
    - Vitest setup for jest-dom matchers, ResizeObserver/matchMedia mocks.

## Tests

- Unit tests (Vitest + Testing Library)
  - src/components/*/*.test.tsx (component tests)
  - src/hooks/__tests__/*.test.tsx (hook tests)
  - src/utils/__tests__/*.test.ts (utility tests)
- E2E tests (Playwright)
  - tests/e2e/smoke.spec.ts (welcome → difficulty → placement sanity checks, HUD mute toggle)

Notes:
- jest-dom matchers are enabled via `@testing-library/jest-dom/vitest` in src/test/setup.ts.
- React key attributes are not asserted in DOM tests (keys aren’t rendered to the DOM).

## Scripts

- npm run dev
  - Start Vite dev server (http://localhost:5173)
- npm run build
  - Type-check and produce a production build to dist/
- npm run preview
  - Preview the production build locally
- npm run lint
  - Run ESLint
- npm run test
  - Run unit tests once (Vitest)
- npm run test:watch
  - Watch mode for unit tests
- npm run e2e
  - Run Playwright tests (headless)
- npm run e2e:headed
  - Run Playwright tests in a visible browser
- npm run e2e:report
  - Open the last Playwright HTML report

## Path Aliases

- tsconfig paths:
  - `@/*` → `./src/*`

When importing from src, prefer `@/…` for stability over deep relative chains.

## UI/Phase Responsibilities

- HUD (toolbar)
  - Mute/Unmute, Restart (with confirm), Edit Names, Help/Alert popovers.
  - Does not render title/messages/scores.
- App
  - Renders title, phase-dependent messages, and scores.
  - Composes HUD, Boards, Scorecards, MiniLog.
- Board
  - Player board: placement, hover highlights, dragged ship support.
  - AI board: click-to-attack during player turn; shows hits/misses only.

## Testing Guidance

- Favor Testing Library queries by role/title/text over brittle class selectors.
- Avoid asserting React `key`; keys don’t render to DOM.
- For audio tests, use the provided mocks; AudioContext creation is lazy and per-instance.
- E2E selectors currently rely on visible text and basic class heuristics.

## Contributing Conventions

- Components: keep domain-focused organization under `src/components` (ui/layout/game/feedback).
- Hooks: colocate domain-specific logic in `src/hooks`.
- Shared constants/types/utils in their respective folders.
- Unit tests near their domains; E2E tests under `tests/e2e`.

## Roadmap Ideas (Optional)

- Add App-level tests for title/messages/scores (they were moved out of HUD).
- Expand E2E: full game path (win/lose), restart flow, turn lock during AI thinking.
- Accessibility checks (axe) and basic visual regression for key screens.
