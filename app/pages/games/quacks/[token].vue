<script setup lang="ts">
import '~/assets/css/quacks-ledger.css'
import { QUACKS_COLORS, QUACKS_MAX_NAME_LENGTH, QUACKS_MAX_PLAYERS, type QuacksColor, type QuacksPlayer } from '../../../../server/game/quacks/types'

definePageMeta({
  layout: 'game',
  gameTitle: 'Quacks Scoreboard'
})

useHead({
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=IM+Fell+English:ital@0;1&display=swap' }
  ]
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
  <div class="quacks-ledger ledger-desk dark min-h-screen text-(--paper)">
    <div class="max-w-4xl mx-auto px-4 pt-20 pb-16">
      <!-- Not found -->
      <div v-if="notFound" class="text-center py-24">
        <UIcon name="i-lucide-search-x" class="size-12 text-(--paper)/40 mb-4" />
        <h2 class="ledger-display text-3xl mb-2">Scoreboard not found</h2>
        <p class="italic text-(--paper)/60 mb-6">Check that the link was copied in full.</p>
        <NuxtLink to="/dashboard" class="ledger-display rounded-[3px] border border-(--gold)/70 px-4 py-2 hover:bg-(--gold)/15">Go to dashboard</NuxtLink>
      </div>

      <!-- Loading -->
      <div v-else-if="!state" class="space-y-4">
        <div class="aspect-[15/12] w-full animate-pulse rounded-md bg-(--paper)/10" />
        <div class="h-14 w-full animate-pulse rounded-[3px] bg-(--paper)/10" />
      </div>

      <template v-else>
        <!-- Share bar -->
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 text-sm italic">
            <span class="relative flex size-2.5">
              <span v-if="connected" class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span class="relative inline-flex size-2.5 rounded-full" :class="connected ? 'bg-emerald-400' : 'bg-amber-400'" />
            </span>
            <span v-if="connected" class="text-(--paper)/70">Live · {{ viewers }} {{ viewers === 1 ? 'person' : 'people' }} here</span>
            <span v-else class="text-amber-300">Reconnecting…</span>
          </div>
          <button
            type="button"
            class="ledger-display inline-flex items-center gap-2 rounded-[3px] border px-3.5 py-1.5 transition-colors"
            :class="copied ? 'border-emerald-400/70 text-emerald-300' : 'border-(--gold)/70 text-(--paper) hover:bg-(--gold)/15'"
            @click="copyLink"
          >
            <UIcon :name="copied ? 'i-lucide-check' : 'i-lucide-link'" class="size-4" />
            {{ copied ? 'Link copied' : 'Copy magic link' }}
          </button>
        </div>

        <GamesQuacksScoreTrack :players="players">
          <GamesQuacksRoundTrack :round="state.round" :disabled="!connected" @set-round="setRound" />
          <p v-if="roundEvent" class="mt-4 hidden sm:flex gap-2 text-[15px] italic leading-snug text-(--ink)">
            <span class="ledger-display not-italic text-(--rubric)">¶</span>
            <span><span class="ledger-display not-italic text-(--rubric)">Round {{ state.round }}.</span> {{ roundEvent }}</span>
          </p>
          <GamesQuacksEvaluationSteps class="mt-auto pt-2 sm:pt-4" />
        </GamesQuacksScoreTrack>
        <p v-if="roundEvent" class="mt-2 flex gap-1.5 text-sm italic leading-snug text-(--paper)/85 sm:hidden">
          <span class="ledger-display not-italic text-[#e0806f]">¶</span>
          <span><span class="ledger-display not-italic text-[#e0806f]">Round {{ state.round }}.</span> {{ roundEvent }}</span>
        </p>

        <!-- Players -->
        <h2 class="ledger-display mt-8 mb-3 text-xs uppercase tracking-[0.25em] text-(--paper)/60">Add points</h2>
        <section class="grid gap-3 sm:grid-cols-2">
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

          <div v-if="players.length === 0" class="sm:col-span-2 rounded-[3px] border border-dashed border-(--paper)/20 p-6 text-center italic text-(--paper)/60">
            Add each player below. Everyone with the link sees changes instantly.
          </div>
        </section>

        <!-- Add player -->
        <form
          v-if="canAddPlayer"
          class="ledger-paper mt-4 rounded-[3px] p-4 sm:p-5 shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
          @submit.prevent="submitNewPlayer"
        >
          <h3 class="ledger-display mb-3 text-xl">Add a player</h3>
          <div class="flex flex-col sm:flex-row sm:items-center gap-4">
            <input
              v-model="newName"
              placeholder="name"
              :maxlength="QUACKS_MAX_NAME_LENGTH"
              class="ledger-input ledger-display px-0.5 py-1 text-lg sm:flex-1"
              aria-label="New player name"
            >
            <GamesQuacksColorPicker v-model="newColor" :taken="takenColors" />
            <button
              type="submit"
              class="ledger-display inline-flex items-center justify-center gap-2 rounded-[3px] bg-(--rubric) px-4 py-1.5 text-[#fbeee0] shadow-sm hover:bg-(--rubric-dark) disabled:opacity-35"
              :disabled="!connected || !newName.trim() || !newColor"
            >
              <UIcon name="i-lucide-user-plus" class="size-4" />
              Add
            </button>
          </div>
        </form>

        <!-- Reset -->
        <div v-if="players.length > 0" class="mt-10 flex justify-center">
          <button
            type="button"
            class="ledger-display inline-flex items-center gap-2 rounded-[3px] px-3 py-1.5 transition-colors disabled:opacity-40"
            :class="confirmReset ? 'bg-(--rubric) text-[#fbeee0]' : 'text-(--paper)/55 hover:text-(--paper)'"
            :disabled="!connected"
            @click="resetClicked"
          >
            <UIcon name="i-lucide-rotate-ccw" class="size-4" />
            {{ confirmReset ? 'Click again to reset all scores and go back to round 1' : 'New game' }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
