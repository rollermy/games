import type { Peer } from 'crossws'
import type { QuacksClientMessage, QuacksServerMessage } from '../../../game/quacks/types'
import { applyAction, findScoreboardId, loadState } from '../../../game/quacks/scoreboard'

const boardPeers = new Map<string, Set<Peer>>()
const peerBoards = new Map<string, string>()
const boardQueues = new Map<string, Promise<void>>()

function send(peer: Peer, msg: QuacksServerMessage) {
  peer.send(JSON.stringify(msg))
}

function broadcast(boardId: string, msg: QuacksServerMessage) {
  for (const peer of boardPeers.get(boardId) ?? []) {
    send(peer, msg)
  }
}

// Runs tasks for one scoreboard one at a time, so every broadcast state reflects all earlier changes.
function enqueue(boardId: string, task: () => Promise<void>): Promise<void> {
  const next = (boardQueues.get(boardId) ?? Promise.resolve()).then(task)
  const settled = next.catch(() => {})
  boardQueues.set(boardId, settled)
  settled.then(() => {
    if (boardQueues.get(boardId) === settled) boardQueues.delete(boardId)
  })
  return next
}

export default defineWebSocketHandler({
  async open(peer) {
    const url = new URL(peer.request?.url || '', 'http://localhost')
    const token = url.searchParams.get('token') || ''
    const boardId = token ? await findScoreboardId(token) : null

    if (!boardId) {
      send(peer, { type: 'error', message: 'Scoreboard not found' })
      peer.close(4004, 'Scoreboard not found')
      return
    }

    peerBoards.set(peer.id, boardId)
    if (!boardPeers.has(boardId)) boardPeers.set(boardId, new Set())
    boardPeers.get(boardId)!.add(peer)

    await enqueue(boardId, async () => {
      send(peer, { type: 'state', state: await loadState(boardId) })
    })
    broadcast(boardId, { type: 'presence', count: boardPeers.get(boardId)?.size ?? 0 })
  },

  async message(peer, message) {
    const boardId = peerBoards.get(peer.id)
    if (!boardId) return

    let msg: QuacksClientMessage
    try {
      msg = JSON.parse(message.text())
    } catch {
      send(peer, { type: 'error', message: 'Invalid message format' })
      return
    }

    try {
      await enqueue(boardId, async () => {
        const error = await applyAction(boardId, msg)
        if (error) {
          send(peer, { type: 'error', message: error })
          return
        }
        broadcast(boardId, { type: 'state', state: await loadState(boardId) })
      })
    } catch (e) {
      console.error('Quacks scoreboard action failed:', e)
      send(peer, { type: 'error', message: 'Could not save that change' })
    }
  },

  close(peer) {
    const boardId = peerBoards.get(peer.id)
    if (!boardId) return
    peerBoards.delete(peer.id)

    const peers = boardPeers.get(boardId)
    if (!peers) return
    peers.delete(peer)
    if (peers.size === 0) {
      boardPeers.delete(boardId)
    } else {
      broadcast(boardId, { type: 'presence', count: peers.size })
    }
  }
})
