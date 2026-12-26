<script setup lang="ts">
import '@/lib/chart-register'
import { Line, Bar, Doughnut } from 'vue-chartjs'
import type { ChartData, ChartOptions } from 'chart.js'
import type { CartesianConfig } from '@/composables/useChartTheme'

const props = defineProps<{
  title: string
  subtitle?: string
  type: 'line' | 'bar' | 'doughnut'
  data: ChartData
  /** Eksen, biçim ve lejant kısayolları (line/bar). */
  config?: CartesianConfig
  /** Üretilen seçeneklerin üst düzey alanlarını ezer. */
  options?: ChartOptions
  height?: string
}>()

const { theme, animation, tooltip, cartesianOptions } = useChartTheme()

const { locale } = useI18n()
// Eksen yazıları temaya ve dile göre yeniden çizilir
const chartKey = computed(() => `${props.type}-${theme.value}-${locale.value}`)

const mergedOptions = computed(() => {
  const base =
    props.type === 'doughnut'
      ? {
          responsive: true,
          maintainAspectRatio: false,
          animation: animation.value,
          plugins: { legend: { display: false }, tooltip: tooltip.value },
        }
      : cartesianOptions({ legend: props.data.datasets.length > 1, ...props.config })
  return { ...base, ...props.options }
})
</script>

<template>
  <PanelCard :title="title" :subtitle="subtitle">
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
    <div class="chart-frame" :class="height ?? 'h-56'">
      <!-- vue-chartjs her tip için ayrı generic bekler; ChartData birleşimi burada daraltılır -->
      <Line
        v-if="type === 'line'"
        :key="chartKey"
        :aria-label="title"
        :data="data as ChartData<'line'>"
        :options="mergedOptions as ChartOptions<'line'>"
      />
      <Bar
        v-else-if="type === 'bar'"
        :key="chartKey"
        :aria-label="title"
        :data="data as ChartData<'bar'>"
        :options="mergedOptions as ChartOptions<'bar'>"
      />
      <Doughnut
        v-else
        :key="chartKey"
        :aria-label="title"
        :data="data as ChartData<'doughnut'>"
        :options="mergedOptions as ChartOptions<'doughnut'>"
      />
    </div>
  </PanelCard>
</template>
