# Battleship Game – Testing Guide

This document describes the test strategy, how to run tests locally, and what each test suite covers. It is designed to be short, actionable, and maintainable.

## Commands

- Install deps: `npm ci`
- Run all tests: `npm test`
- Run in watch mode: `npx vitest`
- Run a single file: `npx vitest run src/utils/__tests__/board.test.ts`

## Scope & Priorities

1. Core logic (high priority)
   - Placement rules (touching ships allowed)
   - Out-of-bounds and overlap prevention
   - Board mutation correctness
2. UI behavior (medium priority)
   - Popover exclusivity (only one open)
   - Fixed-height Battle Log (scrollable, ~5 items visible)
   - Keyboard scroll prevention during gameplay phases
3. Game flow (medium/high)
   - Turn sequence integrity (player/AI)
   - Score updates and gameover detection

## Current Suites

- `src/utils/__tests__/board.test.ts`
  - Validates placement boundaries, overlap detection, and the updated rule allowing ships to touch.

## Upcoming Suites (next)

- `src/components/__tests__/HUD.popovers.test.tsx`
  - Open one popover closes the other; alert popover shows and auto-hides.
- `src/components/__tests__/MiniLog.layout.test.tsx`
  - Log has fixed height with vertical scroll; does not change page height.
- `src/App.keyboard-scroll.test.tsx`
  - Gameplay phases prevent page scroll via keyboard inputs.

## Conventions

- Use Vitest and Testing Library (React) for component tests.
- Keep test cases small and descriptive; prefer Arrange-Act-Assert.
- Avoid flakiness: no arbitrary long timeouts; use fake timers where needed.

## Maintenance

- When changing placement rules or UI constraints, update affected tests immediately.
- CI should run `lint`, `test`, and `build` on each PR.
