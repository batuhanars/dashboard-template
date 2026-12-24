<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <section class="space-y-4">
    <div>
      <h2 class="text-base font-semibold">{{ title }}</h2>
      <p v-if="description" class="text-muted-foreground text-sm">{{ description }}</p>
    </div>
    <slot />
  </section>
</template>
