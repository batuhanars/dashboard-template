<script setup lang="ts">
import type { ChartData } from 'chart.js'
import dayjs from 'dayjs'
import { formatBucket, formatCompact, formatCurrency } from '@/lib/format'
import { bucketsOf } from '@/lib/period'
import type { CustomerSummary } from '../customers'
import { orderTotal } from '../orders'
import { seriesOf } from '../sales'

const MONTHS = 12
const props = defineProps<{ customer: CustomerSummary }>()
const { t, locale } = useI18n()
const { colors } = useChartTheme()

const buckets = bucketsOf(
  {
    start: dayjs()
      .subtract(MONTHS - 1, 'month')
      .startOf('month'),
    end: dayjs(),
  },
  'month',
)
const data = computed<ChartData>(() => ({
  labels: buckets.map((bucket) => formatBucket(bucket, 'month', locale.value, true)),
  datasets: [
    {
      label: t('ecommerce.customer.spent'),
      data: seriesOf(props.customer.orders, buckets, 'month', orderTotal),
      backgroundColor: colors.value.series1,
      borderRadius: 6,
      maxBarThickness: 32,
    },
  ],
}))
const config = computed(() => ({
  formatValue: (value: number) => formatCurrency(value),
  formatTick: (value: number) => formatCompact(value, locale.value),
}))
</script>

<template>
  <ChartCard
    :title="$t('ecommerce.customer.spending')"
    :subtitle="$t('ecommerce.customer.spendingDesc')"
    type="bar"
    :data="data"
    :config="config"
  />
</template>
