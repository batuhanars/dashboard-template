<script setup lang="ts">
import { formatCurrency, formatDate } from '@/lib/format'
import { orderTotal, type Order } from '../orders'
import { useEcommerceStore } from '../store'
import CustomerContact from './CustomerContact.vue'
import RelatedTickets from './RelatedTickets.vue'

const OTHER_COUNT = 3
const props = defineProps<{ order: Order }>()

const { orders } = storeToRefs(useEcommerceStore())

const others = computed(() =>
  orders.value.filter(
    ({ no, customer }) => customer.id === props.order.customer.id && no !== props.order.no,
  ),
)
</script>

<template>
  <div class="space-y-5">
    <CustomerContact :title="$t('ecommerce.order.customer')" :customer="order.customer" linked />
    <RelatedTickets :order-no="order.no" />

    <PanelCard
      v-if="others.length"
      :title="$t('ecommerce.order.others')"
      :subtitle="$t('ecommerce.order.othersCount', { count: others.length })"
      flush
    >
      <ul class="divide-border/60 divide-y border-t">
        <li v-for="other in others.slice(0, OTHER_COUNT)" :key="other.no">
          <RouterLink
            :to="{ name: 'ecommerce-order', params: { no: other.no } }"
            class="hover:bg-muted/50 focus-visible:ring-ring/50 flex items-center justify-between gap-3 px-5 py-3 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
          >
            <span>
              <span class="block font-medium tabular-nums">#{{ other.no }}</span>
              <span class="text-muted-foreground block text-xs">
                {{ formatDate(other.history.new) }}
              </span>
            </span>
            <span class="font-semibold tabular-nums">{{ formatCurrency(orderTotal(other)) }}</span>
          </RouterLink>
        </li>
      </ul>
    </PanelCard>
  </div>
</template>
