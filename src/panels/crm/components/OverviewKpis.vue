<script setup lang="ts">
import { Layers, ReceiptText, Target, Trophy } from 'lucide-vue-next'
import { formatCurrency, formatShare } from '@/lib/format'
import type { CrmOverview } from './useCrmOverview'

const props = defineProps<{ overview: CrmOverview }>()

const formatWhole = (value: number) => formatCurrency(Math.round(value))
const cards = computed(() => {
  const { open, won, winRate, average } = props.overview.kpis.value
  return [
    { key: 'open', icon: Layers, format: formatWhole, hint: 'vsMonthAgo', ...open },
    { key: 'won', icon: Trophy, format: formatWhole, hint: 'vs30', ...won },
    {
      key: 'winRate',
      icon: Target,
      format: formatShare,
      hint: 'vs90',
      trend: undefined,
      ...winRate,
    },
    {
      key: 'average',
      icon: ReceiptText,
      format: formatWhole,
      hint: 'vs90',
      trend: undefined,
      ...average,
    },
  ]
})
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      v-for="card in cards"
      :key="card.key"
      :label="$t(`crm.overview.kpi.${card.key}`)"
      :value="card.value"
      :format="card.format"
      :delta-pct="card.change"
      :delta-label="$t(`crm.overview.${card.hint}`)"
      :icon="card.icon"
      :trend="card.trend"
    />
  </div>
</template>
