import { memo, useMemo } from 'react'
import { Cell, ShipType } from '../types/game'

type Props = {
  title: string
  board: Cell[][]
  ships: ShipType[]
}

const Scorecard = memo(function Scorecard({ title, board, ships }: Props) {
  const shipHealth = useMemo(() => {
    const health = ships.map((s) => ({ name: s.name, length: s.length, hits: 0 }))
    for (let r = 0; r < board.length; r++) {
      for (let c = 0; c < board[r].length; c++) {
        const cell = board[r][c]
        if ((cell.state === 'hit' || cell.state === 'sunk') && typeof cell.shipId === 'number') {
          const idx = cell.shipId
          if (health[idx]) {
            health[idx].hits += 1
          }
        }
      }
    }
    return health
  }, [board, ships])

  return (
    <div className="bg-neutral-900/60 border border-white/10 rounded-lg p-3 md:p-4 text-amber-100 font-sans">
      <div className="font-semibold text-amber-50 mb-2 tracking-wide">{title} — Ships</div>
      <div className="space-y-2">
        {shipHealth.map((ship) => {
          const segments = Array.from({ length: ship.length })
          return (
            <div key={ship.name} className="">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-amber-200">{ship.name}</span>
                <span className="text-amber-300/70">
                  {Math.max(0, ship.length - ship.hits)}/{ship.length}
                </span>
              </div>
              <div className="flex gap-1">
                {segments.map((_, i) => {
                  const filled = i < ship.length - ship.hits
                  return (
                    <div key={i} className={`h-2 rounded ${filled ? 'bg-green-500' : 'bg-red-600'}`} style={{ flex: 1 }} />
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
})

export default Scorecard
