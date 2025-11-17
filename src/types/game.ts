export type CellState = 'empty' | 'ship' | 'hit' | 'miss' | 'sunk'
export type GamePhase = 'welcome' | 'difficulty' | 'placement' | 'battle' | 'gameover'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type Orientation = 'horizontal' | 'vertical'
export type Winner = 'player' | 'ai' | null

export interface ShipType {
  name: string
  length: number
  placed: boolean
}

export interface Cell {
  state: CellState
  shipId?: number
}

export interface Coordinate {
  row: number
  col: number
}

export type EventKind = 'hit' | 'miss' | 'sunk' | 'scan'

export interface BattleEvent {
  id: string
  kind: EventKind
  actor: 'player' | 'ai'
  at: number
  coord?: Coordinate
  shipName?: string
}

export interface AIMemory {
  lastHit?: Coordinate
  huntMode: boolean
  targetQueue: Coordinate[]
  hitShipCells: Coordinate[]
}

export interface Toast {
  id: number
  text: string
  type?: 'info' | 'success' | 'error'
}

export interface GameState {
  gamePhase: GamePhase
  difficulty: Difficulty
  playerBoard: Cell[][]
  aiBoard: Cell[][]
  playerShips: ShipType[]
  currentShipIndex: number
  shipOrientation: Orientation
  hoveredCells: Coordinate[]
  isPlayerTurn: boolean
  winner: Winner
  playerScore: number
  aiScore: number
  message: string
  events?: BattleEvent[]
}
