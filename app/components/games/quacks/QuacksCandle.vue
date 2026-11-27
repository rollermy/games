<script setup lang="ts">
defineProps<{
  state: 'past' | 'current' | 'future'
}>()

const id = useId()
</script>

<template>
  <svg viewBox="0 0 24 52" aria-hidden="true" class="overflow-visible">
    <defs>
      <linearGradient :id="`wax-${id}`" x1="0" x2="1">
        <stop offset="0" stop-color="#ddcca2" />
        <stop offset=".45" stop-color="#fcf6e6" />
        <stop offset="1" stop-color="#d6c398" />
      </linearGradient>
      <linearGradient :id="`brass-${id}`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e6bb5c" />
        <stop offset="1" stop-color="#83601d" />
      </linearGradient>
      <radialGradient :id="`flame-${id}`" cx=".5" cy=".72" r=".62">
        <stop offset="0" stop-color="#fffbe6" />
        <stop offset=".42" stop-color="#ffd15e" />
        <stop offset="1" stop-color="#e0601a" />
      </radialGradient>
      <radialGradient :id="`glow-${id}`">
        <stop offset="0" stop-color="#ffc864" stop-opacity=".6" />
        <stop offset="1" stop-color="#ffc864" stop-opacity="0" />
      </radialGradient>
    </defs>

    <template v-if="state === 'current'">
      <circle cx="12" cy="11" r="14" :fill="`url(#glow-${id})`" />
      <path class="ledger-flame" d="M12 2.2c2.7 3.7 4.1 6.5 4.1 8.8a4.1 4.1 0 0 1-8.2 0c0-2.3 1.4-5.1 4.1-8.8Z" :fill="`url(#flame-${id})`" />
    </template>

    <template v-if="state === 'past'">
      <line x1="12" y1="33" x2="12" y2="36" stroke="#2e1f14" stroke-width="1.1" stroke-linecap="round" />
      <path
        d="M7 37.4c1.1-.9 2.1.3 3.1-.4.9-.6 1.7-.9 2.7-.2 1 .6 2 .1 3-.3.6-.2 1.2 0 1.2.6V44.4H7Z"
        :fill="`url(#wax-${id})`"
        stroke="#2e1f14"
        stroke-width=".8"
      />
    </template>
    <template v-else>
      <line x1="12" y1="14.2" x2="12" y2="17.8" stroke="#2e1f14" stroke-width="1.1" stroke-linecap="round" />
      <path
        d="M7 18.6c0-.8.6-1.2 1.4-1.2h7.2c.8 0 1.4.4 1.4 1.2v25.8H7Z"
        :fill="`url(#wax-${id})`"
        stroke="#2e1f14"
        stroke-width=".8"
      />
      <path d="M15.3 17.5v4.4a1 1 0 0 0 2 0v-3.6" fill="#f7eedb" stroke="#2e1f14" stroke-width=".6" />
    </template>

    <path
      d="M2.6 44.4h18.8c.6 0 .9.6.5 1.1-1.6 2.1-5.4 3.4-9.9 3.4s-8.3-1.3-9.9-3.4c-.4-.5-.1-1.1.5-1.1Z"
      :fill="`url(#brass-${id})`"
      stroke="#2e1f14"
      stroke-width=".8"
    />
  </svg>
</template>
