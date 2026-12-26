<script setup lang="ts">
import { ArrowRight, CalendarCheck } from 'lucide-vue-next'
import dayjs from 'dayjs'
import { useRealEstateStore } from '../store'
import type { RealEstateOverview } from './useRealEstateOverview'
import ViewingBadge from './ViewingBadge.vue'

const props = defineProps<{ overview: RealEstateOverview }>()
const { todayViewings } = props.overview
const store = useRealEstateStore()
</script>

<template>
  <PanelCard
    :title="$t('realestate.overview.today')"
    :subtitle="$t('realestate.overview.todayDesc', todayViewings.length)"
    flush
  >
    <template #actions>
      <Button as-child variant="ghost" size="sm" class="-mr-2">
        <RouterLink :to="{ name: 'realestate-viewings' }">
          {{ $t('realestate.overview.seeAll') }}<ArrowRight />
        </RouterLink>
      </Button>
    </template>
    <ul v-if="todayViewings.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="viewing in todayViewings"
        :key="viewing.id"
        class="flex items-center gap-3 px-5 py-2.5 text-sm"
      >
        <span class="w-11 shrink-0 font-semibold tabular-nums">
          {{ dayjs(viewing.at).format('HH:mm') }}
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate font-medium">
            {{ store.findRequest(viewing.requestId)?.name }}
          </span>
          <span class="text-muted-foreground block truncate text-xs">
            {{ store.findListing(viewing.listingId)?.title }}
          </span>
        </span>
        <ViewingBadge :viewing="viewing" />
      </li>
    </ul>
    <EmptyState v-else :icon="CalendarCheck" :title="$t('realestate.overview.noToday')" />
  </PanelCard>
</template>
