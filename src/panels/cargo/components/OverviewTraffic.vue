<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { formatDayMonth } from '@/lib/format'
import type { CargoOverview } from './useCargoOverview'

const props = defineProps<{ overview: CargoOverview }>()
const { t } = useI18n()
const { colors } = useChartTheme()

const data = computed<ChartData>(() => {
  const { days, accepted, delivered } = props.overview.traffic.value
  const bar = { maxBarThickness: 16, borderRadius: 4 }
  return {
    labels: days.map(formatDayMonth),
    datasets: [
      {
        ...bar,
        label: t('cargo.overview.accepted'),
        data: accepted,
        backgroundColor: colors.value.series1,
      },
      {
        ...bar,
        label: t('cargo.overview.delivered'),
        data: delivered,
        backgroundColor: colors.value.series3,
      },
    ],
  }
})
</script>

<template>
  <ChartCard
    :title="$t('cargo.overview.traffic')"
    :subtitle="$t('cargo.overview.trafficDesc')"
    type="bar"
    height="h-64"
    :data="data"
  />
</template>
