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

// Each rat straddles the edge between its two spaces, on the side away from that space's number.
const ratClasses: Record<Side, string> = {
  right: 'right-0 bottom-0 translate-x-1/2',
  left: 'left-0 bottom-0 -translate-x-1/2',
  top: 'top-0 right-0 translate-x-1/2 -translate-y-1/2',
  bottom: 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2'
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
    numberRight: at.c === COLS - 1,
    ratSide: ratGaps.has(space) ? sideToward(at, cellAt(i + 1)) : null,
    markers: placement.value.bySpace.get(space) ?? []
  }
}))
</script>

<template>
  <div>
    <div
      class="ledger-paper ledger-frame relative grid gap-[2px] sm:gap-[5px] rounded-[4px] sm:rounded-md p-1.5 sm:p-4 shadow-[0_24px_60px_rgba(0,0,0,0.6),0_4px_12px_rgba(0,0,0,0.4)]"
      :style="{
        gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
        aspectRatio: `${COLS} / ${ROWS}`
      }"
    >
      <div
        v-for="cell in cells"
        :key="cell.space"
        class="ledger-cell relative flex flex-col rounded-[2px]"
        :class="{ 'ledger-cell--ten': cell.space % 10 === 0 }"
        :style="{ gridRow: cell.r + 1, gridColumn: cell.c + 1 }"
      >
        <span
          class="ledger-display absolute top-px sm:top-0.5 leading-none tabular-nums"
          :class="[
            cell.numberRight ? 'right-0.5 sm:right-1' : 'left-0.5 sm:left-1',
            cell.space % 10 === 0
              ? 'ledger-gold text-[9px] sm:text-[17px] font-bold'
              : cell.space % 5 === 0
                ? 'text-(--rubric) text-[8px] sm:text-[15px]'
                : 'text-(--ink-soft) text-[7px] sm:text-[13px]'
          ]"
        >
          {{ cell.space }}
        </span>
        <GamesQuacksRat
          v-if="cell.ratSide"
          class="pointer-events-none absolute z-10 h-2 w-3 sm:h-5 sm:w-8 text-[#3b2717]"
          :class="ratClasses[cell.ratSide]"
        />
        <div class="relative z-20 mt-auto mb-0.5 sm:mb-1.5 flex flex-wrap justify-center gap-px sm:gap-1 px-px">
          <GamesQuacksDrop
            v-for="m in cell.markers"
            :key="m.player.id"
            class="size-1.5 sm:size-3.5 transition-all duration-500"
            :color="quacksColorStyles[m.player.color].hex"
            :lap="m.lap > 0"
            :title="`${m.player.name}: ${m.player.score}`"
          />
        </div>
      </div>

      <div
        class="flex min-h-0 flex-col overflow-y-auto px-1.5 py-1 sm:px-6 sm:py-4"
        :style="{ gridRow: `2 / ${ROWS}`, gridColumn: `2 / ${COLS}` }"
      >
        <slot />
        <div v-if="placement.atStart.length" class="flex items-center gap-1 sm:gap-1.5 pt-1 sm:pt-2 text-[8px] sm:text-xs italic text-(--ink-soft)">
          <span>At the start</span>
          <GamesQuacksDrop
            v-for="player in placement.atStart"
            :key="player.id"
            class="size-1.5 sm:size-3"
            :color="quacksColorStyles[player.color].hex"
            :title="player.name"
          />
        </div>
      </div>
    </div>

    <p class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm italic text-(--paper)/60">
      <span class="inline-flex items-center gap-1.5">
        <GamesQuacksRat class="h-3 w-5 shrink-0 text-(--paper)/80" />
        Count the rats between your marker and the leader's to move your rat stone.
      </span>
      <span class="inline-flex items-center gap-1.5">
        <GamesQuacksDrop class="size-2.5" color="#9ca3af" lap />
        Past 50
      </span>
    </p>
  </div>
</template>
