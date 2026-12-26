<script setup lang="ts">
import { toTime } from '@/lib/calendar'
import type { BusyCell } from '../stats'
import type { BookingOverview } from './useBookingOverview'

/** 1 Ocak 2024 pazartesidir; yalnızca gün adını yazmak için kullanılır. */
const MONDAY = new Date(2024, 0, 1)
/** En sakin saat bile zeminden ayrılsın. */
const MIN_STRENGTH = 8

const props = defineProps<{ overview: BookingOverview }>()
const { t, locale } = useI18n()
const { busy } = props.overview

const max = computed(() => Math.max(1, ...busy.value.map(({ count }) => count)))
const rows = computed(() => {
  const dayName = (index: number, weekday: 'short' | 'long') =>
    new Intl.DateTimeFormat(locale.value, { weekday }).format(
      new Date(MONDAY.getFullYear(), 0, 1 + index),
    )
  return Array.from({ length: 7 }, (_, weekday) => ({
    weekday,
    name: dayName(weekday, 'short'),
    fullName: dayName(weekday, 'long'),
    cells: busy.value.filter((cell) => cell.weekday === weekday),
  }))
})
const hours = computed(() => rows.value[0]?.cells.map(({ hour }) => hour) ?? [])

const label = (dayName: string, { hour, count }: BusyCell) =>
  t('booking.overview.busyCell', { day: dayName, time: toTime(hour * 60), count })
function cellStyle({ count }: BusyCell) {
  const strength = count ? MIN_STRENGTH + (count / max.value) * (100 - MIN_STRENGTH) : 0
  return {
    backgroundColor: `color-mix(in oklab, var(--color-chart-1) ${strength}%, var(--color-muted))`,
  }
}
</script>

<template>
  <PanelCard :title="$t('booking.overview.busy')" :subtitle="$t('booking.overview.busyDesc')">
    <table class="w-full table-fixed border-separate border-spacing-1 text-xs">
      <thead>
        <tr class="text-muted-foreground">
          <th class="w-9" />
          <th v-for="hour in hours" :key="hour" scope="col" class="pb-1 font-normal tabular-nums">
            {{ toTime(hour * 60).slice(0, 2) }}<span class="hidden sm:inline">:00</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.weekday">
          <th scope="row" class="text-muted-foreground text-left font-normal">{{ row.name }}</th>
          <td v-for="cell in row.cells" :key="cell.hour" class="p-0">
            <div
              class="h-8 rounded-md"
              :style="cellStyle(cell)"
              :data-tip="label(row.fullName, cell)"
            >
              <span class="sr-only">{{ cell.count }}</span>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </PanelCard>
</template>
