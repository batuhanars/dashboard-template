<script setup lang="ts">
import { formatCurrency, formatDate } from '@/lib/format'
import type { CustomerSummary } from '../customers'
import { itemCount, orderTotal } from '../orders'
import OrderStatusBadge from './OrderStatusBadge.vue'

const RECENT_COUNT = 6
defineProps<{ customer: CustomerSummary }>()
</script>

<template>
  <PanelCard :title="$t('ecommerce.overview.recent')" flush>
    <template #actions>
      <RouterLink
        :to="{ name: 'ecommerce-orders', query: { q: customer.name } }"
        class="text-primary text-xs font-medium hover:underline"
      >
        {{ $t('ecommerce.overview.allOrders') }}
      </RouterLink>
    </template>
    <ul class="divide-border/60 divide-y border-t">
      <li v-for="order in customer.orders.slice(0, RECENT_COUNT)" :key="order.no">
        <RouterLink
          :to="{ name: 'ecommerce-order', params: { no: order.no } }"
          class="hover:bg-muted/50 focus-visible:ring-ring/50 grid grid-cols-[1fr_auto] items-center gap-x-4 px-5 py-3 text-sm tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset sm:grid-cols-[1fr_8rem_7rem]"
        >
          <span>
            <span class="block font-semibold">#{{ order.no }}</span>
            <span class="text-muted-foreground block text-xs">
              {{ formatDate(order.history.new) }} ·
              {{ $t('ecommerce.pieces', { count: itemCount(order) }) }}
            </span>
          </span>
          <span class="hidden sm:block"><OrderStatusBadge :status="order.status" /></span>
          <span class="text-right font-semibold">{{ formatCurrency(orderTotal(order)) }}</span>
        </RouterLink>
      </li>
    </ul>
  </PanelCard>
</template>
