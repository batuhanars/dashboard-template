<script setup lang="ts">
import { ReceiptText, ShoppingCart, UserRound, Wallet } from 'lucide-vue-next'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { SalesOverview } from './useSalesOverview'

const props = defineProps<{ overview: SalesOverview }>()

const formatWhole = (value: number) => formatCurrency(Math.round(value))

const cards = computed(() => {
  const { totals, changes, salesSeries, orderSeries } = props.overview
  const basketSeries = salesSeries.value.map((sales, i) => sales / (orderSeries.value[i] || 1))
  return [
    { key: 'sales', icon: Wallet, format: formatWhole, trend: salesSeries.value },
    { key: 'orders', icon: ShoppingCart, format: formatNumber, trend: orderSeries.value },
    { key: 'basket', icon: ReceiptText, format: formatWhole, trend: basketSeries },
    { key: 'customers', icon: UserRound, format: formatNumber, trend: undefined },
  ].map((card) => {
    const key = card.key as keyof typeof totals.value
    return { ...card, value: totals.value[key], change: changes.value[key] }
  })
})
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      v-for="card in cards"
      :key="card.key"
      :label="$t(`ecommerce.overview.kpi.${card.key}`)"
      :value="card.value"
      :format="card.format"
      :delta-pct="card.change"
      :delta-label="$t('dashboard.compare.custom')"
      :icon="card.icon"
      :trend="card.trend"
    />
  </div>
</template>
