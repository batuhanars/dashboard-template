<script setup lang="ts">
import { ArrowDownToLine, ArrowUpFromLine, HandCoins, Wallet } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import type { FinanceOverview } from './useFinanceOverview'

const props = defineProps<{ overview: FinanceOverview }>()
const { kpis } = props.overview
const formatWhole = (value: number) => formatCurrency(Math.round(value))
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      :label="$t('finance.overview.kpi.balance')"
      :value="kpis.balance.value"
      :format="formatWhole"
      :delta-pct="kpis.balance.change"
      :delta-label="$t('finance.overview.vsMonthAgo')"
      :icon="Wallet"
      :trend="kpis.balance.trend"
    />
    <StatCard
      :label="$t('finance.overview.kpi.collected')"
      :value="kpis.collected.value"
      :format="formatWhole"
      :delta-pct="kpis.collected.change"
      :delta-label="$t('finance.overview.vs30')"
      :icon="ArrowDownToLine"
      :trend="kpis.collected.trend"
    />
    <StatCard
      :label="$t('finance.overview.kpi.receivable')"
      :value="kpis.receivable"
      :format="formatWhole"
      :icon="HandCoins"
    />
    <StatCard
      :label="$t('finance.overview.kpi.payable')"
      :value="kpis.payable"
      :format="formatWhole"
      :icon="ArrowUpFromLine"
    />
  </div>
</template>
