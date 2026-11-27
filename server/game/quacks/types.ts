export const QUACKS_ROUNDS = 9
export const QUACKS_COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'] as const
export const QUACKS_MAX_PLAYERS = QUACKS_COLORS.length
export const QUACKS_MAX_NAME_LENGTH = 30
export const QUACKS_MAX_POINTS_PER_CHANGE = 500

export type QuacksColor = typeof QUACKS_COLORS[number]

export interface QuacksPlayer {
  id: string
  name: string
  color: QuacksColor
  score: number
}

export interface QuacksState {
  round: number
  players: QuacksPlayer[]
}

export type QuacksClientMessage =
  | { type: 'addPlayer'; name: string; color: QuacksColor }
  | { type: 'updatePlayer'; playerId: string; name: string; color: QuacksColor }
  | { type: 'removePlayer'; playerId: string }
  | { type: 'addPoints'; playerId: string; delta: number }
  | { type: 'setRound'; round: number }
  | { type: 'resetGame' }

export type QuacksServerMessage =
  | { type: 'state'; state: QuacksState }
  | { type: 'presence'; count: number }
  | { type: 'error'; message: string }
