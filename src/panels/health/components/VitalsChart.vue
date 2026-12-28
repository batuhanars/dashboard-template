<script setup lang="ts">
import type { ChartData, ChartOptions } from 'chart.js'
import { formatDayMonth } from '@/lib/format'
import type { Visit, Vitals } from '../visits'

const MAX_POINTS = 12
const METRICS = ['pressure', 'pulse', 'glucose'] as const
type Metric = (typeof METRICS)[number]

/** Çizilen ölçümler ve eksenin en dar hali; küçük oynamalar büyük görünmesin. */
const SERIES: Record<Metric, { keys: (keyof Vitals)[]; min: number; max: number }> = {
  pressure: { keys: ['systolic', 'diastolic'], min: 60, max: 160 },
  pulse: { keys: ['pulse'], min: 50, max: 110 },
  glucose: { keys: ['glucose'], min: 60, max: 160 },
}

const props = defineProps<{ visits: readonly Visit[] }>()
const { t } = useI18n()
const { colors, cartesianOptions } = useChartTheme()

const metric = ref<Metric>('pressure')
const items = computed(() => METRICS.map((value) => ({ value, label: t(`health.vital.${value}`) })))
/** Eskiden yeniye */
const points = computed(() =>
  props.visits
    .flatMap(({ day, vitals }) => (vitals ? [{ day, vitals }] : []))
    .slice(0, MAX_POINTS)
    .reverse(),
)

const data = computed<ChartData>(() => {
  const palette = [colors.value.series1, colors.value.series3]
  return {
    labels: points.value.map(({ day }) => formatDayMonth(day)),
    datasets: SERIES[metric.value].keys.map((key, i) => ({
      label: t(`health.vital.${key}`),
      data: points.value.map(({ vitals }) => vitals[key]),
      borderColor: palette[i],
      backgroundColor: palette[i],
      borderWidth: 2,
      pointRadius: 3,
      tension: 0.3,
    })),
  }
})
const options = computed(() => {
  const { min, max } = SERIES[metric.value]
  const { scales } = cartesianOptions()
  return {
    scales: {
      ...scales,
      y: { ...scales?.y, beginAtZero: false, suggestedMin: min, suggestedMax: max },
    },
  } as ChartOptions
})
</script>

<template>
  <ChartCard
    v-if="points.length > 1"
    :key="metric"
    :title="$t('health.vital.title')"
    :subtitle="$t('health.vital.desc', { count: points.length })"
    type="line"
    height="h-60"
    :data="data"
    :options="options"
  >
    <template #actions>
      <SegmentedControl v-model="metric" :items="items" :label="$t('health.vital.title')" />
    </template>
  </ChartCard>
</template>
