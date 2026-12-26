<script setup lang="ts">
import { acceptedAt, isLate, statusOf, trackingText, type Shipment } from '../shipments'
import { formatDate, formatDateTime } from '@/lib/format'
import { useCargoStore } from '../store'
import ShipmentActions from './ShipmentActions.vue'
import ShipmentStatusBadge from './ShipmentStatusBadge.vue'

defineProps<{ shipment: Shipment }>()
const store = useCargoStore()
</script>

<template>
  <header>
    <BackLink to="cargo-shipments">{{ $t('cargo.shipment.back') }}</BackLink>
    <div class="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div>
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-xl font-bold tracking-tight tabular-nums">
            {{ trackingText(shipment.no) }}
          </h1>
          <CopyButton :text="trackingText(shipment.no)" class="-ml-2" />
          <ShipmentStatusBadge :status="statusOf(shipment)" />
          <StatusBadge v-if="isLate(shipment, store.now)" tone="danger" :dot="false">
            {{ $t('cargo.shipment.late') }}
          </StatusBadge>
        </div>
        <p class="text-muted-foreground mt-0.5 text-sm">
          {{ formatDateTime(acceptedAt(shipment)) }} ·
          {{ $t('cargo.shipment.promisedOn', { date: formatDate(shipment.promisedAt) }) }}
        </p>
      </div>
      <ShipmentActions :shipment="shipment" />
    </div>
  </header>
</template>
