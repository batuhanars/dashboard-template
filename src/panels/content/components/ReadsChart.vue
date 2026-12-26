<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { formatBucket, formatCompact, formatNumber } from '@/lib/format'
import type { ContentOverview } from './useContentOverview'

const props = defineProps<{ overview: ContentOverview }>()
const { t, locale } = useI18n()
const { colors } = useChartTheme()

const data = computed<ChartData>(() => {
  const line = { tension: 0.35, pointRadius: 0, pointHoverRadius: 4, borderWidth: 2 }
  const { days, current, previous } = props.overview
  return {
    labels: days.value.map((day) => formatBucket(day, 'day', locale.value)),
    datasets: [
      {
        ...line,
        label: t('content.overview.last30'),
        data: current.value,
        borderColor: colors.value.series1,
        backgroundColor: colors.value.series1,
      },
      {
        ...line,
        label: t('content.overview.previous30'),
        data: previous.value,
        borderColor: colors.value.muted,
        backgroundColor: colors.value.muted,
        borderDash: [5, 4],
      },
    ],
  }
})
const config = {
  legend: true,
  formatValue: formatNumber,
  formatTick: (value: number) => formatCompact(value, locale.value),
}
</script>

<template>
  <ChartCard
    :title="$t('content.overview.reads')"
    :subtitle="$t('content.overview.readsDesc')"
    type="line"
    height="h-64"
    :data="data"
    :config="config"
  />
</template>
