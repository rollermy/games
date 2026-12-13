<script setup lang="ts">
const props = defineProps<{
  card: { color: string; value: string }
  playable?: boolean
  justDrawn?: boolean
  faceDown?: boolean
  doomed?: boolean
  hidden?: boolean
}>()

const emit = defineEmits<{
  click: []
}>()

const isWild = computed(() => props.card.color === 'wild')
const isWhite = computed(() => props.card.color === 'white')
const isFairyGobble = computed(() => props.card.value === 'Fairy Gobble')
const isReverse = computed(() => props.card.value === 'Reverse')
const isHalfCard = computed(() => props.card.value === 'Half it up!')
const isWaffle = computed(() => props.card.value === 'Waffle Exchange')
const hasButterflies = computed(() => !isWild.value && !isWhite.value && props.card.color !== '')
</script>

<template>
  <div
    class="dos-card"
    :class="[
      faceDown ? 'face-down' : card.color,
      { 'waffle-exchange': isWaffle && !faceDown, playable: playable && !faceDown, 'just-drawn': justDrawn && !faceDown, 'half-doomed': doomed }
    ]"
    :style="hidden ? { visibility: 'hidden' } : undefined"
    @click="!faceDown && emit('click')"
  >
    <template v-if="!faceDown">
      <span v-if="isFairyGobble" class="card-fairy-gobble-text">Fairy Gobble</span>
      <span v-else-if="isReverse" class="card-reverse-text"><span class="card-reverse-arrows">⇄</span>Reverse</span>
      <span v-else-if="isHalfCard" class="card-half-text">Half it up!</span>
      <template v-else-if="isWaffle">
        <svg class="waffle-iron" viewBox="0 0 76 84" aria-hidden="true">
          <defs>
            <clipPath id="waffle-plate-clip"><circle cx="34" cy="58" r="19" /></clipPath>
          </defs>
          <!-- Open lid, hinged at the back -->
          <ellipse cx="34" cy="22" rx="27" ry="13" fill="#2b2b2e" />
          <ellipse cx="34" cy="22" rx="21" ry="9" fill="#4a4a50" />
          <path d="M14 22 Q34 14 54 22" stroke="#6d6d75" stroke-width="1" fill="none" />
          <g stroke="#2b2b2e" stroke-width="1.4">
            <line x1="20" y1="18" x2="20" y2="27" /><line x1="27" y1="15" x2="27" y2="30" />
            <line x1="34" y1="14" x2="34" y2="31" /><line x1="41" y1="15" x2="41" y2="30" />
            <line x1="48" y1="18" x2="48" y2="27" />
            <line x1="15" y1="22" x2="53" y2="22" />
          </g>
          <!-- Base -->
          <circle cx="34" cy="58" r="25" fill="#2b2b2e" />
          <circle cx="34" cy="58" r="21" fill="#18181b" />
          <!-- Hinge joining lid and base -->
          <rect x="28" y="30" width="12" height="7" rx="2" fill="#1d1d20" />
          <!-- Golden waffle on the plate -->
          <circle cx="34" cy="58" r="19" fill="#e0a03a" />
          <g clip-path="url(#waffle-plate-clip)">
            <g fill="#b8711c">
              <rect v-for="cell in 25" :key="cell"
                :x="16.5 + ((cell - 1) % 5) * 7.5" :y="40.5 + Math.floor((cell - 1) / 5) * 7.5"
                width="5" height="5" rx="1" />
            </g>
          </g>
          <circle cx="34" cy="58" r="19" fill="none" stroke="#f6c66b" stroke-width="1" />
          <!-- Handle -->
          <rect x="57" y="53" width="17" height="9" rx="4" fill="#7a4a24" />
          <rect x="57" y="55" width="6" height="5" fill="#2b2b2e" />
          <!-- Steam -->
          <g class="waffle-steam" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round">
            <path d="M8 46 q-3 -4 0 -8 q3 -4 0 -8" />
            <path d="M62 40 q-3 -4 0 -8 q3 -4 0 -8" />
          </g>
        </svg>
        <span class="card-waffle-text">Waffle Exchange</span>
      </template>
      <span v-else class="card-text">{{ card.value }}</span>

      <template v-if="isWild">
        <div class="sparkle" style="top: 70%; left: 30%; animation-delay: 0.5s;" />
        <div class="sparkle" style="top: 20%; left: 70%; animation-delay: 1.5s;" />
        <div class="sparkle" style="top: 45%; left: 60%; animation-delay: 2.5s;" />
      </template>

      <template v-if="hasButterflies">
        <div class="dos-butterfly top-left" :class="card.color" />
        <div class="dos-butterfly top-right" :class="card.color" />
        <div class="dos-butterfly bottom" :class="card.color" />
      </template>
    </template>
    <template v-else>
      <span class="card-text" style="color: #666;">?</span>
    </template>
  </div>
</template>
