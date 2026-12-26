<script setup lang="ts">
import { TrendingDown, TrendingUp } from 'lucide-vue-next'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Listing } from '../listings'
import { useRealEstateStore } from '../store'
import ViewingBadge from './ViewingBadge.vue'

/** İlanın gösterimleri ve fiyat değişiklikleri */
const props = defineProps<{ listing: Listing }>()
const store = useRealEstateStore()

const viewings = computed(() =>
  store.viewings.filter(({ listingId }) => listingId === props.listing.id).reverse(),
)
const prices = computed(() =>
  props.listing.prices
    .map((item, i, all) => ({ ...item, change: item.price - (all[i - 1]?.price ?? item.price) }))
    .reverse(),
)
</script>

<template>
  <div class="grid items-start gap-5 md:grid-cols-2">
    <PanelCard :title="$t('realestate.nav.viewings')" flush>
      <ul v-if="viewings.length" class="divide-border/60 divide-y border-t">
        <li
          v-for="viewing in viewings"
          :key="viewing.id"
          class="flex items-center justify-between gap-3 px-5 py-2.5 text-sm"
        >
          <div class="min-w-0">
            <p class="truncate font-medium">{{ store.findRequest(viewing.requestId)?.name }}</p>
            <p class="text-muted-foreground text-xs">{{ formatDate(viewing.at) }}</p>
          </div>
          <ViewingBadge :viewing="viewing" />
        </li>
      </ul>
      <EmptyState v-else :title="$t('realestate.viewing.none')" />
    </PanelCard>
    <PanelCard :title="$t('realestate.listing.prices')" flush>
      <ul class="divide-border/60 divide-y border-t">
        <li
          v-for="item in prices"
          :key="item.at"
          class="flex items-center justify-between gap-3 px-5 py-2.5 text-sm"
        >
          <span class="text-muted-foreground">{{ formatDate(item.at) }}</span>
          <span class="flex items-center gap-2 font-medium tabular-nums">
            <component
              :is="item.change < 0 ? TrendingDown : TrendingUp"
              v-if="item.change"
              class="size-4"
              :class="item.change < 0 ? 'text-success' : 'text-destructive'"
              aria-hidden="true"
            />
            {{ formatCurrency(item.price) }}
          </span>
        </li>
      </ul>
    </PanelCard>
  </div>
</template>
