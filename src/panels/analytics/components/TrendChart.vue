<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { formatBucket, formatNumber } from '@/lib/format'
import type { Session } from '../sessions'
import { useAnalyticsStore } from '../store'
import { useTrend } from './useTrend'

/** Seçili dönem ile önceki dönemi üst üste çizen çizgi grafik */
const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    /** Seçili dönemin lejanttaki adı */
    label: string
    measure: (sessions: Session[]) => number
    format?: (value: number) => string
    height?: string
  }>(),
  { subtitle: undefined, format: formatNumber, height: 'h-72' },
)
const { t, locale } = useI18n()
const { colors } = useChartTheme()
const store = useAnalyticsStore()
const { buckets, current, previous } = useTrend((sessions) => props.measure(sessions))

const data = computed<ChartData>(() => {
  const line = { tension: 0.35, pointRadius: 0, pointHoverRadius: 4, borderWidth: 2 }
  return {
    labels: buckets.value.map((bucket) => formatBucket(bucket, store.granularity, locale.value)),
    datasets: [
      {
        ...line,
        label: props.label,
        data: current.value,
        borderColor: colors.value.series1,
        backgroundColor: colors.value.series1,
      },
      ...(previous.value
        ? [
            {
              ...line,
              label: t('analytics.previousPeriod'),
              data: previous.value.slice(0, buckets.value.length),
              borderColor: colors.value.muted,
              backgroundColor: colors.value.muted,
              borderDash: [5, 4],
            },
          ]
        : []),
    ],
  }
})
const config = computed(() => ({
  legend: true,
  formatValue: props.format,
  formatTick: props.format,
}))
</script>

<template>
  <ChartCard
    :title="title"
    :subtitle="subtitle"
    type="line"
    :height="height"
    :data="data"
    :config="config"
  >
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
  </ChartCard>
</template>
