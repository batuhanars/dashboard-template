<script setup lang="ts">
import { ArrowRight, PackageCheck } from 'lucide-vue-next'
import { formatDayMonth } from '@/lib/format'
import { statusOf, trackingText } from '../shipments'
import { useCargoStore } from '../store'
import ShipmentStatusBadge from './ShipmentStatusBadge.vue'
import type { CargoOverview } from './useCargoOverview'

const props = defineProps<{ overview: CargoOverview }>()
const { late, listCount } = props.overview
const store = useCargoStore()
</script>

<template>
  <PanelCard
    :title="$t('cargo.overview.late')"
    :subtitle="$t('cargo.overview.lateDesc', { count: late.length })"
    flush
  >
    <template #actions>
      <Button as-child variant="ghost" size="sm" class="-mr-2">
        <RouterLink :to="{ name: 'cargo-shipments', query: { status: 'late' } }">
          {{ $t('cargo.overview.seeAll') }}<ArrowRight />
        </RouterLink>
      </Button>
    </template>
    <ul v-if="late.length" class="divide-border/60 divide-y border-t">
      <li v-for="shipment in late.slice(0, listCount)" :key="shipment.no">
        <RouterLink
          :to="{ name: 'cargo-shipment', params: { no: shipment.no } }"
          class="hover:bg-muted/50 focus-visible:ring-ring/50 flex items-center gap-3 px-5 py-2.5 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
        >
          <span class="min-w-0 flex-1">
            <span class="block truncate font-medium">{{ shipment.recipient.name }}</span>
            <span class="text-muted-foreground block truncate text-xs tabular-nums">
              {{ trackingText(shipment.no) }} · {{ store.branchName(shipment.toId) }}
            </span>
          </span>
          <span class="flex shrink-0 flex-col items-end gap-1">
            <ShipmentStatusBadge :status="statusOf(shipment)" />
            <span class="text-destructive text-xs">
              {{ $t('cargo.overview.promised', { date: formatDayMonth(shipment.promisedAt) }) }}
            </span>
          </span>
        </RouterLink>
      </li>
    </ul>
    <EmptyState v-else :icon="PackageCheck" :title="$t('cargo.overview.noLate')" />
  </PanelCard>
</template>
