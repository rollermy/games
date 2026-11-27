<script setup lang="ts">
import { QUACKS_COLORS, QUACKS_MAX_NAME_LENGTH, QUACKS_MAX_PLAYERS, type QuacksColor, type QuacksPlayer } from '../../../../server/game/quacks/types'

definePageMeta({
  layout: 'game',
  gameTitle: 'Quacks Scoreboard'
})

const route = useRoute()
const token = computed(() => route.params.token as string)

const {
  state,
  connected,
  notFound,
  viewers,
  connect,
  addPlayer,
  updatePlayer,
  removePlayer,
  addPoints,
  setRound,
  resetGame
} = useQuacksScoreboard()

onMounted(() => connect(token.value))

const players = computed(() => state.value?.players ?? [])
const takenColors = computed(() => players.value.map(p => p.color))
const roundEvent = computed(() => (state.value ? quacksRoundSpecials[state.value.round]?.text : undefined))

// Recent score changes per player, shown as a "+N" badge so everyone on the call sees what just changed.
const deltas = ref<Record<string, number>>({})
const deltaTimers = new Map<string, ReturnType<typeof setTimeout>>()

watch(players, (next, prev) => {
  if (!prev.length) return
  for (const player of next) {
    const before = prev.find(p => p.id === player.id)
    if (!before || before.score === player.score) continue
    deltas.value = { ...deltas.value, [player.id]: (deltas.value[player.id] ?? 0) + player.score - before.score }
    clearTimeout(deltaTimers.get(player.id))
    deltaTimers.set(player.id, setTimeout(() => {
      const { [player.id]: _, ...rest } = deltas.value
      deltas.value = rest
      deltaTimers.delete(player.id)
    }, 3000))
  }
})

onUnmounted(() => deltaTimers.forEach(timer => clearTimeout(timer)))

const newName = ref('')
const newColor = ref<QuacksColor | null>(null)
const canAddPlayer = computed(() => players.value.length < QUACKS_MAX_PLAYERS)

watch(takenColors, (taken) => {
  if (!newColor.value || taken.includes(newColor.value)) {
    newColor.value = QUACKS_COLORS.find(c => !taken.includes(c)) ?? null
  }
}, { immediate: true })

function submitNewPlayer() {
  const name = newName.value.trim()
  if (!name || !newColor.value) return
  addPlayer(name, newColor.value)
  newName.value = ''
}

function onUpdate(player: QuacksPlayer, name: string, color: QuacksColor) {
  updatePlayer(player.id, name, color)
}

const shareUrl = computed(() => `${window.location.origin}/games/quacks/${token.value}`)
const copied = ref(false)
async function copyLink() {
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {}
}

const confirmReset = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | null = null
function resetClicked() {
  if (confirmReset.value) {
    resetGame()
    confirmReset.value = false
    return
  }
  confirmReset.value = true
  if (resetTimer) clearTimeout(resetTimer)
  resetTimer = setTimeout(() => { confirmReset.value = false }, 4000)
}
onUnmounted(() => { if (resetTimer) clearTimeout(resetTimer) })
</script>

<template>
  <div class="dark min-h-screen text-white bg-[#1a1426] bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.25),transparent_60%)]">
    <div class="max-w-4xl mx-auto px-4 pt-20 pb-16">
      <!-- Not found -->
      <div v-if="notFound" class="text-center py-24">
        <UIcon name="i-lucide-search-x" class="size-12 text-white/40 mb-4" />
        <h2 class="text-2xl font-bold mb-2">Scoreboard not found</h2>
        <p class="text-white/60 mb-6">Check that the link was copied in full.</p>
        <UButton to="/dashboard" color="neutral" variant="soft">Go to dashboard</UButton>
      </div>

      <!-- Loading -->
      <div v-else-if="!state" class="space-y-4">
        <USkeleton class="h-36 w-full rounded-2xl bg-white/5" />
        <USkeleton class="h-40 w-full rounded-2xl bg-white/5" />
        <USkeleton class="h-40 w-full rounded-2xl bg-white/5" />
      </div>

      <template v-else>
        <!-- Share bar -->
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 text-sm">
            <span class="relative flex size-2.5">
              <span v-if="connected" class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span class="relative inline-flex size-2.5 rounded-full" :class="connected ? 'bg-emerald-400' : 'bg-amber-400'" />
            </span>
            <span v-if="connected" class="text-white/70">Live · {{ viewers }} {{ viewers === 1 ? 'person' : 'people' }} here</span>
            <span v-else class="text-amber-300">Reconnecting…</span>
          </div>
          <UButton
            :icon="copied ? 'i-lucide-check' : 'i-lucide-link'"
            :color="copied ? 'success' : 'neutral'"
            variant="soft"
            @click="copyLink"
          >
            {{ copied ? 'Link copied' : 'Copy magic link' }}
          </UButton>
        </div>

        <GamesQuacksScoreTrack :players="players">
          <GamesQuacksRoundTrack :round="state.round" :disabled="!connected" @set-round="setRound" />
          <p v-if="roundEvent" class="mt-3 hidden sm:flex gap-1.5 text-sm leading-snug text-amber-200/90">
            <UIcon name="i-lucide-sparkles" class="mt-0.5 size-3.5 shrink-0" />
            <span><span class="font-semibold">Round {{ state.round }}:</span> {{ roundEvent }}</span>
          </p>
          <GamesQuacksEvaluationSteps class="mt-auto pt-1.5 sm:pt-4" />
        </GamesQuacksScoreTrack>
        <p v-if="roundEvent" class="mt-2 flex gap-1.5 text-xs leading-snug text-amber-200/90 sm:hidden">
          <UIcon name="i-lucide-sparkles" class="mt-px size-3 shrink-0" />
          <span><span class="font-semibold">Round {{ state.round }}:</span> {{ roundEvent }}</span>
        </p>

        <!-- Players -->
        <section class="mt-6 grid gap-3 sm:grid-cols-2">
          <GamesQuacksPlayerRow
            v-for="player in players"
            :key="player.id"
            :player="player"
            :delta="deltas[player.id]"
            :taken-colors="takenColors"
            :disabled="!connected"
            @add-points="addPoints(player.id, $event)"
            @update="(name, color) => onUpdate(player, name, color)"
            @remove="removePlayer(player.id)"
          />

          <div v-if="players.length === 0" class="sm:col-span-2 rounded-2xl border border-dashed border-white/15 p-6 text-center text-white/60">
            Add each player below. Everyone with the link sees changes instantly.
          </div>
        </section>

        <!-- Add player -->
        <form
          v-if="canAddPlayer"
          class="mt-6 rounded-2xl bg-white/5 ring-1 ring-white/10 p-4 sm:p-5"
          @submit.prevent="submitNewPlayer"
        >
          <h3 class="font-semibold mb-3">Add a player</h3>
          <div class="flex flex-col sm:flex-row sm:items-center gap-4">
            <UInput
              v-model="newName"
              placeholder="Name"
              size="lg"
              :maxlength="QUACKS_MAX_NAME_LENGTH"
              class="sm:flex-1"
              aria-label="New player name"
            />
            <GamesQuacksColorPicker v-model="newColor" :taken="takenColors" />
            <UButton type="submit" size="lg" icon="i-lucide-user-plus" :disabled="!connected || !newName.trim() || !newColor">
              Add
            </UButton>
          </div>
        </form>

        <!-- Reset -->
        <div v-if="players.length > 0" class="mt-10 flex justify-center">
          <UButton
            :color="confirmReset ? 'error' : 'neutral'"
            :variant="confirmReset ? 'solid' : 'ghost'"
            icon="i-lucide-rotate-ccw"
            :disabled="!connected"
            @click="resetClicked"
          >
            {{ confirmReset ? 'Click again to reset all scores and go back to round 1' : 'New game' }}
          </UButton>
        </div>
      </template>
    </div>
  </div>
</template>
