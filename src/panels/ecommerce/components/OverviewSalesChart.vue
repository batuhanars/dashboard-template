<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { formatBucket, formatCompact, formatCurrency } from '@/lib/format'
import type { SalesOverview } from './useSalesOverview'

const props = defineProps<{ overview: SalesOverview }>()
const { t, locale } = useI18n()
const { colors } = useChartTheme()

const data = computed<ChartData>(() => {
  const { buckets, granularity, salesSeries, previousSeries } = props.overview
  const { series1, muted } = colors.value
  const line = { borderWidth: 2, cubicInterpolationMode: 'monotone' as const, pointHoverRadius: 5 }
  const spansYears = buckets.value[0]?.slice(0, 4) !== buckets.value.at(-1)?.slice(0, 4)
  return {
    labels: buckets.value.map((bucket) =>
      formatBucket(bucket, granularity.value, locale.value, spansYears),
    ),
    datasets: [
      {
        ...line,
        label: t('dashboard.chart.currentPeriod'),
        data: salesSeries.value,
        borderColor: series1,
        backgroundColor: `${series1}1a`,
        pointBackgroundColor: series1,
        // Tek dilimde çizgi oluşmaz, nokta görünür
        pointRadius: buckets.value.length === 1 ? 5 : 0,
        fill: true,
      },
      ...(previousSeries.value
        ? [
            {
              ...line,
              label: t('dashboard.chart.previousPeriod'),
              data: previousSeries.value,
              borderColor: muted,
              backgroundColor: muted,
              borderWidth: 1.5,
              pointRadius: 0,
            },
          ]
        : []),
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
    :title="$t('ecommerce.overview.sales')"
    :subtitle="$t('ecommerce.overview.salesDesc')"
    type="line"
    height="h-72"
    :data="data"
    :config="config"
  />
</template>
