<script setup lang="ts">
import type { QuacksPlayer } from '../../../../server/game/quacks/types'

type Side = 'top' | 'right' | 'bottom' | 'left'

const props = defineProps<{
  players: QuacksPlayer[]
}>()

// 2 × (COLS + ROWS) − 4 = 50 spaces around the edge, laid out like the printed board.
const COLS = 15
const ROWS = 12

/** Grid cell of the track index (0-based): space 1 in the bottom-left corner, then up, across the top, down and back along the bottom. */
function cellAt(index: number): { r: number; c: number } {
  if (index < ROWS) return { r: ROWS - 1 - index, c: 0 }
  index -= ROWS
  if (index < COLS - 1) return { r: 0, c: index + 1 }
  index -= COLS - 1
  if (index < ROWS - 1) return { r: index + 1, c: COLS - 1 }
  index -= ROWS - 1
  return { r: ROWS - 1, c: COLS - 2 - index }
}

function sideToward(from: { r: number; c: number }, to: { r: number; c: number }): Side {
  if (to.c > from.c) return 'right'
  if (to.c < from.c) return 'left'
  return to.r > from.r ? 'bottom' : 'top'
}

// Each rat sits on the edge between its two spaces, kept away from the top-left corner where the numbers are.
const ratClasses: Record<Side, string> = {
  right: 'right-0 bottom-0 translate-x-1/2',
  left: 'left-0 bottom-0 -translate-x-1/2',
  top: 'top-0 right-0 translate-x-1/2 -translate-y-1/2',
  bottom: 'bottom-0 right-0 translate-x-1/2 translate-y-1/2'
}

const ratGaps = new Set(QUACKS_RAT_TAIL_GAPS)

const placement = computed(() => {
  const bySpace = new Map<number, { player: QuacksPlayer; lap: number }[]>()
  const atStart: QuacksPlayer[] = []
  for (const player of props.players) {
    if (player.score <= 0) {
      atStart.push(player)
      continue
    }
    const space = ((player.score - 1) % QUACKS_TRACK_SPACES) + 1
    const lap = Math.floor((player.score - 1) / QUACKS_TRACK_SPACES)
    bySpace.set(space, [...(bySpace.get(space) ?? []), { player, lap }])
  }
  return { bySpace, atStart }
})

const cells = computed(() => Array.from({ length: QUACKS_TRACK_SPACES }, (_, i) => {
  const space = i + 1
  const at = cellAt(i)
  return {
    space,
    ...at,
    ratSide: ratGaps.has(space) ? sideToward(at, cellAt(i + 1)) : null,
    markers: placement.value.bySpace.get(space) ?? []
  }
}))
</script>

<template>
  <div>
    <div
      class="grid gap-[2px] sm:gap-1 rounded-xl sm:rounded-2xl bg-[#120d1b] p-1.5 sm:p-3 ring-1 ring-white/10 shadow-2xl shadow-black/40"
      :style="{
        gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
        aspectRatio: `${COLS} / ${ROWS}`
      }"
    >
      <div
        v-for="cell in cells"
        :key="cell.space"
        class="relative flex flex-col rounded-[3px] sm:rounded-md ring-1"
        :class="cell.space % 10 === 0 ? 'bg-[#3a2c55] ring-amber-200/20' : 'bg-[#271e38] ring-white/5'"
        :style="{ gridRow: cell.r + 1, gridColumn: cell.c + 1 }"
      >
        <span
          class="absolute left-0.5 top-0.5 sm:left-1 text-[7px] sm:text-[11px] leading-none tabular-nums"
          :class="cell.space % 10 === 0 ? 'text-amber-200 font-bold' : cell.space % 5 === 0 ? 'text-white/70 font-semibold' : 'text-white/40'"
        >
          {{ cell.space }}
        </span>
        <UIcon
          v-if="cell.ratSide"
          name="i-lucide-rat"
          class="pointer-events-none absolute z-10 size-3 sm:size-5 text-[#ead2c3] drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]"
          :class="ratClasses[cell.ratSide]"
        />
        <div class="relative z-20 mt-auto mb-px sm:mb-1 flex flex-wrap justify-center gap-px sm:gap-0.5 px-px">
          <span
            v-for="m in cell.markers"
            :key="m.player.id"
            class="size-1.5 sm:size-3.5 rounded-full transition-all duration-500"
            :class="m.lap ? 'ring-2 ring-white' : 'ring-1 ring-black/60'"
            :style="{ backgroundColor: quacksColorStyles[m.player.color].hex }"
            :title="`${m.player.name}: ${m.player.score}`"
          />
        </div>
      </div>

      <div
        class="flex min-h-0 flex-col overflow-y-auto p-1.5 sm:p-4"
        :style="{ gridRow: `2 / ${ROWS}`, gridColumn: `2 / ${COLS}` }"
      >
        <slot />
        <div v-if="placement.atStart.length" class="flex items-center gap-1 pt-1 text-[9px] sm:text-[11px] text-white/50">
          <span>Start</span>
          <span
            v-for="player in placement.atStart"
            :key="player.id"
            class="size-1.5 sm:size-2.5 rounded-full ring-1 ring-black/50"
            :style="{ backgroundColor: quacksColorStyles[player.color].hex }"
            :title="player.name"
          />
        </div>
      </div>
    </div>

    <p class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/50">
      <span class="inline-flex items-center gap-1.5">
        <UIcon name="i-lucide-rat" class="size-4 shrink-0 text-[#ead2c3]" />
        Count the rats between your marker and the leader's to move your rat stone.
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="size-2.5 shrink-0 rounded-full bg-white/30 ring-2 ring-white" />
        Past 50
      </span>
    </p>
  </div>
</template>
