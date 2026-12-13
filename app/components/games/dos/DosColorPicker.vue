<script setup lang="ts">
const props = defineProps<{
  isFlipped: boolean
}>()

const emit = defineEmits<{
  choose: [color: string]
}>()

const colors = computed(() =>
  props.isFlipped
    ? ['lavender', 'skyblue', 'teal', 'indigo']
    : ['red', 'yellow', 'green', 'blue']
)

// Display names; the internal color ids stay the same for the game logic
const LABELS: Record<string, string> = { red: 'Pink', yellow: 'Waffle' }
function label(color: string) {
  return LABELS[color] ?? color.charAt(0).toUpperCase() + color.slice(1)
}
</script>

<template>
  <div class="dos-color-picker">
    <button
      v-for="color in colors"
      :key="color"
      class="dos-color-btn"
      :class="color"
      @click="emit('choose', color)"
    >
      {{ label(color) }}
    </button>
  </div>
</template>
