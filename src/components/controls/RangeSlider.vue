<script setup lang="ts">
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from 'reka-ui'
import { formatNumber } from '@/lib/format'

/** Kaydırmalı değer: bir sayı verilirse tek uç, iki sayı verilirse aralık. */
const props = withDefaults(
  defineProps<{
    label: string
    min?: number
    max?: number
    step?: number
    format?: (value: number) => string
    disabled?: boolean
  }>(),
  { min: 0, max: 100, step: 1, format: formatNumber },
)
const model = defineModel<number[]>({ required: true })
const text = computed(() => model.value.map((value) => props.format(value)).join(' – '))

function thumbLabel(index: number) {
  if (model.value.length === 1) return props.label
  return `${props.label}: ${index ? 'max' : 'min'}`
}
</script>

<template>
  <div class="space-y-3" :class="disabled && 'opacity-50'">
    <div class="flex items-baseline justify-between gap-3 text-sm">
      <span class="font-medium">{{ label }}</span>
      <span class="text-muted-foreground tabular-nums">{{ text }}</span>
    </div>
    <SliderRoot
      v-model="model"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      class="relative flex h-5 w-full touch-none items-center select-none"
    >
      <SliderTrack class="bg-muted relative h-1.5 w-full grow overflow-hidden rounded-full">
        <SliderRange class="bg-primary absolute h-full" />
      </SliderTrack>
      <SliderThumb
        v-for="(value, index) in model"
        :key="index"
        :aria-label="thumbLabel(index)"
        :aria-valuetext="format(value)"
        class="border-primary bg-background focus-visible:ring-ring/50 block size-5 cursor-grab rounded-full border-2 shadow-sm outline-none focus-visible:ring-3 active:cursor-grabbing"
      />
    </SliderRoot>
  </div>
</template>
