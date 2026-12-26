<script setup lang="ts">
import { Clock, PackageCheck, PackagePlus, Truck } from 'lucide-vue-next'
import { formatShare } from '@/lib/format'
import type { CargoOverview } from './useCargoOverview'

const props = defineProps<{ overview: CargoOverview }>()
const { kpis } = props.overview
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      :label="$t('cargo.overview.kpi.accepted')"
      :value="kpis.accepted.value"
      :delta-pct="kpis.accepted.change"
      :delta-label="$t('cargo.overview.vsLastWeek')"
      :icon="PackagePlus"
      :trend="kpis.accepted.trend"
    />
    <StatCard
      :label="$t('cargo.overview.kpi.delivered')"
      :value="kpis.delivered.value"
      :delta-pct="kpis.delivered.change"
      :delta-label="$t('cargo.overview.vsLastWeek')"
      :icon="PackageCheck"
      :trend="kpis.delivered.trend"
    />
    <StatCard :label="$t('cargo.overview.kpi.open')" :value="kpis.open" :icon="Truck" />
    <StatCard
      :label="$t('cargo.overview.kpi.onTime')"
      :value="kpis.onTime"
      :format="formatShare"
      :icon="Clock"
    />
  </div>
</template>
