<script setup lang="ts">
import { Check } from 'lucide-vue-next'

/** `current` sıradaki adımdır; önündekiler tamamlanmış sayılır. Hepsi bittiyse adım sayısı verilir. */
defineProps<{ steps: readonly { key: string; label: string; hint?: string }[]; current: number }>()
</script>

<template>
  <ol class="flex flex-wrap gap-x-3 gap-y-4 sm:flex-nowrap">
    <li
      v-for="(step, i) in steps"
      :key="step.key"
      class="flex min-w-32 flex-1 flex-col gap-2"
      :aria-current="i === current ? 'step' : undefined"
    >
      <span
        class="h-1 rounded-full transition-colors duration-300"
        :class="i <= current ? 'bg-primary' : 'bg-muted'"
      />
      <span class="flex items-center gap-2 text-sm">
        <span
          class="flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors"
          :class="
            i < current
              ? 'bg-primary text-primary-foreground'
              : i === current
                ? 'bg-primary/10 text-primary'
                : 'bg-muted text-muted-foreground'
          "
        >
          <Check v-if="i < current" class="size-3.5" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span :class="i <= current ? 'font-medium' : 'text-muted-foreground'">
          {{ step.label }}
        </span>
      </span>
      <span v-if="step.hint" class="text-muted-foreground pl-8 text-xs">{{ step.hint }}</span>
    </li>
  </ol>
</template>
