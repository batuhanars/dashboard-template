<script setup lang="ts">
import type { Component } from 'vue'
import { ArrowUpRight, ArrowDownRight } from 'lucide-vue-next'
import { formatChange } from '@/lib/format'

defineProps<{
  label: string
  /** Sayı verilirse 0'dan sayarak gelir; metin olduğu gibi yazılır. */
  value: number | string
  format?: (value: number) => string
  deltaPct?: number
  deltaLabel?: string
  /** Bekleme süresi gibi azalması iyi olan değerler: düşüş yeşil, artış kırmızı yazılır. */
  lowerIsBetter?: boolean
  icon?: Component
  trend?: number[]
}>()
</script>

<template>
  <div class="bg-card text-card-foreground flex flex-col rounded-xl border p-5 shadow-xs">
    <div class="flex items-center justify-between gap-3">
      <p class="text-muted-foreground truncate text-sm font-medium">{{ label }}</p>
      <span
        v-if="icon"
        class="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg"
      >
        <component :is="icon" class="size-4" />
      </span>
    </div>

    <p class="mt-2 text-2xl font-bold tracking-tight tabular-nums">
      <AnimatedNumber v-if="typeof value === 'number'" :value="value" :format="format" />
      <template v-else>{{ value }}</template>
    </p>

    <p v-if="deltaPct !== undefined" class="mt-1.5 flex items-center gap-1.5 text-xs">
      <span
        class="inline-flex shrink-0 items-center gap-0.5 font-semibold tabular-nums"
        :class="
          (lowerIsBetter ? deltaPct <= 0 : deltaPct >= 0) ? 'text-success' : 'text-destructive'
        "
      >
        <ArrowUpRight v-if="deltaPct >= 0" class="size-3.5" />
        <ArrowDownRight v-else class="size-3.5" />
        {{ formatChange(deltaPct) }}
      </span>
      <span v-if="deltaLabel" class="text-muted-foreground truncate">{{ deltaLabel }}</span>
    </p>

    <div v-if="trend" class="mt-3 h-8">
      <SparkLine :points="trend" />
    </div>
  </div>
</template>
