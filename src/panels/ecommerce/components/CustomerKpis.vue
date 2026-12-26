<script setup lang="ts">
import { CalendarDays, ReceiptText, ShoppingCart, Wallet } from 'lucide-vue-next'
import { formatCurrency, formatDate, formatNumber } from '@/lib/format'
import type { CustomerSummary } from '../customers'

defineProps<{ customer: CustomerSummary }>()
const formatWhole = (value: number) => formatCurrency(Math.round(value))
</script>

<template>
  <div class="grid grid-cols-2 gap-4 xl:grid-cols-4">
    <StatCard
      :label="$t('ecommerce.customer.spent')"
      :value="customer.spent"
      :format="formatWhole"
      :icon="Wallet"
    />
    <StatCard
      :label="$t('ecommerce.overview.kpi.orders')"
      :value="customer.orders.length"
      :format="formatNumber"
      :icon="ShoppingCart"
    />
    <StatCard
      :label="$t('ecommerce.overview.kpi.basket')"
      :value="customer.spent / customer.orders.length"
      :format="formatWhole"
      :icon="ReceiptText"
    />
    <StatCard
      :label="$t('ecommerce.customer.last')"
      :value="formatDate(customer.lastOrderAt)"
      :icon="CalendarDays"
    />
  </div>
</template>
