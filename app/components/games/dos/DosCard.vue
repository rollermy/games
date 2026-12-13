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

// Half it up! art: four dancing fairies, one per suit of the side in play.
// The game page provides the flip state; without it (e.g. previews) show the normal side.
const dosFlipped = inject<Ref<boolean>>('dosFlipped', ref(false))
const halfId = useId()
const HALF_FAIRIES = {
  normal: [
    { dress: '#f48fb1', shade: '#c2185b' }, // pink
    { dress: '#e0a03a', shade: '#8a4f12', waffle: true }, // waffle
    { dress: '#43a047', shade: '#1b5e20' }, // green
    { dress: '#1e88e5', shade: '#0d47a1' } // blue
  ],
  flipped: [
    { dress: '#9c64a6', shade: '#5e35b1' }, // lavender
    { dress: '#4fc3f7', shade: '#0277bd' }, // sky blue
    { dress: '#00897b', shade: '#004d40' }, // teal
    { dress: '#3949ab', shade: '#1a237e' } // indigo
  ]
}
// Faces alternate between smiley and silly
type HalfFace = 'smile' | 'tongue' | 'grin' | 'wonky'
const FAIRY_SPOTS: { x: number; y: number; flip: boolean; face: HalfFace }[] = [
  { x: 17, y: 27, flip: false, face: 'smile' },
  { x: 59, y: 27, flip: true, face: 'tongue' },
  { x: 59, y: 91, flip: true, face: 'grin' },
  { x: 17, y: 91, flip: false, face: 'wonky' }
]
const halfFairies = computed(() =>
  (dosFlipped.value ? HALF_FAIRIES.flipped : HALF_FAIRIES.normal).map((c, i) => ({ ...c, ...FAIRY_SPOTS[i]! }))
)
// "Half it up!" lettering cycles through the same suit colors (slightly deeper for legibility)
const HALF_TEXT_COLORS = {
  normal: ['#e8578f', '#c27a1a', '#2e7d32', '#1e88e5'],
  flipped: ['#8e4f9a', '#1e9fd8', '#00897b', '#3949ab']
}
const halfLetters = computed(() => {
  const colors = dosFlipped.value ? HALF_TEXT_COLORS.flipped : HALF_TEXT_COLORS.normal
  let n = 0
  return [...'Half it up!'].map(ch => ({ ch, color: ch === ' ' ? undefined : colors[n++ % colors.length] }))
})
const HALF_WAFFLES: { x: number; y: number; r: number; face: HalfFace }[] = [
  { x: 38, y: 12, r: 7, face: 'grin' },
  { x: 38, y: 105, r: 7, face: 'tongue' },
  { x: 7, y: 7, r: 4, face: 'wonky' },
  { x: 69, y: 109, r: 4, face: 'smile' }
]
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
      <template v-else-if="isHalfCard">
        <svg class="half-art" viewBox="0 0 76 116" aria-hidden="true">
          <defs>
            <pattern :id="`${halfId}-grid`" width="2.6" height="2.6" patternUnits="userSpaceOnUse">
              <rect width="2.6" height="2.6" fill="#e0a03a" />
              <rect x="0.5" y="0.5" width="1.6" height="1.6" rx="0.3" fill="#b8711c" />
            </pattern>
          </defs>
          <!-- Fairy ring the dancers circle around -->
          <ellipse cx="38" cy="58" rx="27" ry="40" fill="none" stroke="#f3d27a" stroke-width="0.8" stroke-dasharray="1.5 2.5" opacity="0.8" />
          <!-- Waffles -->
          <g v-for="(w, i) in HALF_WAFFLES" :key="`w${i}`" :transform="`translate(${w.x} ${w.y})`">
            <g class="half-waffle" :style="{ animationDelay: `${i * 0.6}s` }">
              <circle :r="w.r" fill="#e0a03a" stroke="#8a4f12" stroke-width="0.6" />
              <g stroke="#a8641c" :stroke-width="w.r > 5 ? 1 : 0.7">
                <line :x1="-w.r * 0.33" :y1="-w.r * 0.94" :x2="-w.r * 0.33" :y2="w.r * 0.94" />
                <line :x1="w.r * 0.33" :y1="-w.r * 0.94" :x2="w.r * 0.33" :y2="w.r * 0.94" />
                <line :x1="-w.r * 0.94" :y1="-w.r * 0.33" :x2="w.r * 0.94" :y2="-w.r * 0.33" />
                <line :x1="-w.r * 0.94" :y1="w.r * 0.33" :x2="w.r * 0.94" :y2="w.r * 0.33" />
              </g>
              <ellipse :cx="-w.r * 0.3" :cy="-w.r * 0.35" :rx="w.r * 0.35" :ry="w.r * 0.2" fill="#fff3c4" opacity="0.6" />
              <!-- Face -->
              <g :transform="`translate(0 0) scale(${w.r / 3.2})`" stroke="#3b2206" stroke-width="0.35" stroke-linecap="round" fill="none">
                <!-- eyes -->
                <template v-if="w.face === 'wonky'">
                  <circle cx="-1" cy="-0.6" r="0.55" fill="#fff" stroke-width="0.25" />
                  <circle cx="-0.8" cy="-0.5" r="0.25" fill="#3b2206" stroke="none" />
                  <circle cx="1.1" cy="-0.7" r="0.75" fill="#fff" stroke-width="0.25" />
                  <circle cx="0.8" cy="-0.6" r="0.3" fill="#3b2206" stroke="none" />
                </template>
                <template v-else-if="w.face === 'tongue'">
                  <path d="M-1.5 -0.8 L-0.6 -0.5 L-1.5 -0.2" />
                  <path d="M1.5 -0.8 L0.6 -0.5 L1.5 -0.2" />
                </template>
                <template v-else-if="w.face === 'grin'">
                  <path d="M-1.5 -0.4 Q-1 -1.1 -0.5 -0.4" />
                  <path d="M0.5 -0.4 Q1 -1.1 1.5 -0.4" />
                </template>
                <template v-else>
                  <circle cx="-1" cy="-0.6" r="0.35" fill="#3b2206" stroke="none" />
                  <circle cx="1" cy="-0.6" r="0.35" fill="#3b2206" stroke="none" />
                </template>
                <!-- mouth -->
                <template v-if="w.face === 'tongue'">
                  <path d="M-1 0.5 Q0 1.3 1 0.5" />
                  <path d="M-0.1 0.9 Q0.3 2.1 0.8 1.1 Z" fill="#ff6f91" stroke-width="0.2" />
                </template>
                <path v-else-if="w.face === 'grin'" d="M-1.2 0.3 Q0 1.9 1.2 0.3 Z" fill="#fff" stroke-width="0.3" />
                <path v-else-if="w.face === 'wonky'" d="M-1 0.9 Q-0.5 0.4 0 0.9 Q0.5 1.4 1 0.7" />
                <path v-else d="M-1.1 0.4 Q0 1.5 1.1 0.4" />
                <!-- rosy cheeks -->
                <circle cx="-1.8" cy="0.4" r="0.45" fill="#ff8fab" fill-opacity="0.55" stroke="none" />
                <circle cx="1.8" cy="0.4" r="0.45" fill="#ff8fab" fill-opacity="0.55" stroke="none" />
              </g>
            </g>
          </g>
          <!-- Dancing fairies -->
          <g v-for="(f, i) in halfFairies" :key="`f${i}`" :transform="`translate(${f.x} ${f.y})${f.flip ? ' scale(-1 1)' : ''}`">
            <g class="half-fairy" :style="{ animationDelay: `${i * -0.45}s` }">
              <!-- Wings -->
              <g class="half-fairy-wings" :style="{ animationDelay: `${i * -0.15}s` }">
                <ellipse cx="-5" cy="-3" rx="5.5" ry="3.2" transform="rotate(-30 -5 -3)" fill="#ffffff" fill-opacity="0.75" :stroke="f.dress" stroke-width="0.6" />
                <ellipse cx="5" cy="-3" rx="5.5" ry="3.2" transform="rotate(30 5 -3)" fill="#ffffff" fill-opacity="0.75" :stroke="f.dress" stroke-width="0.6" />
                <ellipse cx="-3.5" cy="2" rx="3" ry="2" transform="rotate(25 -3.5 2)" fill="#ffffff" fill-opacity="0.6" :stroke="f.dress" stroke-width="0.5" />
                <ellipse cx="3.5" cy="2" rx="3" ry="2" transform="rotate(-25 3.5 2)" fill="#ffffff" fill-opacity="0.6" :stroke="f.dress" stroke-width="0.5" />
              </g>
              <!-- Arms raised, one waving a wand -->
              <g stroke="#f5c9a8" stroke-width="1.1" stroke-linecap="round" fill="none">
                <path d="M-1 -3 Q-4 -6 -6 -10" />
                <path d="M1 -3 Q4 -4 6.5 -7" />
              </g>
              <line x1="6.5" y1="-7" x2="9" y2="-11" :stroke="f.shade" stroke-width="0.6" />
              <path d="M9 -13.2 L9.6 -11.6 L11.2 -11 L9.6 -10.4 L9 -8.8 L8.4 -10.4 L6.8 -11 L8.4 -11.6 Z" fill="#ffd54f" class="half-wand-star" />
              <!-- Legs mid-step -->
              <g stroke="#f5c9a8" stroke-width="1.1" stroke-linecap="round">
                <line x1="-1.5" y1="6" x2="-3.5" y2="10" />
                <line x1="1.5" y1="6" x2="4" y2="8.5" />
              </g>
              <!-- Twirling dress -->
              <path d="M0 -4 L-6.5 6.5 Q0 8.5 6.5 6.5 Z" :fill="f.waffle ? `url(#${halfId}-grid)` : f.dress" :stroke="f.shade" stroke-width="0.6" stroke-linejoin="round" />
              <!-- Head and hair -->
              <circle cx="0" cy="-7" r="3" fill="#ffe0c8" />
              <path d="M-3.2 -7 Q-3 -10.6 0 -10.4 Q3.2 -10.6 3.2 -7 Q1.8 -9 0 -8.6 Q-1.8 -9 -3.2 -7 Z" :fill="f.shade" />
              <circle cx="0" cy="-10.6" r="1.1" :fill="f.dress" />
              <!-- Face -->
              <g :transform="`translate(0 -7) scale(1)`" stroke="#3b2206" stroke-width="0.35" stroke-linecap="round" fill="none">
                <!-- eyes -->
                <template v-if="f.face === 'wonky'">
                  <circle cx="-1" cy="-0.6" r="0.55" fill="#fff" stroke-width="0.25" />
                  <circle cx="-0.8" cy="-0.5" r="0.25" fill="#3b2206" stroke="none" />
                  <circle cx="1.1" cy="-0.7" r="0.75" fill="#fff" stroke-width="0.25" />
                  <circle cx="0.8" cy="-0.6" r="0.3" fill="#3b2206" stroke="none" />
                </template>
                <template v-else-if="f.face === 'tongue'">
                  <path d="M-1.5 -0.8 L-0.6 -0.5 L-1.5 -0.2" />
                  <path d="M1.5 -0.8 L0.6 -0.5 L1.5 -0.2" />
                </template>
                <template v-else-if="f.face === 'grin'">
                  <path d="M-1.5 -0.4 Q-1 -1.1 -0.5 -0.4" />
                  <path d="M0.5 -0.4 Q1 -1.1 1.5 -0.4" />
                </template>
                <template v-else>
                  <circle cx="-1" cy="-0.6" r="0.35" fill="#3b2206" stroke="none" />
                  <circle cx="1" cy="-0.6" r="0.35" fill="#3b2206" stroke="none" />
                </template>
                <!-- mouth -->
                <template v-if="f.face === 'tongue'">
                  <path d="M-1 0.5 Q0 1.3 1 0.5" />
                  <path d="M-0.1 0.9 Q0.3 2.1 0.8 1.1 Z" fill="#ff6f91" stroke-width="0.2" />
                </template>
                <path v-else-if="f.face === 'grin'" d="M-1.2 0.3 Q0 1.9 1.2 0.3 Z" fill="#fff" stroke-width="0.3" />
                <path v-else-if="f.face === 'wonky'" d="M-1 0.9 Q-0.5 0.4 0 0.9 Q0.5 1.4 1 0.7" />
                <path v-else d="M-1.1 0.4 Q0 1.5 1.1 0.4" />
                <!-- rosy cheeks -->
                <circle cx="-1.8" cy="0.4" r="0.45" fill="#ff8fab" fill-opacity="0.55" stroke="none" />
                <circle cx="1.8" cy="0.4" r="0.45" fill="#ff8fab" fill-opacity="0.55" stroke="none" />
              </g>
            </g>
          </g>
        </svg>
        <span class="card-half-text"><span v-for="(l, i) in halfLetters" :key="i" :style="{ color: l.color }">{{ l.ch }}</span></span>
      </template>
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
