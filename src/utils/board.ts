import { Cell, Coordinate, Orientation } from '../types/game'
import { BOARD_SIZE } from '../constants/game'

export const createEmptyBoard = (): Cell[][] => {
  return Array(BOARD_SIZE).fill(null).map(() =>
    Array(BOARD_SIZE).fill(null).map(() => ({ state: 'empty' as const }))
  )
}

export const deepCloneBoard = (board: Cell[][]): Cell[][] => {
  return board.map(row => row.map(cell => ({ ...cell })))
}

export const canPlaceShip = (
  board: Cell[][],
  row: number,
  col: number,
  length: number,
  orientation: Orientation
): boolean => {
  if (orientation === 'horizontal') {
    if (col + length > BOARD_SIZE) return false
    for (let i = 0; i < length; i++) {
      if (board[row][col + i].state === 'ship') return false
    }
  } else {
    if (row + length > BOARD_SIZE) return false
    for (let i = 0; i < length; i++) {
      if (board[row + i][col].state === 'ship') return false
    }
  }
  return true
}

export const placeShip = (
  board: Cell[][],
  row: number,
  col: number,
  length: number,
  orientation: Orientation,
  shipId: number
): Cell[][] => {
  const newBoard = deepCloneBoard(board)
  if (orientation === 'horizontal') {
    for (let i = 0; i < length; i++) {
      newBoard[row][col + i] = { state: 'ship' as const, shipId }
    }
  } else {
    for (let i = 0; i < length; i++) {
      newBoard[row + i][col] = { state: 'ship' as const, shipId }
    }
  }
  return newBoard
}

export const isShipSunk = (board: Cell[][], shipId: number): boolean => {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].shipId === shipId && board[row][col].state === 'ship') {
        return false
      }
    }
  }
  return true
}

export const markShipAsSunk = (board: Cell[][], shipId: number): void => {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].shipId === shipId) {
        board[row][col].state = 'sunk'
      }
    }
  }
}

export const checkWin = (board: Cell[][]): boolean => {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].state === 'ship') {
        return false
      }
    }
  }
  return true
}

export const getAdjacentCells = (
  board: Cell[][],
  row: number,
  col: number
): Coordinate[] => {
  const adjacent: Coordinate[] = []
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
  
  directions.forEach(([dr, dc]) => {
    const newRow = row + dr
    const newCol = col + dc
    if (newRow >= 0 && newRow < BOARD_SIZE && newCol >= 0 && newCol < BOARD_SIZE) {
      if (board[newRow][newCol].state !== 'hit' && 
          board[newRow][newCol].state !== 'miss') {
        adjacent.push({ row: newRow, col: newCol })
      }
    }
  })
  
  return adjacent
}

export const coordinateToNotation = (row: number, col: number): string => {
  return `${String.fromCharCode(65 + row)}${col + 1}`
}
