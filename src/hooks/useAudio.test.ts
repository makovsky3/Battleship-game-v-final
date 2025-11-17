import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAudio } from './useAudio'

// Mock AudioContext and related Web Audio API
const mockCreateOscillator = vi.fn()
const mockCreateGain = vi.fn()
const mockConnect = vi.fn()
const mockStart = vi.fn()
const mockStop = vi.fn()
const mockSetValueAtTime = vi.fn()
const mockExponentialRampToValueAtTime = vi.fn()

const mockOscillator = {
  type: 'sine',
  frequency: { value: 440 },
  connect: mockConnect,
  start: mockStart,
  stop: mockStop,
}

const mockGain = {
  gain: { 
    value: 0.1, 
    setValueAtTime: mockSetValueAtTime, 
    exponentialRampToValueAtTime: mockExponentialRampToValueAtTime 
  },
  connect: mockConnect,
}

const mockAudioContext = {
  destination: {},
  createOscillator: mockCreateOscillator.mockReturnValue(mockOscillator),
  createGain: mockCreateGain.mockReturnValue(mockGain),
  currentTime: 0,
}

describe('useAudio', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Reset global AudioContext mock
    global.AudioContext = vi.fn().mockImplementation(() => mockAudioContext) as any
    global.window = global.window || {}
    ;(global.window as any).webkitAudioContext = global.AudioContext
  })

  describe('Initial State', () => {
    it('should initialize with muted set to false', () => {
      const { result } = renderHook(() => useAudio())
      
      expect(result.current.muted).toBe(false)
      expect(typeof result.current.toggleMute).toBe('function')
      expect(typeof result.current.sfx).toBe('object')
    })

    it('should initialize with audio context as null', () => {
      renderHook(() => useAudio())
      
      // Audio context should be created lazily
      expect(global.AudioContext).not.toHaveBeenCalled()
    })
  })

  describe('Mute/Unmute', () => {
    it('should toggle mute state', () => {
      const { result } = renderHook(() => useAudio())
      
      expect(result.current.muted).toBe(false)
      
      act(() => {
        result.current.toggleMute()
      })
      
      expect(result.current.muted).toBe(true)
      
      act(() => {
        result.current.toggleMute()
      })
      
      expect(result.current.muted).toBe(false)
    })
  })

  describe('Sound Effects', () => {
    it('should have all required sound effect methods', () => {
      const { result } = renderHook(() => useAudio())
      
      expect(typeof result.current.sfx.place).toBe('function')
      expect(typeof result.current.sfx.hit).toBe('function')
      expect(typeof result.current.sfx.miss).toBe('function')
      expect(typeof result.current.sfx.sunk).toBe('function')
      expect(typeof result.current.sfx.victory).toBe('function')
      expect(typeof result.current.sfx.defeat).toBe('function')
    })

    it('should not play sounds when muted', () => {
      const { result } = renderHook(() => useAudio())
      
      act(() => {
        result.current.toggleMute()
      })
      
      act(() => {
        result.current.sfx.place()
      })
      
      // Should not create audio context when muted
      expect(global.AudioContext).not.toHaveBeenCalled()
      expect(mockCreateOscillator).not.toHaveBeenCalled()
    })

    it('should create audio context when playing sound unmuted', () => {
      const { result } = renderHook(() => useAudio())
      
      act(() => {
        result.current.sfx.miss()
      })
      
      expect(global.AudioContext).toHaveBeenCalled()
      expect(mockCreateOscillator).toHaveBeenCalled()
      expect(mockCreateGain).toHaveBeenCalled()
    })

    it('should play place sound effect', () => {
      const { result } = renderHook(() => useAudio())
      
      act(() => {
        result.current.sfx.place()
      })
      
      expect(mockCreateOscillator).toHaveBeenCalledTimes(2) // Two tones for place
      expect(mockCreateGain).toHaveBeenCalledTimes(2)
      expect(mockOscillator.start).toHaveBeenCalledTimes(2)
      expect(mockOscillator.stop).toHaveBeenCalledTimes(2)
    })

    it('should play hit sound effect', () => {
      const { result } = renderHook(() => useAudio())
      
      vi.useFakeTimers()
      
      act(() => {
        result.current.sfx.hit()
      })
      
      expect(mockCreateOscillator).toHaveBeenCalledTimes(1)
      expect(mockCreateGain).toHaveBeenCalledTimes(1)
      
      // Fast forward timeout for second tone
      vi.advanceTimersByTime(90)
      
      expect(mockCreateOscillator).toHaveBeenCalledTimes(2)
      expect(mockCreateGain).toHaveBeenCalledTimes(2)
      
      vi.useRealTimers()
    })

    it('should play miss sound effect', () => {
      const { result } = renderHook(() => useAudio())
      
      act(() => {
        result.current.sfx.miss()
      })
      
      expect(mockCreateOscillator).toHaveBeenCalledTimes(1)
      expect(mockCreateGain).toHaveBeenCalledTimes(1)
      expect(mockOscillator.start).toHaveBeenCalledTimes(1)
      expect(mockOscillator.stop).toHaveBeenCalledTimes(1)
    })

    it('should play sunk sound effect', () => {
      const { result } = renderHook(() => useAudio())
      
      vi.useFakeTimers()
      
      act(() => {
        result.current.sfx.sunk()
      })
      
      expect(mockCreateOscillator).toHaveBeenCalledTimes(1)
      expect(mockCreateGain).toHaveBeenCalledTimes(1)
      
      // Fast forward timeout for second tone
      vi.advanceTimersByTime(300)
      
      expect(mockCreateOscillator).toHaveBeenCalledTimes(2)
      expect(mockCreateGain).toHaveBeenCalledTimes(2)
      
      vi.useRealTimers()
    })

    it('should play victory sound effect', () => {
      const { result } = renderHook(() => useAudio())
      
      vi.useFakeTimers()
      
      act(() => {
        result.current.sfx.victory()
      })
      
      // Victory has 3 tones with delays
      expect(mockCreateOscillator).toHaveBeenCalledTimes(1)
      
      vi.advanceTimersByTime(140)
      expect(mockCreateOscillator).toHaveBeenCalledTimes(2)
      
      vi.advanceTimersByTime(140)
      expect(mockCreateOscillator).toHaveBeenCalledTimes(3)
      
      vi.useRealTimers()
    })

    it('should play defeat sound effect', () => {
      const { result } = renderHook(() => useAudio())
      
      vi.useFakeTimers()
      
      act(() => {
        result.current.sfx.defeat()
      })
      
      // Defeat has 3 tones with delays
      expect(mockCreateOscillator).toHaveBeenCalledTimes(1)
      
      vi.advanceTimersByTime(160)
      expect(mockCreateOscillator).toHaveBeenCalledTimes(2)
      
      vi.advanceTimersByTime(160)
      expect(mockCreateOscillator).toHaveBeenCalledTimes(3)
      
      vi.useRealTimers()
    })
  })

  describe('Audio Context Management', () => {
    it('should reuse audio context for multiple sounds', () => {
      const { result } = renderHook(() => useAudio())
      
      act(() => {
        result.current.sfx.miss()
      })
      
      expect(global.AudioContext).toHaveBeenCalledTimes(1)
      
      act(() => {
        result.current.sfx.hit()
      })
      
      // Should not create new context
      expect(global.AudioContext).toHaveBeenCalledTimes(1)
    })

    it('should handle webkitAudioContext fallback', () => {
      // Remove AudioContext to test fallback
      delete (global as any).AudioContext
      
      const { result } = renderHook(() => useAudio())
      
      act(() => {
        result.current.sfx.miss()
      })
      
      expect((global.window as any).webkitAudioContext).toHaveBeenCalled()
    })
  })

  describe('Oscillator Configuration', () => {
    it('should configure oscillator with correct parameters', () => {
      const { result } = renderHook(() => useAudio())
      
      act(() => {
        result.current.sfx.miss()
      })
      
      expect(mockOscillator.type).toBe('sawtooth')
      expect(mockOscillator.frequency.value).toBe(180) // From SFX_FREQUENCIES.miss[0]
      expect(mockGain.gain.setValueAtTime).toHaveBeenCalledWith(0.08, 0)
      expect(mockGain.gain.exponentialRampToValueAtTime).toHaveBeenCalledWith(0.0001, 0.18)
    })

    it('should connect audio nodes correctly', () => {
      const { result } = renderHook(() => useAudio())
      
      act(() => {
        result.current.sfx.miss()
      })
      
      expect(mockOscillator.connect).toHaveBeenCalledWith(mockGain)
      expect(mockGain.connect).toHaveBeenCalledWith(mockAudioContext.destination)
    })
  })
})
