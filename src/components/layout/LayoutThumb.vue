<script setup lang="ts">
import type { LayoutVariant } from '@/lib/layout-variants'

/** Çerçeve seçeneğinin küçük çizimi; renkleri etkin temadan gelir. */
defineProps<{ variant: LayoutVariant }>()
</script>

<template>
  <span
    aria-hidden="true"
    class="flex aspect-8/5 w-full overflow-hidden rounded-md border"
    :class="variant === 'floating' ? 'bg-shell' : 'bg-background'"
  >
    <span
      class="flex w-1/4 shrink-0 flex-col gap-[8%] p-[4%]"
      :class="{
        'bg-sidebar border-r': variant === 'classic',
        'dark sidebar-dark bg-sidebar': variant === 'dark',
      }"
    >
      <span class="bg-primary h-[14%] w-1/2 rounded-[2px]" />
      <span v-for="line in 3" :key="line" class="bg-muted-foreground/35 h-[7%] rounded-full" />
    </span>
    <span class="flex min-w-0 flex-1 flex-col">
      <span class="h-1/5 shrink-0" :class="variant !== 'floating' && 'bg-card border-b'" />
      <span
        class="flex flex-1 gap-[6%] p-[6%]"
        :class="variant === 'floating' && 'bg-background mb-[4%] rounded-l-md border border-r-0'"
      >
        <span v-for="card in 2" :key="card" class="bg-card h-3/5 flex-1 rounded-[3px] border" />
      </span>
    </span>
  </span>
</template>
