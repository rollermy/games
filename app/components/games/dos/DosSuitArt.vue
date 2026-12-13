<script setup lang="ts">
// Decorations on the suit cards: raspberries on pink, leaves on green,
// blueberries on blue, and on the flipped side, fairies of the card's own color.
const props = defineProps<{ color: string }>()

type Spot = { x: number; y: number; s: number; r: number }
const CORNERS: Spot[] = [
  { x: 13, y: 15, s: 1, r: -15 },
  { x: 63, y: 15, s: 0.85, r: 20 },
  { x: 13, y: 101, s: 0.85, r: -25 },
  { x: 63, y: 101, s: 1, r: 15 },
  { x: 38, y: 11, s: 0.65, r: 0 },
  { x: 38, y: 105, s: 0.65, r: 180 }
]

// Drupelets of a raspberry, drawn around (0, 0)
const DRUPELETS = [
  [-2, -3], [0, -3.2], [2, -3],
  [-3, -0.6], [-1, -0.8], [1, -0.8], [3, -0.6],
  [-2, 1.8], [0, 1.7], [2, 1.8],
  [-1, 4], [1, 4]
] as const

const BLUEBERRY_CLUSTER = [
  { x: -2.6, y: 1.2, r: 3.2 },
  { x: 3, y: 1.8, r: 2.9 },
  { x: 0.4, y: -3.4, r: 3 }
]

const FLIPPED_FAIRIES: Record<string, { dress: string; shade: string }> = {
  lavender: { dress: '#ba68c8', shade: '#4a148c' },
  skyblue: { dress: '#4fc3f7', shade: '#01579b' },
  teal: { dress: '#26a69a', shade: '#004d40' },
  indigo: { dress: '#3949ab', shade: '#1a237e' }
}
const fairy = computed(() => FLIPPED_FAIRIES[props.color])
</script>

<template>
  <svg class="suit-art" viewBox="0 0 76 116" aria-hidden="true">
    <!-- Pink: raspberries -->
    <template v-if="color === 'red'">
      <g v-for="(p, i) in CORNERS" :key="i" :transform="`translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.s})`">
        <g class="suit-bob" :style="{ animationDelay: `${i * -0.5}s` }">
          <circle v-for="(d, j) in DRUPELETS" :key="j" :cx="d[0]" :cy="d[1]" r="1.35" fill="#e91e63" stroke="#ad1457" stroke-width="0.3" />
          <circle v-for="(d, j) in DRUPELETS" :key="`h${j}`" :cx="d[0] - 0.4" :cy="d[1] - 0.4" r="0.35" fill="#ffffff" fill-opacity="0.7" />
          <path d="M0 -4.4 L-2.6 -6 L-1 -4.2 L-3 -3.6 L0 -3.9 L3 -3.6 L1 -4.2 L2.6 -6 Z" fill="#43a047" stroke="#1b5e20" stroke-width="0.25" stroke-linejoin="round" />
          <line x1="0" y1="-4.4" x2="0.4" y2="-6.4" stroke="#2e7d32" stroke-width="0.5" stroke-linecap="round" />
        </g>
      </g>
    </template>

    <!-- Green: leaves -->
    <template v-else-if="color === 'green'">
      <g v-for="(p, i) in CORNERS" :key="i" :transform="`translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.s})`">
        <g class="suit-sway" :style="{ animationDelay: `${i * -0.6}s` }">
          <path d="M0 6 Q0.5 1 0 -1" stroke="#33691e" stroke-width="0.6" fill="none" stroke-linecap="round" />
          <g transform="rotate(-35)">
            <path d="M0 0 Q4 -4 0 -10 Q-4 -4 0 0 Z" fill="#c5e1a5" stroke="#1b5e20" stroke-width="0.5" />
            <path d="M0 -0.5 L0 -8.5 M0 -3 L1.6 -4.6 M0 -3 L-1.6 -4.6 M0 -5.6 L1.3 -7 M0 -5.6 L-1.3 -7" stroke="#558b2f" stroke-width="0.35" fill="none" stroke-linecap="round" />
          </g>
          <g transform="rotate(40)">
            <path d="M0 0 Q3.4 -3.4 0 -8.4 Q-3.4 -3.4 0 0 Z" fill="#81c784" stroke="#1b5e20" stroke-width="0.5" />
            <path d="M0 -0.5 L0 -7 M0 -2.6 L1.3 -4 M0 -2.6 L-1.3 -4 M0 -4.8 L1 -6 M0 -4.8 L-1 -6" stroke="#2e7d32" stroke-width="0.35" fill="none" stroke-linecap="round" />
          </g>
        </g>
      </g>
    </template>

    <!-- Blue: blueberries -->
    <template v-else-if="color === 'blue'">
      <g v-for="(p, i) in CORNERS" :key="i" :transform="`translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.s})`">
        <g class="suit-bob" :style="{ animationDelay: `${i * -0.5}s` }">
          <path d="M0.4 -6.2 Q4 -9.5 7 -7 Q4 -5 0.4 -6.2 Z" fill="#66bb6a" stroke="#1b5e20" stroke-width="0.35" />
          <g v-for="(b, j) in BLUEBERRY_CLUSTER" :key="j">
            <circle :cx="b.x" :cy="b.y" :r="b.r" fill="#283593" stroke="#c5cae9" stroke-width="0.4" />
            <circle :cx="b.x - b.r * 0.35" :cy="b.y - b.r * 0.35" :r="b.r * 0.45" fill="#9fa8da" fill-opacity="0.45" />
            <path
              :d="`M${b.x} ${b.y - 0.9} L${b.x + 0.3} ${b.y - 0.3} L${b.x + 0.9} ${b.y - 0.3} L${b.x + 0.4} ${b.y + 0.15} L${b.x + 0.6} ${b.y + 0.8} L${b.x} ${b.y + 0.4} L${b.x - 0.6} ${b.y + 0.8} L${b.x - 0.4} ${b.y + 0.15} L${b.x - 0.9} ${b.y - 0.3} L${b.x - 0.3} ${b.y - 0.3} Z`"
              fill="#0d1442"
            />
          </g>
        </g>
      </g>
    </template>

    <!-- Flipped side: fairies of the card's own color -->
    <template v-else-if="fairy">
      <g transform="translate(15 24)">
        <circle r="11" fill="#ffffff" fill-opacity="0.35" />
        <GamesDosFairy :dress="fairy.dress" :shade="fairy.shade" face="smile" />
      </g>
      <g transform="translate(61 94) scale(-1 1)">
        <circle r="11" fill="#ffffff" fill-opacity="0.35" />
        <GamesDosFairy :dress="fairy.dress" :shade="fairy.shade" face="tongue" :delay="-0.9" />
      </g>
      <g fill="#fffde7" class="half-wand-star">
        <path d="M60 16 L60.7 18 L62.7 18.7 L60.7 19.4 L60 21.4 L59.3 19.4 L57.3 18.7 L59.3 18 Z" />
        <path d="M14 96 L14.6 97.6 L16.2 98.2 L14.6 98.8 L14 100.4 L13.4 98.8 L11.8 98.2 L13.4 97.6 Z" />
      </g>
    </template>
  </svg>
</template>
