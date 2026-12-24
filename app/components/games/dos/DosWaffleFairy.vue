<script setup lang="ts">
import type { DosFaceKind } from './DosFace.vue'

// A DosFairy made of light waffle. Place it inside an <svg>.
withDefaults(defineProps<{ face?: DosFaceKind; delay?: number }>(), { face: 'smile', delay: 0 })

const patternId = `${useId()}-light-waffle`
const waffleFill = `url(#${patternId})`
</script>

<template>
  <g>
    <defs>
      <pattern :id="patternId" width="2.6" height="2.6" patternUnits="userSpaceOnUse">
        <rect width="2.6" height="2.6" fill="#fff3cd" />
        <rect x="0.5" y="0.5" width="1.6" height="1.6" rx="0.3" fill="#f0c878" />
      </pattern>
    </defs>
    <GamesDosFairy
      dress="#d9a044"
      shade="#c07a26"
      skin="#ffedbd"
      :dress-fill="waffleFill"
      :wing-fill="waffleFill"
      :face="face"
      :delay="delay"
    />
  </g>
</template>
