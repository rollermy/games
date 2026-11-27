<template>
  <section>
    <p class="ledger-display mb-4 hidden sm:block text-xs uppercase tracking-[0.25em] text-(--ink-soft)">After brewing</p>
    <ol class="mt-1.5 sm:mt-0 grid grid-cols-6 gap-1 sm:gap-3">
      <li
        v-for="step in quacksEvaluationSteps"
        :key="step.letter"
        :title="`${step.letter}. ${step.label}: ${step.description}`"
        class="ledger-label relative flex flex-col items-center px-0.5 pb-1 pt-2.5 sm:px-2 sm:pb-2.5 sm:pt-6"
      >
        <span class="ledger-seal ledger-display absolute left-1/2 top-0 flex size-4 sm:size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center text-[8px] sm:text-base">
          {{ step.letter }}
        </span>

        <div class="flex flex-1 flex-col items-center justify-center self-stretch">
          <UIcon v-if="step.icon" :name="step.icon" class="size-3.5 sm:size-6" :class="step.iconClass" />
          <ul v-if="step.options" class="mt-0.5 sm:mt-1.5 flex flex-col gap-px sm:gap-1 self-stretch">
            <li
              v-for="option in step.options"
              :key="option.label"
              class="flex items-center gap-0.5 sm:gap-1.5 text-[7px] sm:text-xs leading-tight text-(--ink)"
            >
              <span
                v-if="option.chip"
                class="size-2 sm:size-3.5 shrink-0 rounded-full ring-1 ring-(--ink-soft)"
                :style="{ backgroundColor: option.chip }"
              />
              <UIcon v-else-if="option.icon" :name="option.icon" class="size-2 sm:size-3.5 shrink-0" :class="option.iconClass" />
              <span v-if="option.short" class="sm:hidden">{{ option.short }}</span>
              <span :class="option.short ? 'hidden sm:inline' : ''">{{ option.label }}</span>
            </li>
          </ul>
        </div>

        <span class="ledger-display pt-1 sm:pt-2 text-center text-[8px] sm:text-sm leading-tight text-(--ink)">{{ step.label }}</span>
      </li>
    </ol>
  </section>
</template>
