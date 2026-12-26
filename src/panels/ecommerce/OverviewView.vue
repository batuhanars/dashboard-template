<script setup lang="ts">
import { formatNumber } from '@/lib/format'
import OverviewKpis from './components/OverviewKpis.vue'
import OverviewMap from './components/OverviewMap.vue'
import OverviewPending from './components/OverviewPending.vue'
import OverviewRecentOrders from './components/OverviewRecentOrders.vue'
import OverviewSalesChart from './components/OverviewSalesChart.vue'
import { useSalesOverview } from './components/useSalesOverview'

const overview = useSalesOverview()
const { range, viewKey, topProducts, soldItems } = overview
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('ecommerce.overview.title') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('ecommerce.overview.subtitle') }}</p>
      </div>
      <DateRangePicker v-model="range" align="end" class="bg-card w-full rounded-md sm:w-64" />
    </div>

    <OverviewKpis :key="viewKey" :overview="overview" />
    <div class="grid gap-5 xl:grid-cols-3">
      <OverviewSalesChart :key="viewKey" class="xl:col-span-2" :overview="overview" />
      <OverviewPending />
    </div>
    <OverviewMap :overview="overview" />
    <div class="grid gap-5 lg:grid-cols-2">
      <RankedList
        :title="$t('ecommerce.overview.topProducts')"
        :subtitle="$t('ecommerce.overview.soldItems', { count: formatNumber(soldItems) })"
        :items="topProducts"
        :format="(value) => $t('ecommerce.pieces', { count: formatNumber(value) })"
      />
      <OverviewRecentOrders />
    </div>
  </div>
</template>
