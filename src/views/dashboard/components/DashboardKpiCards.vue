<script setup lang="ts">
import type { Component } from 'vue'
import { Wallet, Users, ShoppingCart, Percent } from 'lucide-vue-next'
import type { DashboardRange, DashboardSummary, KpiMetric } from '@/types/api'
import { kpiFormatters } from './kpiFormatters'

const props = defineProps<{ summary: DashboardSummary; range: DashboardRange; viewKey: string }>()

const icons: Record<KpiMetric['key'], Component> = {
  revenue: Wallet,
  users: Users,
  orders: ShoppingCart,
  conversion: Percent,
}

function trendOf(key: KpiMetric['key']): number[] {
  const series = props.summary.series.find((s) => s.key === key)
  return (series?.current ?? []).filter((v): v is number => v !== null)
}
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      v-for="metric in summary.metrics"
      :key="`${viewKey}-${metric.key}`"
      :label="$t(`dashboard.kpi.${metric.key}`)"
      :value="metric.value"
      :format="kpiFormatters[metric.key]"
      :delta-pct="metric.deltaPct"
      :delta-label="$t(`dashboard.compare.${range}`)"
      :icon="icons[metric.key]"
      :trend="trendOf(metric.key)"
    />
  </div>
</template>
