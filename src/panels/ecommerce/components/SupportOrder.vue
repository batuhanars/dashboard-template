<script setup lang="ts">
import { formatCurrency, formatDateTime } from '@/lib/format'
import { orderTotal, type Order } from '../orders'
import OrderStatusBadge from './OrderStatusBadge.vue'
import { useProductNames } from './useProductNames'

defineProps<{ order: Order }>()
const { nameById } = useProductNames()
</script>

<template>
  <PanelCard :title="$t('ecommerce.support.order')">
    <div class="flex items-center justify-between gap-3">
      <RouterLink
        :to="{ name: 'ecommerce-order', params: { no: order.no } }"
        class="text-primary text-sm font-semibold tabular-nums hover:underline"
      >
        #{{ order.no }}
      </RouterLink>
      <OrderStatusBadge :status="order.status" />
    </div>
    <p class="text-muted-foreground mt-1 text-xs tabular-nums">
      {{ formatDateTime(order.history[order.status] ?? order.history.new) }}
    </p>
    <ul class="mt-4 space-y-2 border-t pt-4 text-sm">
      <li
        v-for="item in order.items"
        :key="item.productId"
        class="flex items-baseline justify-between gap-3"
      >
        <span class="min-w-0">{{ nameById(item.productId) }}</span>
        <span class="text-muted-foreground shrink-0 tabular-nums">× {{ item.quantity }}</span>
      </li>
    </ul>
    <p class="mt-4 flex justify-between gap-3 border-t pt-4 text-sm font-semibold">
      {{ $t('ecommerce.order.total') }}
      <span class="tabular-nums">{{ formatCurrency(orderTotal(order)) }}</span>
    </p>
  </PanelCard>
</template>
