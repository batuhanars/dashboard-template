<script setup lang="ts">
import { ReceiptText } from 'lucide-vue-next'
import dayjs from 'dayjs'
import { formatCurrency } from '@/lib/format'
import { useRestaurantStore } from '../store'

const LIST_COUNT = 6
const store = useRestaurantStore()
const items = computed(() => store.bills.slice(0, LIST_COUNT))
</script>

<template>
  <PanelCard
    :title="$t('restaurant.table.closed')"
    :subtitle="$t('restaurant.table.closedDesc')"
    flush
  >
    <ul v-if="items.length" class="divide-border/60 divide-y border-t">
      <li v-for="bill in items" :key="bill.id" class="flex items-center gap-3 px-5 py-2.5 text-sm">
        <span class="text-muted-foreground w-11 tabular-nums">
          {{ dayjs(bill.paidAt).format('HH:mm') }}
        </span>
        <span class="min-w-0 flex-1 truncate font-medium">
          {{ $t('restaurant.tableNo', { no: store.tableNo(bill.tableId) }) }}
        </span>
        <span class="text-muted-foreground text-xs">
          {{ $t(`restaurant.payment.${bill.payment}`) }}
        </span>
        <span class="w-20 text-right font-semibold tabular-nums">
          {{ formatCurrency(bill.total) }}
        </span>
      </li>
    </ul>
    <EmptyState v-else :icon="ReceiptText" :title="$t('restaurant.table.noClosed')" />
  </PanelCard>
</template>
