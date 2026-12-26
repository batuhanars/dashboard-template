<script setup lang="ts">
import type { Component } from 'vue'
import { Inbox } from 'lucide-vue-next'

withDefaults(defineProps<{ title: string; description?: string; icon?: Component }>(), {
  description: undefined,
  icon: () => Inbox,
})
</script>

<template>
  <div class="flex flex-col items-center px-6 py-10 text-center">
    <span
      class="bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-full"
    >
      <component :is="icon" class="size-5" />
    </span>
    <p class="mt-4 text-sm font-semibold">{{ title }}</p>
    <p v-if="description" class="text-muted-foreground mt-1 max-w-xs text-sm">{{ description }}</p>
    <div v-if="$slots.default" class="mt-4"><slot /></div>
  </div>
</template>
