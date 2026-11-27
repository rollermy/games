<script setup lang="ts">
import { QUACKS_MAX_NAME_LENGTH, QUACKS_MAX_POINTS_PER_CHANGE, type QuacksColor, type QuacksPlayer } from '../../../../server/game/quacks/types'

const props = defineProps<{
  player: QuacksPlayer
  delta?: number
  takenColors: QuacksColor[]
  disabled: boolean
}>()

const emit = defineEmits<{
  addPoints: [delta: number]
  update: [name: string, color: QuacksColor]
  remove: []
}>()

const color = computed(() => quacksColorStyles[props.player.color])

const customPoints = ref<string | number>('')
const customValue = computed(() => {
  const n = Number(customPoints.value)
  return customPoints.value !== '' && Number.isInteger(n) && n !== 0 && Math.abs(n) <= QUACKS_MAX_POINTS_PER_CHANGE ? n : null
})

function submitCustom() {
  if (customValue.value === null) return
  emit('addPoints', customValue.value)
  customPoints.value = ''
}

const editing = ref(false)
const editName = ref('')
const editColor = ref<QuacksColor | null>(null)
const confirmRemove = ref(false)
let confirmTimer: ReturnType<typeof setTimeout> | null = null

function startEdit() {
  editName.value = props.player.name
  editColor.value = props.player.color
  confirmRemove.value = false
  editing.value = true
}

function saveEdit() {
  const name = editName.value.trim()
  if (!name || !editColor.value) return
  if (name !== props.player.name || editColor.value !== props.player.color) {
    emit('update', name, editColor.value)
  }
  editing.value = false
}

function removeClicked() {
  if (confirmRemove.value) {
    emit('remove')
    return
  }
  confirmRemove.value = true
  if (confirmTimer) clearTimeout(confirmTimer)
  confirmTimer = setTimeout(() => { confirmRemove.value = false }, 4000)
}

onUnmounted(() => { if (confirmTimer) clearTimeout(confirmTimer) })
</script>

<template>
  <article class="ledger-paper relative rounded-[3px] shadow-[0_8px_20px_rgba(0,0,0,0.45)]">
    <form v-if="editing" class="space-y-4 p-4" @submit.prevent="saveEdit">
      <label class="block">
        <span class="ledger-display text-xs uppercase tracking-[0.2em] text-(--ink-soft)">Name</span>
        <input
          v-model="editName"
          :maxlength="QUACKS_MAX_NAME_LENGTH"
          class="ledger-input ledger-display mt-1 block w-full max-w-sm px-0.5 py-1 text-lg"
          autofocus
        >
      </label>
      <div>
        <span class="ledger-display text-xs uppercase tracking-[0.2em] text-(--ink-soft)">Color</span>
        <GamesQuacksColorPicker v-model="editColor" :taken="takenColors" class="mt-2" />
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          class="ledger-display rounded-[3px] bg-(--rubric) px-4 py-1.5 text-[#fbeee0] shadow-sm hover:bg-(--rubric-dark) disabled:opacity-40"
          :disabled="disabled || !editName.trim()"
        >
          Save
        </button>
        <button type="button" class="ledger-display text-(--ink-soft) hover:text-(--ink)" @click="editing = false">Cancel</button>
        <button
          type="button"
          class="ledger-display ml-auto inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 disabled:opacity-40"
          :class="confirmRemove ? 'bg-(--rubric) text-[#fbeee0]' : 'text-(--rubric) hover:bg-(--rubric)/10'"
          :disabled="disabled"
          @click="removeClicked"
        >
          <UIcon name="i-lucide-trash-2" class="size-4" />
          {{ confirmRemove ? 'Click again to remove' : 'Remove player' }}
        </button>
      </div>
    </form>

    <div v-else class="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
      <div class="flex min-w-0 flex-1 items-center gap-2.5">
        <GamesQuacksDrop class="size-4" :color="color.hex" />
        <span class="ledger-display truncate text-xl leading-none">{{ player.name }}</span>
        <button
          type="button"
          class="shrink-0 rounded p-1 text-(--ink-soft) hover:text-(--ink)"
          :aria-label="`Edit ${player.name}`"
          @click="startEdit"
        >
          <UIcon name="i-lucide-pencil" class="size-3.5" />
        </button>
        <Transition
          enter-from-class="opacity-0 translate-y-1"
          enter-active-class="transition duration-200"
          leave-to-class="opacity-0 -translate-y-1"
          leave-active-class="transition duration-500"
        >
          <span
            v-if="delta"
            :key="delta"
            class="ledger-display text-lg font-bold italic tabular-nums whitespace-nowrap"
            :class="delta > 0 ? 'text-[#2f6b3a]' : 'text-(--rubric)'"
          >
            {{ delta > 0 ? `+${delta}` : `−${Math.abs(delta)}` }}
          </span>
        </Transition>
      </div>

      <form class="flex items-end gap-2.5" @submit.prevent="submitCustom">
        <input
          v-model="customPoints"
          type="number"
          inputmode="numeric"
          placeholder="points"
          class="ledger-input ledger-display w-20 px-1 py-0.5 text-right text-lg tabular-nums"
          :aria-label="`Points to add for ${player.name}`"
        >
        <button
          type="submit"
          class="ledger-display rounded-[3px] bg-(--rubric) px-3.5 py-1 text-[#fbeee0] shadow-sm hover:bg-(--rubric-dark) disabled:opacity-35"
          :disabled="disabled || customValue === null"
        >
          {{ customValue !== null && customValue < 0 ? 'Subtract' : 'Add' }}
        </button>
      </form>
    </div>
  </article>
</template>
