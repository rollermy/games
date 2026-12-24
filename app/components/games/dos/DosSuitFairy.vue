<script setup lang="ts">
import type { DosFaceKind } from './DosFace.vue'

// A fairy in the color of a suit. Place it inside an <svg>.
withDefaults(defineProps<{ color: string; face?: DosFaceKind; delay?: number }>(), { face: 'smile', delay: 0 })
</script>

<template>
  <GamesDosFairy v-if="DOS_SUIT_FAIRIES[color]" v-bind="DOS_SUIT_FAIRIES[color]" :face="face" :delay="delay" />
  <GamesDosWaffleFairy v-else :face="face" :delay="delay" />
</template>
