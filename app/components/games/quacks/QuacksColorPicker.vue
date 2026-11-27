<script setup lang="ts">
import { QUACKS_COLORS, type QuacksColor } from '../../../../server/game/quacks/types'

const props = defineProps<{
  taken: QuacksColor[]
}>()

const model = defineModel<QuacksColor | null>({ required: true })

const options = computed(() => QUACKS_COLORS.map(color => ({
  color,
  ...quacksColorStyles[color],
  disabled: props.taken.includes(color) && model.value !== color
})))
</script>

<template>
  <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Player color">
    <button
      v-for="option in options"
      :key="option.color"
      type="button"
      role="radio"
      :aria-checked="model === option.color"
      :aria-label="option.label"
      :title="option.disabled ? `${option.label} (taken)` : option.label"
      :disabled="option.disabled"
      class="size-8 rounded-full ring-1 ring-[rgba(46,31,20,0.45)] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c2b1d] disabled:opacity-20 disabled:cursor-not-allowed enabled:hover:scale-110"
      :class="model === option.color ? 'ring-2 ring-[#2e1f14] ring-offset-2 ring-offset-[#f2e4c4] scale-110' : ''"
      :style="{ backgroundColor: option.hex }"
      @click="model = option.color"
    >
      <UIcon v-if="model === option.color" name="i-lucide-check" class="size-4" :style="{ color: option.ink }" />
    </button>
  </div>
</template>
