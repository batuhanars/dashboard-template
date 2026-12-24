<script setup lang="ts">
import type { CalendarEvent } from '@/lib/calendar'
import { fromDateKey } from '@/lib/calendar'
import CalendarEventChip from './CalendarEventChip.vue'
import { useEventDrag } from './useEventDrag'

const props = defineProps<{ days: string[]; anchor: string; today: string }>()
const emit = defineEmits<{
  create: [date: string]
  edit: [event: CalendarEvent]
  move: [id: string, date: string]
  openDay: [date: string]
}>()

const MAX_CHIPS = 3

const { locale } = useI18n()
const store = useCalendarStore()
const { dragging, endDrag } = useEventDrag()
const overDate = ref<string | null>(null)

const weekdays = computed(() => {
  const format = new Intl.DateTimeFormat(locale.value, { weekday: 'short' })
  return props.days.slice(0, 7).map((day) => format.format(fromDateKey(day)))
})

const cells = computed(() => {
  const format = new Intl.DateTimeFormat(locale.value, { dateStyle: 'full' })
  return props.days.map((date) => {
    const events = store.eventsByDay[date] ?? []
    // Tek fazlalık için "+1" satırı açmak yerine etkinliğin kendisi gösterilir
    const shown = events.length > MAX_CHIPS + 1 ? events.slice(0, MAX_CHIPS) : events
    return {
      date,
      label: format.format(fromDateKey(date)),
      number: Number(date.slice(-2)),
      outside: date.slice(0, 7) !== props.anchor.slice(0, 7),
      shown,
      hiddenCount: events.length - shown.length,
    }
  })
})

function drop(date: string) {
  if (dragging.value) emit('move', dragging.value.id, date)
  overDate.value = null
  endDrag()
}
</script>

<template>
  <div>
    <div class="bg-muted/40 grid grid-cols-7 border-b">
      <span
        v-for="day in weekdays"
        :key="day"
        class="text-muted-foreground px-2 py-2 text-center text-xs font-medium"
      >
        {{ day }}
      </span>
    </div>
    <div class="grid grid-cols-7">
      <div
        v-for="(cell, i) in cells"
        :key="cell.date"
        class="hover:bg-muted/40 min-h-32 min-w-0 cursor-pointer space-y-1 p-1.5 transition-colors"
        :class="[
          i % 7 !== 6 && 'border-r',
          i < cells.length - 7 && 'border-b',
          cell.outside && 'bg-muted/30',
          overDate === cell.date && 'bg-primary/10 hover:bg-primary/10',
        ]"
        @click="emit('create', cell.date)"
        @dragover.prevent="overDate = cell.date"
        @drop.prevent="drop(cell.date)"
      >
        <button
          type="button"
          class="focus-visible:ring-ring flex size-7 items-center justify-center rounded-full text-xs font-medium outline-none focus-visible:ring-2"
          :class="
            cell.date === today
              ? 'bg-primary text-primary-foreground'
              : cell.outside
                ? 'text-muted-foreground hover:bg-accent'
                : 'hover:bg-accent'
          "
          :aria-label="cell.label"
          :aria-current="cell.date === today ? 'date' : undefined"
          @click.stop="emit('openDay', cell.date)"
        >
          {{ cell.number }}
        </button>
        <CalendarEventChip
          v-for="event in cell.shown"
          :key="event.id"
          :event="event"
          @select="emit('edit', $event)"
        />
        <button
          v-if="cell.hiddenCount"
          type="button"
          class="text-muted-foreground hover:text-foreground px-1.5 text-xs font-medium"
          @click.stop="emit('openDay', cell.date)"
        >
          {{ $t('uiKit.calendar.more', { n: cell.hiddenCount }) }}
        </button>
      </div>
    </div>
  </div>
</template>
