import type { QuacksColor } from '../../server/game/quacks/types'

export const quacksColorStyles: Record<QuacksColor, { label: string; hex: string; ink: string }> = {
  red: { label: 'Red', hex: '#ef4444', ink: '#ffffff' },
  blue: { label: 'Blue', hex: '#3b82f6', ink: '#ffffff' },
  green: { label: 'Green', hex: '#22c55e', ink: '#052e16' },
  yellow: { label: 'Yellow', hex: '#facc15', ink: '#422006' },
  purple: { label: 'Purple', hex: '#a855f7', ink: '#ffffff' },
  orange: { label: 'Orange', hex: '#f97316', ink: '#ffffff' }
}

/** Spaces on one lap of the scoring track; scores past the end continue from space 1 on the next lap. */
export const QUACKS_TRACK_SPACES = 50

/** Rats on the scoring track: each number N is a rat whose tail hangs between space N and space N + 1. */
export const QUACKS_RAT_TAIL_GAPS: readonly number[] = [
  1, 4, 7, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48
]

export interface QuacksEvaluationOption {
  label: string
  short?: string
  icon?: string
  iconClass?: string
  chip?: string
}

export const quacksEvaluationSteps: { letter: string; label: string; description: string; icon?: string; iconClass?: string; options?: QuacksEvaluationOption[] }[] = [
  {
    letter: 'A',
    label: 'Bonus die',
    icon: 'i-lucide-dice-5',
    iconClass: 'text-(--ink)',
    description: 'Whoever reached the highest scoring space without exploding rolls the bonus die. Tied players all roll.'
  },
  {
    letter: 'B',
    label: 'Chip actions',
    options: [
      { label: 'Black', chip: '#111111' },
      { label: 'Green', chip: '#22c55e' },
      { label: 'Purple', chip: '#a855f7' }
    ],
    description: 'Starting with the start player, resolve the black, green and purple chips in your pot. What each one does depends on the ingredient books in play.'
  },
  {
    letter: 'C',
    label: 'Rubies',
    icon: 'i-lucide-gem',
    iconClass: 'text-(--rubric)',
    description: 'If your scoring space shows a ruby, take one, even if your pot exploded. Exploded pots then choose D or E, not both.'
  },
  {
    letter: 'D',
    label: 'Points',
    icon: 'i-lucide-star',
    iconClass: 'text-(--gold)',
    description: 'Move your scoring marker ahead by the points on your scoring space.'
  },
  {
    letter: 'E',
    label: 'Buy chips',
    icon: 'i-lucide-coins',
    iconClass: 'text-(--gold)',
    description: 'Spend the coins on your scoring space on 1 or 2 chips of different colors. Leftover coins are lost.'
  },
  {
    letter: 'F',
    label: 'Spend rubies',
    icon: 'i-lucide-gem',
    iconClass: 'text-(--rubric)',
    options: [
      { label: 'Advance starter token', short: 'Advance', icon: 'i-lucide-droplet', iconClass: 'text-(--lapis)' },
      { label: 'Refill flask', short: 'Refill', icon: 'i-lucide-flask-conical', iconClass: 'text-(--lapis)' }
    ],
    description: 'Pay 2 rubies to advance your starter token 1 space, or 2 rubies to refill your flask. You can do this more than once.'
  }
]

export interface QuacksRoundBadge {
  label: string
  short?: string
  icon?: string
  iconClass?: string
  chip?: string
  chipText?: string
}

/** Special actions printed on the round track, keyed by round number. */
export const quacksRoundSpecials: Record<number, { text: string; badges: QuacksRoundBadge[] }> = {
  2: {
    text: 'Lay out the yellow ingredient book. Yellow chips can now be bought.',
    badges: [{ label: 'Yellow book', short: 'Yellow', chip: '#facc15' }]
  },
  3: {
    text: 'Lay out the purple ingredient book. Purple chips can now be bought.',
    badges: [{ label: 'Purple book', short: 'Purple', chip: '#a855f7' }]
  },
  6: {
    text: 'Everyone adds 1 white 1-chip to their bag.',
    badges: [{ label: 'Add to bag', short: 'Add', chip: '#f5f5f4', chipText: '1' }]
  },
  9: {
    text: 'Last round: everyone draws at the same time on “Stir!”. At the end, trade 5 coins or 2 rubies for 1 victory point, as often as you like.',
    badges: [
      { label: 'Draw together', short: 'Stir', icon: 'i-lucide-hand', iconClass: 'text-(--ink)' },
      { label: '5 coins = 1 pt', short: '5=1', icon: 'i-lucide-coins', iconClass: 'text-(--gold)' },
      { label: '2 rubies = 1 pt', short: '2=1', icon: 'i-lucide-gem', iconClass: 'text-(--rubric)' }
    ]
  }
}
