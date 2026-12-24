<script setup lang="ts">
import type { ChartData } from 'chart.js'
import type { TimeSeriesPoint } from '@/types/api'
import { formatBucket, formatCompact, formatCurrency } from '@/lib/format'

const props = defineProps<{ weeks: TimeSeriesPoint[] }>()

const { t, locale } = useI18n()
const { colors } = useChartTheme()

const chartData = computed<ChartData>(() => ({
  labels: props.weeks.map((week) => formatBucket(week.date, 'day', locale.value)),
  datasets: [
    {
      label: t('dashboard.kpi.revenue'),
      data: props.weeks.map((week) => week.value),
      backgroundColor: colors.value.series1,
      borderRadius: 4,
      maxBarThickness: 24,
    },
  ],
}))
</script>

<template>
  <ChartCard
    :title="$t('dashboard.chart.weeklyRevenue')"
    :subtitle="$t('dashboard.chart.weeklyRevenueDesc')"
    type="bar"
    :data="chartData"
    :config="{
      formatValue: formatCurrency,
      formatTick: (value) => formatCompact(value, locale),
    }"
  />
</template>
