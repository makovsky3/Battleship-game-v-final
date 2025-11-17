import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { GamePhase } from '../types/game'
import HUD from './HUD'

describe('HUD Component', () => {
  const defaultProps = {
    gamePhase: 'welcome' as GamePhase,
    isPlayerTurn: true,
    message: 'Welcome to Battleship',
    playerScore: 0,
    aiScore: 0,
    muted: false,
    onToggleMute: vi.fn(),
    onReset: vi.fn(),
    playerName: 'You',
    aiName: 'AI',
    onChangePlayerName: vi.fn(),
    onChangeAIName: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Basic Rendering', () => {
    it('should render mute button', () => {
      render(<HUD {...defaultProps} />)
      const muteButton = screen.getByTitle('Mute')
      expect(muteButton).toBeInTheDocument()
    })
  })


  describe('Mute Button', () => {
    it('should show volume icon when not muted', () => {
      render(<HUD {...defaultProps} muted={false} />)
      const muteButton = screen.getByTitle('Mute')
      expect(muteButton.querySelector('svg')).toBeTruthy()
    })

    it('should show muted icon when muted', () => {
      render(<HUD {...defaultProps} muted={true} />)
      const muteButton = screen.getByTitle('Unmute')
      expect(muteButton.querySelector('svg')).toBeTruthy()
    })

    it('should call onToggleMute when button is clicked', () => {
      const onToggleMute = vi.fn()
      render(<HUD {...defaultProps} onToggleMute={onToggleMute} />)
      
      const muteButton = screen.getByTitle('Mute')
      fireEvent.click(muteButton)
      
      expect(onToggleMute).toHaveBeenCalledTimes(1)
    })

    it('should have correct button styling', () => {
      render(<HUD {...defaultProps} />)
      
      const muteButton = screen.getByTitle('Mute')
      expect(muteButton).toHaveClass('bg-gray-700', 'hover:bg-gray-800', 'text-white')
    })
  })

  describe('Layout and Styling', () => {
    it('should have fixed positioning at top', () => {
      render(<HUD {...defaultProps} />)
      
      const hudContainer = document.querySelector('.fixed.top-0.left-0.right-0')
      expect(hudContainer).toBeInTheDocument()
    })

    it('should have backdrop blur effect', () => {
      render(<HUD {...defaultProps} />)
      
      const hudContainer = document.querySelector('.backdrop-blur-sm')
      expect(hudContainer).toBeInTheDocument()
    })

    it('should have semi-transparent background', () => {
      render(<HUD {...defaultProps} />)
      
      const hudContainer = document.querySelector('.bg-black\\/20')
      expect(hudContainer).toBeInTheDocument()
    })

    it('should have border at bottom', () => {
      render(<HUD {...defaultProps} />)
      
      const hudContainer = document.querySelector('.border-b')
      expect(hudContainer).toBeInTheDocument()
    })

    it('should use amber color scheme for text', () => {
      render(<HUD {...defaultProps} />)
      
      const amberElements = document.querySelectorAll('.text-amber-100')
      expect(amberElements.length).toBeGreaterThan(0)
    })

    
  })

})
