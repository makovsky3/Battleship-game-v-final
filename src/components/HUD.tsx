import { memo, useEffect, useState } from 'react'
import { Volume2, VolumeX, RotateCw, HelpCircle, Edit3 } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  muted: boolean
  onToggleMute: () => void
  onReset: () => void
  playerName: string
  aiName: string
  onChangePlayerName: (name: string) => void
  onChangeAIName: (name: string) => void
  alertMessage?: string
  onClearAlert?: () => void
}

const HUD = memo(function HUD({
  muted,
  onToggleMute,
  onReset,
  playerName,
  aiName,
  onChangePlayerName,
  onChangeAIName,
  alertMessage,
  onClearAlert
}: Props) {
  const [showHelp, setShowHelp] = useState(false)
  const [showNames, setShowNames] = useState(false)
  const [tempPlayer, setTempPlayer] = useState(playerName)
  const [tempAI, setTempAI] = useState(aiName)

  useEffect(() => {
    if (!alertMessage) return
    // Hide other popovers while alert is visible
    setShowHelp(false)
    setShowNames(false)
    const t = setTimeout(() => {
      onClearAlert && onClearAlert()
    }, 1200)
    return () => clearTimeout(t)
  }, [alertMessage, onClearAlert])
  return (
    <div className="fixed top-0 left-0 right-0 h-12 md:h-14 px-4 flex items-center justify-end backdrop-blur-sm bg-black/20 border-b border-white/10 z-50 font-sans">
      <div className="relative flex items-center gap-2 md:gap-3 text-amber-100">
          <Button onClick={onToggleMute} className="bg-gray-700 hover:bg-gray-800 text-white h-9 w-9 p-0" title={muted ? 'Unmute' : 'Mute'}>
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          <Button
            onClick={onReset}
            className="bg-gray-700 hover:bg-gray-800 text-white h-9 w-9 p-0"
            title="Restart"
          >
            <RotateCw className="w-4 h-4" />
          </Button>
          {/* Edit Names */}
          <div className="relative z-50">
            <Button
              onClick={() => { setTempPlayer(playerName); setTempAI(aiName); setShowHelp(false); setShowNames(v => !v) }}
              className="bg-gray-700 hover:bg-gray-800 text-white h-9 w-9 p-0"
              title="Edit Team Names"
            >
              <Edit3 className="w-4 h-4" />
            </Button>
            {showNames && (
              <div className="absolute left-full top-0 ml-[18rem] md:ml-[18rem] w-60 md:w-64 p-4 rounded-md bg-neutral-900/95 backdrop-blur text-amber-100 text-sm md:text-base leading-relaxed font-sans shadow-xl border border-white/10 z-[999]">
                <div className="font-semibold text-amber-50 mb-2 tracking-wide">Team Names</div>
                <div className="space-y-3">
                  <label className="block text-amber-200 text-sm">Your Team
                    <input value={tempPlayer} onChange={e => setTempPlayer(e.target.value)} className="mt-1 w-full bg-neutral-800 text-amber-100 rounded px-3 py-2 border border-white/10 outline-none focus:ring-2 focus:ring-amber-400" />
                  </label>
                  <label className="block text-amber-200 text-sm">AI Team
                    <input value={tempAI} onChange={e => setTempAI(e.target.value)} className="mt-1 w-full bg-neutral-800 text-amber-100 rounded px-3 py-2 border border-white/10 outline-none focus:ring-2 focus:ring-amber-400" />
                  </label>
                  <div className="flex justify-end gap-2 pt-2">
                    <Button onClick={() => setShowNames(false)} className="bg-gray-700 hover:bg-gray-800 text-white h-9 px-3">Cancel</Button>
                    <Button onClick={() => { onChangePlayerName(tempPlayer.trim() || 'You'); onChangeAIName(tempAI.trim() || 'AI'); setShowNames(false) }} className="bg-amber-700 hover:bg-amber-800 text-white h-9 px-3">Save</Button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="relative z-50">
            <Button
              onClick={() => { setShowNames(false); setShowHelp((v) => !v) }}
              className="bg-gray-700 hover:bg-gray-800 text-white h-9 w-9 p-0"
              title="How to Play"
            >
              <HelpCircle className="w-4 h-4" />
            </Button>
            {showHelp && (
              <div className="absolute left-full top-0 ml-[18rem] md:ml-[18rem] w-60 md:w-64 p-4 rounded-md bg-neutral-900/95 backdrop-blur text-amber-100 text-sm md:text-base leading-relaxed font-sans shadow-xl border border-white/10 z-[999]">
                <div className="font-semibold text-amber-50 mb-2 tracking-wide">How to Play</div>
                <ul className="list-disc pl-5 space-y-1.5 text-amber-200/90">
                  <li>Place your 5 ships on your board (drag or click).</li>
                  <li>Press R to rotate during placement.</li>
                  <li>In battle, click enemy cells to fire.</li>
                  <li>Hit all enemy ships to win.</li>
                  <li>Already targeted cells are disabled.</li>
                </ul>
              </div>
            )}
            {alertMessage && (
              <div className="absolute left-full top-0 ml-[18rem] md:ml-[18rem] w-60 md:w-64 p-3 rounded-md bg-red-900/95 backdrop-blur text-red-100 text-sm md:text-base leading-relaxed font-sans shadow-xl border border-red-400/30 z-[999]">
                <div className="font-semibold text-red-50 mb-1 tracking-wide">Notice</div>
                <div>Already targeted. Choose another cell.</div>
              </div>
            )}
          </div>
      </div>
    </div>
  )
})

export default HUD
