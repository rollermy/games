<script lang="ts">
// Smiley kinds: smile, grin. Silly kinds: tongue, wonky. Eating: munch.
export type DosFaceKind = 'smile' | 'tongue' | 'grin' | 'wonky' | 'munch'
</script>

<script setup lang="ts">
// A tiny cartoon face drawn around (x, y), about the size of a 3-unit circle times scale.
defineProps<{ kind: DosFaceKind; x?: number; y?: number; scale?: number }>()
</script>

<template>
  <g :transform="`translate(${x ?? 0} ${y ?? 0}) scale(${scale ?? 1})`" stroke="#3b2206" stroke-width="0.35" stroke-linecap="round" fill="none">
    <!-- eyes -->
    <template v-if="kind === 'wonky'">
      <circle cx="-1" cy="-0.6" r="0.55" fill="#fff" stroke-width="0.25" />
      <circle cx="-0.8" cy="-0.5" r="0.25" fill="#3b2206" stroke="none" />
      <circle cx="1.1" cy="-0.7" r="0.75" fill="#fff" stroke-width="0.25" />
      <circle cx="0.8" cy="-0.6" r="0.3" fill="#3b2206" stroke="none" />
    </template>
    <template v-else-if="kind === 'tongue'">
      <path d="M-1.5 -0.8 L-0.6 -0.5 L-1.5 -0.2" />
      <path d="M1.5 -0.8 L0.6 -0.5 L1.5 -0.2" />
    </template>
    <template v-else-if="kind === 'grin' || kind === 'munch'">
      <path d="M-1.5 -0.4 Q-1 -1.1 -0.5 -0.4" />
      <path d="M0.5 -0.4 Q1 -1.1 1.5 -0.4" />
    </template>
    <template v-else>
      <circle cx="-1" cy="-0.6" r="0.35" fill="#3b2206" stroke="none" />
      <circle cx="1" cy="-0.6" r="0.35" fill="#3b2206" stroke="none" />
    </template>
    <!-- mouth -->
    <template v-if="kind === 'tongue'">
      <path d="M-1 0.5 Q0 1.3 1 0.5" />
      <path d="M-0.1 0.9 Q0.3 2.1 0.8 1.1 Z" fill="#ff6f91" stroke-width="0.2" />
    </template>
    <path v-else-if="kind === 'grin'" d="M-1.2 0.3 Q0 1.9 1.2 0.3 Z" fill="#fff" stroke-width="0.3" />
    <path v-else-if="kind === 'wonky'" d="M-1 0.9 Q-0.5 0.4 0 0.9 Q0.5 1.4 1 0.7" />
    <ellipse v-else-if="kind === 'munch'" class="dos-face-munch" cx="0" cy="1" rx="1.2" ry="1.1" fill="#7a2e1a" stroke-width="0.3" />
    <path v-else d="M-1.1 0.4 Q0 1.5 1.1 0.4" />
    <!-- rosy cheeks -->
    <circle cx="-1.8" cy="0.4" r="0.45" fill="#ff8fab" fill-opacity="0.55" stroke="none" />
    <circle cx="1.8" cy="0.4" r="0.45" fill="#ff8fab" fill-opacity="0.55" stroke="none" />
  </g>
</template>
