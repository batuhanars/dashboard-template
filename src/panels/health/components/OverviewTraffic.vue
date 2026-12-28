<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { formatDayMonth } from '@/lib/format'
import { branchColor } from '../clinic'
import type { HealthOverview } from './useHealthOverview'

const props = defineProps<{ overview: HealthOverview }>()
const { t } = useI18n()
const { colors } = useChartTheme()

const data = computed<ChartData>(() => {
  const { days, series } = props.overview.traffic.value
  return {
    labels: days.map(formatDayMonth),
    datasets: series.map(({ branch, counts }) => ({
      label: t(`health.branch.${branch}`),
      data: counts,
      backgroundColor: colors.value[`series${branchColor[branch]}`],
      maxBarThickness: 28,
    })),
  }
})
</script>

<template>
  <ChartCard
    :title="$t('health.overview.traffic')"
    :subtitle="$t('health.overview.trafficDesc')"
    type="bar"
    height="h-72"
    :data="data"
    :config="{ stacked: true }"
  />
</template>
