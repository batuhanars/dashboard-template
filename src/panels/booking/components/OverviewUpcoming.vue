<script setup lang="ts">
import { CalendarCheck2, Check, UserX } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { eventStart } from '@/lib/calendar'
import { formatDayMonth } from '@/lib/format'
import type { Appointment, AppointmentStatus } from '../appointments'
import { useBookingStore } from '../store'
import AppointmentStatusBadge from './AppointmentStatusBadge.vue'
import type { BookingOverview } from './useBookingOverview'

const props = defineProps<{ overview: BookingOverview }>()
const emit = defineEmits<{ edit: [id: string] }>()

const { t } = useI18n()
const store = useBookingStore()
const { upcoming, today, now } = props.overview

const isRunning = (item: Appointment) => eventStart(item) <= now.value
const specialistName = (id: string) => store.specialists.find((item) => item.id === id)?.name

function finish(item: Appointment, status: AppointmentStatus) {
  store.setStatus(item.id, status)
  toast.success(t(`booking.toast.${status}`, { name: item.client.name }))
}
</script>

<template>
  <PanelCard
    :title="$t('booking.overview.upcoming')"
    :subtitle="$t('booking.overview.upcomingDesc')"
    flush
  >
    <template #actions>
      <RouterLink
        :to="{ name: 'booking-calendar' }"
        class="text-primary text-xs font-medium hover:underline"
      >
        {{ $t('booking.overview.openCalendar') }}
      </RouterLink>
    </template>
    <ul v-if="upcoming.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="item in upcoming"
        :key="item.id"
        class="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3"
      >
        <div class="w-14 shrink-0 tabular-nums">
          <p class="text-sm font-semibold">{{ item.start }}</p>
          <p class="text-muted-foreground text-xs">
            {{ item.date === today ? item.end : formatDayMonth(item.date) }}
          </p>
        </div>
        <button
          type="button"
          class="group focus-visible:ring-ring/50 min-w-0 flex-1 rounded-sm text-left outline-none focus-visible:ring-3"
          @click="emit('edit', item.id)"
        >
          <span class="block truncate text-sm font-medium group-hover:underline">
            {{ item.client.name }}
          </span>
          <span class="text-muted-foreground block truncate text-xs">
            {{ $t(`booking.service.${item.serviceId}`) }} · {{ specialistName(item.specialistId) }}
          </span>
        </button>
        <div v-if="isRunning(item)" class="flex gap-1.5">
          <Button size="sm" variant="outline" @click="finish(item, 'done')">
            <Check />{{ $t('booking.overview.came') }}
          </Button>
          <Button size="sm" variant="ghost" @click="finish(item, 'noShow')">
            <UserX />{{ $t('booking.overview.missed') }}
          </Button>
        </div>
        <AppointmentStatusBadge v-else :status="item.status" />
      </li>
    </ul>
    <EmptyState v-else :icon="CalendarCheck2" :title="$t('booking.overview.noUpcoming')" />
  </PanelCard>
</template>
