<script setup lang="ts">
// Flipped-side suit cards: two dancing fairies in the card's own color.
// The waffle suit gets two fairies made of a lighter waffle than the card.
// (The other normal-side suits carry their raspberry, leaf or blueberry theme in the card texture.)
const props = defineProps<{ color: string }>()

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
    <!-- Flipped side: fairies of the card's own color -->
    <template v-if="fairy">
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
    <!-- Waffle suit: light waffle fairies -->
    <template v-else-if="color === 'yellow'">
      <g class="waffle-fairies">
        <g transform="translate(18 25) scale(1.3)">
          <GamesDosWaffleFairy face="smile" />
        </g>
        <g transform="translate(58 95) scale(-1.3 1.3)">
          <GamesDosWaffleFairy face="tongue" :delay="-0.9" />
        </g>
      </g>
    </template>
  </svg>
</template>
