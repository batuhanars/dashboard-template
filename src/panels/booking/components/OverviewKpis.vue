<script setup lang="ts">
import { CalendarDays, Gauge, UserPlus, Wallet } from 'lucide-vue-next'
import { formatCurrency, formatNumber, formatShare } from '@/lib/format'
import type { BookingOverview } from './useBookingOverview'

const props = defineProps<{ overview: BookingOverview }>()

const formatWhole = (value: number) => formatCurrency(Math.round(value))

const cards = computed(() => {
  const { today, occupancy, revenue, newClients } = props.overview.kpis.value
  return [
    { key: 'today', icon: CalendarDays, format: formatNumber, ...today },
    { key: 'revenue', icon: Wallet, format: formatWhole, ...revenue },
    { key: 'occupancy', icon: Gauge, format: formatShare, ...occupancy },
    { key: 'newClients', icon: UserPlus, format: formatNumber, ...newClients },
  ]
})
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      v-for="card in cards"
      :key="card.key"
      :label="$t(`booking.overview.kpi.${card.key}`)"
      :value="card.value"
      :format="card.format"
      :delta-pct="card.change"
      :delta-label="
        $t(card.key === 'today' ? 'booking.overview.vsLastWeek' : 'booking.overview.vsPrevious')
      "
      :icon="card.icon"
      :trend="card.trend"
    />
  </div>
</template>
