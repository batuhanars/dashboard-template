<script setup lang="ts">
import { ChevronRight, PackageCheck, PackageOpen, Truck } from 'lucide-vue-next'
import { toneClass } from '@/lib/tones'
import { statusTone } from '../orders'
import { useEcommerceStore } from '../store'

const { orders } = storeToRefs(useEcommerceStore())

const rows = computed(() =>
  (
    [
      { status: 'new', icon: PackageOpen },
      { status: 'preparing', icon: PackageCheck },
      { status: 'shipped', icon: Truck },
    ] as const
  ).map((row) => ({
    ...row,
    count: orders.value.filter((order) => order.status === row.status).length,
  })),
)
</script>

<template>
  <PanelCard
    :title="$t('ecommerce.overview.pending')"
    :subtitle="$t('ecommerce.overview.pendingDesc')"
    flush
  >
    <ul class="divide-y border-t">
      <li v-for="row in rows" :key="row.status">
        <RouterLink
          :to="{ name: 'ecommerce-orders', query: { status: row.status } }"
          class="hover:bg-muted/50 focus-visible:ring-ring/50 flex items-center gap-3 px-5 py-4 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
        >
          <span
            class="flex size-10 shrink-0 items-center justify-center rounded-lg"
            :class="toneClass[statusTone[row.status]]"
          >
            <component :is="row.icon" class="size-5" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-medium">
              {{ $t(`ecommerce.overview.pendingStep.${row.status}`) }}
            </span>
            <span class="text-muted-foreground block text-xs">
              {{ $t(`ecommerce.overview.pendingHint.${row.status}`) }}
            </span>
          </span>
          <span class="text-xl font-bold tabular-nums">{{ row.count }}</span>
          <ChevronRight class="text-muted-foreground size-4" aria-hidden="true" />
        </RouterLink>
      </li>
    </ul>
  </PanelCard>
</template>
