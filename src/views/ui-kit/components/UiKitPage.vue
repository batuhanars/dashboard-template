<script setup lang="ts">
defineProps<{ title: string; description: string }>()
</script>

<template>
  <div class="space-y-8">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-foreground text-xl font-bold tracking-tight">{{ title }}</h1>
        <p class="text-muted-foreground mt-0.5 max-w-2xl text-sm">{{ description }}</p>
      </div>
      <slot name="actions" />
    </div>
    <slot />
  </div>
</template>
