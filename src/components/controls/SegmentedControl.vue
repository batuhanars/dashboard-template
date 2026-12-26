<script setup lang="ts" generic="T extends string">
import type { Component } from 'vue'
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'

/** Az sayıda seçenekten biri; hep biri seçilidir. Sayfa içeriğini değiştiren sekme için FolderTabs. */
defineProps<{
  items: readonly { value: T; label: string; icon?: Component; disabled?: boolean }[]
  label: string
  disabled?: boolean
}>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <RadioGroupRoot
    v-model="model"
    :aria-label="label"
    :disabled="disabled"
    orientation="horizontal"
    class="bg-muted text-muted-foreground inline-flex w-fit max-w-full rounded-lg p-0.75"
    :class="disabled && 'opacity-50'"
  >
    <RadioGroupItem
      v-for="item in items"
      :key="item.value"
      :value="item.value"
      :disabled="item.disabled"
      class="data-[state=checked]:bg-background data-[state=checked]:text-foreground dark:data-[state=checked]:border-input dark:data-[state=checked]:bg-input/30 hover:text-foreground focus-visible:ring-ring/50 inline-flex h-7.5 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50 data-[state=checked]:shadow-sm"
    >
      <component :is="item.icon" v-if="item.icon" class="size-4 shrink-0" aria-hidden="true" />
      {{ item.label }}
    </RadioGroupItem>
  </RadioGroupRoot>
</template>
