<script setup lang="ts">
import type { ChartData } from 'chart.js'
import type { RestaurantOverview } from './useRestaurantOverview'

const props = defineProps<{ overview: RestaurantOverview }>()
const { t } = useI18n()
const { colors } = useChartTheme()

const data = computed<ChartData>(() => {
  const hours = props.overview.hourly.value
  const bar = { maxBarThickness: 20, borderRadius: 4 }
  return {
    labels: hours.map(({ hour }) => `${hour}:00`),
    datasets: [
      {
        ...bar,
        label: t('restaurant.overview.today'),
        data: hours.map(({ today }) => today),
        backgroundColor: colors.value.series1,
      },
      {
        ...bar,
        label: t('restaurant.overview.usual'),
        data: hours.map(({ usual }) => usual),
        backgroundColor: colors.value.muted,
      },
    ],
  }
})
</script>

<template>
  <ChartCard
    :title="$t('restaurant.overview.hours')"
    :subtitle="$t('restaurant.overview.hoursDesc')"
    type="bar"
    height="h-64"
    :data="data"
  />
</template>
