<script setup lang="ts">
import { QUACKS_ROUNDS } from '../../../../server/game/quacks/types'

defineProps<{
  round: number
  disabled: boolean
}>()

const emit = defineEmits<{
  setRound: [round: number]
}>()

const rounds = Array.from({ length: QUACKS_ROUNDS }, (_, i) => i + 1)
</script>

<template>
  <section>
    <p class="ledger-display flex items-baseline gap-1.5 sm:gap-2.5 leading-none">
      <span class="text-[8px] sm:text-xs uppercase tracking-[0.25em] text-(--ink-soft)">Round</span>
      <span class="text-lg sm:text-4xl text-(--rubric)">{{ round }}</span>
      <span class="text-[10px] sm:text-lg italic text-(--ink-soft)">of {{ QUACKS_ROUNDS }}</span>
    </p>

    <div class="relative mt-1 sm:mt-3">
      <div class="absolute inset-x-0 top-7 sm:top-20 h-px bg-(--ink-faint)" />
      <ol class="relative flex justify-between">
        <li v-for="r in rounds" :key="r" class="flex w-5 sm:w-12 shrink-0 flex-col items-center">
          <button
            type="button"
            class="group flex flex-col items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--rubric) disabled:cursor-not-allowed"
            :aria-label="`Round ${r}`"
            :aria-current="r === round ? 'step' : undefined"
            :title="quacksRoundSpecials[r] ? `Round ${r}: ${quacksRoundSpecials[r].text}` : `Round ${r}`"
            :disabled="disabled"
            @click="r !== round && emit('setRound', r)"
          >
            <GamesQuacksCandle
              :state="r < round ? 'past' : r === round ? 'current' : 'future'"
              class="h-7 w-3.5 sm:h-20 sm:w-10 transition-transform duration-200 group-enabled:group-hover:-translate-y-0.5"
            />
            <span
              class="ledger-display mt-0.5 sm:mt-1.5 text-[9px] sm:text-lg leading-none tabular-nums"
              :class="r === round ? 'text-(--rubric) font-bold' : 'text-(--ink-soft)'"
            >
              {{ r }}
            </span>
          </button>

          <ul
            v-if="quacksRoundSpecials[r]"
            class="mt-0.5 sm:mt-1.5 flex flex-col gap-px sm:gap-1"
            :class="r === QUACKS_ROUNDS ? 'items-end self-end' : 'items-center'"
            :title="quacksRoundSpecials[r].text"
          >
            <li
              v-for="badge in quacksRoundSpecials[r].badges"
              :key="badge.label"
              class="flex items-center gap-0.5 sm:gap-1 whitespace-nowrap text-[7px] sm:text-xs italic leading-none text-(--ink)"
              :class="quacksRoundSpecials[r].badges.length === 1 ? 'flex-col' : ''"
            >
              <span
                v-if="badge.chip"
                class="flex size-2.5 sm:size-4 shrink-0 items-center justify-center rounded-full ring-1 ring-(--ink-soft) text-[6px] sm:text-[9px] font-bold not-italic text-(--ink)"
                :style="{ backgroundColor: badge.chip }"
              >{{ badge.chipText }}</span>
              <UIcon v-else-if="badge.icon" :name="badge.icon" class="size-2.5 sm:size-4 shrink-0" :class="badge.iconClass" />
              <span v-if="badge.short" class="sm:hidden">{{ badge.short }}</span>
              <span :class="badge.short ? 'hidden sm:inline' : ''">{{ badge.label }}</span>
            </li>
          </ul>
        </li>
      </ol>
    </div>
  </section>
</template>
