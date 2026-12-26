<script setup lang="ts">
import { formatCurrency, formatDate } from '@/lib/format'
import type { Appointment } from '../appointments'
import { useBookingStore } from '../store'
import AppointmentActions from './AppointmentActions.vue'
import AppointmentStatusBadge from './AppointmentStatusBadge.vue'

defineProps<{ title: string; items: readonly Appointment[]; emptyText: string }>()
const emit = defineEmits<{ edit: [id: string] }>()

const { specialists } = useBookingStore()
const specialistName = (id: string) => specialists.find((item) => item.id === id)?.name
</script>

<template>
  <PanelCard :title="title" flush>
    <template #actions><slot name="actions" /></template>
    <ul v-if="items.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="item in items"
        :key="item.id"
        class="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm"
      >
        <div class="w-24 shrink-0 tabular-nums">
          <p class="font-medium">{{ formatDate(item.date) }}</p>
          <p class="text-muted-foreground text-xs">{{ item.start }}–{{ item.end }}</p>
        </div>
        <div class="min-w-40 flex-1">
          <p class="font-medium">{{ $t(`booking.service.${item.serviceId}`) }}</p>
          <p class="text-muted-foreground text-xs tabular-nums">
            {{ specialistName(item.specialistId) }} · {{ formatCurrency(item.price) }}
          </p>
          <p v-if="item.note" class="mt-1 text-xs break-words">{{ item.note }}</p>
        </div>
        <AppointmentStatusBadge :status="item.status" />
        <AppointmentActions
          class="ml-auto"
          :appointment="item"
          @edit="(id: string) => emit('edit', id)"
        />
      </li>
    </ul>
    <p v-else class="text-muted-foreground border-t px-5 py-6 text-center text-sm">
      {{ emptyText }}
    </p>
  </PanelCard>
</template>
