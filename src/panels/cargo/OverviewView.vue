<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import NewShipmentSheet from './components/NewShipmentSheet.vue'
import OverviewKpis from './components/OverviewKpis.vue'
import OverviewLate from './components/OverviewLate.vue'
import OverviewTraffic from './components/OverviewTraffic.vue'
import { useCargoOverview } from './components/useCargoOverview'
import { SHIPMENT_STATUSES, statusIcon } from './shipments'

const { t } = useI18n()
const { colors } = useChartTheme()
const overview = useCargoOverview()
const { openByStatus, routes } = overview
const creating = ref(false)

const segments = computed(() => {
  const { series1, series2, series3, danger, muted } = colors.value
  const statusColors = {
    accepted: muted,
    inTransit: series1,
    atBranch: series3,
    outForDelivery: series2,
    undelivered: danger,
    delivered: muted,
    returned: muted,
  }
  // Renkler sırayla okunsun diye miktara göre değil, yolculuğun sırasıyla dizilir
  return SHIPMENT_STATUSES.flatMap((status) => {
    const count = openByStatus.value.find(({ id }) => id === status)?.value
    if (!count) return []
    return {
      label: t(`cargo.status.${status}`),
      value: count,
      color: statusColors[status],
      icon: statusIcon[status],
    }
  })
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('cargo.overview.title') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('cargo.overview.subtitle') }}</p>
      </div>
      <Button @click="creating = true"><Plus />{{ $t('cargo.shipment.new') }}</Button>
    </div>
    <OverviewKpis :overview="overview" />
    <div class="grid gap-5 xl:grid-cols-3">
      <OverviewTraffic class="xl:col-span-2" :overview="overview" />
      <DonutCard
        :title="$t('cargo.overview.where')"
        :subtitle="$t('cargo.overview.whereDesc')"
        :segments="segments"
        :total-label="$t('cargo.overview.shipments')"
      />
    </div>
    <div class="grid items-start gap-5 lg:grid-cols-2">
      <OverviewLate :overview="overview" />
      <RankedList
        :title="$t('cargo.overview.routes')"
        :subtitle="$t('cargo.overview.routesDesc')"
        :items="routes"
        :format="formatNumber"
      />
    </div>
    <NewShipmentSheet v-model:open="creating" />
  </div>
</template>
