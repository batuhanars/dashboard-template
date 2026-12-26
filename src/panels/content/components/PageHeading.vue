<script setup lang="ts">
/** Sayfa başlığı ve sağındaki düğmeler. */
defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div class="min-w-0">
      <slot name="back" />
      <h1 class="text-xl font-bold tracking-tight">{{ title }}</h1>
      <p v-if="subtitle" class="text-muted-foreground mt-0.5 text-sm">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.default" class="flex flex-wrap items-center gap-2"><slot /></div>
  </div>
</template>
