<script setup lang="ts">
import '@/lib/chart-register'
import { Doughnut } from 'vue-chartjs'
import type { Component } from 'vue'
import type { ChartData, ChartOptions } from 'chart.js'
import { formatShare } from '@/lib/format'

export interface DonutSegment {
  label: string
  value: number
  color: string
  icon?: Component
}

const props = defineProps<{
  title: string
  subtitle?: string
  segments: DonutSegment[]
  totalLabel: string
}>()

const { theme, colors, animation, tooltip } = useChartTheme()

const total = computed(() => props.segments.reduce((sum, segment) => sum + segment.value, 0))

function share(value: number): number {
  return total.value > 0 ? Math.round((value / total.value) * 100) : 0
}

const data = computed<ChartData<'doughnut'>>(() => ({
  labels: props.segments.map((segment) => segment.label),
  datasets: [
    {
      data: props.segments.map((segment) => segment.value),
      backgroundColor: props.segments.map((segment) => segment.color),
      borderColor: colors.value.surface,
      borderWidth: 2,
      hoverOffset: 4,
    },
  ],
}))

const options = computed(
  () =>
    ({
      cutout: '74%',
      responsive: true,
      maintainAspectRatio: false,
      animation: animation.value,
      plugins: { legend: { display: false }, tooltip: tooltip.value },
    }) as ChartOptions<'doughnut'>,
)
</script>

<template>
  <PanelCard :title="title" :subtitle="subtitle" content-class="flex items-center">
    <div class="flex w-full flex-wrap items-center justify-center gap-x-8 gap-y-4">
      <div class="relative size-40 shrink-0">
        <Doughnut
          :key="theme"
          :aria-label="title"
          class="relative z-10"
          :data="data"
          :options="options"
        />
        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <span class="text-xl font-bold tracking-tight"><AnimatedNumber :value="total" /></span>
          <span class="text-muted-foreground text-xs">{{ totalLabel }}</span>
        </div>
      </div>

      <ul class="min-w-40 flex-1 space-y-3">
        <li
          v-for="segment in segments"
          :key="segment.label"
          class="flex items-center gap-2 text-sm"
        >
          <component
            :is="segment.icon"
            v-if="segment.icon"
            class="size-4 shrink-0"
            :style="{ color: segment.color }"
          />
          <span
            v-else
            class="size-2.5 shrink-0 rounded-full"
            :style="{ backgroundColor: segment.color }"
          />
          <span class="text-muted-foreground flex-1 truncate">{{ segment.label }}</span>
          <span class="font-semibold tabular-nums"><AnimatedNumber :value="segment.value" /></span>
          <span class="text-muted-foreground w-9 text-right text-xs tabular-nums">
            {{ formatShare(share(segment.value)) }}
          </span>
        </li>
      </ul>
    </div>
  </PanelCard>
</template>
