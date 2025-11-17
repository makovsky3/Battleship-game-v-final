import { memo } from 'react'
import { Ship, Target, Anchor } from 'lucide-react'
import { Cell, Coordinate, GamePhase } from '../types/game'

type Props = {
  board: Cell[][]
  isPlayerBoard: boolean
  boardSize: number
  hoveredCells: Coordinate[]
  gamePhase: GamePhase
  canClick?: boolean
  hoverValid?: boolean
  onCellHover?: (row: number, col: number) => void
  onClearHover?: () => void
  onEnemyHover?: (row: number, col: number) => void
  onEnemyClearHover?: () => void
  onCellClick: (row: number, col: number) => void
  onCellDrop?: (row: number, col: number, shipIndex?: number) => void
  shotMarker?: { row: number; col: number; variant: 'hit' | 'miss' | 'ai' }
  enemyHover?: Coordinate | null
}

const Board = memo(function Board({
  board,
  isPlayerBoard,
  boardSize,
  hoveredCells,
  gamePhase,
  onCellHover,
  onClearHover,
  onEnemyHover,
  onEnemyClearHover,
  canClick = true,
  hoverValid = true,
  onCellClick,
  onCellDrop,
  shotMarker,
  enemyHover
}: Props) {
  const renderCell = (row: number, col: number) => {
    const cell = board[row][col]
    const isHovered = hoveredCells.some(c => c.row === row && c.col === col)

    let bgColor = 'bg-blue-400'
    let content: JSX.Element | null = null
    let animClass = ''

    if (isPlayerBoard && cell.state === 'ship') {
      bgColor = 'bg-gray-600'
      content = <Ship className="w-4 h-4 text-gray-300" />
    }

    if (cell.state === 'hit') {
      bgColor = 'bg-red-600'
      content = <Target className="w-4 h-4 text-white" />
      animClass = 'anim-hit'
    } else if (cell.state === 'miss') {
      bgColor = 'bg-blue-200'
      content = <div className="w-2 h-2 bg-white rounded-full" />
      animClass = 'anim-miss'
    } else if (cell.state === 'sunk') {
      bgColor = 'bg-red-800'
      content = <Anchor className="w-4 h-4 text-gray-300" />
      animClass = 'anim-sunk'
    }

    if (isHovered && gamePhase === 'placement') {
      bgColor = hoverValid ? 'bg-green-400 hover-preview' : 'bg-red-400'
    }

    const clickable = canClick
    const isEnemyBoardDuringBattle = !isPlayerBoard && gamePhase === 'battle'
    const alreadyTargeted = isEnemyBoardDuringBattle && (cell.state === 'hit' || cell.state === 'miss' || cell.state === 'sunk')

    // Cursor class: crosshair for enemy board when clickable, default otherwise
    const cursorClass = clickable
      ? (!isPlayerBoard && gamePhase === 'battle' ? 'cursor-crosshair hover:opacity-80' : 'cursor-pointer hover:opacity-80')
      : 'cursor-default'

    return (
      <div
        key={`${row}-${col}`}
        className={`${bgColor} ${animClass} border border-blue-600 flex items-center justify-center ${cursorClass} transition-colors duration-150 ${alreadyTargeted ? 'opacity-60' : ''}`}
        style={{ width: '100%', paddingBottom: '100%', position: 'relative' }}
        onMouseEnter={() => {
          if (!clickable) return
          if (isPlayerBoard) {
            onCellHover && onCellHover(row, col)
          } else if (isEnemyBoardDuringBattle) {
            onEnemyHover && onEnemyHover(row, col)
          }
        }}
        onMouseLeave={() => {
          onClearHover && onClearHover()
          onEnemyClearHover && onEnemyClearHover()
        }}
        onClick={() => clickable && !alreadyTargeted && onCellClick(row, col)}
        onDragOver={(e) => {
          if (!clickable) return
          if (!isPlayerBoard) return
          if (gamePhase !== 'placement') return
          e.preventDefault()
          onCellHover && onCellHover(row, col)
        }}
        onDragLeave={() => {
          onClearHover && onClearHover()
        }}
        onDrop={(e) => {
          if (!clickable) return
          if (!isPlayerBoard) return
          if (gamePhase !== 'placement') return
          e.preventDefault()
          const data = e.dataTransfer?.getData('text/plain')
          const shipIndex = data ? Number(data) : undefined
          onCellHover && onCellHover(row, col)
          onCellDrop && onCellDrop(row, col, isNaN(shipIndex as number) ? undefined : shipIndex)
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          {content}
        </div>
        {/* Enemy hover ring highlight during battle */}
        {!isPlayerBoard && isEnemyBoardDuringBattle && enemyHover && enemyHover.row === row && enemyHover.col === col && (
          <div className="absolute inset-0 ring-2 ring-yellow-300 rounded-sm pointer-events-none" />
        )}
        {shotMarker && shotMarker.row === row && shotMarker.col === col && shotMarker.variant === 'ai' && (
          <div className={`absolute inset-0 flex items-center justify-center pointer-events-none`}
               style={{ animation: 'sunk-pulse 1.2s ease-in-out' }}>
            <span className="w-3 h-3 rounded-full bg-yellow-400 shadow-lg animate-ping" />
          </div>
        )}
      </div>
    )
  }

  // Use consistent scale and opacity so both boards render the same size
  const scale = 'scale-100'
  const opacity = 'opacity-100'

  return (
    <div className={`${scale} ${opacity}`}>
      <div className="grid grid-cols-11 gap-1 bg-amber-800 p-4 rounded-lg shadow-2xl border-4 border-amber-900">
        <div></div>
        {Array.from({ length: boardSize }, (_, i) => (
          <div key={i} className="text-center text-amber-100 font-bold text-sm pb-1">
            {i + 1}
          </div>
        ))}
        {Array.from({ length: boardSize }, (_, row) => (
          <div key={`row-${row}`} className="contents">
            <div className="flex items-center justify-center text-amber-100 font-bold text-sm pr-1">
              {String.fromCharCode(65 + row)}
            </div>
            {Array.from({ length: boardSize }, (_, col) => renderCell(row, col))}
          </div>
        ))}
      </div>
    </div>
  )
})

export default Board
