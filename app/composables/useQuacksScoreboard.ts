import type { QuacksClientMessage, QuacksColor, QuacksServerMessage, QuacksState } from '../../server/game/quacks/types'

export function useQuacksScoreboard() {
  const toast = useToast()
  const state = ref<QuacksState | null>(null)
  const connected = ref(false)
  const notFound = ref(false)
  const viewers = ref(0)

  let ws: WebSocket | null = null
  let token: string | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null

  function connect(boardToken: string) {
    token = boardToken
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const socket = new WebSocket(`${protocol}//${window.location.host}/api/games/quacks/ws?token=${encodeURIComponent(boardToken)}`)
    ws = socket

    socket.onopen = () => {
      connected.value = true
    }

    socket.onmessage = (event) => {
      const msg: QuacksServerMessage = JSON.parse(event.data)
      switch (msg.type) {
        case 'state':
          state.value = msg.state
          break
        case 'presence':
          viewers.value = msg.count
          break
        case 'error':
          toast.add({ title: msg.message, color: 'error', icon: 'i-lucide-circle-alert' })
          break
      }
    }

    socket.onclose = (event) => {
      if (ws !== socket) return
      ws = null
      connected.value = false
      if (event.code === 4004) {
        notFound.value = true
        return
      }
      if (token) {
        reconnectTimer = setTimeout(() => { if (token) connect(token) }, 2000)
      }
    }
  }

  function disconnect() {
    token = null
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null }
    const socket = ws
    ws = null
    socket?.close()
  }

  function send(msg: QuacksClientMessage) {
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg))
    }
  }

  onUnmounted(disconnect)

  return {
    state,
    connected,
    notFound,
    viewers,
    connect,
    addPlayer: (name: string, color: QuacksColor) => send({ type: 'addPlayer', name, color }),
    updatePlayer: (playerId: string, name: string, color: QuacksColor) => send({ type: 'updatePlayer', playerId, name, color }),
    removePlayer: (playerId: string) => send({ type: 'removePlayer', playerId }),
    addPoints: (playerId: string, delta: number) => send({ type: 'addPoints', playerId, delta }),
    setRound: (round: number) => send({ type: 'setRound', round }),
    resetGame: () => send({ type: 'resetGame' })
  }
}
