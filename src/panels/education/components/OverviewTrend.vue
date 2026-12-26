<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { formatBucket } from '@/lib/format'
import type { EducationOverview } from './useEducationOverview'

const props = defineProps<{ overview: EducationOverview }>()
const { t, locale } = useI18n()
const { colors } = useChartTheme()

const data = computed<ChartData>(() => {
  const { months, monthlyEnrolled, monthlyFinished } = props.overview
  const bar = { maxBarThickness: 18, borderRadius: 4 }
  return {
    labels: months.value.map((month) => formatBucket(month, 'month', locale.value)),
    datasets: [
      {
        ...bar,
        label: t('education.overview.enrolled'),
        data: monthlyEnrolled.value,
        backgroundColor: colors.value.series1,
      },
      {
        ...bar,
        label: t('education.overview.finished'),
        data: monthlyFinished.value,
        backgroundColor: colors.value.series3,
      },
    ],
  }
})
</script>

<template>
  <ChartCard
    :title="$t('education.overview.trend')"
    :subtitle="$t('education.overview.trendDesc')"
    type="bar"
    height="h-64"
    :data="data"
  />
</template>
