<template>
  <section>
    <p class="mb-1 sm:mb-2 text-[9px] sm:text-xs font-semibold uppercase tracking-widest text-white/50">After brewing</p>
    <ol class="grid grid-cols-6 gap-1 sm:gap-2">
      <li
        v-for="step in quacksEvaluationSteps"
        :key="step.letter"
        :title="`${step.letter}. ${step.label}: ${step.description}`"
        class="flex flex-col items-center rounded-md sm:rounded-lg bg-white/5 px-0.5 py-1 sm:px-1.5 sm:py-2.5 ring-1 ring-white/10"
      >
        <span class="text-[9px] sm:text-xs font-bold leading-none text-amber-300">{{ step.letter }}</span>
        <UIcon v-if="step.icon" :name="step.icon" class="mt-1 sm:mt-1.5 size-3.5 sm:size-6" :class="step.iconClass" />

        <ul v-if="step.options" class="mt-1 sm:mt-1.5 flex flex-col gap-px sm:gap-1 self-stretch">
          <li
            v-for="option in step.options"
            :key="option.label"
            class="flex items-center gap-0.5 sm:gap-1.5 text-[7px] sm:text-[11px] leading-tight text-white/80"
          >
            <span
              v-if="option.chip"
              class="size-2 sm:size-3.5 shrink-0 rounded-full ring-1 ring-white/40"
              :style="{ backgroundColor: option.chip }"
            />
            <UIcon v-else-if="option.icon" :name="option.icon" class="size-2 sm:size-3.5 shrink-0" :class="option.iconClass" />
            <span v-if="option.short" class="sm:hidden">{{ option.short }}</span>
            <span :class="option.short ? 'hidden sm:inline' : ''">{{ option.label }}</span>
          </li>
        </ul>

        <span class="mt-auto pt-1 sm:pt-1.5 text-center text-[8px] sm:text-xs leading-tight text-white/70">{{ step.label }}</span>
      </li>
    </ol>
  </section>
</template>
