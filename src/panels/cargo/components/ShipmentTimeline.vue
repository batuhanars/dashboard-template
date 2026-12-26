<script setup lang="ts">
import { formatDateTime } from '@/lib/format'
import { toneClass } from '@/lib/tones'
import { statusIcon, statusTone, type Shipment, type ShipmentEvent } from '../shipments'
import { useCargoStore } from '../store'

const props = defineProps<{ shipment: Shipment }>()
const { t } = useI18n()
const store = useCargoStore()

function describe({ status, courierId, reason }: ShipmentEvent): string {
  if (reason) return t(`cargo.reason.${reason}`)
  const { fromId, toId, recipient, sender } = props.shipment
  return t(`cargo.event.${status}`, {
    branch: store.branchName(status === 'atBranch' ? toId : fromId),
    courier: store.courierName(courierId),
    recipient: recipient.name,
    sender: sender.name,
  })
}
/** En yeni hareket üstte */
const events = computed(() => [...props.shipment.events].reverse())
</script>

<template>
  <PanelCard :title="$t('cargo.shipment.events')" :subtitle="$t('cargo.shipment.eventsDesc')">
    <ol>
      <li
        v-for="(event, i) in events"
        :key="event.at + event.status"
        class="relative flex gap-3 pb-5 last:pb-0"
      >
        <span
          v-if="i < events.length - 1"
          class="bg-border absolute top-9 bottom-1 left-4 w-px"
          aria-hidden="true"
        />
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-full"
          :class="toneClass[i ? 'neutral' : statusTone[event.status]]"
        >
          <component :is="statusIcon[event.status]" class="size-4" aria-hidden="true" />
        </span>
        <div class="min-w-0 flex-1 text-sm">
          <div class="flex flex-wrap items-baseline justify-between gap-x-3">
            <p class="font-medium">{{ $t(`cargo.status.${event.status}`) }}</p>
            <time class="text-muted-foreground text-xs tabular-nums" :datetime="event.at">
              {{ formatDateTime(event.at) }}
            </time>
          </div>
          <p class="text-muted-foreground mt-0.5">{{ describe(event) }}</p>
        </div>
      </li>
    </ol>
  </PanelCard>
</template>
