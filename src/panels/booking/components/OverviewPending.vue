<script setup lang="ts">
import { Check, CircleCheck } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatDayMonth } from '@/lib/format'
import type { Appointment } from '../appointments'
import { useBookingStore } from '../store'
import type { BookingOverview } from './useBookingOverview'

const props = defineProps<{ overview: BookingOverview }>()
const emit = defineEmits<{ edit: [id: string] }>()

const { t } = useI18n()
const store = useBookingStore()
const { pending, pendingShown } = props.overview

function confirm({ id, client }: Appointment) {
  store.setStatus(id, 'confirmed')
  toast.success(t('booking.toast.confirmed', { name: client.name }), {
    action: { label: t('common.undo'), onClick: () => store.setStatus(id, 'pending') },
  })
}
</script>

<template>
  <PanelCard
    :title="$t('booking.overview.pending')"
    :subtitle="$t('booking.overview.pendingDesc', { count: pending.length })"
    flush
  >
    <ul v-if="pendingShown.length" class="divide-border/60 divide-y border-t">
      <li v-for="item in pendingShown" :key="item.id" class="flex items-center gap-3 px-5 py-3">
        <button
          type="button"
          class="group focus-visible:ring-ring/50 min-w-0 flex-1 rounded-sm text-left outline-none focus-visible:ring-3"
          @click="emit('edit', item.id)"
        >
          <span class="block truncate text-sm font-medium group-hover:underline">
            {{ item.client.name }}
          </span>
          <span class="text-muted-foreground block truncate text-xs tabular-nums">
            {{ formatDayMonth(item.date) }} {{ item.start }} ·
            {{ $t(`booking.service.${item.serviceId}`) }}
          </span>
        </button>
        <Button
          size="sm"
          variant="outline"
          :aria-label="$t('booking.overview.confirmNamed', { name: item.client.name })"
          @click="confirm(item)"
        >
          <Check />{{ $t('booking.overview.confirm') }}
        </Button>
      </li>
    </ul>
    <EmptyState v-else :icon="CircleCheck" :title="$t('booking.overview.noPending')" />
  </PanelCard>
</template>
