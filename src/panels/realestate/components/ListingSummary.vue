<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import { formatCurrency, formatDate, formatNumber } from '@/lib/format'
import { isHome, roomsText, type Listing } from '../listings'
import ListingCover from './ListingCover.vue'
import { useListingText } from './useListingText'

const props = defineProps<{ listing: Listing }>()
const { t } = useI18n()
const { priceText } = useListingText()

const specs = computed(() => {
  const { kind, rooms, area, buildingAge, price, listedAt } = props.listing
  const all = [
    { key: 'kind', text: t(`realestate.kind.${kind}`), isShown: true },
    { key: 'rooms', text: roomsText(rooms), isShown: isHome(kind) },
    {
      key: 'area',
      text: t('realestate.squareMeters', { count: formatNumber(area) }),
      isShown: true,
    },
    {
      key: 'buildingAge',
      text: buildingAge ? t('realestate.years', buildingAge) : t('realestate.listing.newBuilding'),
      isShown: kind !== 'land',
    },
    { key: 'unitPrice', text: formatCurrency(Math.round(price / area)), isShown: true },
    { key: 'listedAt', text: formatDate(listedAt), isShown: true },
  ]
  return all.filter(({ isShown }) => isShown)
})
</script>

<template>
  <PanelCard flush class="overflow-hidden">
    <ListingCover :listing="listing" class="h-52 w-full sm:h-72" />
    <div class="p-5">
      <p class="text-2xl font-bold tracking-tight tabular-nums">
        {{ priceText(listing.closedPrice ?? listing.price, listing.purpose) }}
      </p>
      <p v-if="listing.closedAt" class="text-muted-foreground mt-0.5 text-sm">
        {{
          $t('realestate.listing.closedOn', {
            date: formatDate(listing.closedAt),
            price: formatCurrency(listing.price),
          })
        }}
      </p>
      <dl class="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-4 text-sm sm:grid-cols-3">
        <div v-for="spec in specs" :key="spec.key">
          <dt class="text-muted-foreground text-xs">{{ $t(`realestate.spec.${spec.key}`) }}</dt>
          <dd class="mt-0.5 font-medium tabular-nums">{{ spec.text }}</dd>
        </div>
      </dl>
      <ul v-if="listing.features.length" class="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <li v-for="feature in listing.features" :key="feature" class="flex items-center gap-1.5">
          <Check class="text-success size-4" aria-hidden="true" />
          {{ $t(`realestate.feature.${feature}`) }}
        </li>
      </ul>
      <p v-if="listing.description" class="text-muted-foreground mt-4 text-sm text-pretty">
        {{ listing.description }}
      </p>
    </div>
  </PanelCard>
</template>
