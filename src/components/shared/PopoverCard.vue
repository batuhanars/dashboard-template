<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { POPOVER_CLASS } from '@/lib/calendar-styles'

/** Düğmenin yanında açılan küçük kart. Tek satırlık açıklama için `data-tip`. */
withDefaults(
  defineProps<{ title?: string; label?: string; align?: 'start' | 'center' | 'end' }>(),
  { title: undefined, label: undefined, align: 'center' },
)
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child><slot name="trigger" /></PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        :align="align"
        :side-offset="6"
        :collision-padding="8"
        :aria-label="label ?? title"
        :class="[POPOVER_CLASS, 'w-72 max-w-[calc(100vw-1rem)] p-4 text-sm outline-none']"
      >
        <p v-if="title" class="mb-1.5 font-semibold">{{ title }}</p>
        <slot :close="() => (open = false)" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
