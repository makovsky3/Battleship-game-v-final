import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import { Button } from '@/components/ui/button'
import { Ship, Trophy, RotateCw } from 'lucide-react'
import Board from './components/Board'
import HUD from './components/HUD'
import MiniLog from './components/MiniLog'
import Scorecard from './components/Scorecard'
import { useGameState } from './hooks/useGameState'
import { useAI } from './hooks/useAI'
import { useAudio } from './hooks/useAudio'
import { BOARD_SIZE, AI_TURN_DELAY, SHIPS } from './constants/game'
import { coordinateToNotation } from './utils/board'

function App() {
  const gameState = useGameState()
  const ai = useAI()
  const { muted, toggleMute, sfx } = useAudio()
  
  const handleAITurnRef = useRef<((row?: number, col?: number) => void) | null>(null)
  const handlePlayerShotRef = useRef<((row: number, col: number) => void) | null>(null)
  
  const {
    gamePhase,
    difficulty,
    playerBoard,
    aiBoard,
    playerShips,
    currentShipIndex,
    shipOrientation,
    hoveredCells,
    isPlayerTurn,
    winner,
    playerScore,
    aiScore,
    message,
    events,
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
    setPlayerBoard,
    setAIBoard
  } = gameState

  // Transient HUD alert and shot markers
  const [alertMessage, setAlertMessage] = useState<string | null>(null)
  const [enemyShotMarker, setEnemyShotMarker] = useState<{ row: number; col: number; variant: 'hit' | 'miss' } | null>(null)
  const [aiShotMarker, setAIShotMarker] = useState<{ row: number; col: number; variant: 'ai' } | null>(null)
  const [enemyHover, setEnemyHover] = useState<{ row: number; col: number } | null>(null)

  // Keyboard shortcuts removed by design. Rotation is available via the UI button only.

  // Prevent page scroll from keyboard during gameplay phases
  useEffect(() => {
    if (!(gamePhase === 'placement' || gamePhase === 'battle')) return
    const preventScrollKeys = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.closest('input, textarea, select, [contenteditable="true"]'))) return
      const keys = [' ', 'Spacebar', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End']
      if (keys.includes(e.key)) {
        e.preventDefault()
      }
    }
    window.addEventListener('keydown', preventScrollKeys, { passive: false })
    return () => window.removeEventListener('keydown', preventScrollKeys)
  }, [gamePhase])

  const handleCellClick = useCallback((row: number, col: number) => {
    if (gamePhase === 'placement') {
      if (placePlayerShip(row, col)) {
        sfx.place()
        const ship = playerShips[currentShipIndex]
        pushToast(`${ship.name} placed`, 'success')
        
        if (currentShipIndex === playerShips.length - 1) {
          const newAIBoard = ai.placeAIShips(aiBoard)
          placeAIShipsOnBoard(newAIBoard)
        }
      } else {
      }
    } else if (gamePhase === 'battle' && isPlayerTurn) {
      // prevent re-click on same enemy cell; show HUD alert popover
      if (aiBoard[row][col].state === 'hit' || aiBoard[row][col].state === 'miss') {
        sfx.miss()
        setAlertMessage('Already targeted. Choose another cell.')
        return
      }
      handlePlayerShotRef.current?.(row, col)
    }
  }, [gamePhase, placePlayerShip, sfx, playerShips, currentShipIndex, pushToast, aiBoard, ai, placeAIShipsOnBoard, isPlayerTurn])

  const handleAITurn = useCallback(() => {
    const target = ai.getAITarget(playerBoard, difficulty, ai.aiMemory)
    
    if (!target) {
      setPlayerTurn()
      return
    }
    
    // Show AI shot marker briefly
    setAIShotMarker({ row: target.row, col: target.col, variant: 'ai' })
    setTimeout(() => setAIShotMarker(null), 1500)

    const result = processAIShot(target.row, target.col)
    setPlayerBoard(result.newBoard)
    
    if (result.isHit) {
      updateMessage(`AI hit your ship at ${coordinateToNotation(target.row, target.col)}!`)
      updateAIScore()
      sfx.hit()
      pushToast(`AI hit at ${coordinateToNotation(target.row, target.col)}!`, 'error')
      pushEvent({ kind: 'hit', actor: 'ai', coord: { row: target.row, col: target.col } })
      
      const newMemory = ai.updateAIMemory(true, target, result.newBoard, difficulty, ai.aiMemory)
      ai.setAIMemory(newMemory)
      
      if (result.isSunk && result.shipName) {
        updateMessage(`AI sunk your ${result.shipName}!`)
        sfx.sunk()
        pushToast(`AI sunk your ${result.shipName}!`, 'error')
        pushEvent({ kind: 'sunk', actor: 'ai', shipName: result.shipName })
        const resetMemory = ai.resetAIMemory()
        ai.setAIMemory(resetMemory)
      }
      
      if (result.isGameOver) {
        setGameOver('ai')
        updateMessage('Defeat! The AI won this battle.')
        sfx.defeat()
        pushToast('Defeat!', 'error')
      } else {
        setTimeout(() => handleAITurnRef.current?.(), AI_TURN_DELAY)
      }
    } else {
      updateMessage(`AI missed at ${coordinateToNotation(target.row, target.col)}. Your turn!`)
      sfx.miss()
      pushToast(`AI missed at ${coordinateToNotation(target.row, target.col)}.`, 'info')
      pushEvent({ kind: 'miss', actor: 'ai', coord: { row: target.row, col: target.col } })
      
      const newMemory = ai.updateAIMemory(false, target, playerBoard, difficulty, ai.aiMemory)
      ai.setAIMemory(newMemory)
      
      setPlayerTurn()
    }
  }, [ai, playerBoard, difficulty, processAIShot, updateMessage, updateAIScore, sfx, pushToast, setPlayerTurn, setGameOver, setPlayerBoard])

  const handlePlayerShot = useCallback((row: number, col: number) => {
    if (aiBoard[row][col].state === 'hit' || aiBoard[row][col].state === 'miss') return
    
    const result = processPlayerShot(row, col)
    setAIBoard(result.newBoard)
    // Show hit/miss label on enemy board briefly
    setEnemyShotMarker({ row, col, variant: result.isHit ? 'hit' : 'miss' })
    setTimeout(() => setEnemyShotMarker(null), 900)
    
    if (result.isHit) {
      updateMessage('Hit! Take another shot!')
      updatePlayerScore()
      sfx.hit()
      pushToast(`Hit at ${coordinateToNotation(row, col)}!`, 'success')
      pushEvent({ kind: 'hit', actor: 'player', coord: { row, col } })
      
      if (result.isSunk && result.shipName) {
        updateMessage(`You sunk the AI's ${result.shipName}!`)
        sfx.sunk()
        pushToast(`Sunk enemy ${result.shipName}!`, 'success')
        pushEvent({ kind: 'sunk', actor: 'player', shipName: result.shipName })
      }
      
      if (result.isGameOver) {
        setGameOver('player')
        updateMessage('Victory! You defeated the AI!')
        sfx.victory()
        pushToast('Victory!', 'success')
      }
    } else {
      updateMessage("Miss! AI's turn...")
      setAITurn()
      sfx.miss()
      pushToast(`Miss at ${coordinateToNotation(row, col)}.`, 'error')
      pushEvent({ kind: 'miss', actor: 'player', coord: { row, col } })
      setTimeout(() => handleAITurnRef.current?.(), AI_TURN_DELAY)
    }
  }, [aiBoard, processPlayerShot, updateMessage, updatePlayerScore, sfx, pushToast, setAITurn, setGameOver, setAIBoard])

  // Set refs after functions are defined
  handleAITurnRef.current = handleAITurn
  handlePlayerShotRef.current = handlePlayerShot


  if (gamePhase === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-amber-900 flex items-center justify-center p-8">
        <div className="text-center space-y-8 max-w-2xl">
          <div className="space-y-4">
            <Ship className="w-24 h-24 mx-auto text-amber-100" />
            <h1 className="text-6xl font-bold text-amber-100 tracking-wider">BATTLESHIP</h1>
            <p className="text-xl text-amber-200">Command your fleet and sink the enemy!</p>
          </div>

          <Button 
            onClick={() => {
              startGame()
            }}
            className="bg-red-700 hover:bg-red-800 text-white text-2xl px-12 py-6 rounded-lg shadow-lg"
          >
            Start Battle
          </Button>
        </div>
      </div>
    )
  }

  if (gamePhase === 'difficulty') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-amber-900 flex items-center justify-center p-8">
        <div className="text-center space-y-8 max-w-2xl">
          <h2 className="text-4xl font-bold text-amber-100">Select Difficulty</h2>
          <div className="space-y-4">
            <Button 
              onClick={() => {
                selectDifficulty('easy')
              }}
              className="w-full bg-green-600 hover:bg-green-700 text-white text-xl px-8 py-6 rounded-lg shadow-lg"
            >
              Easy - Random AI
            </Button>
            <Button 
              onClick={() => {
                selectDifficulty('medium')
              }}
              className="w-full bg-yellow-600 hover:bg-yellow-700 text-white text-xl px-8 py-6 rounded-lg shadow-lg"
            >
              Medium - Hunting AI
            </Button>
            <Button 
              onClick={() => {
                selectDifficulty('hard')
              }}
              className="w-full bg-red-600 hover:bg-red-700 text-white text-xl px-8 py-6 rounded-lg shadow-lg"
            >
              Hard - Strategic AI
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (gamePhase === 'gameover') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-amber-900 flex items-center justify-center p-8">
        <div className="text-center space-y-8 max-w-2xl">
          <Trophy className={`w-32 h-32 mx-auto ${winner === 'player' ? 'text-yellow-400' : 'text-gray-400'}`} />
          <h2 className="text-5xl font-bold text-amber-100">
            {winner === 'player' ? 'VICTORY!' : 'DEFEAT'}
          </h2>
          <div className="text-2xl text-amber-200 space-y-2">
            <p>Your Hits: {playerScore}</p>
            <p>AI Hits: {aiScore}</p>
          </div>
          <Button 
            onClick={resetGame}
            className="bg-blue-700 hover:bg-blue-800 text-white text-2xl px-12 py-6 rounded-lg shadow-lg"
          >
            Play Again
          </Button>
        </div>
      </div>
    )
  }

  const bgClass = gamePhase === 'placement' || gamePhase === 'battle' ? 'ocean-paused' : ''
  return (
    <div 
      className={`min-h-screen ocean-bg ${bgClass} flex flex-col items-center px-8 pt-20 md:pt-24 pb-8`}
    >
      <HUD
        muted={muted}
        onToggleMute={toggleMute}
        onReset={() => {
          if (window.confirm('Start a new game? Current progress will be lost.')) {
            resetGame()
          }
        }}
        playerName={gameState.playerName}
        aiName={gameState.aiName}
        onChangePlayerName={(n) => gameState.setPlayerName(n)}
        onChangeAIName={(n) => gameState.setAIName(n)}
        alertMessage={alertMessage ?? undefined}
        onClearAlert={() => setAlertMessage(null)}
      />
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-amber-100 tracking-wider mb-4">BATTLESHIP</h1>
        <div className="min-h-[4.5rem] md:min-h-[4.5rem] flex flex-col items-center justify-start">
          <p className="text-lg md:text-xl text-amber-200 leading-relaxed tracking-wide">{message}</p>
          {gamePhase === 'battle' && (
            <div className="mt-2 flex gap-8 justify-center text-amber-100 text-lg">
              <div>Your Hits: {playerScore}</div>
              <div>AI Hits: {aiScore}</div>
            </div>
          )}
        </div>
      </div>

      {gamePhase === 'placement' && (
        <div className="mb-6 space-y-4">
          <div className="text-center text-amber-200">
            Current: {playerShips[currentShipIndex]?.name} ({playerShips[currentShipIndex]?.length}) • Orientation: {shipOrientation}
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {playerShips.map((ship, idx) => {
              const isActive = idx === currentShipIndex && !ship.placed
              const isPlaced = ship.placed
              return (
                <button
                  key={ship.name}
                  type="button"
                  onClick={() => gameState.selectShipIndex(idx)}
                  draggable
                  onDragStart={(e) => {
                    // Always select (and unplace if needed) before dragging
                    gameState.selectShipIndex(idx)
                    e.dataTransfer.setData('text/plain', String(idx))
                  }}
                  className={`px-4 py-2 rounded text-white transition-colors cursor-grab active:cursor-grabbing select-none ${
                    isPlaced ? 'bg-green-700 hover:bg-green-600' : isActive ? 'bg-blue-700' : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  {ship.name} ({ship.length})
                </button>
              )
            })}
          </div>
          <Button
            onClick={rotateShip}
            className="bg-amber-700 hover:bg-amber-800 text-white"
          >
            <RotateCw className="w-4 h-4 mr-2" />
            Rotate ({shipOrientation})
          </Button>
        </div>
      )}

      <div className="flex gap-16 items-center">
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-amber-100 text-center">{gameState.playerName}</h3>
          <Board
            board={playerBoard}
            isPlayerBoard={true}
            boardSize={BOARD_SIZE}
            hoveredCells={hoveredCells}
            gamePhase={gamePhase}
            onCellHover={handleCellHover}
            onClearHover={() => setHoveredCells([])}
            onCellClick={handleCellClick}
            canClick={gamePhase === 'placement'}
            hoverValid={gameState.hoverValid}
            shotMarker={aiShotMarker ?? undefined}
            onCellDrop={(row, col, shipIndex) => {
              if (gamePhase !== 'placement') return
              if (typeof shipIndex === 'number') {
                gameState.selectShipIndex(shipIndex)
              }
              handleCellClick(row, col)
            }}
          />
        </div>

        {gamePhase === 'battle' && (
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-amber-100 text-center">{gameState.aiName}</h3>
            <Board
              board={aiBoard}
              isPlayerBoard={false}
              boardSize={BOARD_SIZE}
              hoveredCells={hoveredCells}
              gamePhase={gamePhase}
              onCellHover={undefined}
              onEnemyHover={(r, c) => setEnemyHover({ row: r, col: c })}
              onEnemyClearHover={() => setEnemyHover(null)}
              onClearHover={() => setHoveredCells([])}
              onCellClick={handleCellClick}
              canClick={gamePhase === 'battle' && isPlayerTurn}
              shotMarker={enemyShotMarker ?? undefined}
              enemyHover={enemyHover}
            />
            {/* Inline notice removed to avoid duplicate past moves UI; rely on Battle Log */}
          </div>
        )}
      </div>

      {gamePhase === 'battle' && (
        <>
          <div className="mt-8 w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Scorecard title={gameState.playerName} board={playerBoard} ships={playerShips} />
                <Scorecard title={gameState.aiName} board={aiBoard} ships={SHIPS} />
              </div>
            </div>
            <div>
              <MiniLog events={events} />
            </div>
          </div>

          <Button
            onClick={resetGame}
            className="mt-8 bg-gray-700 hover:bg-gray-800 text-white"
          >
            New Game
          </Button>
        </>
      )}

    </div>
  )
}

export default App
