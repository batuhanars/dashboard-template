<script setup lang="ts">
import type { Component } from 'vue'

/** İkonlu bilgi satırları: iletişim ve kayıt ayrıntıları. */
defineProps<{
  items: readonly { key: string; icon: Component; label: string; text: string; href?: string }[]
}>()
</script>

<template>
  <dl class="space-y-3 text-sm">
    <div v-for="item in items" :key="item.key" class="flex items-start gap-3">
      <component
        :is="item.icon"
        class="text-muted-foreground mt-0.5 size-4 shrink-0"
        aria-hidden="true"
      />
      <div class="min-w-0">
        <dt class="text-muted-foreground text-xs">{{ item.label }}</dt>
        <dd class="break-words">
          <a v-if="item.href" :href="item.href" class="hover:text-primary hover:underline">
            {{ item.text }}
          </a>
          <template v-else>{{ item.text }}</template>
        </dd>
      </div>
    </div>
  </dl>
</template>
