<script setup lang="ts">
import { Building2, Coins, Handshake, Plus, Users } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import ListingSheet from './components/ListingSheet.vue'
import OverviewCommission from './components/OverviewCommission.vue'
import OverviewStale from './components/OverviewStale.vue'
import OverviewToday from './components/OverviewToday.vue'
import { useRealEstateOverview } from './components/useRealEstateOverview'
import { kindIcon } from './listings'

const { t } = useI18n()
const { colors } = useChartTheme()
const overview = useRealEstateOverview()
const { kpis, portfolio, topAgents } = overview
const creating = ref(false)

const segments = computed(() => {
  const { series1, series2, series3, series4 } = colors.value
  const kindColor = { apartment: series1, villa: series2, office: series3, land: series4 }
  return portfolio.value.map(({ kind, count }) => ({
    label: t(`realestate.kind.${kind}`),
    value: count,
    color: kindColor[kind],
    icon: kindIcon[kind],
  }))
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('realestate.overview.title') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('realestate.overview.subtitle') }}</p>
      </div>
      <Button @click="creating = true"><Plus />{{ $t('realestate.listing.new') }}</Button>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        :label="$t('realestate.overview.kpi.commission')"
        :value="kpis.commission.value"
        :format="(value: number) => formatCurrency(Math.round(value))"
        :delta-pct="kpis.commission.change"
        :delta-label="$t('realestate.overview.vsLastMonth')"
        :icon="Coins"
      />
      <StatCard
        :label="$t('realestate.overview.kpi.deals')"
        :value="kpis.deals.value"
        :delta-pct="kpis.deals.change"
        :delta-label="$t('realestate.overview.vsLastMonth')"
        :icon="Handshake"
      />
      <StatCard
        :label="$t('realestate.overview.kpi.active')"
        :value="kpis.active"
        :icon="Building2"
      />
      <StatCard
        :label="$t('realestate.overview.kpi.requests')"
        :value="kpis.requests"
        :icon="Users"
      />
    </div>
    <div class="grid gap-5 xl:grid-cols-3">
      <OverviewCommission class="xl:col-span-2" :overview="overview" />
      <DonutCard
        :title="$t('realestate.overview.portfolio')"
        :subtitle="$t('realestate.overview.portfolioDesc')"
        :segments="segments"
        :total-label="$t('realestate.overview.listings')"
      />
    </div>
    <div class="grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-3">
      <OverviewToday :overview="overview" />
      <OverviewStale :overview="overview" />
      <RankedList
        :title="$t('realestate.overview.agents')"
        :subtitle="$t('realestate.overview.agentsDesc')"
        :items="topAgents"
        :format="formatCurrency"
      />
    </div>
    <ListingSheet v-model:open="creating" />
  </div>
</template>
