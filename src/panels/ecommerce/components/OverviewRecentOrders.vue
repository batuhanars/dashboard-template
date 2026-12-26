<script setup lang="ts">
import { formatCurrency, formatMessageTime, initials } from '@/lib/format'
import { orderTotal } from '../orders'
import { useEcommerceStore } from '../store'
import OrderStatusBadge from './OrderStatusBadge.vue'

const RECENT_COUNT = 5
const { orders } = storeToRefs(useEcommerceStore())
</script>

<template>
  <PanelCard :title="$t('ecommerce.overview.recent')" flush>
    <template #actions>
      <RouterLink
        :to="{ name: 'ecommerce-orders' }"
        class="text-primary text-xs font-medium hover:underline"
      >
        {{ $t('ecommerce.overview.allOrders') }}
      </RouterLink>
    </template>
    <ul class="divide-border/60 divide-y border-t">
      <li v-for="order in orders.slice(0, RECENT_COUNT)" :key="order.no">
        <RouterLink
          :to="{ name: 'ecommerce-order', params: { no: order.no } }"
          class="hover:bg-muted/50 focus-visible:ring-ring/50 flex items-center gap-3 px-5 py-3 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
        >
          <span
            class="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
            aria-hidden="true"
          >
            {{ initials(order.customer.name) }}
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-semibold">{{ order.customer.name }}</span>
            <span class="text-muted-foreground block text-xs tabular-nums">
              #{{ order.no }} · {{ formatMessageTime(order.history.new) }}
            </span>
          </span>
          <span class="flex shrink-0 flex-col items-end gap-1">
            <span class="text-sm font-semibold tabular-nums">
              {{ formatCurrency(orderTotal(order)) }}
            </span>
            <OrderStatusBadge :status="order.status" />
          </span>
        </RouterLink>
      </li>
    </ul>
  </PanelCard>
</template>
