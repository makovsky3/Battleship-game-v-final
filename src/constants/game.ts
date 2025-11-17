import { ShipType } from '../types/game'

export const BOARD_SIZE = 10

export const SHIPS: ShipType[] = [
  { name: 'Carrier', length: 5, placed: false },
  { name: 'Battleship', length: 4, placed: false },
  { name: 'Cruiser', length: 3, placed: false },
  { name: 'Submarine', length: 3, placed: false },
  { name: 'Destroyer', length: 2, placed: false },
]

export const AI_ATTEMPTS_LIMIT = 100
export const TOAST_DURATION = 2500
export const AI_TURN_DELAY = 1000

export const SFX_FREQUENCIES = {
  place: [220, 330],
  hit: [600, 420],
  miss: [180],
  sunk: [200, 120],
  victory: [660, 880, 990],
  defeat: [400, 320, 260],
} as const

export const SFX_DURATIONS = {
  place: 120,
  hit: [90, 120],
  miss: 180,
  sunk: [300, 400],
  victory: 120,
  defeat: 160,
} as const
