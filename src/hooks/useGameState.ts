import { useState, useCallback } from 'react'
import { 
  GamePhase, 
  Difficulty, 
  Cell, 
  ShipType, 
  Coordinate, 
  Orientation, 
  Winner,
  Toast,
  BattleEvent
} from '../types/game'
import { SHIPS, TOAST_DURATION } from '../constants/game'
import { 
  createEmptyBoard, 
  placeShip, 
  canPlaceShip, 
  isShipSunk, 
  markShipAsSunk, 
  checkWin
} from '../utils/board'

export const useGameState = () => {
  const [gamePhase, setGamePhase] = useState<GamePhase>('welcome')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [playerBoard, setPlayerBoard] = useState<Cell[][]>(createEmptyBoard())
  const [aiBoard, setAIBoard] = useState<Cell[][]>(createEmptyBoard())
  const [playerShips, setPlayerShips] = useState<ShipType[]>(SHIPS.map(s => ({ ...s })))
  const [currentShipIndex, setCurrentShipIndex] = useState(0)
  const [shipOrientation, setShipOrientation] = useState<Orientation>('horizontal')
  const [hoveredCells, setHoveredCells] = useState<Coordinate[]>([])
  const [hoverValid, setHoverValid] = useState<boolean>(true)
  const [isPlayerTurn, setIsPlayerTurn] = useState(true)
  const [winner, setWinner] = useState<Winner>(null)
  const [playerScore, setPlayerScore] = useState(0)
  const [aiScore, setAIScore] = useState(0)
  const [message, setMessage] = useState('')
  const [toasts, setToasts] = useState<Toast[]>([])
  const [playerName, setPlayerName] = useState<string>('You')
  const [aiName, setAIName] = useState<string>('AI')
  const [events, setEvents] = useState<BattleEvent[]>([])

  const pushToast = useCallback((text: string, type: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now() + Math.random()
    setToasts(ts => [...ts, { id, text, type }])
    setTimeout(() => setToasts(ts => ts.filter(t => t.id !== id)), TOAST_DURATION)
  }, [])

  const pushEvent = useCallback((ev: Omit<BattleEvent, 'id' | 'at'> & { id?: string; at?: number }) => {
    const id = ev.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const at = ev.at ?? Date.now()
    setEvents(es => [{ id, at, kind: ev.kind, actor: ev.actor, coord: ev.coord, shipName: ev.shipName }, ...es].slice(0, 100))
  }, [])

  const startGame = useCallback(() => {
    setGamePhase('difficulty')
  }, [])

  const selectDifficulty = useCallback((diff: Difficulty) => {
    setDifficulty(diff)
    setGamePhase('placement')
    setMessage('Place your ships on the board')
  }, [])

  const initializeBoards = useCallback(() => {
    const emptyBoard = createEmptyBoard()
    setPlayerBoard(emptyBoard)
    setAIBoard(createEmptyBoard())
  }, [])

  const resetGame = useCallback(() => {
    initializeBoards()
    setPlayerShips(SHIPS.map(s => ({ ...s })))
    setCurrentShipIndex(0)
    setShipOrientation('horizontal')
    setHoveredCells([])
    setIsPlayerTurn(true)
    setWinner(null)
    setPlayerScore(0)
    setAIScore(0)
    setMessage('')
    setGamePhase('welcome')
    setEvents([])
  }, [initializeBoards])

  const placePlayerShip = useCallback((row: number, col: number): boolean => {
    if (gamePhase !== 'placement' || currentShipIndex >= playerShips.length) {
      return false
    }
    
    const ship = playerShips[currentShipIndex]
    // Anchor start so ship fits within board when clicking near borders
    let startRow = row
    let startCol = col
    if (shipOrientation === 'horizontal') {
      if (startCol + ship.length > playerBoard[0].length) {
        startCol = playerBoard[0].length - ship.length
      }
    } else {
      if (startRow + ship.length > playerBoard.length) {
        startRow = playerBoard.length - ship.length
      }
    }
    if (!canPlaceShip(playerBoard, startRow, startCol, ship.length, shipOrientation)) {
      pushToast('Cannot place ship there', 'error')
      return false
    }

    const newBoard = placeShip(playerBoard, startRow, startCol, ship.length, shipOrientation, currentShipIndex)
    setPlayerBoard(newBoard)
    
    const newShips = [...playerShips]
    newShips[currentShipIndex].placed = true
    setPlayerShips(newShips)
    
    // Move to next unplaced ship, or start battle if all placed
    const nextIndex = newShips.findIndex(s => !s.placed)
    if (nextIndex !== -1) {
      setCurrentShipIndex(nextIndex)
    } else {
      setGamePhase('battle')
      setMessage('Battle begins! Click on the opponent\'s board to fire')
    }
    
    return true
  }, [gamePhase, currentShipIndex, playerShips, playerBoard, shipOrientation])

  const handleCellHover = useCallback((row: number, col: number) => {
    if (gamePhase !== 'placement' || currentShipIndex >= playerShips.length) return
    const ship = playerShips[currentShipIndex]
    const cells: Coordinate[] = []
    // Anchor preview so the full ship shows within board
    let startRow = row
    let startCol = col
    if (shipOrientation === 'horizontal') {
      if (startCol + ship.length > playerBoard[0].length) {
        startCol = playerBoard[0].length - ship.length
      }
      for (let i = 0; i < ship.length; i++) {
        const c = startCol + i
        if (row >= 0 && row < playerBoard.length && c >= 0 && c < playerBoard[0].length) {
          cells.push({ row, col: c })
        }
      }
    } else {
      if (startRow + ship.length > playerBoard.length) {
        startRow = playerBoard.length - ship.length
      }
      for (let i = 0; i < ship.length; i++) {
        const r = startRow + i
        if (r >= 0 && r < playerBoard.length && col >= 0 && col < playerBoard[0].length) {
          cells.push({ row: r, col })
        }
      }
    }
    const valid = canPlaceShip(playerBoard, startRow, startCol, ship.length, shipOrientation)
    setHoverValid(valid)
    setHoveredCells(cells)
  }, [gamePhase, currentShipIndex, playerShips, shipOrientation, playerBoard])

  const rotateShip = useCallback(() => {
    setShipOrientation(prev => prev === 'horizontal' ? 'vertical' : 'horizontal')
  }, [])

  const selectShipIndex = useCallback((index: number) => {
    if (gamePhase !== 'placement') return
    if (index < 0 || index >= playerShips.length) return
    // If ship is already placed, unplace it so player can re-position
    if (playerShips[index].placed) {
      // Clear ship cells from the board
      const cleared = playerBoard.map(row => row.map(cell => {
        if (cell.shipId === index) {
          return { state: 'empty' as const }
        }
        return cell
      }))
      setPlayerBoard(cleared)
      const newShips = [...playerShips]
      newShips[index] = { ...newShips[index], placed: false }
      setPlayerShips(newShips)
    }
    setCurrentShipIndex(index)
  }, [gamePhase, playerShips, playerBoard])

  const unplaceShip = useCallback((index: number) => {
    if (gamePhase !== 'placement') return
    if (index < 0 || index >= playerShips.length) return
    // Clear ship cells from the board
    const cleared = playerBoard.map(row => row.map(cell => {
      if (cell.shipId === index) {
        return { state: 'empty' as const }
      }
      return cell
    }))
    setPlayerBoard(cleared)
    const newShips = [...playerShips]
    newShips[index] = { ...newShips[index], placed: false }
    setPlayerShips(newShips)
    setCurrentShipIndex(index)
  }, [gamePhase, playerShips, playerBoard])

  const processPlayerShot = useCallback((row: number, col: number): {
    newBoard: Cell[][]
    isHit: boolean
    isSunk: boolean
    shipName?: string
    isGameOver: boolean
  } => {
    const newBoard = [...aiBoard.map(row => [...row])]
    const isHit = newBoard[row][col].state === 'ship'
    let isSunk = false
    let shipName: string | undefined
    
    if (isHit) {
      newBoard[row][col].state = 'hit'
      const shipId = newBoard[row][col].shipId
      if (shipId !== undefined && isShipSunk(newBoard, shipId)) {
        markShipAsSunk(newBoard, shipId)
        isSunk = true
        shipName = SHIPS[shipId].name
      }
    } else {
      newBoard[row][col].state = 'miss'
    }
    
    const isGameOver = checkWin(newBoard)
    
    return {
      newBoard,
      isHit,
      isSunk,
      shipName,
      isGameOver
    }
  }, [aiBoard])

  const processAIShot = useCallback((row: number, col: number): {
    newBoard: Cell[][]
    isHit: boolean
    isSunk: boolean
    shipName?: string
    isGameOver: boolean
  } => {
    const newBoard = [...playerBoard.map(row => [...row])]
    const isHit = newBoard[row][col].state === 'ship'
    let isSunk = false
    let shipName: string | undefined
    
    if (isHit) {
      newBoard[row][col].state = 'hit'
      const shipId = newBoard[row][col].shipId
      if (shipId !== undefined && isShipSunk(newBoard, shipId)) {
        markShipAsSunk(newBoard, shipId)
        isSunk = true
        shipName = SHIPS[shipId].name
      }
    } else {
      newBoard[row][col].state = 'miss'
    }
    
    const isGameOver = checkWin(newBoard)
    
    return {
      newBoard,
      isHit,
      isSunk,
      shipName,
      isGameOver
    }
  }, [playerBoard])

  const updatePlayerScore = useCallback(() => {
    setPlayerScore(prev => prev + 1)
  }, [])

  const updateAIScore = useCallback(() => {
    setAIScore(prev => prev + 1)
  }, [])

  const setGameOver = useCallback((winner: Winner) => {
    setWinner(winner)
    setGamePhase('gameover')
  }, [])

  const setAITurn = useCallback(() => {
    setIsPlayerTurn(false)
  }, [])

  const setPlayerTurn = useCallback(() => {
    setIsPlayerTurn(true)
  }, [])

  const updateMessage = useCallback((newMessage: string) => {
    setMessage(newMessage)
  }, [])

  const placeAIShipsOnBoard = useCallback((board: Cell[][]) => {
    setAIBoard(board)
  }, [])

  return {
    // State
    gamePhase,
    difficulty,
    playerBoard,
    aiBoard,
    playerShips,
    currentShipIndex,
    shipOrientation,
    hoveredCells,
    hoverValid,
    isPlayerTurn,
    winner,
    playerScore,
    aiScore,
    message,
    toasts,
    playerName,
    aiName,
    events,
    
    // Actions
    startGame,
    selectDifficulty,
    resetGame,
    placePlayerShip,
    handleCellHover,
    rotateShip,
    processPlayerShot,
    processAIShot,
    updatePlayerScore,
    updateAIScore,
    setGameOver,
    setAITurn,
    setPlayerTurn,
    updateMessage,
    placeAIShipsOnBoard,
    pushToast,
    pushEvent,
    setHoveredCells,
    setHoverValid,
    setPlayerBoard,
    setAIBoard,
    selectShipIndex,
    unplaceShip,
    setPlayerName,
    setAIName
  }
}
