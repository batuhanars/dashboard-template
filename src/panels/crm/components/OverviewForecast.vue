<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { formatBucket, formatCompact, formatCurrency } from '@/lib/format'
import type { CrmOverview } from './useCrmOverview'

const props = defineProps<{ overview: CrmOverview }>()
const { t, locale } = useI18n()
const { colors } = useChartTheme()

const data = computed<ChartData>(() => {
  const { months, monthlyWon, forecast } = props.overview
  const { series1, muted } = colors.value
  const bar = { maxBarThickness: 36, borderRadius: 4 }
  return {
    labels: months.value.map((month) => formatBucket(month, 'month', locale.value)),
    datasets: [
      {
        ...bar,
        label: t('crm.overview.wonSeries'),
        data: monthlyWon.value,
        backgroundColor: series1,
      },
      {
        ...bar,
        label: t('crm.overview.expectedSeries'),
        data: forecast.value,
        backgroundColor: muted,
      },
    ],
  }
})
const config = computed(() => ({
  legend: true,
  stacked: true,
  formatValue: (value: number) => formatCurrency(Math.round(value)),
  formatTick: (value: number) => formatCompact(value, locale.value),
}))
</script>

<template>
  <ChartCard
    :title="$t('crm.overview.forecast')"
    :subtitle="$t('crm.overview.forecastDesc')"
    type="bar"
    height="h-64"
    :data="data"
    :config="config"
  />
</template>
