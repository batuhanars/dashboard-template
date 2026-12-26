<script setup lang="ts">
import { CircleCheckBig } from 'lucide-vue-next'
import dayjs from 'dayjs'
import { useRealEstateStore } from '../store'
import ListingCover from './ListingCover.vue'
import { useListingText } from './useListingText'
import type { RealEstateOverview } from './useRealEstateOverview'

const props = defineProps<{ overview: RealEstateOverview }>()
const { stale } = props.overview
const store = useRealEstateStore()
const { priceText } = useListingText()
</script>

<template>
  <PanelCard
    :title="$t('realestate.overview.stale')"
    :subtitle="$t('realestate.overview.staleDesc')"
    flush
  >
    <ul v-if="stale.length" class="divide-border/60 divide-y border-t">
      <li v-for="listing in stale" :key="listing.id">
        <RouterLink
          :to="{ name: 'realestate-listing', params: { no: listing.no } }"
          class="hover:bg-muted/50 focus-visible:ring-ring/50 flex items-center gap-3 px-5 py-2.5 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
        >
          <ListingCover :listing="listing" class="h-10 w-16 shrink-0 rounded-md" />
          <span class="min-w-0 flex-1">
            <span class="block truncate font-medium">{{ listing.title }}</span>
            <span class="text-muted-foreground block text-xs tabular-nums">
              {{ priceText(listing.price, listing.purpose) }}
            </span>
          </span>
          <span class="text-muted-foreground shrink-0 text-xs tabular-nums">
            {{ $t('realestate.days', { count: dayjs(store.now).diff(listing.listedAt, 'day') }) }}
          </span>
        </RouterLink>
      </li>
    </ul>
    <EmptyState v-else :icon="CircleCheckBig" :title="$t('realestate.overview.noStale')" />
  </PanelCard>
</template>
