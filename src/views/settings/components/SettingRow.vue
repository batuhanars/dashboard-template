<script setup lang="ts">
/** Solda ayarın adı ve açıklaması, sağda denetimi */
defineProps<{ title: string; description?: string; labelFor?: string }>()
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
    <div class="min-w-0 flex-1 basis-48">
      <component :is="labelFor ? 'label' : 'p'" :for="labelFor" class="text-sm font-medium">
        {{ title }}
        <slot name="badge" />
      </component>
      <p v-if="description" class="text-muted-foreground mt-0.5 text-sm">{{ description }}</p>
    </div>
    <slot />
  </div>
</template>
