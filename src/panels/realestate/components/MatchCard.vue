<script setup lang="ts">
import { CalendarPlus, Check, X } from 'lucide-vue-next'
import { formatDate, formatShare } from '@/lib/format'
import { CRITERIA, type Match } from '../requests'
import type { Viewing } from '../viewings'
import ListingCover from './ListingCover.vue'
import { useListingText } from './useListingText'
import ViewingBadge from './ViewingBadge.vue'

/** Talebe uyan ilan: hangi ölçütleri karşıladığı ve varsa son gösterimi */
defineProps<{ match: Match; viewing?: Viewing }>()
defineEmits<{ plan: [] }>()
const { priceText, specText } = useListingText()
</script>

<template>
  <li class="flex flex-wrap gap-4 p-4 sm:flex-nowrap">
    <ListingCover
      :listing="match.listing"
      class="h-32 w-full shrink-0 rounded-lg sm:h-24 sm:w-36"
    />
    <div class="min-w-0 flex-1 text-sm">
      <div class="flex items-start justify-between gap-3">
        <RouterLink
          :to="{ name: 'realestate-listing', params: { no: match.listing.no } }"
          class="font-medium hover:underline"
        >
          {{ match.listing.title }}
        </RouterLink>
        <span
          class="shrink-0 text-sm font-bold tabular-nums"
          :class="match.score === 100 && 'text-success'"
        >
          {{ formatShare(match.score) }}
        </span>
      </div>
      <p class="mt-0.5 font-semibold tabular-nums">
        {{ priceText(match.listing.price, match.listing.purpose) }}
      </p>
      <p class="text-muted-foreground text-xs">
        {{ match.listing.district }} · {{ specText(match.listing) }}
      </p>
      <div class="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <ul class="flex flex-wrap gap-x-3 gap-y-1 text-xs">
          <li
            v-for="criterion in CRITERIA"
            :key="criterion"
            class="flex items-center gap-1"
            :class="match.misses.includes(criterion) && 'text-muted-foreground line-through'"
          >
            <X v-if="match.misses.includes(criterion)" class="size-3.5" aria-hidden="true" />
            <Check v-else class="text-success size-3.5" aria-hidden="true" />
            {{ $t(`realestate.criterion.${criterion}`) }}
          </li>
        </ul>
        <span v-if="viewing" class="flex items-center gap-2 text-xs">
          <span class="text-muted-foreground">{{ formatDate(viewing.at) }}</span>
          <ViewingBadge :viewing="viewing" />
        </span>
        <Button v-else variant="outline" size="sm" @click="$emit('plan')">
          <CalendarPlus />{{ $t('realestate.viewing.plan') }}
        </Button>
      </div>
    </div>
  </li>
</template>
