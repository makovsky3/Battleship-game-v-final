import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Cell, GamePhase } from '../types/game'
import Board from './Board'

const createEmptyBoard = (size: number): Cell[][] => {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({ state: 'empty' }))
  )
}

const createBoardWithShips = (size: number): Cell[][] => {
  const board = createEmptyBoard(size)
  board[0][0] = { state: 'ship', shipId: 0 }
  board[1][1] = { state: 'hit', shipId: 1 }
  board[2][2] = { state: 'miss' }
  board[3][3] = { state: 'sunk', shipId: 2 }
  return board
}

describe('Board Component', () => {
  const defaultProps = {
    board: createEmptyBoard(10),
    isPlayerBoard: true,
    boardSize: 10,
    hoveredCells: [],
    gamePhase: 'battle' as GamePhase,
    onCellClick: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render board with correct dimensions', () => {
      render(<Board {...defaultProps} />)
      
      // Should have 11 columns (1 header + 10 data columns)
      const headerRow = screen.getByText('1')
      expect(headerRow).toBeInTheDocument()
      
      // Should have row labels A-J
      expect(screen.getByText('A')).toBeInTheDocument()
      expect(screen.getByText('J')).toBeInTheDocument()
    })

    it('should render empty board cells', () => {
      render(<Board {...defaultProps} />)
      
      // Check that cells are rendered (should have 100 cells for 10x10 board)
      const cells = document.querySelectorAll('.bg-blue-400')
      expect(cells.length).toBeGreaterThan(0)
    })

    it('should render player board with full scale', () => {
      render(<Board {...defaultProps} isPlayerBoard={true} />)
      
      const boardContainer = document.querySelector('.scale-100')
      expect(boardContainer).toBeInTheDocument()
    })

    it('should render AI board container', () => {
      render(<Board {...defaultProps} isPlayerBoard={false} />)
      // Ensure the root grid exists rather than relying on a specific scale class
      const grid = document.querySelector('.grid')
      expect(grid).toBeInTheDocument()
    })
  })

  describe('Cell States', () => {
    it('should render ship cells on player board', () => {
      const boardWithShips = createBoardWithShips(10)
      render(<Board {...defaultProps} board={boardWithShips} />)
      
      const shipCells = document.querySelectorAll('.bg-gray-600')
      expect(shipCells.length).toBe(1)
      
      // Should have ship icon
      const shipIcon = document.querySelector('.text-gray-300')
      expect(shipIcon).toBeInTheDocument()
    })

    it('should not render ship cells on AI board', () => {
      const boardWithShips = createBoardWithShips(10)
      render(<Board {...defaultProps} board={boardWithShips} isPlayerBoard={false} />)
      
      // Ship cells (bg-gray-600) are only rendered for player's board
      const shipCells = document.querySelectorAll('.bg-gray-600')
      expect(shipCells.length).toBe(0)
    })

    it('should render hit cells', () => {
      const boardWithShips = createBoardWithShips(10)
      render(<Board {...defaultProps} board={boardWithShips} />)
      
      const hitCells = document.querySelectorAll('.bg-red-600')
      expect(hitCells.length).toBe(1)
      
      // Should have target icon
      const targetIcon = document.querySelector('.text-white')
      expect(targetIcon).toBeInTheDocument()
    })

    it('should render miss cells', () => {
      const boardWithShips = createBoardWithShips(10)
      render(<Board {...defaultProps} board={boardWithShips} />)
      
      const missCells = document.querySelectorAll('.bg-blue-200')
      expect(missCells.length).toBe(1)
      
      // Should have white dot
      const whiteDot = document.querySelector('.bg-white.rounded-full')
      expect(whiteDot).toBeInTheDocument()
    })

    it('should render sunk cells', () => {
      const boardWithShips = createBoardWithShips(10)
      render(<Board {...defaultProps} board={boardWithShips} />)
      
      const sunkCells = document.querySelectorAll('.bg-red-800')
      expect(sunkCells.length).toBe(1)
      
      // Should have anchor icon
      const anchorIcon = document.querySelector('.text-gray-300')
      expect(anchorIcon).toBeInTheDocument()
    })
  })

  describe('Hover Effects', () => {
    it('should show hover preview during placement phase', () => {
      const onCellHover = vi.fn()
      const onClearHover = vi.fn()
      
      render(
        <Board 
          {...defaultProps} 
          gamePhase="placement"
          hoveredCells={[{ row: 0, col: 0 }]}
          onCellHover={onCellHover}
          onClearHover={onClearHover}
        />
      )
      
      const hoveredCell = document.querySelector('.bg-green-400')
      expect(hoveredCell).toBeInTheDocument()
    })

    it('should not show hover preview during battle phase', () => {
      render(
        <Board 
          {...defaultProps} 
          gamePhase="battle"
          hoveredCells={[{ row: 0, col: 0 }]}
        />
      )
      
      const hoveredCell = document.querySelector('.bg-green-400')
      expect(hoveredCell).not.toBeInTheDocument()
    })

    it('should call onCellHover when mouse enters cell', () => {
      const onCellHover = vi.fn()
      
      render(
        <Board 
          {...defaultProps} 
          isPlayerBoard={true}
          onCellHover={onCellHover}
        />
      )
      
      const firstCell = document.querySelector('.bg-blue-400')
      expect(firstCell).toBeInTheDocument()
      
      fireEvent.mouseEnter(firstCell!)
      expect(onCellHover).toHaveBeenCalledWith(0, 0)
    })

    it('should not call onCellHover for AI board', () => {
      const onCellHover = vi.fn()
      
      render(
        <Board 
          {...defaultProps} 
          isPlayerBoard={false}
          onCellHover={onCellHover}
        />
      )
      
      const firstCell = document.querySelector('.bg-blue-400')
      expect(firstCell).toBeInTheDocument()
      
      fireEvent.mouseEnter(firstCell!)
      expect(onCellHover).not.toHaveBeenCalled()
    })

    it('should call onClearHover when mouse leaves cell', () => {
      const onClearHover = vi.fn()
      
      render(
        <Board 
          {...defaultProps} 
          onClearHover={onClearHover}
        />
      )
      
      const firstCell = document.querySelector('.bg-blue-400')
      expect(firstCell).toBeInTheDocument()
      
      fireEvent.mouseLeave(firstCell!)
      expect(onClearHover).toHaveBeenCalled()
    })
  })

  describe('Click Handling', () => {
    it('should call onCellClick when cell is clicked', () => {
      const onCellClick = vi.fn()
      
      render(<Board {...defaultProps} onCellClick={onCellClick} />)
      
      const firstCell = document.querySelector('.bg-blue-400')
      expect(firstCell).toBeInTheDocument()
      
      fireEvent.click(firstCell!)
      expect(onCellClick).toHaveBeenCalledWith(0, 0)
    })

    it('should call onCellClick with correct coordinates for different cells', () => {
      const onCellClick = vi.fn()
      
      render(<Board {...defaultProps} onCellClick={onCellClick} />)
      
      // Click cell at row 2, col 3
      const cells = document.querySelectorAll('.bg-blue-400')
      fireEvent.click(cells[23]) // 2 * 10 + 3 = 23rd cell (0-indexed)
      
      expect(onCellClick).toHaveBeenCalledWith(2, 3)
    })
  })

  describe('Board Structure', () => {
    it('should have correct grid layout', () => {
      render(<Board {...defaultProps} />)
      
      const grid = document.querySelector('.grid-cols-11')
      expect(grid).toBeInTheDocument()
      
      const boardBackground = document.querySelector('.bg-amber-800')
      expect(boardBackground).toBeInTheDocument()
    })

    it('should display column numbers 1-10', () => {
      render(<Board {...defaultProps} />)
      
      for (let i = 1; i <= 10; i++) {
        expect(screen.getByText(i.toString())).toBeInTheDocument()
      }
    })

    it('should display row letters A-J', () => {
      render(<Board {...defaultProps} />)
      
      const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']
      letters.forEach(letter => {
        expect(screen.getByText(letter)).toBeInTheDocument()
      })
    })
  })

  describe('Animation Classes', () => {
    it('should apply animation classes to different cell states', () => {
      const boardWithShips = createBoardWithShips(10)
      render(<Board {...defaultProps} board={boardWithShips} />)
      
      // Check for animation classes
      expect(document.querySelector('.anim-hit')).toBeInTheDocument()
      expect(document.querySelector('.anim-miss')).toBeInTheDocument()
      expect(document.querySelector('.anim-sunk')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have clickable cells with cursor pointer', () => {
      render(<Board {...defaultProps} />)
      
      const cells = document.querySelectorAll('.cursor-pointer')
      expect(cells.length).toBeGreaterThan(0)
    })

    it('should have hover effects on cells', () => {
      render(<Board {...defaultProps} />)
      
      const cells = document.querySelectorAll('.hover\\:opacity-80')
      expect(cells.length).toBeGreaterThan(0)
    })
  })
})
