import { describe, it, expect, beforeEach } from 'vitest'
import { createEmptyBoard, canPlaceShip, placeShip } from '../board'
import { BOARD_SIZE } from '../../constants/game'

describe('board utils', () => {
  let board: ReturnType<typeof createEmptyBoard>

  beforeEach(() => {
    board = createEmptyBoard()
  })

  it('creates an empty board with correct size', () => {
    expect(board.length).toBe(BOARD_SIZE)
    expect(board[0].length).toBe(BOARD_SIZE)
    expect(board.flat().every(c => c.state === 'empty')).toBe(true)
  })

  describe('canPlaceShip bounds', () => {
    it('prevents horizontal out-of-bounds placement', () => {
      const len = 4
      const row = 0
      const col = BOARD_SIZE - len + 1 // one past valid start
      expect(canPlaceShip(board, row, col, len, 'horizontal')).toBe(false)
    })

    it('prevents vertical out-of-bounds placement', () => {
      const len = 3
      const row = BOARD_SIZE - len + 1
      const col = 0
      expect(canPlaceShip(board, row, col, len, 'vertical')).toBe(false)
    })

    it('allows valid horizontal in-bounds placement', () => {
      expect(canPlaceShip(board, 2, 2, 5, 'horizontal')).toBe(true)
    })

    it('allows valid vertical in-bounds placement', () => {
      expect(canPlaceShip(board, 1, 7, 3, 'vertical')).toBe(true)
    })
  })

  describe('overlap and adjacency (touching allowed)', () => {
    it('prevents overlap with existing ships', () => {
      // place a horizontal ship length 3 at (2,2)
      let newBoard = placeShip(board, 2, 2, 3, 'horizontal', 0)
      // trying to place vertical length 3 overlapping cell (2,3)
      expect(canPlaceShip(newBoard, 1, 3, 3, 'vertical')).toBe(false)
    })

    it('allows touching (side/diagonal) adjacency', () => {
      // place a ship at (5,5) length 3 horizontal
      const b1 = placeShip(board, 5, 5, 3, 'horizontal', 1)
      // diagonally adjacent start: (4,4) vertical length 2 — diagonally touches near (5,5)
      expect(canPlaceShip(b1, 4, 4, 2, 'vertical')).toBe(true)
      // side-adjacent without overlap: start at (3,5) vertical len 2 => (3,5) and (4,5) touch (5,5) from above
      expect(canPlaceShip(b1, 3, 5, 2, 'vertical')).toBe(true)
    })
  })

  describe('placeShip', () => {
    it('marks cells with ship state and assigns shipId horizontally', () => {
      const shipId = 7
      const len = 4
      const row = 3
      const col = 1
      const b = placeShip(board, row, col, len, 'horizontal', shipId)
      for (let i = 0; i < len; i++) {
        expect(b[row][col + i].state).toBe('ship')
        expect(b[row][col + i].shipId).toBe(shipId)
      }
    })

    it('marks cells with ship state and assigns shipId vertically', () => {
      const shipId = 2
      const len = 3
      const row = 4
      const col = 6
      const b = placeShip(board, row, col, len, 'vertical', shipId)
      for (let i = 0; i < len; i++) {
        expect(b[row + i][col].state).toBe('ship')
        expect((b[row + i][col] as any).shipId).toBe(shipId)
      }
    })
  })
})
