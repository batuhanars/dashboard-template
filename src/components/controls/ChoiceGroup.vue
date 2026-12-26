<script setup lang="ts" generic="T extends string">
import type { Component } from 'vue'
import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from 'reka-ui'

/**
 * Seçeneklerin hepsi görünür, biri seçilir. `cards` ile her seçenek kart olur; `#media` yuvası
 * kartın üstüne görsel koyar.
 */
defineProps<{
  items: readonly {
    value: T
    label: string
    description?: string
    icon?: Component
    disabled?: boolean
  }[]
  label: string
  cards?: boolean
  disabled?: boolean
  invalid?: boolean
}>()
const model = defineModel<T | null>({ required: true })
</script>

<template>
  <RadioGroupRoot
    v-model="model"
    :aria-label="label"
    :disabled="disabled"
    class="grid gap-3"
    :class="cards && 'grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))]'"
  >
    <label
      v-for="item in items"
      :key="item.value"
      class="flex cursor-pointer items-start gap-2.5 text-sm has-disabled:cursor-not-allowed has-disabled:opacity-50"
      :class="[
        cards &&
          'has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5 hover:bg-muted/40 rounded-lg border p-3.5 transition-colors',
        $slots.media && 'flex-wrap',
        cards && invalid && 'border-destructive',
      ]"
    >
      <span v-if="$slots.media" class="basis-full"><slot name="media" :item="item" /></span>
      <RadioGroupItem
        :value="item.value"
        :disabled="item.disabled"
        :aria-invalid="invalid || undefined"
        class="border-input dark:bg-input/30 data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border shadow-xs outline-none focus-visible:ring-3"
      >
        <RadioGroupIndicator class="bg-primary size-2 rounded-full" />
      </RadioGroupItem>
      <span class="min-w-0 flex-1">
        <span class="block font-medium">{{ item.label }}</span>
        <span v-if="item.description" class="text-muted-foreground mt-0.5 block text-xs">
          {{ item.description }}
        </span>
      </span>
      <component
        :is="item.icon"
        v-if="item.icon"
        class="text-muted-foreground size-4 shrink-0"
        aria-hidden="true"
      />
    </label>
  </RadioGroupRoot>
</template>
