<script setup lang="ts">
defineProps<{
  color: string
  lap?: boolean
}>()
</script>

<template>
  <span class="ledger-drop inline-block shrink-0" :class="{ 'ledger-drop--lap': lap }" :style="{ '--drop-color': color }" />
</template>
