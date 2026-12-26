<script setup lang="ts">
import { ArrowRight, CookingPot } from 'lucide-vue-next'
import { channelIcon, type BoardStatus } from '../orders'
import OrderTimer from './OrderTimer.vue'
import { useOrderLabel } from './useOrderLabel'
import type { RestaurantOverview } from './useRestaurantOverview'

const props = defineProps<{ overview: RestaurantOverview }>()
const { kitchen, listCount } = props.overview
const { t } = useI18n()
const labelOf = useOrderLabel()

const lateCount = computed(() => kitchen.value.filter(({ tone }) => tone === 'danger').length)
const subtitle = computed(() => {
  const open = t('restaurant.overview.openCount', { count: kitchen.value.length })
  return lateCount.value
    ? `${open} · ${t('restaurant.overview.lateCount', { count: lateCount.value })}`
    : open
})
const statusLabel = (status: string) => t(`restaurant.status.${status as BoardStatus}`)
</script>

<template>
  <PanelCard :title="$t('restaurant.overview.kitchen')" :subtitle="subtitle" flush>
    <template #actions>
      <Button as-child variant="ghost" size="sm" class="-mr-2">
        <RouterLink :to="{ name: 'restaurant-orders' }">
          {{ $t('restaurant.overview.openBoard') }}<ArrowRight />
        </RouterLink>
      </Button>
    </template>
    <ul v-if="kitchen.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="{ order } in kitchen.slice(0, listCount)"
        :key="order.id"
        class="flex items-center gap-3 px-5 py-2.5 text-sm"
      >
        <component
          :is="channelIcon[order.channel]"
          class="text-muted-foreground size-4 shrink-0"
          :aria-label="$t(`restaurant.channel.${order.channel}`)"
        />
        <div class="min-w-0 flex-1">
          <p class="truncate font-medium">
            {{ labelOf(order) }}
            <span class="text-muted-foreground font-normal tabular-nums">#{{ order.no }}</span>
          </p>
          <p class="text-muted-foreground text-xs">{{ statusLabel(order.status) }}</p>
        </div>
        <OrderTimer :order="order" />
      </li>
    </ul>
    <EmptyState v-else :icon="CookingPot" :title="$t('restaurant.overview.kitchenEmpty')" />
  </PanelCard>
</template>
