<script setup lang="ts">
import { Maximize, BedDouble, MapPin } from 'lucide-vue-next'
import { formatCurrency, formatDayMonth, formatNumber } from '@/lib/format'
import { isHome, roomsText, type Listing } from '../listings'
import ListingCover from './ListingCover.vue'
import ListingStatusBadge from './ListingStatusBadge.vue'
import { useListingText } from './useListingText'

const props = defineProps<{ listing: Listing }>()
const { priceText } = useListingText()
/** Fiyat düştüyse önceki fiyat */
const oldPrice = computed(() => {
  const previous = props.listing.prices.at(-2)?.price ?? 0
  return props.listing.status === 'active' && previous > props.listing.price ? previous : null
})
</script>

<template>
  <article
    class="group bg-card has-[a:focus-visible]:ring-ring/50 relative flex flex-col overflow-hidden rounded-xl border shadow-xs transition-shadow hover:shadow-md has-[a:focus-visible]:ring-3"
  >
    <div class="relative">
      <ListingCover :listing="listing" class="h-36 w-full" />
      <span
        v-if="listing.status !== 'active'"
        class="bg-card absolute top-3 right-3 inline-flex rounded-full"
      >
        <ListingStatusBadge :listing="listing" />
      </span>
    </div>
    <div class="flex flex-1 flex-col p-4">
      <p class="flex flex-wrap items-baseline gap-x-2 text-lg font-bold tabular-nums">
        {{ priceText(listing.closedPrice ?? listing.price, listing.purpose) }}
        <s v-if="oldPrice" class="text-muted-foreground text-xs font-normal">
          {{ formatCurrency(oldPrice) }}
        </s>
      </p>
      <h3 class="mt-0.5 text-sm font-medium">
        <!-- Bağlantı bütün kartı kaplar -->
        <RouterLink
          :to="{ name: 'realestate-listing', params: { no: listing.no } }"
          class="outline-none group-hover:underline after:absolute after:inset-0"
        >
          {{ listing.title }}
        </RouterLink>
      </h3>
      <p class="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
        <MapPin class="size-3.5 shrink-0" aria-hidden="true" />
        {{ listing.neighborhood }}, {{ listing.district }}
      </p>
      <ul
        class="text-muted-foreground mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-xs tabular-nums"
      >
        <li v-if="isHome(listing.kind)" class="flex items-center gap-1.5">
          <BedDouble class="size-3.5" aria-hidden="true" />{{ roomsText(listing.rooms) }}
        </li>
        <li class="flex items-center gap-1.5">
          <Maximize class="size-3.5" aria-hidden="true" />
          {{ $t('realestate.squareMeters', { count: formatNumber(listing.area) }) }}
        </li>
        <li class="ml-auto">{{ formatDayMonth(listing.closedAt ?? listing.listedAt) }}</li>
      </ul>
    </div>
  </article>
</template>
