<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { formatBucket, formatCompact, formatCurrency } from '@/lib/format'
import type { RealEstateOverview } from './useRealEstateOverview'

const props = defineProps<{ overview: RealEstateOverview }>()
const { t, locale } = useI18n()
const { colors } = useChartTheme()

const data = computed<ChartData>(() => {
  const purposeColor = { sale: colors.value.series1, rent: colors.value.series3 }
  return {
    labels: props.overview.months.value.map((month) => formatBucket(month, 'month', locale.value)),
    datasets: props.overview.commissionBy.value.map(({ purpose, values }) => ({
      label: t(`realestate.purpose.${purpose}`),
      data: values,
      backgroundColor: purposeColor[purpose],
      maxBarThickness: 28,
      borderRadius: 4,
    })),
  }
})
const config = {
  stacked: true,
  legend: true,
  formatValue: formatCurrency,
  formatTick: (value: number) => formatCompact(value, locale.value),
}
</script>

<template>
  <ChartCard
    :title="$t('realestate.overview.commission')"
    :subtitle="$t('realestate.overview.commissionDesc')"
    type="bar"
    height="h-64"
    :data="data"
    :config="config"
  />
</template>
