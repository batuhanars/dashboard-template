<script setup lang="ts">
import { Check, Truck } from 'lucide-vue-next'
import dayjs from 'dayjs'
import type { Delivery } from '../deliveries'
import { trackingText } from '../shipments'
import FailMenu from './FailMenu.vue'
import { useShipmentActions } from './useShipmentActions'

defineProps<{ deliveries: readonly Delivery[] }>()
const { record } = useShipmentActions()
const timeOf = (date: string | null) => (date ? dayjs(date).format('HH:mm') : '')
</script>

<template>
  <PanelCard
    :title="$t('cargo.courier.route')"
    :subtitle="
      $t('cargo.courier.progress', {
        done: deliveries.filter(({ result }) => result).length,
        total: deliveries.length,
      })
    "
    flush
  >
    <ul v-if="deliveries.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="{ shipment, result, resultAt, reason } in deliveries"
        :key="shipment.no"
        class="flex flex-wrap items-center gap-x-4 gap-y-2.5 px-5 py-3 text-sm"
      >
        <div class="min-w-48 flex-1">
          <p class="font-medium">
            {{ shipment.recipient.name }}
            <RouterLink
              :to="{ name: 'cargo-shipment', params: { no: shipment.no } }"
              class="text-primary ml-1 text-xs font-normal tabular-nums hover:underline"
            >
              {{ trackingText(shipment.no) }}
            </RouterLink>
          </p>
          <p class="text-muted-foreground text-xs">{{ shipment.recipient.address }}</p>
        </div>
        <div v-if="!result" class="flex flex-wrap gap-2">
          <FailMenu
            size="sm"
            @select="record(shipment, { status: 'undelivered', reason: $event })"
          />
          <Button size="sm" @click="record(shipment, { status: 'delivered' })">
            <Check />{{ $t('cargo.action.delivered') }}
          </Button>
        </div>
        <div v-else class="flex flex-col items-end gap-1">
          <StatusBadge :tone="result === 'delivered' ? 'success' : 'danger'">
            {{ reason ? $t(`cargo.reason.${reason}`) : $t(`cargo.status.${result}`) }}
          </StatusBadge>
          <span class="text-muted-foreground text-xs tabular-nums">{{ timeOf(resultAt) }}</span>
        </div>
      </li>
    </ul>
    <EmptyState v-else :icon="Truck" :title="$t('cargo.courier.routeEmpty')" />
  </PanelCard>
</template>
