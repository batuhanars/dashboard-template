<script setup lang="ts">
/** Örneğin üstünde hangi durum olduğunu yazar. */
defineProps<{ label: string }>()
</script>

<template>
  <div class="min-w-0 space-y-2">
    <p class="text-muted-foreground text-xs">{{ label }}</p>
    <slot />
  </div>
</template>
