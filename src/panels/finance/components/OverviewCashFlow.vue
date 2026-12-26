<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { formatBucket, formatCompact, formatCurrency } from '@/lib/format'
import type { FinanceOverview } from './useFinanceOverview'

const props = defineProps<{ overview: FinanceOverview }>()
const { t, locale } = useI18n()
const { colors } = useChartTheme()

const data = computed<ChartData>(() => {
  const { months, monthlyIn, monthlyOut } = props.overview
  const bar = { maxBarThickness: 18, borderRadius: 4 }
  return {
    labels: months.value.map((month) => formatBucket(month, 'month', locale.value)),
    datasets: [
      {
        ...bar,
        label: t('finance.overview.incoming'),
        data: monthlyIn.value,
        backgroundColor: colors.value.series1,
      },
      {
        ...bar,
        label: t('finance.overview.outgoing'),
        data: monthlyOut.value,
        backgroundColor: colors.value.muted,
      },
    ],
  }
})
const config = computed(() => ({
  legend: true,
  formatValue: (value: number) => formatCurrency(Math.round(value)),
  formatTick: (value: number) => formatCompact(value, locale.value),
}))
</script>

<template>
  <ChartCard
    :title="$t('finance.overview.cashFlow')"
    :subtitle="$t('finance.overview.cashFlowDesc')"
    type="bar"
    height="h-64"
    :data="data"
    :config="config"
  />
</template>
