import { memo } from 'react'
import { Anchor, Crosshair, Search, Target, XCircle } from 'lucide-react'
import { BattleEvent } from '../types/game'
import { coordinateToNotation } from '../utils/board'

type Props = {
  events: BattleEvent[]
}

const iconFor = (kind: BattleEvent['kind']) => {
  switch (kind) {
    case 'hit':
      return <Target className="w-4 h-4 text-green-400" />
    case 'miss':
      return <XCircle className="w-4 h-4 text-blue-300" />
    case 'sunk':
      return <Anchor className="w-4 h-4 text-red-400" />
    case 'scan':
      return <Search className="w-4 h-4 text-yellow-300" />
    default:
      return <Crosshair className="w-4 h-4 text-amber-200" />
  }
}

const MiniLog = memo(function MiniLog({ events }: Props) {
  return (
    <div className="bg-neutral-900/60 border border-white/10 rounded-lg p-3 md:p-4 text-amber-100 font-sans">
      <div className="font-semibold text-amber-50 mb-2 tracking-wide">Battle Log</div>
      <div className="space-y-1 h-32 overflow-y-auto pr-1">
        {events.length === 0 && (
          <div className="text-amber-300/70 text-sm">No events yet</div>
        )}
        {events.map(ev => (
          <div key={ev.id} className="flex items-center gap-2 text-sm whitespace-nowrap">
            <div className="shrink-0">{iconFor(ev.kind)}</div>
            <div className="text-amber-200 flex-1 truncate">
              <span className="uppercase text-amber-400">{ev.actor === 'player' ? 'You' : 'AI'}</span>
              {ev.kind === 'hit' && (
                <span> hit {ev.coord ? coordinateToNotation(ev.coord.row, ev.coord.col) : ''}</span>
              )}
              {ev.kind === 'miss' && (
                <span> missed {ev.coord ? coordinateToNotation(ev.coord.row, ev.coord.col) : ''}</span>
              )}
              {ev.kind === 'sunk' && (
                <span> sunk {ev.actor === 'player' ? "enemy's " : 'your '}<b>{ev.shipName ?? 'ship'}</b></span>
              )}
              {ev.kind === 'scan' && (
                <span> scanned {ev.coord ? coordinateToNotation(ev.coord.row, ev.coord.col) : ''}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
})

export default MiniLog
