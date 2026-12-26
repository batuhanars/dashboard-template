<script setup lang="ts">
import {
  ChevronRight,
  MessageSquareText,
  PackageCheck,
  PackageOpen,
  TriangleAlert,
  Truck,
} from 'lucide-vue-next'
import { toneClass } from '@/lib/tones'
import { statusTone } from '../orders'
import { needsRestock } from '../products'
import { useEcommerceStore } from '../store'

const { orders, products, tickets } = storeToRefs(useEcommerceStore())

const orderRows = [
  { key: 'new', icon: PackageOpen },
  { key: 'preparing', icon: PackageCheck },
  { key: 'shipped', icon: Truck },
] as const

const rows = computed(() => [
  ...orderRows.map(({ key, icon }) => ({
    key,
    icon,
    tone: statusTone[key],
    count: orders.value.filter((order) => order.status === key).length,
    to: { name: 'ecommerce-orders', query: { status: key } },
  })),
  {
    key: 'restock',
    icon: TriangleAlert,
    tone: 'danger' as const,
    count: products.value.filter(needsRestock).length,
    to: { name: 'ecommerce-products', query: { view: 'restock' } },
  },
  {
    key: 'support',
    icon: MessageSquareText,
    tone: 'warning' as const,
    count: tickets.value.filter(({ status }) => status === 'waiting').length,
    to: { name: 'ecommerce-support' },
  },
])
</script>

<template>
  <PanelCard
    :title="$t('ecommerce.overview.pending')"
    :subtitle="$t('ecommerce.overview.pendingDesc')"
    flush
  >
    <ul class="divide-y border-t">
      <li v-for="row in rows" :key="row.key">
        <RouterLink
          :to="row.to"
          class="hover:bg-muted/50 focus-visible:ring-ring/50 flex items-center gap-3 px-5 py-3.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
        >
          <span
            class="flex size-10 shrink-0 items-center justify-center rounded-lg"
            :class="toneClass[row.tone]"
          >
            <component :is="row.icon" class="size-5" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-medium">
              {{ $t(`ecommerce.overview.pendingStep.${row.key}`) }}
            </span>
            <span class="text-muted-foreground block text-xs">
              {{ $t(`ecommerce.overview.pendingHint.${row.key}`) }}
            </span>
          </span>
          <span class="text-xl font-bold tabular-nums">{{ row.count }}</span>
          <ChevronRight class="text-muted-foreground size-4" aria-hidden="true" />
        </RouterLink>
      </li>
    </ul>
  </PanelCard>
</template>
