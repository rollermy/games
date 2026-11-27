<script setup lang="ts">
import { QUACKS_ROUNDS } from '../../../../server/game/quacks/types'

const props = defineProps<{
  round: number
  disabled: boolean
}>()

const emit = defineEmits<{
  setRound: [round: number]
}>()

const rounds = Array.from({ length: QUACKS_ROUNDS }, (_, i) => i + 1)
const progress = computed(() => (props.round - 1) / (QUACKS_ROUNDS - 1))
</script>

<template>
  <section>
    <p class="mb-2 text-2xl sm:text-3xl font-bold tabular-nums leading-none">
      <span class="text-[10px] sm:text-xs font-medium uppercase tracking-widest text-white/50 align-middle mr-1">Round</span>
      {{ round }}<span class="text-white/40 text-base sm:text-xl font-medium"> of {{ QUACKS_ROUNDS }}</span>
    </p>

    <div class="relative">
      <div class="absolute left-3.5 right-3.5 sm:left-4.5 sm:right-4.5 top-3.5 sm:top-4.5 -translate-y-1/2 h-1 rounded-full bg-white/10" />
      <div
        class="absolute left-3.5 sm:left-4.5 top-3.5 sm:top-4.5 -translate-y-1/2 h-1 rounded-full bg-amber-300/60 transition-all duration-500"
        :style="{ width: `calc((100% - 2.25rem) * ${progress})` }"
      />
      <ol class="relative flex justify-between">
        <li v-for="r in rounds" :key="r" class="flex w-7 sm:w-9 shrink-0 flex-col" :class="r === QUACKS_ROUNDS ? 'items-end' : 'items-center'">
          <button
            type="button"
            class="size-7 sm:size-9 rounded-full text-xs sm:text-sm font-bold tabular-nums transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed"
            :class="r === round
              ? 'bg-amber-300 text-amber-950 scale-110 shadow-[0_0_0_3px_rgba(252,211,77,0.25),0_0_18px_rgba(252,211,77,0.5)]'
              : r < round
                ? 'bg-[#3a2f4f] text-white/60 hover:bg-[#4a3d63]'
                : 'bg-[#1a1426] text-white/70 ring-1 ring-white/25 hover:ring-white/60'"
            :aria-label="`Round ${r}`"
            :aria-current="r === round ? 'step' : undefined"
            :title="quacksRoundSpecials[r] ? `Round ${r}: ${quacksRoundSpecials[r].text}` : `Round ${r}`"
            :disabled="disabled"
            @click="r !== round && emit('setRound', r)"
          >
            {{ r }}
          </button>
          <ul
            v-if="quacksRoundSpecials[r]"
            class="mt-1 sm:mt-2 flex flex-col gap-0.5 sm:gap-1"
            :class="r === QUACKS_ROUNDS ? 'items-end' : 'items-center'"
            :title="quacksRoundSpecials[r].text"
          >
            <li
              v-for="badge in quacksRoundSpecials[r].badges"
              :key="badge.label"
              class="flex items-center gap-0.5 sm:gap-1 whitespace-nowrap text-[7px] sm:text-[11px] leading-none text-white/75"
              :class="quacksRoundSpecials[r].badges.length === 1 ? 'flex-col' : ''"
            >
              <span
                v-if="badge.chip"
                class="flex size-2.5 sm:size-4 shrink-0 items-center justify-center rounded-full ring-1 ring-white/40 text-[6px] sm:text-[9px] font-bold text-black"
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
