import { useState, useCallback } from 'react'
import { Cell, Coordinate, Difficulty, AIMemory } from '../types/game'
import { BOARD_SIZE, SHIPS, AI_ATTEMPTS_LIMIT } from '../constants/game'
import { 
  canPlaceShip, 
  placeShip, 
  getAdjacentCells
} from '../utils/board'

export const useAI = () => {
  const [aiMemory, setAIMemory] = useState<AIMemory>({
    huntMode: false,
    targetQueue: [],
    hitShipCells: []
  })

  const placeAIShips = useCallback((board: Cell[][]): Cell[][] => {
    let newBoard = board
    
    SHIPS.forEach((ship, shipId) => {
      let placed = false
      let attempts = 0
      while (!placed && attempts < AI_ATTEMPTS_LIMIT) {
        const row = Math.floor(Math.random() * BOARD_SIZE)
        const col = Math.floor(Math.random() * BOARD_SIZE)
        const orientation = Math.random() > 0.5 ? 'horizontal' : 'vertical'
        
        if (canPlaceShip(newBoard, row, col, ship.length, orientation)) {
          newBoard = placeShip(newBoard, row, col, ship.length, orientation, shipId)
          placed = true
        }
        attempts++
      }
    })
    
    return newBoard
  }, [])

  const getRandomTarget = useCallback((board: Cell[][]): Coordinate | null => {
    const available: Coordinate[] = []
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (board[row][col].state !== 'hit' && board[row][col].state !== 'miss') {
          available.push({ row, col })
        }
      }
    }
    return available.length > 0 ? available[Math.floor(Math.random() * available.length)] : null
  }, [])

  const getMediumAITarget = useCallback((board: Cell[][], memory: AIMemory): Coordinate | null => {
    if (memory.targetQueue.length > 0) {
      const target = memory.targetQueue[0]
      if (board[target.row][target.col].state !== 'hit' && 
          board[target.row][target.col].state !== 'miss') {
        return target
      }
      const newMemory = { ...memory }
      newMemory.targetQueue.shift()
      return getMediumAITarget(board, newMemory)
    }
    return getRandomTarget(board)
  }, [getRandomTarget])

  const getHardAITarget = useCallback((board: Cell[][], memory: AIMemory): Coordinate | null => {
    if (memory.targetQueue.length > 0) {
      if (memory.hitShipCells.length >= 2) {
        const sortedHits = [...memory.hitShipCells].sort((a, b) => {
          if (a.row === b.row) return a.col - b.col
          return a.row - b.row
        })
        
        const isHorizontal = sortedHits[0].row === sortedHits[1].row
        
        if (isHorizontal) {
          const row = sortedHits[0].row
          const minCol = Math.min(...sortedHits.map(h => h.col))
          const maxCol = Math.max(...sortedHits.map(h => h.col))
          
          if (maxCol + 1 < BOARD_SIZE && 
              board[row][maxCol + 1].state !== 'hit' && 
              board[row][maxCol + 1].state !== 'miss') {
            return { row, col: maxCol + 1 }
          }
          if (minCol - 1 >= 0 && 
              board[row][minCol - 1].state !== 'hit' && 
              board[row][minCol - 1].state !== 'miss') {
            return { row, col: minCol - 1 }
          }
        } else {
          const col = sortedHits[0].col
          const minRow = Math.min(...sortedHits.map(h => h.row))
          const maxRow = Math.max(...sortedHits.map(h => h.row))
          
          if (maxRow + 1 < BOARD_SIZE && 
              board[maxRow + 1][col].state !== 'hit' && 
              board[maxRow + 1][col].state !== 'miss') {
            return { row: maxRow + 1, col }
          }
          if (minRow - 1 >= 0 && 
              board[minRow - 1][col].state !== 'hit' && 
              board[minRow - 1][col].state !== 'miss') {
            return { row: minRow - 1, col }
          }
        }
      }
      
      const target = memory.targetQueue[0]
      if (board[target.row][target.col].state !== 'hit' && 
          board[target.row][target.col].state !== 'miss') {
        return target
      }
      const newMemory = { ...memory }
      newMemory.targetQueue.shift()
      return getHardAITarget(board, newMemory)
    }
    
    const probMap: number[][] = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0))
    
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (board[row][col].state === 'hit' || board[row][col].state === 'miss') {
          continue
        }
        
        SHIPS.forEach(ship => {
          ['horizontal', 'vertical'].forEach(orientation => {
            if (canPlaceShip(board, row, col, ship.length, orientation as 'horizontal' | 'vertical')) {
              if (orientation === 'horizontal') {
                for (let i = 0; i < ship.length; i++) {
                  probMap[row][col + i]++
                }
              } else {
                for (let i = 0; i < ship.length; i++) {
                  probMap[row + i][col]++
                }
              }
            }
          })
        })
      }
    }
    
    let maxProb = 0
    const bestTargets: Coordinate[] = []
    
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (board[row][col].state !== 'hit' && board[row][col].state !== 'miss') {
          if (probMap[row][col] > maxProb) {
            maxProb = probMap[row][col]
            bestTargets.length = 0
            bestTargets.push({ row, col })
          } else if (probMap[row][col] === maxProb) {
            bestTargets.push({ row, col })
          }
        }
      }
    }
    
    return bestTargets.length > 0 ? bestTargets[Math.floor(Math.random() * bestTargets.length)] : getRandomTarget(board)
  }, [getRandomTarget])

  const getAITarget = useCallback((
    board: Cell[][], 
    difficulty: Difficulty, 
    memory: AIMemory
  ): Coordinate | null => {
    switch (difficulty) {
      case 'easy':
        return getRandomTarget(board)
      case 'medium':
        return getMediumAITarget(board, memory)
      case 'hard':
        return getHardAITarget(board, memory)
      default:
        return getRandomTarget(board)
    }
  }, [getRandomTarget, getMediumAITarget, getHardAITarget])

  const updateAIMemory = useCallback((
    isHit: boolean, 
    target: Coordinate, 
    board: Cell[][],
    difficulty: Difficulty,
    currentMemory: AIMemory
  ): AIMemory => {
    const newMemory = { ...currentMemory }
    
    if (isHit) {
      newMemory.huntMode = true
      newMemory.lastHit = target
      newMemory.hitShipCells.push(target)
      
      if (difficulty !== 'easy') {
        const adjacentCells = getAdjacentCells(board, target.row, target.col)
        adjacentCells.forEach(cell => {
          if (!newMemory.targetQueue.some(t => t.row === cell.row && t.col === cell.col)) {
            newMemory.targetQueue.push(cell)
          }
        })
      }
    } else {
      if (difficulty !== 'easy' && newMemory.targetQueue.length > 0) {
        newMemory.targetQueue = newMemory.targetQueue.filter(
          t => !(t.row === target.row && t.col === target.col)
        )
      }
    }
    
    return newMemory
  }, [])

  const resetAIMemory = useCallback((): AIMemory => {
    return {
      huntMode: false,
      targetQueue: [],
      hitShipCells: []
    }
  }, [])

  return {
    aiMemory,
    placeAIShips,
    getAITarget,
    updateAIMemory,
    resetAIMemory,
    setAIMemory
  }
}
