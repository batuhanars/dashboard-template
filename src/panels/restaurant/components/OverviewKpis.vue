<script setup lang="ts">
import { Coins, ReceiptText, Timer, Wallet } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import type { RestaurantOverview } from './useRestaurantOverview'

const props = defineProps<{ overview: RestaurantOverview }>()
const { kpis } = props.overview
const { t } = useI18n()
const formatWhole = (value: number) => formatCurrency(Math.round(value))
const formatMinutes = (value: number) => t('restaurant.minutes', { count: Math.round(value) })
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      :label="$t('restaurant.overview.kpi.revenue')"
      :value="kpis.revenue.value"
      :format="formatWhole"
      :delta-pct="kpis.revenue.change"
      :delta-label="$t('restaurant.overview.vsLastWeek')"
      :icon="Coins"
      :trend="kpis.revenue.trend"
    />
    <StatCard
      :label="$t('restaurant.overview.kpi.orders')"
      :value="kpis.orders.value"
      :delta-pct="kpis.orders.change"
      :delta-label="$t('restaurant.overview.vsLastWeek')"
      :icon="ReceiptText"
      :trend="kpis.orders.trend"
    />
    <StatCard
      :label="$t('restaurant.overview.kpi.average')"
      :value="kpis.average"
      :format="formatWhole"
      :icon="Wallet"
    />
    <StatCard
      :label="$t('restaurant.overview.kpi.prep')"
      :value="kpis.prepMinutes"
      :format="formatMinutes"
      :icon="Timer"
    />
  </div>
</template>
