<script setup lang="ts">
import type { DosFaceKind } from './DosFace.vue'

// A dancing fairy drawn around (0, 0), about 26 units tall.
withDefaults(defineProps<{
  dress: string
  shade: string
  face?: DosFaceKind
  dressFill?: string // e.g. a pattern url; defaults to the dress color
  wingFill?: string // opaque wing fill; defaults to translucent white
  skin?: string // defaults to a natural skin tone
  delay?: number // animation offset in seconds
}>(), { face: 'smile', dressFill: undefined, wingFill: undefined, skin: undefined, delay: 0 })
</script>

<template>
  <g class="half-fairy" :style="{ animationDelay: `${delay}s` }">
    <!-- Wings -->
    <g class="half-fairy-wings" :style="{ animationDelay: `${delay * 0.33}s` }">
      <ellipse cx="-5" cy="-3" rx="5.5" ry="3.2" transform="rotate(-30 -5 -3)" :fill="wingFill ?? '#ffffff'" :fill-opacity="wingFill ? 1 : 0.75" :stroke="dress" stroke-width="0.6" />
      <ellipse cx="5" cy="-3" rx="5.5" ry="3.2" transform="rotate(30 5 -3)" :fill="wingFill ?? '#ffffff'" :fill-opacity="wingFill ? 1 : 0.75" :stroke="dress" stroke-width="0.6" />
      <ellipse cx="-3.5" cy="2" rx="3" ry="2" transform="rotate(25 -3.5 2)" :fill="wingFill ?? '#ffffff'" :fill-opacity="wingFill ? 1 : 0.6" :stroke="dress" stroke-width="0.5" />
      <ellipse cx="3.5" cy="2" rx="3" ry="2" transform="rotate(-25 3.5 2)" :fill="wingFill ?? '#ffffff'" :fill-opacity="wingFill ? 1 : 0.6" :stroke="dress" stroke-width="0.5" />
    </g>
    <!-- Arms raised, one waving a wand -->
    <g :stroke="skin ?? '#f5c9a8'" stroke-width="1.1" stroke-linecap="round" fill="none">
      <path d="M-1 -3 Q-4 -6 -6 -10" />
      <path d="M1 -3 Q4 -4 6.5 -7" />
    </g>
    <line x1="6.5" y1="-7" x2="9" y2="-11" :stroke="shade" stroke-width="0.6" />
    <path d="M9 -13.2 L9.6 -11.6 L11.2 -11 L9.6 -10.4 L9 -8.8 L8.4 -10.4 L6.8 -11 L8.4 -11.6 Z" fill="#ffd54f" class="half-wand-star" />
    <!-- Legs mid-step -->
    <g :stroke="skin ?? '#f5c9a8'" stroke-width="1.1" stroke-linecap="round">
      <line x1="-1.5" y1="6" x2="-3.5" y2="10" />
      <line x1="1.5" y1="6" x2="4" y2="8.5" />
    </g>
    <!-- Twirling dress -->
    <path d="M0 -4 L-6.5 6.5 Q0 8.5 6.5 6.5 Z" :fill="dressFill ?? dress" :stroke="shade" stroke-width="0.6" stroke-linejoin="round" />
    <!-- Head and hair -->
    <circle cx="0" cy="-7" r="3" :fill="skin ?? '#ffe0c8'" />
    <path d="M-3.2 -7 Q-3 -10.6 0 -10.4 Q3.2 -10.6 3.2 -7 Q1.8 -9 0 -8.6 Q-1.8 -9 -3.2 -7 Z" :fill="shade" />
    <circle cx="0" cy="-10.6" r="1.1" :fill="dress" />
    <!-- Face -->
    <GamesDosFace :kind="face" :y="-7" />
  </g>
</template>
