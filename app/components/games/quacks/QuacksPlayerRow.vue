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
  <article class="relative overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10">
    <div class="absolute inset-y-0 left-0 w-1.5" :style="{ backgroundColor: color.hex }" />

    <form v-if="editing" class="p-3 pl-5 space-y-4" @submit.prevent="saveEdit">
      <UFormField label="Name">
        <UInput v-model="editName" :maxlength="QUACKS_MAX_NAME_LENGTH" class="w-full max-w-sm" autofocus />
      </UFormField>
      <UFormField label="Color">
        <GamesQuacksColorPicker v-model="editColor" :taken="takenColors" />
      </UFormField>
      <div class="flex flex-wrap items-center gap-2">
        <UButton type="submit" :disabled="disabled || !editName.trim()">Save</UButton>
        <UButton color="neutral" variant="ghost" @click="editing = false">Cancel</UButton>
        <UButton
          class="ml-auto"
          color="error"
          :variant="confirmRemove ? 'solid' : 'soft'"
          icon="i-lucide-trash-2"
          :disabled="disabled"
          @click="removeClicked"
        >
          {{ confirmRemove ? 'Click again to remove' : 'Remove player' }}
        </UButton>
      </div>
    </form>

    <div v-else class="flex flex-wrap items-center gap-x-3 gap-y-2 p-3 pl-5">
      <div class="flex min-w-0 flex-1 items-center gap-1">
        <span class="truncate font-bold">{{ player.name }}</span>
        <UButton
          icon="i-lucide-pencil"
          size="xs"
          color="neutral"
          variant="ghost"
          :aria-label="`Edit ${player.name}`"
          @click="startEdit"
        />
        <Transition
          enter-from-class="opacity-0 translate-y-1"
          enter-active-class="transition duration-200"
          leave-to-class="opacity-0 -translate-y-1"
          leave-active-class="transition duration-500"
        >
          <span
            v-if="delta"
            :key="delta"
            class="rounded-full px-2 py-0.5 text-xs font-bold tabular-nums whitespace-nowrap"
            :class="delta > 0 ? 'bg-emerald-400 text-emerald-950' : 'bg-rose-400 text-rose-950'"
          >
            {{ delta > 0 ? `+${delta}` : `−${Math.abs(delta)}` }}
          </span>
        </Transition>
      </div>

      <form class="flex items-center gap-1.5" @submit.prevent="submitCustom">
        <UInput
          v-model="customPoints"
          type="number"
          inputmode="numeric"
          placeholder="Points"
          size="sm"
          class="w-20"
          :aria-label="`Points to add for ${player.name}`"
        />
        <UButton type="submit" size="sm" :disabled="disabled || customValue === null">
          {{ customValue !== null && customValue < 0 ? 'Subtract' : 'Add' }}
        </UButton>
      </form>
    </div>
  </article>
</template>
