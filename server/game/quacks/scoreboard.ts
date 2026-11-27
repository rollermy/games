import { randomBytes } from 'node:crypto'
import { sql } from '../../utils/database'
import {
  QUACKS_COLORS,
  QUACKS_MAX_NAME_LENGTH,
  QUACKS_MAX_PLAYERS,
  QUACKS_MAX_POINTS_PER_CHANGE,
  QUACKS_ROUNDS,
  type QuacksClientMessage,
  type QuacksColor,
  type QuacksState
} from './types'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function cleanName(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.trim().replace(/\s+/g, ' ').slice(0, QUACKS_MAX_NAME_LENGTH)
}

function isColor(value: unknown): value is QuacksColor {
  return QUACKS_COLORS.includes(value as QuacksColor)
}

function isPlayerId(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value)
}

export async function createScoreboard(userId: string): Promise<string> {
  const token = randomBytes(18).toString('base64url')
  await sql`INSERT INTO quacks_scoreboards (token, created_by, round) VALUES (${token}, ${userId}, 1)`
  return token
}

export async function findScoreboardId(token: string): Promise<string | null> {
  const rows = await sql`SELECT id FROM quacks_scoreboards WHERE token = ${token}`
  return rows[0]?.id ?? null
}

export async function loadState(scoreboardId: string): Promise<QuacksState> {
  const boards = await sql`SELECT round FROM quacks_scoreboards WHERE id = ${scoreboardId}`
  const players = await sql`
    SELECT id, name, color, score FROM quacks_players
    WHERE scoreboard_id = ${scoreboardId}
    ORDER BY seat
  `
  return {
    round: boards[0]?.round ?? 1,
    players: players.map(p => ({ id: p.id, name: p.name, color: p.color, score: p.score }))
  }
}

/** Applies one client action to the scoreboard. Returns a user-facing error message, or null on success. */
export async function applyAction(scoreboardId: string, msg: QuacksClientMessage): Promise<string | null> {
  switch (msg?.type) {
    case 'addPlayer': {
      const name = cleanName(msg.name)
      if (!name) return 'Enter a player name'
      if (!isColor(msg.color)) return 'Pick a color'
      const players = await sql`SELECT color, seat FROM quacks_players WHERE scoreboard_id = ${scoreboardId}`
      if (players.length >= QUACKS_MAX_PLAYERS) return `A scoreboard holds up to ${QUACKS_MAX_PLAYERS} players`
      if (players.some(p => p.color === msg.color)) return 'That color is already taken'
      const seat = players.reduce((max, p) => Math.max(max, p.seat), -1) + 1
      await sql`
        INSERT INTO quacks_players (scoreboard_id, name, color, score, seat)
        VALUES (${scoreboardId}, ${name}, ${msg.color}, 0, ${seat})
      `
      break
    }

    case 'updatePlayer': {
      if (!isPlayerId(msg.playerId)) return 'Unknown player'
      const name = cleanName(msg.name)
      if (!name) return 'Enter a player name'
      if (!isColor(msg.color)) return 'Pick a color'
      const taken = await sql`
        SELECT 1 FROM quacks_players
        WHERE scoreboard_id = ${scoreboardId} AND color = ${msg.color} AND id <> ${msg.playerId}
      `
      if (taken.length > 0) return 'That color is already taken'
      const result = await sql`
        UPDATE quacks_players SET name = ${name}, color = ${msg.color}
        WHERE id = ${msg.playerId} AND scoreboard_id = ${scoreboardId}
      `
      if (result.count === 0) return 'Unknown player'
      break
    }

    case 'removePlayer': {
      if (!isPlayerId(msg.playerId)) return 'Unknown player'
      await sql`DELETE FROM quacks_players WHERE id = ${msg.playerId} AND scoreboard_id = ${scoreboardId}`
      break
    }

    case 'addPoints': {
      if (!isPlayerId(msg.playerId)) return 'Unknown player'
      if (!Number.isInteger(msg.delta) || msg.delta === 0 || Math.abs(msg.delta) > QUACKS_MAX_POINTS_PER_CHANGE) {
        return `Enter a whole number of points (up to ${QUACKS_MAX_POINTS_PER_CHANGE})`
      }
      const result = await sql`
        UPDATE quacks_players SET score = GREATEST(0, score + ${msg.delta})
        WHERE id = ${msg.playerId} AND scoreboard_id = ${scoreboardId}
      `
      if (result.count === 0) return 'Unknown player'
      break
    }

    case 'setRound': {
      if (!Number.isInteger(msg.round) || msg.round < 1 || msg.round > QUACKS_ROUNDS) return 'Invalid round'
      await sql`UPDATE quacks_scoreboards SET round = ${msg.round} WHERE id = ${scoreboardId}`
      break
    }

    case 'resetGame': {
      await sql`
        WITH reset_scores AS (
          UPDATE quacks_players SET score = 0 WHERE scoreboard_id = ${scoreboardId}
        )
        UPDATE quacks_scoreboards SET round = 1 WHERE id = ${scoreboardId}
      `
      break
    }

    default:
      return 'Unknown action'
  }

  await sql`UPDATE quacks_scoreboards SET updated_at = now() WHERE id = ${scoreboardId}`
  return null
}
