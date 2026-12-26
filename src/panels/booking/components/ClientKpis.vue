<script setup lang="ts">
import { CalendarClock, CircleCheck, UserCheck, Wallet } from 'lucide-vue-next'
import { formatCurrency, formatDayMonth, formatNumber, formatShare } from '@/lib/format'
import type { ClientSummary } from '../clients'

defineProps<{ client: ClientSummary }>()
</script>

<template>
  <div class="grid grid-cols-2 gap-4 xl:grid-cols-4">
    <StatCard
      :label="$t('booking.client.next')"
      :value="
        client.next
          ? `${formatDayMonth(client.next.date)} ${client.next.start}`
          : $t('booking.client.none')
      "
      :icon="CalendarClock"
    />
    <StatCard
      :label="$t('booking.client.visits')"
      :value="client.visits"
      :format="formatNumber"
      :icon="CircleCheck"
    />
    <StatCard
      :label="$t('booking.client.attendance')"
      :value="client.attendance === null ? '—' : formatShare(Math.round(client.attendance))"
      :icon="UserCheck"
    />
    <StatCard
      :label="$t('booking.client.spent')"
      :value="client.spent"
      :format="(value: number) => formatCurrency(Math.round(value))"
      :icon="Wallet"
    />
  </div>
</template>
