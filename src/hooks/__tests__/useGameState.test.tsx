import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useGameState } from '../useGameState'
import { createEmptyBoard, placeShip } from '../../utils/board'

describe('useGameState core logic', () => {
  it('allows placing touching ships during placement', () => {
    const { result } = renderHook(() => useGameState())

    act(() => {
      result.current.startGame()
      result.current.selectDifficulty('easy')
    })

    // Place first ship (Carrier length 5) starting at (0,0)
    let ok = false
    act(() => {
      ok = result.current.placePlayerShip(0, 0)
    })
    expect(ok).toBe(true)

    // Select next ship (Battleship length 4) and place touching the first (side-adjacent)
    act(() => {
      result.current.selectShipIndex(1)
    })

    act(() => {
      ok = result.current.placePlayerShip(1, 0) // directly below first ship's first cell
    })
    expect(ok).toBe(true)
  })

  it('anchors placement near borders so ships fit on board', () => {
    const { result } = renderHook(() => useGameState())

    act(() => {
      result.current.startGame()
      result.current.selectDifficulty('easy')
    })

    // Carrier length 5; clicking near the right edge should anchor so it fits (cols 5..9)
    act(() => {
      result.current.placePlayerShip(0, 9)
    })

    const b = result.current.playerBoard
    // Expect cells (0,5) through (0,9) to be ships
    for (let c = 5; c <= 9; c++) {
      expect(b[0][c].state).toBe('ship')
    }
  })

  it('processPlayerShot marks hits and misses correctly on AI board', () => {
    const { result } = renderHook(() => useGameState())

    // Seed AI board with a vertical ship at (2,2..4)
    const seeded = placeShip(createEmptyBoard(), 2, 2, 3, 'vertical', 0)

    act(() => {
      result.current.placeAIShipsOnBoard(seeded)
    })

    // Hit at (2,2)
    let outcome = result.current.processPlayerShot(2, 2)
    expect(outcome.isHit).toBe(true)
    expect(outcome.newBoard[2][2].state).toBe('hit')

    // Miss at an empty cell
    outcome = result.current.processPlayerShot(0, 0)
    expect(outcome.isHit).toBe(false)
    expect(outcome.newBoard[0][0].state).toBe('miss')
  })
})
