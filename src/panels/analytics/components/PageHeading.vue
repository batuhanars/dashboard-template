<script setup lang="ts">
import AnalyticsFilters from './AnalyticsFilters.vue'

defineProps<{ title: string; subtitle: string }>()
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ title }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ subtitle }}</p>
    </div>
    <AnalyticsFilters />
  </div>
</template>
