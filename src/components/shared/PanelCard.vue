<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
  title?: string
  subtitle?: string
  /** İçeriği kenarlara dayar (liste ve tablolar için). */
  flush?: boolean
  contentClass?: HTMLAttributes['class']
}>()
</script>

<template>
  <section class="bg-card text-card-foreground flex min-w-0 flex-col rounded-xl border shadow-xs">
    <header
      v-if="title || $slots.actions"
      class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-4 pb-3"
    >
      <div class="min-w-0">
        <h3 class="text-sm font-semibold">{{ title }}</h3>
        <p v-if="subtitle" class="text-muted-foreground mt-0.5 text-xs">{{ subtitle }}</p>
      </div>
      <slot name="actions" />
    </header>
    <div
      :class="
        cn(
          'min-w-0 flex-1',
          !props.flush && 'px-5 pb-5',
          !props.title && !props.flush && 'pt-5',
          props.contentClass,
        )
      "
    >
      <slot />
    </div>
  </section>
</template>
